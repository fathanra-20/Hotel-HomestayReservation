# Hotel Homestay Reservation

Sistem reservasi hotel dan homestay berbasis web yang mengintegrasikan portal pemesanan **Pelanggan** dan dashboard operasional **Pengelola (Admin & Resepsionis)** dalam satu aplikasi frontend terpadu serta REST API backend berbasis Laravel.

---

## Fitur Utama

### 1. Portal Pelanggan (`/`)
* **Eksplorasi & Detail Kamar:** Penjelajahan daftar kamar tersedia (`/rooms`) beserta informasi spesifikasi, harga, galeri gambar, dan fasilitas pada halaman detail (`/rooms/:id`).
* **Alur Pemesanan & Checkout:** Pemilihan jadwal menginap, ringkasan biaya, hingga konfirmasi pemesanan (`/checkout`).
* **Riwayat Reservasi:** Pemantauan status pemesanan aktif maupun riwayat transaksi pelanggan (`/bookings`).
* **Autentikasi Pelanggan:** Halaman login dan registrasi akun pelanggan (`/auth`).

### 2. Dashboard Pengelola (`/admin/*`)
* **Ringkasan Operasional:** Dashboard utama (`/admin`) dengan akses cepat ke seluruh modul manajemen properti.
* **Manajemen Master Data:** Pengelolaan penuh untuk kategori **Tipe Kamar** (`/admin/tipe-kamar`), unit **Kamar** (`/admin/kamar`), dan daftar **Fasilitas** (`/admin/fasilitas`).
* **Operasional Reservasi & Pembayaran:** Pemantauan data **Reservasi** masuk (`/admin/reservasi`), verifikasi status **Pembayaran** (`/admin/pembayaran`), serta kontrol matriks **Ketersediaan** kamar (`/admin/ketersediaan`).

### 3. Backend REST API (`backend/`)
* **Autentikasi & Hak Akses Berbasis Peran:** Manajemen token menggunakan Laravel Sanctum (register, login dengan *rate-limiting*, logout, profil pengguna) yang diproteksi middleware peran (`admin`, `receptionist`, `customer`).
* **API Master Data & Relasi:** Endpoint CRUD terstruktur untuk `tipe_kamar`, `kamar`, dan `fasilitas` lengkap dengan relasi pivot (`fasilitas_kamar` dan `fasilitas_tipe_kamar`), validasi *FormRequest*, dan standarisasi *API Resource*.

---

## Struktur Source Code

```text
Hotel-HomestayReservation/
├── frontend/                          # Aplikasi Frontend Terpadu (Vite + React + Tailwind v3)
│   ├── public/
│   │   └── images/                    # Aset statis gambar kamar & tipe kamar
│   ├── src/
│   │   ├── pelanggan/                 # Modul UI, state/context, data, dan halaman pelanggan
│   │   │   ├── components/            # Komponen antarmuka pelanggan
│   │   │   ├── context/               # Manajemen state global pelanggan
│   │   │   ├── data/                  # Data katalog & mock storage
│   │   │   ├── pages/                 # Halaman utama, kamar, checkout, auth, bookings
│   │   │   └── types/                 # Definisi tipe data TypeScript
│   │   ├── pengelola/                 # Modul UI, layanan, dan halaman dashboard pengelola
│   │   │   ├── components/            # Komponen dashboard & tabel manajemen
│   │   │   ├── layouts/               # DashboardLayout dengan navigasi terprefiks /admin
│   │   │   ├── mock/                  # Data simulasi operasional
│   │   │   ├── pages/                 # Halaman dashboard, kamar, tipe kamar, fasilitas, dll.
│   │   │   └── services/              # Layer logika & pengelolaan data pengelola
│   │   ├── App.jsx                    # Konfigurasi routing gabungan (/ dan /admin/*) & provider
│   │   ├── index.css                  # Konfigurasi base Tailwind v3, tipografi, dan tema warna
│   │   └── main.jsx                   # Entry point tunggal aplikasi frontend
│   ├── tests/                         # Pengujian otomatis frontend & seed test
│   ├── tailwind.config.js             # Konfigurasi tema warna kustom (brand, dashboard, status)
│   └── vite.config.js                 # Konfigurasi bundler Vite 6
│
├── backend/                           # Backend REST API (Laravel 13 + Sanctum)
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/           # Controller Auth, Kamar, TipeKamar, dan Fasilitas
│   │   │   ├── Middleware/            # Middleware otorisasi berbasis role
│   │   │   ├── Requests/              # Validasi input FormRequest
│   │   │   └── Resources/             # Transformasi response JSON API
│   │   └── Models/                    # Model Eloquent (User, TipeKamar, Kamar, Fasilitas)
│   ├── database/
│   │   ├── migrations/                # Skema tabel & tabel pivot relasi fasilitas
│   │   └── seeders/                   # Seeder akun default (admin, receptionist, customer) & master data
│   ├── docs/                          # Dokumentasi teknis arsitektur, alur klik, database, dan rute
│   ├── routes/                        # Definisi endpoint API (api.php)
│   └── tests/                         # Pengujian otomatis PHPUnit (Feature & Unit tests)
│
└── compose.yaml                       # Orkestrasi layanan container (frontend & database)
```

---

## Peta Rute Aplikasi

| Area | Path | Keterangan |
| :--- | :--- | :--- |
| **Pelanggan** | `/` | Halaman beranda utama |
| **Pelanggan** | `/auth` | Masuk dan pendaftaran akun |
| **Pelanggan** | `/rooms` | Katalog dan filter kamar |
| **Pelanggan** | `/rooms/:id` | Informasi detail spesifikasi & fasilitas kamar |
| **Pelanggan** | `/checkout` | Formulir pemesanan dan ringkasan pembayaran |
| **Pelanggan** | `/bookings` | Daftar reservasi milik pelanggan |
| **Pengelola** | `/admin` | Dashboard utama dan ringkasan akses cepat |
| **Pengelola** | `/admin/tipe-kamar` | Pengelolaan kategori tipe kamar |
| **Pengelola** | `/admin/kamar` | Pengelolaan nomor dan status unit kamar |
| **Pengelola** | `/admin/fasilitas` | Pengelolaan daftar fasilitas |
| **Pengelola** | `/admin/reservasi` | Pengelolaan data reservasi tamu |
| **Pengelola** | `/admin/pembayaran` | Pengelolaan transaksi dan status pembayaran |
| **Pengelola** | `/admin/ketersediaan` | Pemantauan ketersediaan kamar |

---

## Tech Stack & Dokumentasi Teknis

* **Frontend:** React 18.3, Vite 6, React Router DOM v7, Tailwind CSS v3 (dukungan komponen `.jsx` dan `.tsx`). Status data frontend saat ini menggunakan penyimpanan lokal (`localStorage`) dan siap diintegrasikan dengan endpoint API backend.
* **Backend:** Laravel 13, Laravel Sanctum, MariaDB, PHPUnit, dan Laravel Pint.
* **Dokumentasi Lanjutan:** Detail rancangan database, spesifikasi endpoint API, alur pengguna, dan panduan serah terima tersedia di direktori `backend/docs/` (`DATABASE.md`, `ROUTES.md`, `CLICK_FLOW.md`, `FRONTEND_MERGE.md`, `DEPLOY.md`, dan `HANDOVER.md`).
