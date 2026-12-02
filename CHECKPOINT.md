# Checkpoint Frontend Pengelola

Branch: `feat/ui-pengelola` · Target PR: `dev` · Format commit: Conventional Commits
Remote tim: `https://github.com/fathanra-20/Hotel-HomestayReservation.git`

| # | Halaman / Tahap | Status | Commit | Catatan |
|---|-----------------|--------|--------|---------|
| 0 | Fondasi React + Vite + Tailwind | done |  Token dashboard/status, struktur folder, storage `hw:`, tanpa login/public |
| 1 | Halaman masuk ("daftar masuk akun") | removed | - | Dihapus; aplikasi langsung ke Dashboard tanpa alur login; aset login dibersihkan |
| 2 | Dashboard Pengelola | done | Frame Figma `25:2`; data statis; layout full responsif; akses cepat `Tipe Kamar` -> `/tipe-kamar`, `Kamar` -> `/kamar`; sidebar fixed `w-64` + drawer mobile; CTA placeholder TODO; komponen reusable; tanpa `public/` |
| 3 | CRUD tipe kamar | done |  Route `/tipe-kamar`; dummy data localStorage `hw:tipeKamar`; field `tipeKamar`, `jumlahKamar`, `hargaPermalam`, `fasilitas`; tambah, edit, hapus, detail, toast, konfirmasi hapus; modal/tabel UI dirapikan; komponen reusable |
| 4 | CRUD kamar | done | Route `/kamar`; `kamarService` localStorage `hw:kamar`; field `nomorKamar`, `tipeKamar`, `hargaPermalam`, `status`, `foto`, `reservasiAktif`; status `Aktif`/`Maintenance`; harga otomatis dari tipe; nomor kamar unik; CRUD modal; detail; konfirmasi hapus; search `nomorKamar`; filter tipe/status; reset; pagination 8; `Menampilkan X-Y dari Z kamar`; tabel desktop + kartu mobile; skeleton; empty + error `Coba Lagi`; toast; upload foto JPG/PNG max 2 MB preview; kamar `reservasiAktif` tidak bisa dihapus; `Maintenance` dijaga backend untuk pelanggan |
| 4b | CRUD fasilitas | done | Route `/fasilitas`; `fasilitasService` localStorage `hw:fasilitas`; field `id`, `name`, `icon`; tambah/edit (ganti nama otomatis sinkron ke `fasilitas` tipe kamar), hapus (lepas dari tipe kamar), `+ Atur` untuk memilih tipe kamar pemakai; 16 pilihan ikon; search nama; pagination 8; tabel desktop + kartu mobile; skeleton; empty + error `Coba Lagi`; toast; konfirmasi hapus |
| 5 | Pencarian kamar tersedia | todo | - | - |
| 6 | Reservasi | done |Route `/admin/reservasi` (+ redirect `/reservasi`); `reservasiService` localStorage `hw:reservasi`; field English + `payment`; label status satu sumber `src/constants/reservationStatus.js` (Menunggu/Dikonfirmasi/Check-in/Selesai/Dibatalkan); tabel urut `created_at` terbaru dengan kolom Kode Booking, Pelanggan, Kamar, Menginap (rentang angka `dd/MM – dd/MM/yyyy` via `src/utils/formatDate.js` + `N malam`), Total, Status, dan Aksi (hanya Detail); lebar kolom persen + `table-fixed`, tanpa scroll horizontal 1280–1920 (`overflow-x-auto` hanya pengaman <1024); search kode/nama; filter status (sinkron URL `?status=`) & rentang check-in dengan validasi; reset; pagination 8; drawer detail dari kanan memuat seluruh aksi ubah status; alur satu arah Pending->Confirmed->Checked-in->Completed, batal dari Pending/Confirmed, check-in tolak jika belum paid (tooltip `Belum dibayar`), Completed/Cancelled final; konfirmasi; toast; skeleton; empty + error `Coba Lagi`; tanpa tambah/hapus; kartu `Menunggu Pembayaran` Dashboard -> `?status=pending` |
| 7 | Pembayaran simulasi | todo | - | - |
| 8 | Detail & riwayat status reservasi | todo | - | Detail reservasi (drawer) & seluruh aksi ubah status ada di baris 6; timeline riwayat status belum |
| 9 | Riwayat + filter | todo | - | - |
