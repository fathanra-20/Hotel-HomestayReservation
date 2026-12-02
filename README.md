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
  - Ubah status: seluruh aksi (`Catat Pembayaran`/`Batalkan`, Check-in/`Batalkan`, Check-out) berada di footer drawer Detail dengan dialog konfirmasi; `Konfirmasi` pending dihapus. Reservasi `pending` hanya `paid_at=null` tunai dan tidak boleh `confirmed` langsung; `recordCashPayment(reservationId)` `POST /api/reservations/:id/cash-payment` mengubah `payment` menjadi `tunai`, `paid`, `amount=total_price`, `paid_at=new Date().toISOString()` dan reservasi menjadi `confirmed`. Alur `pending -> cancelled` atau `pending -> confirmed` via `recordCashPayment`, lalu `confirmed -> checked_in -> completed`; `Batalkan` dari pending/confirmed; check-in ditolak bila `payment.status` belum `paid` (tombol nonaktif + tooltip `Belum dibayar`), completed/cancelled final; tanpa tambah/hapus pembayaran/reservasi. Klik `Catat Pembayaran` membuka `Catat pembayaran tunai {Rp total} untuk {kode booking}?` dengan `Batal`/`Ya, Catat`; hanya pending + `tunai` belum `paid`, selain itu error `Pembayaran tidak dapat dicatat untuk reservasi ini.`; toast `Pembayaran tunai berhasil dicatat.`; drawer/tabel diperbarui. **NOTE validasi sebenarnya di backend.**
  - Pembayaran: label `Jumlah tagihan`, metode `Tunai`, `QRIS`, `Transfer Bank`, `E-Wallet`, `Kartu`; pending `Menunggu` + `Pelanggan memilih bayar di resepsionis. Catat pembayaran setelah uang diterima.`; pending payment hanya `tunai`, `paid_at=null`; confirmed/checked_in/completed paid; pending `Catat Pembayaran`.
  - Pendukung: toast, skeleton, empty state, dan error state + `Coba Lagi`.

## Data Pembayaran (`/admin/pembayaran`)

Halaman **read-only**, tanpa tombol tambah/ubah/hapus atau `Catat Pembayaran`; pembayaran dibuat oleh pelanggan proses simulasi atau `recordCashPayment` di Kelola Reservasi. Data `localStorage` `hw:reservasi` via `listReservasi()`, `src/services/pembayaranService.js` `listPembayaran()`, tidak ada `hw:pembayaran`; field pembayaran `id`, `reservation_id`, `booking_code`, `user_name`, `method`, `amount`, `status`, `paid_at`, `created_at`, mudah diganti API. Nominal Rupiah `formatRupiah`. Catatan `Pembayaran bersifat simulasi dan tidak melibatkan uang sungguhan.`

- **Payment status**: `paid` (`Lunas`), `pending` (`Menunggu`); tidak ada `failed`, `unpaid`, `Gagal`. Pending hanya `tunai`, `paid_at=null`, `amount=total_price`; paid `paid_at` ISO non-kosong, `amount=total_price`. Metode digital `qris`, `transfer`, `ewallet`, `kartu` hanya `paid`, `paid_at` terisi; pembayaran gagal tidak disimpan; `tunai` `pending` sampai `recordCashPayment`, lalu `paid`. Sumber `src/constants/paymentStatus.js`, `src/constants/paymentMethod.js`, komponen `src/components/pembayaran/`.
- **Methods**: `qris` `QRIS`, `transfer` `Transfer Bank`, `ewallet` `E-Wallet`, `kartu` `Kartu`, `tunai` `Tunai`; raw aliases `Transfer Bank`, `Virtual Account` -> `transfer`, `E-Wallet` -> `ewallet`, `QRIS` -> `qris`, `Kartu Kredit` -> `kartu`.
- **Tabel**: `Kode Booking`, `Pelanggan`, `Metode`, `Nominal`, `Status`, `Waktu Bayar`; nominal kanan; urut `created_at` terbaru; pagination 8 `Menampilkan X-Y dari Z pembayaran`; `table-fixed` kolom persen; tidak ada scroll horizontal 1024–1920, `overflow-x-auto` hanya <1024. `PembayaranStatusBadge`, `methodLabel`. Header kolom `text-sm font-semibold leading-[16.5px]`, tanpa `uppercase`, sama Kelola Kamar.
- **Waktu Bayar**: `pending` `Bayar Di Resepsionis`, `paid` `paid_at` `formatDateTimeNumeric` `dd/MM/yyyy HH:mm`; fixed **`Asia/Jakarta`** WIB Bandung UTC+7, bukan timezone browser; simpan `paid_at` ISO UTC, rendering timezone `Asia/Jakarta`, `paid_at` tidak diubah. `formatDateTimeNumeric` `src/utils/formatDate.js`.
- **Kartu**: `Total Pendapatan Simulasi`, `Transaksi Lunas`, `Menunggu Pembayaran`, `Pembayaran Tunai`. Hanya `paid` dijumlah total; `paid_at` tidak dipakai total; `Pembayaran Tunai` jumlah `method=tunai` pending+paid `Dicatat di resepsionis`; `Dari pembayaran berstatus Lunas`, `Pembayaran berhasil`, `Perlu dipantau`; semua dari data penuh, tidak berubah filter; `PembayaranStatCards`.
- **Filter `Filter Pembayaran`**: `Pencarian`, `Status`, `Metode`, `Dari`, `Sampai`; satu baris; `Semua status`, `Semua metode`; status `Lunas`, `Menunggu`; `QRIS`, `Transfer Bank`, `E-Wallet`, `Kartu`, `Tunai`; rentang tanggal `created_at`, bukan `paid_at`, `Sampai >= Dari`, error `Tanggal akhir harus setelah tanggal awal.`; `Reset` no icon; search `booking_code`/`user_name`; `?status=paid`, `?status=pending`, `?status=all`, `reset`. Halaman `/admin/pembayaran`; laptop 1024–1920; tidak mengubah logic filter.
- **Pendukung**: skeleton, `Tidak ada data pembayaran.`, error + `Coba Lagi`; hak akses halaman diperiksa backend, bukan hanya menu; read-only UI tidak berarti auth. Frontend validasi kenyamanan, backend re-check.

