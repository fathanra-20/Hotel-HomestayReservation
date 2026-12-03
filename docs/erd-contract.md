# Kontrak ERD & Mapping Frontend

Dokumen ini memetakan implementasi **Frontend-Pengelola** (mock `localStorage hw:*`) ke ERD tim. Tujuan: menjaga UI tetap rapi, memudahkan integrasi Fase 3, dan menyepakati kontrak dengan tim Backend/Database.

**Status dokumen**: draft kerja Fase A (FE-only).  
**Sumber ERD**: Mermaid ERD yang diberikan tim (USER/ROOM_TYPES/ROOMS/FACILITIES/ROOM_TYPE_FACILITIES/RESERVATIONS/PAYMENTS/RESERVATION_STATUS_LOGS).  
**Batasan**: FE saat ini tidak memanggil API; semua data mock di browser.

## Legenda status

| Status | Arti |
|---|---|
| `aligned` | Field/relasi sudah selaras dengan ERD (nama/arti sama atau ada adapter jelas). |
| `derived` | Nilai turunan dari data lain; bukan source of truth ERD. |
| `mock-only` | Ada di FE/mock untuk kemudahan UI/dev; tidak ada kolom ERD langsung. |
| `backend-required` | Butuh kontrak/implementasi backend/database agar final. |

## Ringkasan peran tim

| Tim | Kebutuhan dari FE |
|---|---|
| Frontend Pelanggan (Faza) | Kontrak `USERS`, `ROOM_TYPES`, `ROOMS`, `FACILITIES`, `RESERVATIONS`, `PAYMENTS` yang sama; DTO jelas. |
| Frontend Pengelola (Rafa) | Adapter FE↔ERD di service layer; UI tetap stabil; ganti `hw:*` ke API saat Fase 3. |
| Backend Auth & Master (Alghi) | Auth, role, hashing, API CRUD room types/rooms/facilities, users. |
| Backend Transaksi (Hafizh) | API reservasi, double booking, hitung biaya, pembayaran simulasi, status/log, payment deadline. |
| Database (Diva) | ERD final, migrasi, seeder, relasi, indeks, query ketersediaan. |
| DevOps & Dokumen (Fathan) | Docker/compose/VPS/HTTPS, README/docs, testing checklist. |

## Fitur FE yang bukan tabel ERD (pertahankan)

| Fitur | Route | Klasifikasi | Sumber ERD | Catatan |
|---|---|---|---|---|
| Dashboard Pengelola | `/` | FE View | RESERVATIONS, ROOMS, PAYMENTS | Agregasi operasional; bukan entitas. |
| Ketersediaan Kamar | `/admin/ketersediaan` | FE View | ROOMS, RESERVATIONS, ROOM_TYPES | Kalender okupansi; query otoritatif tetap di backend/DB. |
| Pencarian Kamar Tersedia | `/admin/pencarian-kamar` redirect | Dipindahkan ke Pelanggan | ROOMS, ROOM_TYPES, RESERVATIONS | Dihapus dari panel pengelola; fitur booking/pencarian milik Frontend Pelanggan (Faza). |
| Toast/skeleton/pagination/drawer/filter URL | - | FE infra | - | UX, bukan data. |
| `hw:*` localStorage | - | mock-only | - | Diganti API client pada Fase 3. |

## USERS

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| - | `user_id` PK | - | BIGINT | backend-required | Belum ada `hw:users`. Alghi/Diva. |
| `reservation.user_id` | `user_id` FK | string/null | BIGINT | mock-only | Saat ini selalu `null` di seed. |
| `reservation.user_name` | `name` | string | VARCHAR(100) | mock-only snapshot | Denormalisasi untuk UI; Fase 3 pakai relasi USERS. |
| `reservation.user_email` | `email` UK | string | VARCHAR(100) | mock-only snapshot | Sama. |
| `reservation.user_phone` | `phone` | string | VARCHAR(20) | mock-only snapshot | Sama. |
| - | `password` | - | VARCHAR(255) | backend-required | Jangan ada di FE. Hashing di backend (Alghi). |
| - | `role` | - | ENUM | backend-required | Hak akses/pengelola/pelanggan. Alghi. |
| - | `created_at/updated_at` | - | DATETIME | backend-required | - |

## ROOM_TYPES

Storage: `hw:tipeKamar` (`src/services/tipeKamarService.js`).

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| `id` | `room_type_id` PK | string (`TK-*`) | BIGINT | backend-required mapping | FE pakai string ID; API bisa BIGINT + adapter. |
| `tipeKamar` / alias `name` | `name` UK | string | VARCHAR(100) | aligned | UI pakai `tipeKamar`; adapter menerima `name`. |
| `description` | `description` | string | TEXT | aligned | Default `''`. |
| `hargaPermalam` / alias `price_per_night` | `price` | number | DECIMAL(12,2) | aligned (naming) | FE alias `price_per_night`; ERD `price`. Perlu mapping DTO. |
| `capacity` | `capacity` | number | INT | aligned | Default/min 1. |
| `image` | `image` | string | VARCHAR(255) | mock-only format | FE simpan data URL/base64 string; produksi sebaiknya URL storage. |
| `fasilitas` | via `ROOM_TYPE_FACILITIES` | string[] | pivot table | mock-only | Source of truth FE masih nama fasilitas; pivot-ready export tersedia. |
| `jumlahKamar` | - | number | - | derived | Dihitung dari jumlah ROOMS bertipe sama. Bukan kolom ERD. |
| - | `created_at/updated_at` | - | DATETIME | backend-required | Belum ada di FE mock. |

