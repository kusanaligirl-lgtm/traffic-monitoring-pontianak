import cv2
import yt_dlp
import math
from ultralytics import YOLO
from collections import defaultdict
import time

class YOLOVisionEngine:
    def __init__(self):
        # Load YOLOv8 model (small or nano for speed)
        # Nano model is the fastest
        self.model = YOLO("yolov8n.pt") 
        # Classes for vehicles in COCO dataset:
        # 2: car, 3: motorcycle, 5: bus, 7: truck
        self.vehicle_classes = [2, 3, 5, 7]
        
        # Track history: {track_id: [(x, y, time), ...]}
        self.track_history = defaultdict(list)
        
        # Thresholds
        self.DISTANCE_THRESHOLD = 20 # pixels to be considered "moved"
        self.TIME_WINDOW = 3.0 # seconds to keep track history
        
    def get_youtube_stream_url(self, youtube_url):
        ydl_opts = {
            'format': 'best[ext=mp4]/best',
            'quiet': True,
            'no_warnings': True,
        }
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(youtube_url, download=False)
                return info['url']
        except Exception as e:
            print(f"Error fetching stream for {youtube_url}: {e}")
            return None

    def calculate_distance(self, p1, p2):
        return math.hypot(p2[0] - p1[0], p2[1] - p1[1])

    def generate_frames(self, youtube_url):
        print(f"Mencoba membuka stream dari: {youtube_url}")
        stream_url = self.get_youtube_stream_url(youtube_url)
        
        is_fallback = False
        if not stream_url:
            print("Gagal mengakses YouTube (diblokir). Menggunakan video traffic dummy sebagai fallback...")
            stream_url = "https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/person-bicycle-car-detection.mp4"
            is_fallback = True

        cap = cv2.VideoCapture(stream_url)
        
        if not cap.isOpened():
            print("Error opening video stream")
            yield b''
            return

        # Tidak perlu skip frame jika kita bisa membuat YOLO berjalan lebih cepat
        frame_skip = 1 
        frame_count = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                if is_fallback:
                    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                    continue
                else:
                    break
                
            frame_count += 1
            if frame_count % frame_skip != 0:
                continue

            current_time = time.time()
            
            # Resize frame tampilan agar resolusi pas di frontend
            frame = cv2.resize(frame, (640, 360))
            
            # OPTIMASI: Jalankan YOLO dengan imgsz=320 (resolusi rendah) agar sangat cepat di CPU
            # classes=self.vehicle_classes untuk hanya mendeteksi kendaraan
            results = self.model.track(frame, persist=True, classes=self.vehicle_classes, verbose=False, imgsz=320)
            
            stopped_vehicles_count = 0
            
            if results and len(results) > 0 and results[0].boxes is not None and results[0].boxes.id is not None:
                boxes = results[0].boxes.xyxy.cpu().numpy()
                track_ids = results[0].boxes.id.int().cpu().tolist()
                
                for box, track_id in zip(boxes, track_ids):
                    x1, y1, x2, y2 = box
                    center_x = (x1 + x2) / 2
                    center_y = (y1 + y2) / 2
                    
                    # Simpan history posisi
                    self.track_history[track_id].append((center_x, center_y, current_time))
                    
                    # Hapus history yang lebih tua dari TIME_WINDOW
                    self.track_history[track_id] = [p for p in self.track_history[track_id] 
                                                  if current_time - p[2] <= self.TIME_WINDOW]
                    
                    is_stopped = False
                    
                    # Cek apakah kendaraan ini diam
                    # Kita cek jarak titik awal vs titik akhir di memori history (minimal sudah tersimpan > 1 detik)
                    if len(self.track_history[track_id]) > 2:
                        first_point = self.track_history[track_id][0]
                        dist = self.calculate_distance((center_x, center_y), (first_point[0], first_point[1]))
                        time_diff = current_time - first_point[2]
                        
                        if dist < self.DISTANCE_THRESHOLD and time_diff >= 1.0:
                            is_stopped = True
                            stopped_vehicles_count += 1
                            
                    # Gambar kotak (merah untuk diam, hijau untuk jalan)
                    color = (0, 0, 255) if is_stopped else (0, 255, 0)
                    cv2.rectangle(frame, (int(x1), int(y1)), (int(x2), int(y2)), color, 2)
                    
                    label = f"ID:{track_id} {'STOP' if is_stopped else 'GO'}"
                    cv2.putText(frame, label, (int(x1), int(y1) - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.4, color, 1)
            
            # Gambar HUD jumlah antrean di pojok kiri atas
            cv2.putText(frame, f"KENDARAAN ANTRE: {stopped_vehicles_count}", (20, 30), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 165, 255), 2)
            
            status_text = "MACET" if stopped_vehicles_count >= 20 else "MODERATE" if stopped_vehicles_count >= 10 else "LANCAR"
            status_color = (0, 0, 255) if status_text == "MACET" else (0, 255, 255) if status_text == "MODERATE" else (0, 255, 0)
            cv2.putText(frame, f"STATUS: {status_text}", (20, 65), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, status_color, 2)

            # Konversi frame ke byte buffer (MJPEG format)
            ret, buffer = cv2.imencode('.jpg', frame)
            if not ret:
                continue
                
            frame_bytes = buffer.tobytes()
            
            # Yield untuk stream HTTP response
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

        cap.release()
