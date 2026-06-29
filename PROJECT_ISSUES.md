# 🚀 Daftar Issue & Spesifikasi Tugas (GitHub Issues Template)
## Project: Smart Traffic Monitoring & Alternative Route Recommendation System

Dokumen ini berisi rincian **GitHub Issues** yang dirancang khusus agar dapat dikerjakan secara modular oleh **Junior Programmer** atau **AI Sub-Agent**. Setiap issue dilengkapi dengan deskripsi, *acceptance criteria* (kriteria selesai), serta rekomendasi teknologi.

---

## 📌 EPIC 1: Computer Vision & Traffic Detection Engine

### 🟢 Issue 1.1: Deteksi dan Penghitungan Penumpukan Kendaraan Diam di Area ROI (Queue Accumulation)
* **Assignee:** Junior AI/Python Developer
* **Difficulty:** Medium
* **Labels:** `enhancement`, `computer-vision`, `python`

#### 📝 Deskripsi
Membuat modul Python berbasis OpenCV dan YOLO (You Only Look Once) untuk mendeteksi serta menghitung jumlah kendaraan yang **berhenti / menumpuk (diam)** dalam area antrean ROI (*Region of Interest*) lampu merah. Kemacetan tidak diukur dari kendaraan melintas, melainkan dari penumpukan fisik kendaraan yang berhenti antre.

#### ✅ Kriteria Selesai (Acceptance Criteria)
- [ ] Menggunakan YOLOv8 / YOLOv11 (`ultralytics`) standar untuk mendeteksi kendaraan umum (`car`, `motorcycle`, `bus`, `truck`). Deteksi tidak perlu terlalu detail, cukup mengenali keberadaan objek kendaraan dan bounding box-nya.
- [ ] Menerapkan polygon ROI (*Region of Interest*) yang mencakup zona antrean lampu merah.
- [ ] Menerapkan estimasi *motion/speed tracking* (atau mengukur durasi koordinat bounding box yang konstan) untuk mendeteksi kendaraan yang sedang **berhenti / diam** di dalam ROI.
- [ ] Menyediakan modul fungsi yang menghitung total kendaraan diam (*queue count*) di area ROI per interval waktu.
- [ ] Menghasilkan log koordinat bounding box kendaraan antre dan tingkat okupansi area ROI.

---

### 🟢 Issue 1.2: Logika Klasifikasi Status Lalu Lintas Berdasarkan Penumpukan Antrean
* **Assignee:** Junior Backend / Data Engineer
* **Difficulty:** Low
* **Labels:** `enhancement`, `logic`, `python`

#### 📝 Deskripsi
Membuat modul logika bisnis untuk mengklasifikasikan kondisi lalu lintas pada persimpangan lampu merah berdasarkan jumlah kendaraan yang menumpuk/diam di area ROI.

#### ✅ Kriteria Selesai (Acceptance Criteria)
- [ ] Menentukan threshold/ambang batas penumpukan kendaraan di area ROI:
  - **Lancar (Normal):** Penumpukan kendaraan diam < 25 unit (area ROI longgar).
  - **Sedang (Moderate):** Penumpukan kendaraan diam 25 - 40 unit.
  - **Macet (Congested):** Penumpukan kendaraan diam > 40 unit (antrean kendaraan menumpuk padat).
- [ ] Mengkonfigurasi file konfigurasi (`config.json` atau `.env`) agar threshold per lokasi CCTV dapat disesuaikan secara dinamis.
- [ ] Mengirimkan nilai status (`NORMAL` / `MODERATE` / `MACET`) beserta data jumlah kendaraan antre ke database / REST API secara real-time.

---

## 📌 EPIC 2: Backend API & Database Service Layer

### 🔵 Issue 2.1: Perancangan Skema Database (Traffic Data & Routes)
* **Assignee:** Junior Backend Developer
* **Difficulty:** Low - Medium
* **Labels:** `database`, `postgresql`, `sqlite`

#### 📝 Deskripsi
Merancang database untuk menyimpan informasi titik CCTV, status lalu lintas real-time, riwayat kepadatan, serta pemetaan rute jalan dan jalur alternatif.

#### ✅ Kriteria Selesai (Acceptance Criteria)
- [ ] Membuat tabel database (menggunakan PostgreSQL / SQLite / MongoDB):
  - `intersections` / `cctv_nodes`: ID, nama jalan/persimpangan, koordinat (lat, long), URL stream RTSP/HLS.
  - `traffic_logs`: ID, cctv_id, timestamp, vehicle_count, status (`NORMAL`/`MACET`), confidence.
  - `road_segments`: ID, source_node_id, target_node_id, distance_km, current_status.
- [ ] Menyediakan skrip migrasi database / ORM (misal: SQLAlchemy / Prisma / TypeORM).
- [ ] Menyiapkan dummy data awal untuk testing minimal 5 persimpangan jalan utama dan alternatifnya.

---

### 🔵 Issue 2.2: Pengembangan REST API & Real-Time WebSocket Endpoint
* **Assignee:** Junior Backend Developer
* **Difficulty:** Medium
* **Labels:** `backend`, `fastapi`, `nodejs`, `api`

