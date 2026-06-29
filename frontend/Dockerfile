FROM node:20-alpine

# Set working directory di dalam container
WORKDIR /app

# Copy package.json dan jalankan instalasi
COPY package.json package-lock.json* ./
RUN npm install

# Copy seluruh file frontend
COPY . .

# Beritahu Docker port yang digunakan aplikasi Vite
EXPOSE 5173

# Jalankan Vite server agar bisa diakses dari luar container (0.0.0.0)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
