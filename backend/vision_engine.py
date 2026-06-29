import asyncio
import random
from sqlalchemy.orm import Session
from models import Intersection, TrafficLog

# Threshold kemacetan (Jumlah kendaraan per menit mock)
THRESHOLD_MACET = 40
THRESHOLD_MODERATE = 25

async def mock_vision_processing(db: Session, websocket_manager):
    """
    Mock fungsi yang mensimulasikan pemrosesan YOLO OpenCV untuk menghitung penumpukan kendaraan diam/antre di area ROI lampu merah.
    """
    # Reset/sinkronisasi data CCTV ke area Pontianak
    existing = db.query(Intersection).all()
    # Jika data lama masih ada (misal dummy semarang), bersihkan untuk diganti ke Pontianak
    if not existing or any("CCTV-PNK" not in item.id for item in existing):
        print("Menginisialisasi data CCTV Kota Pontianak...")
        db.query(TrafficLog).delete()
        db.query(Intersection).delete()
        db.commit()

        dummy_data = [
            Intersection(
                id="CCTV-PNK-001", 
                name="Simpang Tanjung Raya", 
                latitude=-0.0289, 
                longitude=109.3524, 
                stream_url="https://www.youtube.com/embed/CHBBmGmbTOM?autoplay=1&mute=1"
            ),
            Intersection(
                id="CCTV-PNK-002", 
                name="Simpang Flamboyan", 
                latitude=-0.0385, 
                longitude=109.3408, 
                stream_url="https://www.youtube.com/embed/5VboeBEQlqM?autoplay=1&mute=1"
            ),
            Intersection(
                id="CCTV-PNK-003", 
                name="Simpang Pattimura", 
                latitude=-0.0328, 
                longitude=109.3365, 
                stream_url="https://www.youtube.com/embed/dt8hVdiXYko?autoplay=1&mute=1"
            )
        ]
        db.add_all(dummy_data)
        db.commit()
        intersections = dummy_data
        print("CCTV Pontianak berhasil didaftarkan!")
    else:
        intersections = existing

    print("Vision Engine Pontianak Started...")
    while True:
        # Simulasi pemrosesan frame setiap 5 detik
        await asyncio.sleep(5)
        
        updates = []
        for cctv in intersections:
            # Menggunakan jam WIB (UTC+7) untuk mendeteksi waktu malam Pontianak
            from datetime import datetime, timedelta, timezone
            wib_time = datetime.now(timezone.utc) + timedelta(hours=7)
            wib_hour = wib_time.hour
            
            # Jika malam hari (22:00 - 06:00 WIB), jumlah kendaraan sepi (0 - 4 unit)
            if wib_hour >= 22 or wib_hour < 6:
                vehicle_count = random.randint(0, 4)
            else:
                vehicle_count = random.randint(5, 45)
            
            if vehicle_count >= THRESHOLD_MACET:
                status = "MACET"
            elif vehicle_count >= THRESHOLD_MODERATE:
                status = "MODERATE"
            else:
                status = "NORMAL"

            log = TrafficLog(
                intersection_id=cctv.id,
                vehicle_count=vehicle_count,
                status=status,
                confidence=random.uniform(0.7, 0.99)
            )
            db.add(log)
            db.commit()
            db.refresh(log)

            updates.append({
                "cctv_id": cctv.id,
                "name": cctv.name,
                "stream_url": cctv.stream_url,
                "status": status,
                "vehicle_count": vehicle_count
            })
            
        print(f"Vision Engine processed frames. Broadcasting updates: {len(updates)}")
        await websocket_manager.broadcast({"type": "TRAFFIC_UPDATE", "data": updates})