#### 📝 Deskripsi
Membangun REST API dan WebSocket server (menggunakan FastAPI Python atau Node.js Express/NestJS) untuk menyajikan data lalu lintas ke aplikasi web frontend secara real-time.

#### ✅ Kriteria Selesai (Acceptance Criteria)
- [ ] Endpoint `GET /api/v1/traffic/status`: Mengembalikan daftar seluruh titik persimpangan beserta status lalu lintas terkini (`NORMAL` / `MACET`).
- [ ] Endpoint `GET /api/v1/traffic/history/{cctv_id}`: Mengembalikan data histori statistik kepadatan lalu lintas 24 jam terakhir.
- [ ] Endpoint `WS /ws/traffic`: WebSocket connection untuk push notifikasi perubahan status lalu lintas secara real-time saat terjadi kemacetan.
- [ ] Lengkapi dokumen API menggunakan Swagger / OpenAPI.

---

## 📌 EPIC 3: Interactive Web Frontend Application

### 🟡 Issue 3.1: Web Dashboard & Peta Interaktif Kepadatan Lalu Lintas
* **Assignee:** Junior Frontend Developer
* **Difficulty:** Medium
* **Labels:** `frontend`, `react`, `leaflet`, `ui/ux`

#### 📝 Deskripsi
Membuat antarmuka web modern dengan tampilan peta interaktif (menggunakan Leaflet.js / Mapbox) yang menampilkan marker status warna pada setiap lampu merah/persimpangan.

#### ✅ Kriteria Selesai (Acceptance Criteria)
- [ ] Mengintegrasikan peta interaktif (OpenStreetMap via Leaflet / Mapbox GL JS).
- [ ] Menampilkan marker pada koordinat persimpangan:
  - 🟢 **Warna Hijau:** Jalanan Normal / Lancar.
  - 🔴 **Warna Merah:** Jalanan Macet.
- [ ] Membuat komponen sidebar untuk menampilkan daftar persimpangan dan ringkasan status lalu lintas kota.
- [ ] Implementasi polling atau WebSocket listener untuk memperbarui warna marker secara otomatis tanpa reload halaman.
- [ ] Menggunakan desain antarmuka yang responsif dan modern (Glassmorphism / Dark Mode).

---

### 🟡 Issue 3.2: Modal Pop-up Live Stream CCTV & Live Counter Overlay
* **Assignee:** Junior Frontend Developer
* **Difficulty:** Low - Medium
* **Labels:** `frontend`, `video`, `ui`

#### 📝 Deskripsi
Membuat komponen modal yang muncul ketika user mengklik salah satu marker di peta, untuk menampilkan video live stream CCTV serta jumlah kendaraan secara real-time.

#### ✅ Kriteria Selesai (Acceptance Criteria)
- [ ] Komponen modal UI dengan pemutar video (video player HLS / MP4 stream).
- [ ] Tampilan overlay informasi di atas video: Nama Persimpangan, Status (`MACET`/`NORMAL`), Jumlah Kendaraan terdeteksi.
- [ ] Tombol untuk menutup modal atau menyegarkan (*refresh*) stream.

---

## 📌 EPIC 4: Sistem Rekomendasi Rute Alternatif

### 🟣 Issue 4.1: Fitur Pemilihan Rute Alternatif (Avoid Congested Roads)
* **Assignee:** Junior Fullstack / Frontend Developer
* **Difficulty:** High
* **Labels:** `routing`, `algorithm`, `fullstack`

#### 📝 Deskripsi
Membuat fitur pencarian rute di mana user dapat menentukan titik asal (Origin) dan tujuan (Destination). Jika rute utama melewati persimpangan yang terdeteksi **MACET**, sistem secara otomatis merekomendasikan rute alternatif yang **NORMAL**.

#### ✅ Kriteria Selesai (Acceptance Criteria)
- [ ] Form input lokasi asal & tujuan (dengan fitur autocomplete alamat / koordinat).
- [ ] Mengintegrasikan engine routing (misal: OSRM / GraphHopper / Google Maps Direction API).
- [ ] Algoritma penyesuaian bobot (*weight penalty*): Mengubah bobot (*cost*) segmen jalan yang berstatus `MACET` menjadi lebih tinggi agar algoritma pencarian rute (Dijkstra / A*) memilih jalan alternatif yang lancar.
- [ ] Menampilkan visualisasi rute utama (warna merah/putus-putus jika macet) vs rute alternatif (warna hijau terang) di atas peta interaktif.
- [ ] Menampilkan estimasi waktu tempuh (ETA) dan jarak untuk rute alternatif.

---

## 🏗️ Petunjuk Pelaksanaan untuk Developer / Model AI

1. **Alur Pengerjaan (Workflow):**
   - Awali dengan menyelesaikan **Epic 1 (Computer Vision)** dan **Epic 2 (Database & API)** secara paralel atau berurutan.
   - Setelah API siap, lanjutkan ke **Epic 3 (Frontend)**.
   - Selesaikan **Epic 4 (Rekomendasi Rute)** sebagai fitur utama final.
2. **Standard Kode:**
   - Gunakan format PEP8 untuk Python, dan ESLint/Prettier untuk TypeScript/JavaScript.
   - Buat Git branch terpisah untuk setiap issue (contoh: `feature/issue-1.1-vehicle-counting`).
