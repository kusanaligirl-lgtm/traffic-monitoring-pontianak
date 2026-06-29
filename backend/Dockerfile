FROM python:3.12-slim

# Set working directory di dalam container
WORKDIR /app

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
