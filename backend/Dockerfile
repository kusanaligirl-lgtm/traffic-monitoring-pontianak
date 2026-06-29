FROM python:3.12-slim

# Set working directory di dalam container
WORKDIR /app

# Install dependensi sistem yang dibutuhkan OpenCV dan YOLOv8
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy file requirements terlebih dahulu untuk caching
COPY requirements.txt .

# Install paket Python
RUN pip install --no-cache-dir -r requirements.txt

# Copy seluruh file backend ke dalam container
COPY . .

# Beritahu Docker port yang digunakan aplikasi
EXPOSE 8000

# Perintah untuk menyalakan server FastAPI
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