## ROOMS

Storage: `hw:kamar` (`src/services/kamarService.js`).

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| `id` | `room_id` PK | string (`KM-*`) | BIGINT | backend-required mapping | Adapter ID saat integrasi. |
| `room_type_id` | `room_type_id` FK | string/null | BIGINT | aligned | Dinormalisasi dari tipe kamar. |
| `nomorKamar` / alias `room_number` | `room_number` UK | string | VARCHAR(20) | aligned | Unik di FE. |
| `name` | `name` | string | VARCHAR(100) | aligned | Default `Kamar {nomor}`. |
| `status` | `status` | `'Aktif'|'Maintenance'` | ENUM | backend-required enum | Nilai final enum harus dari backend/Diva. |
| `foto` | - | string | - | mock-only | Tidak ada di ERD ROOMS; ERD image ada di ROOM_TYPES. Opsional. |
| `reservasiAktif` | - | boolean | - | derived | Dihitung dari reservasi aktif (`pending/confirmed/checked_in`). |
| `hargaPermalam` | - | number | - | derived/duplicate | Duplikat praktis dari ROOM_TYPES.price; wajib sinkron, jangan source of truth. |
| `tipeKamar` | join ROOM_TYPES.name | string | - | derived snapshot | Untuk UI; sumber utama seharusnya `room_type_id`. |
| - | `created_at/updated_at` | - | DATETIME | backend-required | Belum ada di FE mock. |

## FACILITIES

Storage: `hw:fasilitas` (`src/services/fasilitasService.js`).

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| `id` | `facility_id` PK | string (`FC-*`) | BIGINT | backend-required mapping | - |
| `name` | `name` UK | string | VARCHAR(100) | aligned | Dedup case-insensitive di FE. |
| `icon` | `icon` | string | VARCHAR(100) | aligned | Key icon FE; pastikan kontrak nilai icon. |
| `room_types` | via pivot | array | - | derived | Hasil join/mock dari tipe kamar. |
| `room_types_count` | - | number | - | derived | - |
| - | `created_at/updated_at` | - | DATETIME | backend-required | - |

## ROOM_TYPE_FACILITIES

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| - | `room_type_facility_id` PK | - | BIGINT | backend-required | Belum ada store terpisah. |
| `room_type_id` (export) | `room_type_id` FK | string | BIGINT | mock-only/aligned | Dari `getRoomTypeFacilityRelations()`. |
| `facility_id` (export) | `facility_id` FK | string | BIGINT | mock-only/aligned | Dicocokkan dari nama fasilitas. |
| `facility_name` (export) | - | string | - | mock-only | Helper FE. |
| `tipeKamar.fasilitas[]` | pivot rows | string[] nama | - | mock-only | Source of truth FE saat ini; diganti pivot/API Fase 3. |

## RESERVATIONS

Storage: `hw:reservasi` (`src/services/reservasiService.js`).

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| `id` | `reservation_id` PK | string (`RSV-*`) | BIGINT | backend-required mapping | - |
| `booking_code` | `booking_code` UK | string | VARCHAR(30) | aligned | - |
| `user_id` | `user_id` FK | string/null | BIGINT | backend-required | Selalu `null`; perlu USERS/Auth (Alghi). |
| `room_id` | `room_id` FK | string/null | BIGINT | aligned | Dinormalisasi dari kamar. |
| `check_in` | `check_in` | string `YYYY-MM-DD` | DATE | aligned | - |
| `check_out` | `check_out` | string `YYYY-MM-DD` | DATE | aligned | Validasi overlap final di backend. |
| `total_nights` | `total_nights` | number | INT | aligned | FE hitung/mock; backend harus authoritative. |
| `guest_count` | `guest_count` | number | INT | aligned | - |
| `price_per_night` | `price_per_night` | number | DECIMAL(12,2) | aligned | Snapshot harga; sumber final perlu aturan backend. |
| `total_price` | `total_price` | number | DECIMAL(12,2) | aligned | Backend authoritative. |
| `status` | `status` | string enum FE | ENUM | backend-required enum | Transisi saat ini: pending->cancelled/confirmed(cash), confirmed->checked_in/cancelled, checked_in->completed. Kontrak final Hafizh/Diva. |
| `payment_deadline` | `payment_deadline` | ISO/null | DATETIME | backend-required | Field ada, saat ini selalu `null`. Butuh aturan expired/deadline. |
| `created_at` | `created_at` | ISO string | DATETIME | aligned | - |
| `updated_at` | `updated_at` | ISO string | DATETIME | aligned | Di-set saat mutasi status/pembayaran. |
| `room_type_id` | (derived dari ROOMS) | string/null | - | derived | Berguna untuk filter/availability; bukan kolom RESERVATIONS ERD. |
| `room_number`, `room_type_name`, `room_image` | join ROOMS/ROOM_TYPES | string | - | mock-only snapshot | Denormalisasi UI. |
| `user_name`, `user_email`, `user_phone` | join USERS | string | - | mock-only snapshot | Sampai USERS terintegrasi. |
| `payment` | `PAYMENTS` | object | table | mock-only embedded | Harus dipetakan ke tabel PAYMENTS saat Fase 3. |
| `status_logs` | `RESERVATION_STATUS_LOGS` | array | table | mock-only embedded | Shape ERD-ready; storage masih embedded. |

