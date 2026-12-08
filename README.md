# Sistem Reservasi Hotel & Homestay (`Hotel-HomestayReservation`)

Aplikasi web manajemen reservasi hotel dan homestay berbasis monorepo yang memisahkan antarmuka **Pelanggan**, dashboard **Pengelola**, serta **REST API Backend**. Proyek ini dikembangkan sebagai tugas kelompok mata kuliah **Pengembangan Aplikasi Web (PAW)**.

---

## Tech Stack

| Layer | Teknologi | Port Lokal |
| :--- | :--- | :--- |
| **Frontend Pelanggan** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons | `5173` |
| **Frontend Pengelola** | React 18, JavaScript, Vite, Tailwind CSS v3 | `5174` |
| **Backend API** | Laravel 13, PHP 8.5+, Laravel Sanctum | `8000` |
| **Database** | MariaDB 10.11 | `3306` |
| **Infrastruktur & Proxy** | Docker Compose, Caddy (Production Reverse Proxy & HTTPS) | `80` / `443` |

---

## Pembagian Peran Tim

| Anggota | Role | Fokus Pengerjaan |
| :--- | :--- | :--- |
| **Faza** | Frontend Pelanggan | UI pencarian kamar, detail kamar, checkout/pembayaran simulasi, riwayat booking, dan autentikasi pelanggan (`/frontend/pelanggan`). |
| **Rafa** | Frontend Pengelola | Dashboard operasional, manajemen tipe kamar, kamar, fasilitas, kalender ketersediaan 7 hari, kelola reservasi, dan log pembayaran (`/frontend/pengelola`). |
| **Alghi** | Backend Auth & Master | Autentikasi berbasis Sanctum, manajemen role (`pelanggan`/`pengelola`), serta API CRUD master data (`users`, `room_types`, `rooms`, `facilities`). |
| **Hafizh** | Backend Transaksi | API proses reservasi, validasi anti-*double booking*, kalkulasi biaya, simulasi pembayaran, *payment deadline*, dan riwayat status reservasi. |
| **Diva** | Database | Perancangan ERD final, migrasi skema tabel, seeder data awal, relasi *foreign key*, dan optimasi query ketersediaan kamar. |
| **Fathan** | DevOps & Dokumentasi | Arsitektur monorepo GitHub, Docker Compose, konfigurasi reverse proxy & SSL VPS (Caddy), kontrak dokumentasi, serta skenario pengujian sistem. |

---

## Struktur Direktori

    Hotel-HomestayReservation/
    ├── backend/                  # REST API & logika bisnis (Laravel 13 + Sanctum)
    ├── frontend/
    │   ├── pelanggan/            # Aplikasi web untuk tamu/pelanggan (React + TS)
    │   └── pengelola/            # Panel admin untuk staf/pengelola (React + JS)
    ├── docs/
    │   ├── erd-contract.md       # Kontrak mapping field Frontend ke 8 tabel ERD
    │   └── testing.md            # Skenario dan checklist Black-Box Testing
    ├── Caddyfile                 # Konfigurasi reverse proxy & HTTPS produksi
    ├── compose.yaml              # Orkestrasi container environment development
    ├── compose.prod.yaml         # Orkestrasi container environment produksi (VPS)
    ├── .env.example              # Template variabel environment root
    └── README.md                 # Dokumentasi utama proyek

---

## Panduan Menjalankan Lokal

### Opsi A: Menggunakan Docker Compose (Direkomendasikan untuk Backend & DB)
Pastikan Docker Desktop / Docker Engine sudah berjalan:

    # 1. Salin konfigurasi environment
    cp .env.example .env
    cp backend/.env.example backend/.env

    # 2. Jalankan seluruh container (MariaDB, Laravel, FE Pelanggan, FE Pengelola)
    docker compose up -d

    # 3. Generate key & jalankan migrasi + seeder database
    docker compose exec backend php artisan key:generate
    docker compose exec backend php artisan migrate --seed

### Opsi B: Menjalankan Secara Manual Tanpa Docker (Hemat RAM)
Cocok untuk pengerjaan Frontend atau jika PHP/Composer dan MariaDB sudah terpasang lokal:

1. **Backend (`/backend`):**

       cd backend
       cp .env.example .env
       # Sesuaikan DB_HOST=127.0.0.1 di backend/.env jika memakai MariaDB/MySQL lokal
       composer install
       php artisan key:generate
       php artisan migrate --seed
       php artisan serve --port=8000

2. **Frontend Pelanggan (`/frontend/pelanggan`):**

       cd frontend/pelanggan
       npm install
       npm run dev

3. **Frontend Pengelola (`/frontend/pengelola`):**

       cd frontend/pengelola
       npm install
       npm run dev

---

## Aturan Git & Kolaborasi

1. **`main`**: Branch stabil siap produksi/presentasi. Dilarang *direct push* ke `main`.
2. **`dev`**: Branch integrasi utama tim. Seluruh fitur digabung ke `dev` terlebih dahulu.
3. **Branch Fitur**: Setiap anggota bekerja pada branch masing-masing yang dibuat dari `dev` terbaru (contoh: `feat/db-migrations`, `feat/be-auth-master`, `feat/be-transaksi`, `feat/pelanggan-api`, `feat/pengelola-api`), lalu mengajukan **Pull Request (PR)** ke `dev`.
4. **Kebersihan Repository**: Dilarang melakukan commit terhadap file `.env`, `node_modules/`, `vendor/`, maupun hasil build (`dist/`).
