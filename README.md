# ReserveHotel - Frontend Pengelola

Frontend pengelola untuk sistem reservasi hotel/homestay. Proyek ini **hanya frontend**. Aplikasi dibuka langsung di **Dashboard Pengelola** — tidak ada alur login.

## Fitur yang sudah selesai

- **Dashboard Pengelola**: statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar. Akses cepat `Tipe Kamar` mengarah ke `/tipe-kamar`, `Kamar` ke `/kamar`, dan `Fasilitas` ke `/fasilitas`.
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

## Dashboard Pengelola

Mengikuti frame Figma `Dashboard Pengelola` (node `25:2`): sidebar `w-64`, bilah atas 80px, statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar. Layout full-width responsif tanpa scaling. Angka dan empat baris reservasi memakai data statis dari `src/utils/constants.js`. Menu sidebar `Dashboard`, `Kelola Tipe Kamar`, `Kelola Kamar`, dan `Kelola Fasilitas` sudah aktif; `Kelola Reservasi`, `Data Pembayaran`, `Ketersediaan Kamar`, CTA, dan tautan `Lihat semua` masih placeholder sampai rute/fitur terkait selesai.

Route `/` menampilkan Dashboard; `/tipe-kamar` menampilkan Tipe Kamar; `/kamar` menampilkan Kamar; `/fasilitas` menampilkan Fasilitas; `/login` dan rute tak dikenal dialihkan ke `/`.

## Layout & konvensi komponen

- `src/pages/*.jsx` hanya merakit komponen, bukan monolit.
- `src/components/ui/` berisi primitive lintas fitur (`Badge`, `ArrowLinkButton`, `ConfirmDialog`, `Toast`, `Skeleton`, ikon, dll.).
- `src/components/<domain>/` berisi komponen spesifik fitur (`dashboard/`, `tipe-kamar/`, `kamar/`, `fasilitas/`, dst.).
- `src/layouts/` berisi shell halaman (`DashboardLayout`).
- Sidebar `DashboardLayout` fixed full-height, `w-64`, `flex-col justify-between`, `mt-auto`, drawer di mobile; konten kanan `md:ml-64`.
- Ekstrak komponen baru setelah pola muncul di 2–3 tempat; proyek tetap memakai `.jsx`, bukan TypeScript.

## Catatan implementasi

- Autentikasi, validasi sebenarnya, hak akses, dan sinkronisasi API nyata menjadi tanggung jawab backend.
- Data disimpan lewat `src/services/storage.js` dengan prefix `hw:`.
  - `hw:tipeKamar` untuk tipe kamar.
  - `hw:kamar` untuk unit kamar.
  - `hw:fasilitas` untuk fasilitas properti (tersinkron dengan `fasilitas` pada tipe kamar).
- Service memakai seed data, schema validation, dan CRUD; mudah diganti ke API tanpa mengubah komponen.
- Tidak ada folder `public` atau aset login yang tersisa; seluruh UI dibangun dari komponen dan token.
- Tema Tailwind memakai font `Plus Jakarta Sans`, token `dashboard-*`, `brand`, `status-*`, dan kartu warm.

## Alur Git tim

Branch kerja: `feat/ui-pengelola`, dibuat dari `dev`, dan PR kembali ke `dev`. Remote tim: `https://github.com/fathanra-20/Hotel-HomestayReservation.git`. Lihat `CHECKPOINT.md` untuk progres halaman.

Koneksi Figma memakai MCP remote; konfigurasinya ada di `opencode.json` tanpa token (OAuth ditangani OpenCode).
