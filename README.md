# RISE - Frontend Pengelola

Frontend pengelola untuk sistem reservasi hotel/homestay. Proyek ini **hanya frontend**. Aplikasi dibuka langsung di **Dashboard Pengelola** — tidak ada alur login.

## Kesesuaian ERD & Fase 3

- Pemetaan field FE ↔ ERD: [`docs/erd-contract.md`](docs/erd-contract.md).
- **FE View (bukan tabel ERD, dipertahankan)**: Dashboard, Ketersediaan Kamar - diturunkan dari entitas ERD (`ROOMS`, `ROOM_TYPES`, `RESERVATIONS`, `PAYMENTS`).
- **Dihapus dari panel pengelola**: Pencarian Kamar Tersedia (`/admin/pencarian-kamar` redirect ke `/admin/ketersediaan`); fitur pencarian/booking untuk pelanggan menjadi tanggung jawab Frontend Pelanggan (Faza).
- **Mock-only sementara**: `localStorage hw:*`, ID string FE (`TK-*`, `KM-*`, dll.), snapshot/denormalisasi reservasi, `payment`/`status_logs` embedded, `refunded` turunan FE.
- **Butuh kontrak backend (Fase 3)**: USERS/auth/role, enum final, state machine reservasi, payment deadline rule, double booking otoritatif, PAYMENTS/RESERVATION_STATUS_LOGS sebagai tabel API, storage image URL, ganti `hw:*` ke API.

## Fitur yang sudah selesai

- **Dashboard Pengelola**: statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar dihitung dinamis dari data `hw:reservasi` dan `hw:kamar` (refresh interval/visibility/storage). Akses cepat mencakup `Tipe Kamar`, `Kamar`, `Fasilitas`, `Reservasi`, `Pembayaran`, dan `Ketersediaan`. Banner `Tinjau Reservasi` membuka `/admin/reservasi?status=pending`; ringkasan kamar membuka `/admin/ketersediaan`.
- **Tipe Kamar (`/tipe-kamar`)**: CRUD tipe kamar (tambah, edit, hapus, detail) dengan data `localStorage` prefix `hw:` melalui `src/services/tipeKamarService.js`. Field: `id`, `tipeKamar`/`name`, `jumlahKamar` (derived), `hargaPermalam`/`price_per_night`, `description`, `capacity`, `image`, `fasilitas`. Fasilitas disinkronkan dengan master `hw:fasilitas`; relasi pivot-ready `ROOM_TYPE_FACILITIES` tersedia via `getRoomTypeFacilityRelations()`. UI: modal form, tabel, detail, toast, konfirmasi hapus.
- **Kamar (`/kamar`)**: CRUD kamar/unit kamar dengan data `localStorage` prefix `hw:` melalui `src/services/kamarService.js`. Field: `id`, `name`, `nomorKamar`/`room_number`, `room_type_id`, `tipeKamar`, `hargaPermalam`, `status`, `foto`, `reservasiAktif` (derived). Status kamar: `Aktif`, `Maintenance` (mapping-ready enum ERD). Harga per malam otomatis mengikuti tipe kamar. Nomor kamar unik.
  - Tampilan: tabel desktop, kartu mobile, kolom `Foto`, `Nomor Kamar`, `Tipe`, `Harga / Malam`, `Status`, `Aksi`, harga `IDR`, badge status, pagination 8 per halaman, teks `Menampilkan X-Y dari Z kamar`.
  - Pencarian/filter: cari `nomorKamar`, filter `tipeKamar`, filter `status`, reset.
  - CRUD: tambah/edit via modal yang sama, hapus via dialog konfirmasi, detail kamar, toast sukses/error.
  - Upload foto: JPG/PNG, maksimal 2 MB, preview, disimpan sebagai data URL. Frontend menampilkan pesan error di bawah field; validasi sebenarnya tetap ditanggung backend.
  - Aturan bisnis di UI: kamar dengan `reservasiAktif: true` tidak bisa dihapus. `Maintenance` tidak ditampilkan ke pelanggan, dijaga backend. `reservasiAktif` disinkronkan dari reservasi aktif; perubahan nomor/tipe kamar menyinkronkan data reservasi terkait.
  - Pendukung: skeleton loading, empty state, error state + `Coba Lagi`, sidebar drawer mobile.
