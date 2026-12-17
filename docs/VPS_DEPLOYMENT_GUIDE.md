# Panduan Deployment VPS & Konfigurasi Domain `sahabatholiday.com`

Dokumen ini menjelaskan langkah-langkah men-deploy aplikasi **Sahabat Holiday** ke VPS produksi (Ubuntu 22.04/24.04 LTS) dengan MySQL 8, PM2, Nginx, dan SSL HTTPS.

---

## 1. Persiapan Server VPS
Login ke VPS via SSH dan perbarui paket sistem:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx mysql-server certbot python3-certbot-nginx
```

Install Node.js 22 LTS:
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

---

## 2. Setup Database MySQL 8
Masuk ke MySQL shell dan buat database serta user khusus aplikasi:
```bash
sudo mysql
```
```sql
CREATE DATABASE sahabat_holiday CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sahabat_user'@'localhost' IDENTIFIED BY 'GANTI_PASSWORD_MYSQL_KUAT';
GRANT ALL PRIVILEGES ON sahabat_holiday.* TO 'sahabat_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Import skema 9 tabel dari `database/schema.sql`:
```bash
mysql -u sahabat_user -p sahabat_holiday < database/schema.sql
```

---

## 3. Deploy Kode & Build Aplikasi
Clone atau unggah source code ke `/var/www/sahabatholiday`, lalu pasang dependensi dan build frontend:
```bash
cd /var/www/sahabatholiday
npm ci
npm run build
```

Buat file `.env` dari `.env.example`:
```env
APP_URL="https://sahabatholiday.com"
PORT=3000
DB_DRIVER="mysql"
MYSQL_HOST="127.0.0.1"
MYSQL_PORT=3306
MYSQL_USER="sahabat_user"
MYSQL_PASSWORD="GANTI_PASSWORD_MYSQL_KUAT"
MYSQL_DATABASE="sahabat_holiday"
JWT_SECRET="GANTI_DENGAN_64_KARAKTER_ACAK_YANG_AMAN"
ADMIN_BOOTSTRAP_PASSWORD=""
UPLOAD_DIR="/var/www/sahabatholiday/uploads"
```
*Catatan: Jika `ADMIN_BOOTSTRAP_PASSWORD` dikosongkan, buka `https://sahabatholiday.com/admin` pertama kali untuk membuat akun Superadmin.*

Jalankan server produksi menggunakan PM2:
```bash
pm2 start "npm run start" --name sahabat-holiday
pm2 save
pm2 startup
```

---

## 4. Konfigurasi DNS Domain `sahabatholiday.com`
Di panel DNS registrar domain Anda, tambahkan record berikut menuju IP publik VPS:
- `A` record `@` -> `<IP_PUBLIK_VPS>`
- `A` record `www` -> `<IP_PUBLIK_VPS>`

---

## 5. Konfigurasi Nginx Reverse Proxy & HTTPS SSL
Buat file `/etc/nginx/sites-available/sahabatholiday.com`:
```nginx
server {
    listen 80;
    server_name sahabatholiday.com www.sahabatholiday.com;

    client_max_body_size 30M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Aktifkan konfigurasi dan pasang sertifikat SSL Let's Encrypt:
```bash
sudo ln -s /etc/nginx/sites-available/sahabatholiday.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d sahabatholiday.com -d www.sahabatholiday.com
```

Setelah sertifikat aktif, website dapat diakses aman melalui `https://sahabatholiday.com`.
