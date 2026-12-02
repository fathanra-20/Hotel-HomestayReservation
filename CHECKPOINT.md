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
| 6 | Reservasi | todo | - | - |
| 7 | Pembayaran simulasi | todo | - | - |
| 8 | Detail & riwayat status reservasi | todo | - | - |
| 9 | Riwayat + filter | todo | - | - |
