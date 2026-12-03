# Checkpoint Frontend Pengelola

Branch: `feat/ui-pengelola` · Target PR: `dev` · Format commit: Conventional Commits  
Remote tim: `https://github.com/fathanra-20/Hotel-HomestayReservation.git`

## Dokumen kontrak

- Mapping FE ↔ ERD: [`docs/erd-contract.md`](docs/erd-contract.md)
- ERD sumber: USERS, ROOM_TYPES, ROOMS, FACILITIES, ROOM_TYPE_FACILITIES, RESERVATIONS, PAYMENTS, RESERVATION_STATUS_LOGS.

| # | Halaman / Tahap | Status | Commit | Catatan |
|---|-----------------|--------|--------|---------|
| 0 | Fondasi React + Vite + Tailwind | done |  Token dashboard/status, struktur folder, storage `hw:`, tanpa login/public |
| 1 | Halaman masuk ("daftar masuk akun") | removed | - | Dihapus; aplikasi langsung ke Dashboard tanpa alur login; aset login dibersihkan |
| 2 | Dashboard Pengelola | done |  | Frame Figma `25:2`; data dinamis dari `listReservasi()`/`listKamar()`; statistik, reservasi terbaru/hari ini, ringkasan kamar, tanggal WIB, ringkasan tunai pending; akses cepat termasuk Pembayaran & Ketersediaan; sidebar fixed `w-64` + drawer mobile; refresh interval/visibility/storage; komponen reusable |
| 3 | CRUD tipe kamar | done |  | Route `/tipe-kamar`; localStorage `hw:tipeKamar`; field `tipeKamar`, `jumlahKamar`, `hargaPermalam`, `description`, `capacity`, `image`, `fasilitas`; `jumlahKamar` derived dari data kamar; fasilitas sinkron `hw:fasilitas`; CRUD + detail + toast + konfirmasi hapus; validasi/upload foto JPG/PNG max 2MB; migrasi data lama aman |
| 4 | CRUD kamar | done |  | Route `/kamar`; `kamarService` localStorage `hw:kamar`; field `name`, `nomorKamar`, `tipeKamar`, `hargaPermalam`, `status`, `foto`, `reservasiAktif`; status FE `Aktif`/`Maintenance` (mapping-ready ENUM ERD); harga otomatis dari tipe; nomor kamar unik; CRUD modal/detail; search nomor; filter tipe/status; reset; pagination 8; tabel desktop + kartu mobile; skeleton/empty/error `Coba Lagi`; toast; upload foto JPG/PNG max 2MB; `reservasiAktif` sync dari reservasi; update nomor/tipe sync reservasi terkait; data lama dinormalisasi aman |
| 4b | CRUD fasilitas | done | | Route `/fasilitas`; `fasilitasService` localStorage `hw:fasilitas`; shape ERD-ready `FACILITIES` (`id`,`name`,`icon`), normalisasi/migrasi aman; relasi FE mock via `tipeKamar.fasilitas` (nama), pivot-ready `ROOM_TYPE_FACILITIES` via `tipeKamarService.getRoomTypeFacilityRelations()`; tambah/edit/hapus/+Atur/sinkron; search; pagination 8; skeleton/empty/error; toast; konfirmasi hapus |
| 5 | Ketersediaan kamar | done |  | Route `/admin/ketersediaan` (+ nav/dashboard quick access); `AvailabilityPage`, `AvailabilityFilterBar/Grid/Legend`, `useAvailability`, `availabilityService` (gabung `hw:kamar`,`hw:reservasi`,`hw:tipeKamar`); kalender 7 hari, filter tipe/tanggal, prev/today/next, segmen reservasi aktif (`pending/confirmed/checked_in`), Maintenance, tooltip + deep-link `?search=` ke reservasi; helper kalender di `utils/formatDate.js`; skeleton/empty/error `Coba Lagi` |
| 6 | Reservasi | done |  | Route `/admin/reservasi` (+ redirect `/reservasi`); `reservasiService` localStorage `hw:reservasi`; field English + `payment`; shape ERD-ready: `user_id`,`room_id`,`payment_deadline`,`updated_at` (migrasi data lama aman); `updated_at` di-set saat ubah status/catat bayar; tabel urut `created_at` terbaru; search kode/nama + URL `?search=`; filter status (`?status=`) & rentang check-in; pagination 8; drawer detail + aksi ubah status; alur `pending -> cancelled` atau `pending -> confirmed` via `recordCashPayment`, lalu `confirmed -> checked_in -> completed`; batas bayar ditampilkan jika ada; sync `reservasiAktif` kamar; skeleton/empty/error `Coba Lagi`; tanpa tambah/hapus |
| 7 | Pembayaran simulasi | done |  | Route `/admin/pembayaran` (+ redirect `/pembayaran`); read-only; sumber `hw:reservasi` via `pembayaranService` (no `hw:pembayaran`); status `paid|pending|refunded`; refunded dari reservasi cancelled+paid (`Dana Dikembalikan`); metode tunai/digital + alias; tabel kode/pelanggan/metode/nominal/status/waktu bayar (WIB `Asia/Jakarta`); stats `Total Pendapatan Bulan Ini`, `Transaksi Lunas`, `Pembayaran Tunai`, `Pembayaran Dikembalikan`; filter `Pencarian/Status/Metode/Dari/Sampai` (`created_at`), URL `?status=`; pagination 8; skeleton/empty/error `Coba Lagi`; backend akses & validasi final. **Catatan**: `refunded` turunan FE sampai enum backend final |
| 8 | Detail & riwayat status reservasi | done |  | Detail reservasi (drawer) & aksi ubah status ada di #6; timeline riwayat status FE mock `status_logs` di `reservasiService` (ERD-ready ke `RESERVATION_STATUS_LOGS`), migrasi data lama aman, log di-append saat ubah status/catat bayar, ditampilkan di drawer. |
| 9 | Riwayat + filter | done |  | Scope 9A (Reservasi): tambah filter tampilan `Semua/Aktif/Riwayat` (completed/cancelled), filter status pembayaran, sinkron URL `?view=&payment=&status=&search=`; reset; tetap pakai timeline `status_logs` di drawer (#8) sebagai riwayat status. |
| 10 | Pencarian kamar tersedia | removed from pengelola |  | Dihapus dari panel pengelola (lebih sesuai panel pelanggan/Faza). Route `/admin/pencarian-kamar` redirect ke `/admin/ketersediaan`; page/nav/quick access/service search dihapus; `availabilityService` tetap dipakai kalender (`getAvailability`, `listRoomTypes`). |

## Klasifikasi ERD

| Klasifikasi | Item |
|---|---|
| FE View (pertahankan) | Dashboard, Ketersediaan Kamar |
| Dipindahkan ke Pelanggan | Pencarian Kamar Tersedia (hapus dari pengelola; `/admin/pencarian-kamar` -> `/admin/ketersediaan`; owner Faza) |
| Aligned / ERD-ready mock | ROOM_TYPES, ROOMS, FACILITIES, RESERVATIONS shape dasar, `status_logs` shape, payments shape derived, pivot-ready `ROOM_TYPE_FACILITIES` |
| Derived / mock-only | `jumlahKamar`, `reservasiAktif`, `kamar.foto`, `kamar.hargaPermalam` duplikat, snapshot reservasi, payment/log embedded, `refunded` turunan FE, `hw:*` storage, ID string FE |
| Backend-required (Fase 3) | USERS/auth/role, enum final, state machine, payment_deadline rule, double booking otoritatif, PAYMENTS/LOGS tabel API, image URL, ganti `hw:*` ke API |

## Kontrak yang harus disepakati tim

- **Alghi (Auth/Master)**: USERS, role, auth, CRUD master API, `changed_by` user nyata.
- **Hafizh (Transaksi)**: RESERVATIONS/PAYMENTS/LOGS API, state machine, payment_deadline, double booking, simulasi bayar/refund.
- **Diva (DB)**: ERD final, migrasi, seeder, indeks, query ketersediaan, enum/tipe kolom.
- **Faza (FE Pelanggan)**: pakai kontrak DTO/enum yang sama.
- **Fathan (DevOps/Docs)**: Docker/compose/deploy, docs/testing, kontrak API terdokumentasi.
