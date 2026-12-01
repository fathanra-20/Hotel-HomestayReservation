# ReserveHotel - Frontend Pengelola

Frontend pengelola untuk sistem reservasi hotel/homestay. Proyek ini **hanya frontend**. Aplikasi dibuka langsung di **Dashboard Pengelola** — tidak ada alur login.


## Fitur yang sudah selesai

- **Dashboard Pengelola**: statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar. Akses cepat "Tipe Kamar" mengarah ke `/tipe-kamar`.
- **Tipe Kamar (`/tipe-kamar`)**: CRUD tipe kamar (tambah, edit, hapus, detail) dengan data `localStorage` prefix `hw:` melalui `src/services/tipeKamarService.js`. Field: `tipeKamar`, `jumlahKamar`, `hargaPermalam`, `fasilitas`. UI mencakup modal form, tabel, toast, dan konfirmasi hapus.

## Dashboard Pengelola

Mengikuti frame Figma `Dashboard Pengelola` (node `25:2`): sidebar 240px, bilah atas 80px, statistik, akses cepat, tabel reservasi terbaru, dan ringkasan kamar. Layout full-width responsif tanpa scaling. Angka dan empat baris reservasi memakai data statis dari `src/utils/constants.js` (TODO: wiring ke data layer `hw:`). Menu sidebar, CTA, dan tautan "Lihat semua" masih placeholder.

Route `/` menampilkan Dashboard; `/tipe-kamar` menampilkan Tipe Kamar; `/login` dan rute tak dikenal dialihkan ke `/`.

## Konvensi komponen

- `src/pages/*.jsx` hanya merakit komponen, bukan monolit.
- `src/components/ui/` berisi primitive lintas fitur (`Badge`, `ArrowLinkButton`, ikon, dll.).
- `src/components/<domain>/` berisi komponen spesifik fitur (`dashboard/`, dst.).
- `src/layouts/` berisi shell halaman (`DashboardLayout`).
- Ekstrak komponen baru setelah pola muncul di 2–3 tempat; proyek tetap memakai `.jsx`, bukan TypeScript.

## Catatan implementasi

- Autentikasi, validasi, dan hak akses asli menjadi tanggung jawab backend (TODO).
- Data disimpan lewat `src/services/storage.js` dengan prefix `hw:`; `mockApi` akan dibuat ulang saat checkpoint CRUD.
- Tidak ada folder `public` atau aset login yang tersisa; seluruh UI dibangun dari komponen dan token.

## Alur Git tim

Branch kerja: `feat/ui-pengelola`, dibuat dari `dev`, dan PR kembali ke `dev`. Lihat `CHECKPOINT.md` untuk progres halaman.

Koneksi Figma memakai MCP remote; konfigurasinya ada di `opencode.json` tanpa token (OAuth ditangani OpenCode).
