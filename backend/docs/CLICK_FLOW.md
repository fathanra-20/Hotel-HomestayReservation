# CLICK_FLOW — Peta Alur Klik → API

Dokumen ini memetakan elemen interaktif di frontend gabungan (`frontend/src/pelanggan` untuk area publik dan `frontend/src/pengelola` untuk panel admin) ke endpoint backend. Frontend saat ini masih memakai mock `localStorage hw:*`; kolom **Request** adalah target integrasi Fase berikutnya. Backend **tidak** mengubah markup frontend.

Base URL: `/api`. Format respons: `{ success, message, data, meta? }`.

## Pelanggan (`frontend/src/pelanggan` — route `/`, `/auth`, `/rooms`, …)

| Halaman | Elemen | Aksi user | Request (method + URL) | Data dikirim | Respon diharapkan |
|---|---|---|---|---|---|
| `/auth` | Form Masuk | submit email + password | `POST /api/login` | `email`, `password` | `200` + `data.user`, `data.token` (Bearer); simpan token, redirect `/rooms` |
| `/auth` | Tab Daftar Baru | submit nama, telepon, email, password | `POST /api/register` | `name`, `phone`, `email`, `password`, `password_confirmation` | `201` + user role `customer` + token |
| Navbar | Tombol Keluar | klik logout | `POST /api/logout` | header `Authorization: Bearer <token>` | `200`; hapus token lokal |
| `/rooms`, `/rooms/:id` | Daftar/Detail kamar | buka halaman | `GET /api/kamar?per_page=…`, `GET /api/kamar/{id}` | query filter/pagination | daftar kamar + tipe + fasilitas |
| `/` (home) | Kartu tipe kamar | muat halaman | `GET /api/tipe-kamar`, `GET /api/fasilitas` | - | master data untuk katalog |

> Catatan: pemesanan/reservasi dan pembayaran **di luar lingkup** fase ini (lihat README Bagian 0).

## Pengelola (`frontend/src/pengelola` — route `/admin/*`)

### Login / sesi

| Halaman | Elemen | Aksi user | Request | Data | Respon |
|---|---|---|---|---|---|
| `/login` (route dialihkan) | - | - | `POST /api/login` | `email`, `password` | token admin/receptionist |
| Semua halaman | memuat profil | buka panel | `GET /api/me` | token | `data.user` untuk guard UI |

### Tipe Kamar — `TipeKamarPage` (`src/services/tipeKamarService.js`)

| Elemen | Aksi | Request | Data dikirim | Respon |
|---|---|---|---|---|
| Muat tabel | buka halaman | `GET /api/tipe-kamar` | `search`, `per_page`, `page` | daftar + `meta` pagination |
| Tombol "Tambah Tipe Kamar" + Simpan | submit form | `POST /api/tipe-kamar` | `tipeKamar`/`nama`, `hargaPermalam`, `capacity`, `description`, `image`, `fasilitas[]` | `201` data tipe + fasilitas |
| Tombol Edit + Simpan | submit form | `PUT/PATCH /api/tipe-kamar/{id}` | field yang berubah | `200` data terbaru |
| Tombol Hapus + konfirmasi | hapus | `DELETE /api/tipe-kamar/{id}` | - | `200`, atau `409` bila masih dipakai kamar |
| Detail | klik baris | `GET /api/tipe-kamar/{id}` | - | detail + jumlah kamar |

### Kamar — `KamarPage` (`src/services/kamarService.js`)

| Elemen | Aksi | Request | Data dikirim | Respon |
|---|---|---|---|---|
| Muat tabel | buka halaman | `GET /api/kamar` | `search` (nomor), `tipe_kamar`, `status`, `per_page`, `page` | daftar + tipe + fasilitas + `meta` |
| Filter tipe/status | ganti select | `GET /api/kamar?tipe_kamar=…&status=…` | query | daftar terfilter |
| Tambah/Edit + Simpan | submit form | `POST /api/kamar`, `PUT/PATCH /api/kamar/{id}` | `nomorKamar`, `name`, `tipeKamar`, `status`, `hargaPermalam`, `foto`, `fasilitas[]` | `201`/`200` data kamar |
| Hapus + konfirmasi | hapus | `DELETE /api/kamar/{id}` | - | `200`; pivot fasilitas ikut terlepas |
| Detail | klik baris | `GET /api/kamar/{id}` | - | detail kamar |

### Fasilitas — `FasilitasPage` (`src/services/fasilitasService.js`)

| Elemen | Aksi | Request | Data dikirim | Respon |
|---|---|---|---|---|
| Muat tabel | buka halaman | `GET /api/fasilitas` | `search`, `per_page`, `page` | daftar + jumlah relasi + `meta` |
| Tambah/Edit + Simpan | submit form | `POST /api/fasilitas`, `PUT/PATCH /api/fasilitas/{id}` | `name`, `icon`, `description` | `201`/`200` data fasilitas |
| Atur tipe kamar (`FasilitasTipeKamarModal`) | simpan relasi | `PUT/PATCH /api/fasilitas/{id}` | `tipe_kamar_ids: number[]` | `200`; pivot tipe–fasilitas diperbarui |
| Hapus + konfirmasi | hapus | `DELETE /api/fasilitas/{id}` | - | `200`; kamar & tipe tidak terhapus |

## Aturan akses per role

| Aksi | admin | receptionist | customer |
|---|---|---|---|
| Login/register/logout/me | ✅ | ✅ | ✅ |
| Lihat master data (kamar/tipe/fasilitas) | ✅ | ✅ | ✅ |
| Tambah/ubah/hapus master data | ✅ | ❌ `403` | ❌ `403` |
| Tanpa token | `401` | `401` | `401` |

## Normalisasi input (adapter FE ↔ backend)

Backend menerima alias field frontend dan menerjemahkannya:

| Frontend | Backend |
|---|---|
| `tipeKamar` / `name` | `nama` |
| `hargaPermalam` / `price` / `price_per_night` | `harga_dasar` (tipe) atau `harga` (kamar) |
| `capacity` | `kapasitas` |
| `description` | `deskripsi` |
| `image` | `gambar` (tipe) / `foto` (kamar) |
| `nomorKamar` / `room_number` | `nomor_kamar` |
| `room_type_id` / `tipeKamar` (nama) | `tipe_kamar_id` |
| `icon` | `ikon` |
| `fasilitas[]` (id atau nama) | pivot fasilitas |

Respons mengembalikan field kanonik sekaligus alias FE di atas agar integrasi tidak memecahkan UI.
