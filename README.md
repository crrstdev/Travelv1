# Sahabat Holiday — Website Statis Rental Mobil Malang Kota

Website resmi **Sahabat Holiday** (`https://sahabatholiday.com`) yang beroperasi di Malang Kota, Jawa Timur dalam format **static site** (React + TypeScript + Vite) tanpa ketergantungan database.

## Fitur Utama
- **Landing Page Modern**: Desain responsif dengan palet resmi Sahabat Holiday (`#008B72`, `#FFA500`, `#FFFFFF`, `#20252B`), form pencarian armada, kategori kendaraan (`Toyota Avanza`, `Toyota Innova Reborn`, `Toyota Hiace`, `Isuzu Elf Long`), galeri & detail kendaraan (`/armada/:slug`), testimoni, serta peta interaktif OpenStreetMap Malang Kota.
- **Form Booking & Integrasi WhatsApp**: Validasi tanggal mulai/selesai, perhitungan durasi otomatis, serta URL WhatsApp ke `6282343717712` menggunakan `encodeURIComponent`.
- **Data Statis Terpusat**: Seluruh data armada, harga, testimoni, lokasi, dan pengaturan SEO dikelola langsung melalui file `/src/data/staticRentalData.ts`.
- **SEO Statis**: Meta tags, Open Graph, Schema.org (`CarRental` & `LocalBusiness`), `public/sitemap.xml`, dan `public/robots.txt`.

## Pengembangan & Build Statis
1. Install dependensi:
   ```bash
   npm install
   ```
2. Jalankan mode pengembangan (`http://localhost:3000`):
   ```bash
   npm run dev
   ```
3. Build file statis ke folder `dist/`:
   ```bash
   npm run build
   ```
   Seluruh file hasil build di `dist/` siap diunggah ke static hosting, CDN, atau Nginx (`deploy/nginx-sahabatholiday.conf`).