## Dashboard Pengelola

Mengikuti frame Figma `Dashboard Pengelola` (node `25:2`): sidebar `w-64`, bilah atas 80px, statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar. Layout full-width responsif tanpa scaling. Angka dan empat baris reservasi memakai data statis dari `src/utils/constants.js`. Menu sidebar `Dashboard`, `Kelola Tipe Kamar`, `Kelola Kamar`, `Kelola Fasilitas`, `Kelola Reservasi`, dan `Data Pembayaran` sudah aktif; `Ketersediaan Kamar` dan CTA masih placeholder sampai rute/fitur terkait selesai. Akses cepat `Pembayaran` membuka `/admin/pembayaran`. Kartu `Menunggu Pembayaran` membuka `/admin/reservasi?status=pending`.

Route `/` menampilkan Dashboard; `/tipe-kamar` menampilkan Tipe Kamar; `/kamar` menampilkan Kamar; `/fasilitas` menampilkan Fasilitas; `/admin/reservasi` menampilkan Reservasi (rute kanonik), `/reservasi` dialihkan ke `/admin/reservasi`; `/admin/pembayaran` menampilkan Data Pembayaran (rute kanonik), `/pembayaran` dialihkan ke `/admin/pembayaran`; `/login` dan rute tak dikenal dialihkan ke `/`.

## Layout & konvensi komponen

- `src/pages/*.jsx` hanya merakit komponen, bukan monolit.
- `src/components/ui/` berisi primitive lintas fitur (`Badge`, `ArrowLinkButton`, `ConfirmDialog`, `Toast`, `Skeleton`, ikon, dll.).
- `src/components/<domain>/` berisi komponen spesifik fitur (`dashboard/`, `tipe-kamar/`, `kamar/`, `fasilitas/`, `reservasi/`, `pembayaran/`, dst.).
- `src/constants/` berisi konstanta lintas fitur (mis. `reservationStatus.js` sebagai sumber label/badge status reservasi; `paymentStatus.js` status `paid|pending`, `paymentMethod.js` metode `qris`, `transfer`, `ewallet`, `kartu`, `tunai`, label `Tunai`).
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
- Service memakai seed data, schema validation, dan CRUD untuk domain yang relevan; `pembayaranService` read-only; mudah diganti ke API tanpa mengubah komponen. `recordCashPayment` memperbarui reservasi; `POST /api/reservations/:id/cash-payment`; **NOTE validasi sebenarnya di backend**; `hw:reservasi`.
- Label/badge status reservasi bersumber tunggal dari `src/constants/reservationStatus.js`; label/badge pembayaran `src/constants/paymentStatus.js` + `PembayaranStatusBadge`; metode `src/constants/paymentMethod.js`. Format tanggal reservasi (`dd/MM – dd/MM/yyyy`, `N malam`, `dd/MM/yyyy`) memakai `src/utils/formatDate.js` dengan parse manual tanpa `new Date()` pada string; `formatDateNumeric`/`formatDateRange`, `formatDateTimeNumeric` `Asia/Jakarta`, `paid_at` ISO UTC disimpan tidak diubah; `formatRupiah` `id-ID IDR`.
- Tidak ada folder `public` atau aset login yang tersisa; seluruh UI dibangun dari komponen dan token.
- Tema Tailwind memakai font `Plus Jakarta Sans`, token `dashboard-*`, `brand`, `status-*`, dan kartu warm.

## Alur Git tim

Branch kerja: `feat/ui-pengelola`, dibuat dari `dev`, dan PR kembali ke `dev`. Remote tim: `https://github.com/fathanra-20/Hotel-HomestayReservation.git`. Lihat `CHECKPOINT.md` untuk progres halaman.

Koneksi Figma memakai MCP remote; konfigurasinya ada di `opencode.json` tanpa token (OAuth ditangani OpenCode).