- **Fasilitas (`/fasilitas`)**: CRUD fasilitas properti dengan data `localStorage` prefix `hw:` melalui `src/services/fasilitasService.js`. Shape ERD-ready `FACILITIES`: `id`, `name`, `icon` (11 pilihan ikon). Normalisasi/migrasi aman: dedupe id/nama, fallback icon, dan seed hanya saat storage hilang/tidak valid; array kosong yang valid tetap kosong. Relasi FE mock memakai `tipeKamar.fasilitas` (nama) dan siap dipetakan ke `ROOM_TYPE_FACILITIES` saat integrasi API. Rename/hapus/+Atur menyinkronkan relasi; UI tabel/kartu, search, pagination 8, skeleton/empty/error `Coba Lagi`, toast.
- **Reservasi (`/admin/reservasi`)**: daftar semua reservasi dengan data `localStorage` prefix `hw:` melalui `src/services/reservasiService.js`. Field ERD-ready: `id`, `booking_code`, `user_id`, `room_id`, `room_type_id`, `check_in`, `check_out`, `total_nights`, `guest_count`, `price_per_night`, `total_price`, `status`, `payment_deadline`, `created_at`, `updated_at`. Field snapshot/mock UI: `user_name/email/phone`, `room_number`, `room_type_name`, `room_image`, `payment` (embedded, mapping ke PAYMENTS), `status_logs` (embedded, mapping ke RESERVATION_STATUS_LOGS). Status: `pending`, `confirmed`, `checked_in`, `completed`, `cancelled`.
  - Tampilan: tabel semua reservasi urut `created_at` terbaru; kolom Kode Booking, Pelanggan, Kamar (nomor + tipe), Menginap (rentang angka `dd/MM – dd/MM/yyyy` + `N malam` via `src/utils/formatDate.js`), Total (Rupiah), badge status, dan Aksi (tombol Detail); pagination 8 (`Menampilkan X-Y dari Z reservasi`); lebar kolom persen dengan `table-fixed` sehingga tidak ada scroll horizontal pada 1280–1920, `overflow-x-auto` hanya pengaman <1024.
  - Pencarian/filter/riwayat (9A): tampilan `Semua/Aktif/Riwayat` (`completed/cancelled`), cari `booking_code`/`user_name`, filter status reservasi, filter status pembayaran, rentang check-in dengan validasi, reset. URL sync: `?search=&status=&view=&payment=`. Riwayat status detail tetap di drawer (`status_logs`).
  - Detail (drawer kanan): kode booking + badge, data pelanggan, kamar (foto/nomor/tipe), menginap (check-in/check-out format `dd/MM/yyyy`), rincian biaya, dan pembayaran.
  - Ubah status & riwayat: aksi di footer drawer Detail dengan dialog konfirmasi. Alur `pending -> cancelled` atau `pending -> confirmed` via `recordCashPayment`, lalu `confirmed -> checked_in -> completed`; check-in ditolak bila belum `paid`. `recordCashPayment`/`updateReservasiStatus` set `updated_at`, append `status_logs` `{old_status,new_status,changed_by,changed_at,note}`, dan sinkronkan `reservasiAktif` kamar. Drawer menampilkan timeline "Riwayat Status" (terbaru dulu). **NOTE validasi sebenarnya di backend.**
  - Pembayaran: label `Jumlah tagihan`, metode `Tunai`, `QRIS`, `Transfer Bank`, `E-Wallet`, `Kartu`; pending `Menunggu` + `Pelanggan memilih bayar di resepsionis. Catat pembayaran setelah uang diterima.`; pending payment hanya `tunai`, `paid_at=null`; confirmed/checked_in/completed paid; pending `Catat Pembayaran`.
  - Pendukung: toast, skeleton, empty state, dan error state + `Coba Lagi`.

## Data Pembayaran (`/admin/pembayaran`)

Halaman **read-only**, tanpa tombol tambah/ubah/hapus atau `Catat Pembayaran`; pembayaran dibuat oleh pelanggan atau `recordCashPayment` di Kelola Reservasi. Data `localStorage` `hw:reservasi` via `listReservasi()`, `src/services/pembayaranService.js` `listPembayaran()`, tidak ada `hw:pembayaran`; field pembayaran `id`, `reservation_id`, `booking_code`, `user_name`, `method`, `amount`, `status`, `paid_at`, `created_at`, mudah diganti API. Nominal Rupiah `formatRupiah`.

