# ReserveHotel - Frontend Pengelola

Frontend pengelola untuk sistem reservasi hotel/homestay. Proyek ini **hanya frontend**. Aplikasi dibuka langsung di **Dashboard Pengelola** — tidak ada alur login.

## Fitur yang sudah selesai

- **Dashboard Pengelola**: statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar. Akses cepat `Tipe Kamar` mengarah ke `/tipe-kamar`, `Kamar` ke `/kamar`, `Fasilitas` ke `/fasilitas`, dan `Reservasi` ke `/admin/reservasi`. Kartu `Menunggu Pembayaran` membuka `/admin/reservasi?status=pending`.
- **Tipe Kamar (`/tipe-kamar`)**: CRUD tipe kamar (tambah, edit, hapus, detail) dengan data `localStorage` prefix `hw:` melalui `src/services/tipeKamarService.js`. Field: `tipeKamar`, `jumlahKamar`, `hargaPermalam`, `fasilitas`. UI mencakup modal form, tabel, toast, dan konfirmasi hapus.
- **Kamar (`/kamar`)**: CRUD kamar/unit kamar dengan data `localStorage` prefix `hw:` melalui `src/services/kamarService.js`. Field: `id`, `nomorKamar`, `tipeKamar`, `hargaPermalam`, `status`, `foto`, `reservasiAktif`. Status kamar: `Aktif`, `Maintenance`. Harga per malam otomatis mengikuti tipe kamar yang dipilih. Nomor kamar tidak boleh kembar.
  - Tampilan: tabel desktop, kartu mobile, kolom `Foto`, `Nomor Kamar`, `Tipe`, `Harga / Malam`, `Status`, `Aksi`, harga `IDR`, badge status, pagination 8 per halaman, teks `Menampilkan X-Y dari Z kamar`.
  - Pencarian/filter: cari `nomorKamar`, filter `tipeKamar`, filter `status`, reset.
  - CRUD: tambah/edit via modal yang sama, hapus via dialog konfirmasi, detail kamar, toast sukses/error.
  - Upload foto: JPG/PNG, maksimal 2 MB, preview, disimpan sebagai data URL. Frontend menampilkan pesan error di bawah field; validasi sebenarnya tetap ditanggung backend.
  - Aturan bisnis di UI: kamar dengan `reservasiAktif: true` tidak bisa dihapus. `Maintenance` tidak ditampilkan ke pelanggan, dijaga backend.
  - Pendukung: skeleton loading, empty state, error state + `Coba Lagi`, sidebar drawer mobile.
- **Fasilitas (`/fasilitas`)**: CRUD fasilitas properti dengan data `localStorage` prefix `hw:` melalui `src/services/fasilitasService.js`. Field: `id`, `name`, `icon`. UI mencakup tabel desktop + kartu mobile, pencarian nama, pagination 8 per halaman (`Menampilkan X-Y dari Z fasilitas`), modal form dengan pemilih 16 ikon, toast, konfirmasi hapus, skeleton loading, empty state, dan error state + `Coba Lagi`.
  - Sinkronisasi tipe kamar: mengubah nama fasilitas otomatis memperbarui daftar `fasilitas` pada tipe kamar; menghapus fasilitas melepasnya dari semua tipe kamar; tombol `+ Atur` membuka modal untuk memilih tipe kamar yang memakai fasilitas. Kolom `Jumlah Tipe Kamar` menampilkan jumlah dan nama tipe kamar terkait.
- **Reservasi (`/admin/reservasi`)**: daftar semua reservasi dengan data `localStorage` prefix `hw:` melalui `src/services/reservasiService.js`. Field: `id`, `booking_code`, `user_name`, `user_email`, `user_phone`, `room_number`, `room_type_name`, `room_image`, `check_in`, `check_out`, `total_nights`, `guest_count`, `price_per_night`, `total_price`, `status`, `created_at`, `payment` (`method`, `status`, `amount`, `paid_at`). Status: `pending`, `confirmed`, `checked_in`, `completed`, `cancelled`.
  - Tampilan: tabel semua reservasi urut `created_at` terbaru; kolom Kode Booking, Pelanggan, Kamar (nomor + tipe), Menginap (rentang angka `dd/MM – dd/MM/yyyy` + `N malam` via `src/utils/formatDate.js`), Total (Rupiah), badge status, dan Aksi (tombol Detail); pagination 8 (`Menampilkan X-Y dari Z reservasi`); lebar kolom persen dengan `table-fixed` sehingga tidak ada scroll horizontal pada 1280–1920, `overflow-x-auto` hanya pengaman <1024.
  - Pencarian/filter: cari `booking_code`/`user_name`, filter status (tersinkron URL `?status=`), filter rentang tanggal check-in dengan validasi tanggal akhir, dan reset.
  - Detail (drawer kanan): kode booking + badge, data pelanggan, kamar (foto/nomor/tipe), menginap (check-in/check-out format `dd/MM/yyyy`), rincian biaya, dan pembayaran simulasi.
  - Ubah status: seluruh aksi (Konfirmasi/Batalkan, Check-in/Batalkan, Check-out) berada di footer drawer Detail dengan dialog konfirmasi; alur satu arah `pending -> confirmed -> checked_in -> completed`, batal hanya dari pending/confirmed, check-in ditolak bila `payment.status` belum `paid` (tombol nonaktif + tooltip `Belum dibayar`), completed/cancelled final; tanpa tambah/hapus.
  - Pendukung: toast, skeleton, empty state, dan error state + `Coba Lagi`.

