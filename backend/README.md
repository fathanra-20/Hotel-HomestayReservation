# Hotel Homestay Reservation — Backend API

Backend Laravel 13 (API, Laravel Sanctum) untuk manajemen master data kamar, tipe kamar, dan fasilitas, dengan autentikasi dan pembagian hak akses. Frontend gabungan ada di `frontend/` (satu aplikasi Vite: area pelanggan di `/`, panel pengelola di `/admin/*`); backend melayaninya lewat JSON API.

Fitur prioritas: Login → Hashing → Hak akses → CRUD Kamar → CRUD Tipe Kamar → CRUD Fasilitas.

## Persyaratan

- PHP >= 8.3 (ekstensi `mbstring, xml, curl, zip, pdo_mysql, bcmath, gd, intl, fileinfo`)
- Composer 2
- MySQL / MariaDB

## Instalasi lokal (< 10 langkah)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# edit .env: DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD, kredensial admin
php artisan migrate --fresh --seed
php artisan storage:link
php artisan serve
```

Buka `http://localhost:8000`. API tersedia di `http://localhost:8000/api`.

> Pada repo ini tersedia `compose.yaml` di root untuk menjalankan MariaDB + frontend dev. Jika memakai container, set `DB_HOST=127.0.0.1` dan `DB_PORT=3307` (port yang dipetakan) atau sesuaikan dengan setup Anda.

## Akun default (dari seeder)

| Role | Email | Password |
|---|---|---|
| admin | `admin@example.com` | `password` |
| receptionist | `receptionist@example.com` | `password` |
| customer | `customer@example.com` | `password` |

Ganti melalui variabel `ADMIN_*`, `RECEPTIONIST_*`, `CUSTOMER_*` di `.env` sebelum deploy.

## Hak akses

- `admin`: semua CRUD master data.
- `receptionist`: lihat master data.
- `customer`: lihat master data.
- Tanpa login: `401`. Role tidak berhak: `403`.

## Endpoint utama

```
POST   /api/login         POST /api/register      POST /api/logout      GET /api/me
GET    /api/kamar         GET  /api/kamar/{id}    POST /api/kamar       PUT/PATCH/DELETE /api/kamar/{id}
GET    /api/tipe-kamar    GET  /api/tipe-kamar/{id}  ...
GET    /api/fasilitas     GET  /api/fasilitas/{id}   ...
```

Dokumentasi lengkap ada di folder [`docs/`](docs/):

- [`docs/CLICK_FLOW.md`](docs/CLICK_FLOW.md) — alur klik frontend → API
- [`docs/ROUTES.md`](docs/ROUTES.md) — daftar route + middleware
- [`docs/DATABASE.md`](docs/DATABASE.md) — tabel, kolom, relasi
- [`docs/FRONTEND_MERGE.md`](docs/FRONTEND_MERGE.md) — penggabungan frontend jadi satu aplikasi
- [`docs/DEPLOY.md`](docs/DEPLOY.md) — deploy VPS / Docker
- [`docs/HANDOVER.md`](docs/HANDOVER.md) — status & asumsi

## Testing

```bash
php artisan test
```

Test memakai database terpisah (`hotel_reservation_test`) sesuai `phpunit.xml`.

## Deploy

Lihat [`docs/DEPLOY.md`](docs/DEPLOY.md). Tersedia `Dockerfile`, `docker-compose.yml`, dan `deploy.sh`.

## Struktur singkat

```
app/Http/Controllers/     controller tipis per fitur
app/Http/Requests/        validasi (FormRequest)
app/Http/Resources/       bentuk respons (JsonResource)
app/Http/Middleware/      middleware role
app/Models/               User, TipeKamar, Kamar, Fasilitas
database/migrations/      skema
database/seeders/         akun + master data
routes/api.php            endpoint JSON
docs/                     dokumentasi handover
```
