# HANDOVER — Status Pengerjaan Backend

## Ringkasan

Backend Laravel (API, Sanctum token) untuk fitur prioritas README Bagian 0:
Login → Hashing → Hak akses → CRUD Kamar → CRUD Tipe Kamar → CRUD Fasilitas.

Frontend **tidak diubah**. Integrasi frontend ke API belum dilakukan (masih mock `localStorage`).

## Sudah selesai

- Setup Laravel 13 + Sanctum.
- Migrasi & model: `users` (role + phone), `tipe_kamar`, `kamar`, `fasilitas`, pivot `fasilitas_kamar`, pivot `fasilitas_tipe_kamar`.
- Seeder: 3 akun (admin, receptionist, customer) + 4 tipe kamar, 9 fasilitas, 8 kamar (data mengikuti demo frontend). Password di-hash.
- Auth: `POST /api/login`, `POST /api/register`, `POST /api/logout`, `GET /api/me`.
- Hashing: cast `'password' => 'hashed'`, seeder pakai `Hash::make`, login pakai `Hash::check`, upgrade otomatis via `Hash::needsRehash`. Password & token tidak diekspos di resource/log.
- Rate limit login (`throttle:login`, default 5/menit/email+IP).
- Role: `admin`, `receptionist`, `customer`.
  - Baca master data: semua role login.
  - Tulis master data: hanya `admin`.
  - Middleware `role` mengembalikan `403`; tanpa token `401`.
- CRUD Kamar/Tipe Kamar/Fasilitas lengkap dengan:
  - FormRequest (validasi + pesan bahasa Indonesia),
  - JsonResource (respons konsisten + alias field FE),
  - pagination + search/filter,
  - penghapusan aman (pivot & relasi),
  - `409` saat hapus tipe yang masih dipakai.
- Envelope respons seragam `{ success, message, data, meta? }`; error validasi `422` dengan `errors` per field.
- 34 feature test lulus (auth, rate limit, hashing, role, CRUD, pivot).
- Dokumentasi: `CLICK_FLOW.md`, `DATABASE.md`, `ROUTES.md`, `FRONTEND_MERGE.md`, `DEPLOY.md`.
- `deploy.sh`, `Dockerfile`, `docker-compose.yml`, `docker/nginx`.

## Belum dikerjakan (di luar lingkup fase ini)

- Integrasi frontend (mengganti `hw:*`/localStorage ke API).
- Reservasi, pembayaran, laporan, notifikasi email (README: di luar lingkup).
- Refresh/expiry token, reset password, verifikasi email.
- UI login panel pengelola (saat ini route `/login` dialihkan ke `/`).
- Upload gambar lanjutan (backend menerima URL/base64; untuk file upload gunakan multipart — sudah didukung via `Storage`, perlu uji end-to-end).

## Akun default (dari seeder, ubah sebelum deploy)

| Role | Email | Password |
|---|---|---|
| admin | `admin@example.com` | `password` |
| receptionist | `receptionist@example.com` | `password` |
| customer | `customer@example.com` | `password` |

Kredensial dapat diubah lewat variabel `ADMIN_*`, `RECEPTIONIST_*`, `CUSTOMER_*` di `.env`.

## Asumsi yang diambil

1. **Role**: dipakai `admin`, `receptionist`, `customer` (mengikuti `frontend/src/pelanggan/types/index.ts`), bukan `admin/staff` generik di README.
2. **Nama tabel/kolom**: mengikuti "Rancangan data" README (`tipe_kamar`, `kamar`, `fasilitas`) dengan nama kolom Indonesia.
3. **Pivot fasilitas**: README menyatakan fasilitas menempel ke **kamar** (`fasilitas_kamar`). Frontend menempelkan fasilitas ke **tipe kamar**, sehingga ditambahkan pivot `fasilitas_tipe_kamar` agar keduanya terpenuhi.
4. **Status kamar**: `Aktif` / `Maintenance` (nilai UI frontend).
5. **API-first**: tidak mengonversi frontend React ke Blade (lihat `FRONTEND_MERGE.md`).
6. **Gambar**: disimpan sebagai URL/path/base64 pada kolom `TEXT`; file upload juga didukung via `Storage`.

## Hal yang perlu hati-hati

- `APP_KEY` wajib di-set; jangan commit `.env`.
- Ganti password seeder & `APP_DEBUG=false` di production.
- Token Sanctum disimpan di klien (localStorage/session) — gunakan HTTPS.
- Rate limit login memakai cache; pada multi-server gunakan cache bersama (Redis/DB).
- ID masih BIGINT internal (belum ada kode publik `booking_code`).

## Cara lanjut (integrasi FE)

1. Tambah API client + interceptor Bearer token di tiap FE.
2. Ganti isi `frontend/src/pengelola/services/*Service.js` dengan panggilan HTTP (bentuk field sudah kompatibel/alias).
3. Login nyata di `AuthContext` (pelanggan) dan panel pengelola.
4. Tambah state loading/error/401/403 di UI.
5. Uji ulang semua alur di `docs/CLICK_FLOW.md`.