## Dashboard Pengelola

Mengikuti frame Figma `Dashboard Pengelola` (node `25:2`): sidebar `w-64`, bilah atas 80px, statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar. Layout full-width responsif tanpa scaling. Angka dan empat baris reservasi memakai data statis dari `src/utils/constants.js`. Menu sidebar `Dashboard`, `Kelola Tipe Kamar`, `Kelola Kamar`, `Kelola Fasilitas`, dan `Kelola Reservasi` sudah aktif; `Data Pembayaran`, `Ketersediaan Kamar`, dan CTA masih placeholder sampai rute/fitur terkait selesai. Kartu `Menunggu Pembayaran` membuka `/admin/reservasi?status=pending`.

Route `/` menampilkan Dashboard; `/tipe-kamar` menampilkan Tipe Kamar; `/kamar` menampilkan Kamar; `/fasilitas` menampilkan Fasilitas; `/admin/reservasi` menampilkan Reservasi (rute kanonik), `/reservasi` dialihkan ke `/admin/reservasi`; `/login` dan rute tak dikenal dialihkan ke `/`.

## Layout & konvensi komponen

- `src/pages/*.jsx` hanya merakit komponen, bukan monolit.
- `src/components/ui/` berisi primitive lintas fitur (`Badge`, `ArrowLinkButton`, `ConfirmDialog`, `Toast`, `Skeleton`, ikon, dll.).
- `src/components/<domain>/` berisi komponen spesifik fitur (`dashboard/`, `tipe-kamar/`, `kamar/`, `fasilitas/`, `reservasi/`, dst.).
- `src/constants/` berisi konstanta lintas fitur (mis. `reservationStatus.js` sebagai sumber label/badge status reservasi).
- `src/layouts/` berisi shell halaman (`DashboardLayout`).
- Sidebar `DashboardLayout` fixed full-height, `w-64`, `flex-col justify-between`, `mt-auto`, drawer di mobile; konten kanan `md:ml-64`.
- Ekstrak komponen baru setelah pola muncul di 2–3 tempat; proyek tetap memakai `.jsx`, bukan TypeScript.

## Catatan implementasi

- Autentikasi, validasi sebenarnya, hak akses, dan sinkronisasi API nyata menjadi tanggung jawab backend.
- Data disimpan lewat `src/services/storage.js` dengan prefix `hw:`.
  - `hw:tipeKamar` untuk tipe kamar.
  - `hw:kamar` untuk unit kamar.
  - `hw:fasilitas` untuk fasilitas properti (tersinkron dengan `fasilitas` pada tipe kamar).
  - `hw:reservasi` untuk data reservasi (field English + objek `payment`).
- Service memakai seed data, schema validation, dan CRUD; mudah diganti ke API tanpa mengubah komponen.
- Label/badge status reservasi bersumber tunggal dari `src/constants/reservationStatus.js`; format tanggal reservasi (`dd/MM – dd/MM/yyyy`, `N malam`, `dd/MM/yyyy`) memakai `src/utils/formatDate.js` dengan parse manual tanpa `new Date()` pada string.
- Tidak ada folder `public` atau aset login yang tersisa; seluruh UI dibangun dari komponen dan token.
- Tema Tailwind memakai font `Plus Jakarta Sans`, token `dashboard-*`, `brand`, `status-*`, dan kartu warm.

## Alur Git tim

Branch kerja: `feat/ui-pengelola`, dibuat dari `dev`, dan PR kembali ke `dev`. Remote tim: `https://github.com/fathanra-20/Hotel-HomestayReservation.git`. Lihat `CHECKPOINT.md` untuk progres halaman.

Koneksi Figma memakai MCP remote; konfigurasinya ada di `opencode.json` tanpa token (OAuth ditangani OpenCode).