## PAYMENTS

FE saat ini **tidak** punya `hw:payments`; data diturunkan dari `reservation.payment` oleh `src/services/pembayaranService.js`.

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| `id` | `payment_id` PK | string (`PAY-*`) | BIGINT | backend-required mapping | Derived dari reservation id. |
| `payment_code` | `payment_code` UK | string | VARCHAR(30) | mock-only/generated | Format mock `PAY-YYYYMMDD-XXXX`; kontrak final Hafizh. |
| `reservation_id` | `reservation_id` FK, UK | string | BIGINT | aligned | Relasi 1:0..1 sesuai ERD. |
| `method` | `method` | string | VARCHAR(50) | backend-required enum | FE: tunai/qris/transfer/ewallet/kartu; normalisasi alias ada. |
| `amount` | `amount` | number | DECIMAL(12,2) | aligned | Backend authoritative. |
| `status` | `status` | `paid/pending/refunded` | ENUM | backend-required enum | `refunded` adalah turunan FE (cancelled+paid), bukan kontrak final. |
| `paid_at` | `paid_at` | ISO/null | DATETIME | aligned | - |
| `created_at` | `created_at` | ISO string | DATETIME | aligned | Saat ini memakai `reservation.created_at`. |
| `updated_at` | `updated_at` | - | DATETIME | backend-required | Belum ada di view model FE. |
| `booking_code`, `user_name` | join | string | - | derived | Kolom bantu UI. |

## RESERVATION_STATUS_LOGS

FE menyimpan embedded di `reservation.status_logs`; accessor: `getReservationStatusLogs(reservationId)`.

| FE field | ERD column | FE type | ERD type | Status | Catatan / Owner |
|---|---|---|---|---|---|
| `id` | `log_id` PK | string (`RSL-*`) | BIGINT | backend-required mapping | Generated saat normalisasi/mutasi. |
| `reservation_id` | `reservation_id` FK | string | BIGINT | aligned | - |
| `old_status` | `old_status` | string/null | VARCHAR(30) | aligned | - |
| `new_status` | `new_status` | string/null | VARCHAR(30) | aligned | - |
| `changed_by` | `changed_by` FK | string | BIGINT | backend-required | FE pakai "Sistem"/"Pengelola"; ERD butuh FK user. Alghi/Hafizh. |
| `changed_at` | `changed_at` | ISO/null | DATETIME | aligned | - |
| `note` | - | string | - | mock-only | Catatan UI; boleh dipertahankan jika backend setuju. |

## Keputusan kontrak yang harus disepakati

1. **Enum final**: `ROOMS.status`, `RESERVATIONS.status`, `PAYMENTS.status`, `PAYMENTS.method`, `USERS.role`.
2. **State machine reservasi**: transisi valid, actor/role, efek samping ke payment/log/room availability.
3. **Payment deadline**: kapan dibuat, durasi, expired job, aksi saat expired.
4. **Refund**: apakah `refunded` status resmi PAYMENTS atau tabel/flow terpisah.
5. **Double booking**: definisi overlap check-in/out, validasi server + indeks/lock DB (Diva/Hafizh).
6. **ID exposure**: BIGINT internal vs kode publik (`booking_code`, `payment_code`, dll).
7. **Auth & changed_by**: semua mutasi status/log terkait user terautentikasi.
8. **Format waktu**: ISO 8601/UTC di API; FE tampilkan WIB `Asia/Jakarta`.

## Rencana migrasi Fase 3 (Frontend-Pengelola)

1. Buat API client layer; service methods tetap jadi boundary, ganti isi `hw:*` -> HTTP.
2. Pertahankan adapter dual-field selama transisi; hapus alias setelah DTO stabil.
3. Pindahkan source of truth: payments/logs/users ke endpoint/tabel masing-masing.
4. Jadikan Dashboard/Ketersediaan/Pencarian sebagai view dari endpoint agregasi atau query client yang memanggil API resmi.
5. Tambah error/loading/auth handling; jangan percaya validasi client saja.
6. Sinkronkan enum dan state machine dengan backend sebelum menghapus logika mock.