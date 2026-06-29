from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
import asyncio
from sqlalchemy.orm import Session
import json

from database import engine, Base, get_db
import models
from vision_engine import mock_vision_processing
from fastapi.responses import StreamingResponse
from fastapi import HTTPException
from vision_yolo import YOLOVisionEngine

vision_engine_yolo = YOLOVisionEngine()

# Buat tabel database jika belum ada
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Traffic API", description="API untuk Sistem Pemantauan Lalu Lintas CCTV")

# CORS Setup untuk Frontend React (biasanya jalan di localhost:5173 atau 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Ganti dengan domain production nanti
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                print(f"Failed to send to client: {e}")

manager = ConnectionManager()

# Background Task untuk menjalankan mock YOLO saat server start
@app.on_event("startup")
async def startup_event():
    # Ambil sesi database baru khusus untuk background task
    from database import SessionLocal
    db = SessionLocal()
    asyncio.create_task(mock_vision_processing(db, manager))

@app.get("/api/v1/traffic/status")
def get_traffic_status(db: Session = Depends(get_db)):
    """Mengembalikan daftar semua persimpangan beserta statusnya"""
    intersections = db.query(models.Intersection).all()
    result = []
    for inter in intersections:
        # Ambil log terakhir
        last_log = db.query(models.TrafficLog).filter(
            models.TrafficLog.intersection_id == inter.id
        ).order_by(models.TrafficLog.timestamp.desc()).first()
        
        status = last_log.status if last_log else "UNKNOWN"
        count = last_log.vehicle_count if last_log else 0
        
        result.append({
            "id": inter.id,
            "name": inter.name,
            "latitude": inter.latitude,
            "longitude": inter.longitude,
            "stream_url": inter.stream_url,
            "status": status,
            "vehicle_count": count
        })
    return result

@app.get("/api/v1/traffic/history/{cctv_id}")
def get_traffic_history(cctv_id: str, limit: int = 20, db: Session = Depends(get_db)):
    """Mengembalikan histori data kepadatan untuk cctv tertentu"""
    logs = db.query(models.TrafficLog).filter(
        models.TrafficLog.intersection_id == cctv_id
    ).order_by(models.TrafficLog.timestamp.desc()).limit(limit).all()
    
    return [
        {
            "timestamp": log.timestamp.isoformat(),
            "vehicle_count": log.vehicle_count,
            "status": log.status
        } for log in logs
    ]

@app.get("/api/v1/traffic/stream/{cctv_id}")
def stream_video(cctv_id: str, db: Session = Depends(get_db)):
    intersection = db.query(models.Intersection).filter(models.Intersection.id == cctv_id).first()
    if not intersection or not intersection.stream_url:
        raise HTTPException(status_code=404, detail="CCTV tidak ditemukan")
    
    url = intersection.stream_url
    # Konversi embed URL youtube ke watch URL
    if "youtube.com/embed/" in url:
        video_id = url.split("embed/")[1].split("?")[0]
        url = f"https://www.youtube.com/watch?v={video_id}"
        
    return StreamingResponse(vision_engine_yolo.generate_frames(url), media_type="multipart/x-mixed-replace; boundary=frame")


@app.websocket("/ws/traffic")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Tetap terbuka dan menunggu pesan (opsional jika client mau kirim ping)
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        print("Client disconnected")
