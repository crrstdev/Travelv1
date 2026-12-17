# Sahabat Holiday — Website & Sistem Manajemen Rental Mobil Malang Kota

Website resmi dan sistem manajemen rental mobil **Sahabat Holiday** (`https://sahabatholiday.com`) yang beroperasi di Malang Kota, Jawa Timur.

## Fitur Utama
- **Landing Page Modern**: Desain responsif dengan warna resmi Sahabat Holiday (`#008B72`, `#FFA500`, `#FFFFFF`, `#20252B`), form pencarian armada, daftar kategori kendaraan (Toyota Avanza, Toyota Innova Reborn, Toyota Hiace, Isuzu Elf Long), galeri foto, testimoni, serta peta interaktif OpenStreetMap Malang Kota.
- **Sistem Booking & Integrasi WhatsApp**: Validasi tanggal mulai/selesai, deteksi bentrok jadwal terkonfirmasi, perhitungan durasi & estimasi biaya otomatis sesuai tarif resmi admin, serta URL WhatsApp otomatis ke `6282343717712` menggunakan `encodeURIComponent`. Status booking tetap *Menunggu Konfirmasi* hingga disetujui admin.
- **Dashboard Admin (`/admin`)**:
  - Autentikasi bcrypt + JWT dengan role `superadmin` dan `admin` + rate limiter login.
  - Statistik operasional & laporan pemesanan (ekspor CSV).
  - Manajemen armada (CRUD kendaraan + upload banyak foto dengan validasi magic bytes).
  - Manajemen tarif kendaraan (dengan sopir, lepas kunci, overtime).
  - Manajemen booking (konfirmasi, tolak, selesaikan, pencegahan bentrok jadwal) & kalender ketersediaan armada.
  - Data pelanggan, manajemen testimoni, pengaturan WhatsApp, alamat kantor Malang Kota, dan SEO.
- **SEO**: Meta tags, Open Graph, Schema.org (`CarRental` & `LocalBusiness`), `/sitemap.xml`, `/robots.txt`, serta URL armada `/armada/:slug`.

## Instalasi Lokal
1. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Jalankan unit test logika booking:
   ```bash
   npx --yes tsx --test src/utils/bookingLogic.test.ts
   ```
4. Jalankan server pengembangan (mode SQLite lokal default):
   ```bash
   npm run dev
   ```
   Akses website di `http://localhost:3000` dan portal admin di `http://localhost:3000/admin`.

## Database Produksi MySQL
Skema lengkap 9 tabel (`users`, `vehicles`, `vehicle_images`, `vehicle_prices`, `customers`, `bookings`, `testimonials`, `settings`, `admin_logs`) tersedia di `database/schema.sql`.
Lihat panduan lengkap setup VPS dan domain di `docs/VPS_DEPLOYMENT_GUIDE.md`.