- **Payment status**: `paid` (`Lunas`), `pending` (`Menunggu`), `refunded` (`Dikembalikan`). `refunded` **turunan FE** (cancelled+paid) sampai enum backend final. Pending hanya `tunai`, `paid_at=null`; paid `paid_at` ISO non-kosong. Metode digital `qris`, `transfer`, `ewallet`, `kartu` hanya `paid` di mock. Sumber `src/constants/paymentStatus.js`, `src/constants/paymentMethod.js`.
- **Methods**: `qris` `QRIS`, `transfer` `Transfer Bank`, `ewallet` `E-Wallet`, `kartu` `Kartu`, `tunai` `Tunai`; raw aliases `Transfer Bank`, `Virtual Account` -> `transfer`, `E-Wallet` -> `ewallet`, `QRIS` -> `qris`, `Kartu Kredit` -> `kartu`.
- **Tabel**: `Kode Booking`, `Pelanggan`, `Metode`, `Nominal`, `Status`, `Waktu Bayar`; nominal kanan; urut `created_at` terbaru; pagination 8 `Menampilkan X-Y dari Z pembayaran`; `table-fixed` kolom persen; tidak ada scroll horizontal 1024–1920, `overflow-x-auto` hanya <1024. `PembayaranStatusBadge`, `methodLabel`. Header kolom `text-sm font-semibold leading-[16.5px]`, tanpa `uppercase`, sama Kelola Kamar.
- **Waktu Bayar**: `pending` `Bayar Di Resepsionis`, `paid` `paid_at` `formatDateTimeNumeric` `dd/MM/yyyy HH:mm`, `refunded` `Dana Dikembalikan`; fixed **`Asia/Jakarta`** WIB Bandung UTC+7, bukan timezone browser; simpan `paid_at` ISO UTC, rendering timezone `Asia/Jakarta`, `paid_at` tidak diubah. `formatDateTimeNumeric` `src/utils/formatDate.js`.
- **Kartu**: `Total Pendapatan Bulan Ini`, `Transaksi Lunas`, `Pembayaran Tunai`, `Pembayaran Dikembalikan`. Total pendapatan/transaksi lunas dihitung dari pembayaran `paid` pada bulan berjalan (WIB); `Pembayaran Tunai` jumlah `method=tunai` pending+paid `Dicatat di resepsionis`; `Pembayaran Dikembalikan` jumlah status `refunded`; semua dari data penuh, tidak berubah filter; `PembayaranStatCards`.
- **Filter `Filter Pembayaran`**: `Pencarian`, `Status`, `Metode`, `Dari`, `Sampai`; satu baris; `Semua status`, `Semua metode`; status `Lunas`, `Menunggu`; `QRIS`, `Transfer Bank`, `E-Wallet`, `Kartu`, `Tunai`; rentang tanggal `created_at`, bukan `paid_at`, `Sampai >= Dari`, error `Tanggal akhir harus setelah tanggal awal.`; `Reset` no icon; search `booking_code`/`user_name`; `?status=paid`, `?status=pending`, `?status=all`, `reset`. Halaman `/admin/pembayaran`; laptop 1024–1920; tidak mengubah logic filter.
- **Pendukung**: skeleton, `Tidak ada data pembayaran.`, error + `Coba Lagi`; hak akses halaman diperiksa backend, bukan hanya menu; read-only UI tidak berarti auth. Frontend validasi kenyamanan, backend re-check.

## Dashboard Pengelola

FE view operasional (bukan tabel ERD). Mengikuti frame Figma node `25:2`: sidebar `w-64`, bilah atas 80px, statistik, akses cepat, tabel reservasi terbaru, ringkasan kamar. Data dihitung dari `listReservasi()`/`listKamar()`. Menu sidebar: `Dashboard`, `Kelola Tipe Kamar`, `Kelola Kamar`, `Kelola Fasilitas`, `Kelola Reservasi`, `Data Pembayaran`, `Ketersediaan Kamar`. Banner `Tinjau Reservasi` membuka `/admin/reservasi?status=pending`.

Route `/` Dashboard; `/tipe-kamar` Tipe Kamar; `/kamar` Kamar; `/fasilitas` Fasilitas; `/admin/reservasi` Reservasi (`/reservasi` redirect); `/admin/pembayaran` Pembayaran (`/pembayaran` redirect); `/admin/pencarian-kamar` redirect ke `/admin/ketersediaan`; `/admin/ketersediaan` Ketersediaan; `/login` dan unknown redirect ke `/`.

## Pencarian Kamar (dipindahkan dari Pengelola)

Fitur Pencarian Kamar Tersedia **dihapus dari panel pengelola** karena lebih sesuai alur booking pelanggan. Route lama `/admin/pencarian-kamar` dialihkan ke `/admin/ketersediaan`. Implementasi pencarian untuk pelanggan menjadi tanggung jawab **Frontend Pelanggan (Faza)** dengan kontrak availability dari Backend Transaksi/DB (Hafizh/Diva).

## Ketersediaan Kamar (`/admin/ketersediaan`)

Halaman kalender operasional untuk memantau ketersediaan kamar per tanggal. Data dari `src/services/availabilityService.js` (`getAvailability`, `listRoomTypes`) yang menggabungkan `hw:kamar`, `hw:reservasi`, dan `hw:tipeKamar`; state UI memakai `src/hooks/useAvailability.js`.

- **Tampilan**: grid 7 hari (`AvailabilityGrid`) dengan kolom kamar dan tanggal; range label; header sticky; sel Maintenance; reservasi aktif (`pending`, `confirmed`, `checked_in`) ditampilkan sebagai segmen dengan badge/tooltip (kode booking, nama, tanggal, status). Klik segmen membuka `/admin/reservasi?search=<booking_code>`.
- **Filter/navigasi**: `AvailabilityFilterBar` untuk tipe kamar, tanggal mulai, `Sebelumnya`, `Hari ini`, `Berikutnya` (geser 7 hari), reset filter saat kosong.
- **Pendukung**: legend status/maintenance/kosong (`AvailabilityLegend`), skeleton loading, empty state + reset, error state + `Coba Lagi`.
- **Catatan**: aturan overlap/double booking sebenarnya divalidasi backend; frontend hanya visualisasi operasional.

## Layout & konvensi komponen

- `src/pages/*.jsx` hanya merakit komponen, bukan monolit.
- `src/components/ui/` berisi primitive lintas fitur (`Badge`, `ArrowLinkButton`, `ConfirmDialog`, `Toast`, `Skeleton`, ikon, dll.).
- `src/components/<domain>/` berisi komponen spesifik fitur (`dashboard/`, `tipe-kamar/`, `kamar/`, `fasilitas/`, `reservasi/`, `pembayaran/`, `availability/`, dst.).
- `src/hooks/` berisi hook reusable lintas halaman (mis. `useAvailability`).
- `src/constants/` berisi konstanta lintas fitur (mis. `reservationStatus.js` sebagai sumber label/badge/metadata kalender status reservasi; `paymentStatus.js` status `paid|pending|refunded`, `paymentMethod.js` metode `qris`, `transfer`, `ewallet`, `kartu`, `tunai`, label `Tunai`).
- `src/layouts/` berisi shell halaman (`DashboardLayout`).
- Sidebar `DashboardLayout` fixed full-height, `w-64`, `flex-col justify-between`, `mt-auto`, drawer di mobile; konten kanan `md:ml-64`.
- Ekstrak komponen baru setelah pola muncul di 2–3 tempat; proyek tetap memakai `.jsx`, bukan TypeScript.

## Catatan implementasi

- Autentikasi, validasi sebenarnya, hak akses, dan sinkronisasi API nyata menjadi tanggung jawab backend.
- Data disimpan lewat `src/services/storage.js` dengan prefix `hw:`: `hw:tipeKamar`, `hw:kamar`, `hw:fasilitas`, `hw:reservasi`. Belum ada `hw:users`, `hw:payments`, `hw:reservationStatusLogs` terpisah (masih embedded/derived; lihat `docs/erd-contract.md`).
- Service layer adalah boundary adapter FE↔ERD: normalisasi field alias, seed, migrasi aman, CRUD mock. `pembayaranService` read-only derived; `availabilityService` agregasi view. Target Fase 3: ganti implementasi service ke API tanpa ubah komponen UI.
- ID FE saat ini string (`TK-*`, `KM-*`, `FC-*`, `RSV-*`, `PAY-*`, `RSL-*`); ERD pakai BIGINT. Perlu mapping ID/kode saat integrasi.
- Label/badge status reservasi: `src/constants/reservationStatus.js`; pembayaran: `src/constants/paymentStatus.js` + `paymentMethod.js`. Tanggal via `src/utils/formatDate.js` (WIB `Asia/Jakarta` untuk tampilan waktu bayar).
- Foto seed demo berada di `public/images/tipe-kamar/` dan `public/images/kamar/`; tidak ada aset login.
- Tema Tailwind: font `Plus Jakarta Sans`, token `dashboard-*`, `brand`, `status-*`.

## Alur Git tim

Branch kerja: `feat/ui-pengelola`, dibuat dari `dev`, dan PR kembali ke `dev`. Remote tim: `https://github.com/fathanra-20/Hotel-HomestayReservation.git`. Lihat `CHECKPOINT.md` untuk progres halaman.

Koneksi Figma memakai MCP remote; konfigurasinya ada di `opencode.json` tanpa token (OAuth ditangani OpenCode).
