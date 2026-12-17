## Evaluasi dan Perbaikan (untuk agen AI)

Kerjakan enam perbaikan berikut secara berurutan. Jangan mengubah hal di luar cakupan ini. Setelah selesai, alur yang sudah ada (login pengelola, login pelanggan, reservasi, pembayaran) harus tetap berfungsi.

### 1. Kolom voucher
- Pelanggan tidak lagi mengetik kode. Kolom ketik diganti tombol "Pilih Voucher" yang membuka daftar voucher (poin 2). Jika kolom ketik dipertahankan sebagai cadangan, placeholder-nya tetap "Masukkan voucher".

### 2. Tampilan voucher bergaya Shopee
- Voucher tampil sebagai kartu bergaya tiket: nilai diskon di sisi kiri, rincian di sisi kanan, dengan lekukan pemisah.
- Isi kartu: nama voucher, nilai diskon (persen atau rupiah, beserta batas maksimal bila ada), minimal transaksi, dan masa berlaku.
- Setiap kartu memiliki tautan "Syarat & Ketentuan" yang membuka rincian S&K (lipat/buka atau modal).
- Hanya satu voucher yang bisa aktif. Pelanggan memilih lewat tombol "Pakai" dan dapat membatalkannya.
- Voucher yang tidak memenuhi syarat (minimal transaksi, kedaluwarsa, kuota habis) tampil redup, tidak bisa dipilih, dan menampilkan alasan singkat, misalnya "Minimal transaksi Rp500.000".
- Total harga langsung diperbarui saat voucher dipilih, dan rincian harga memuat baris "Diskon voucher".
- Warna, font, radius sudut, dan bayangan wajib memakai token/variabel tema yang sudah ada (cokelat tua, krem, font judul serif). Jangan menambah warna baru. Tampilan harus rapi di layar ponsel.
- Gunakan data dan endpoint voucher yang sudah ada. Tambahkan endpoint daftar voucher hanya bila belum tersedia. Validasi voucher tetap dilakukan ulang di backend saat reservasi dibuat.

### 3. Pencegahan double booking
- Ketersediaan dihitung per tipe kamar: sisa kamar = jumlah kamar fisik tipe tersebut dikurangi jumlah kamar tipe tersebut yang terpesan pada tanggal yang beririsan.
- Dua rentang tanggal beririsan bila `check_in_baru < check_out_lama` dan `check_out_baru > check_in_lama`. Check-in pada tanggal check-out reservasi lain tidak dianggap bentrok.
- Hanya reservasi berstatus aktif yang dihitung. Reservasi yang dibatalkan atau sudah selesai tidak dihitung.
- Tipe kamar sama dan tanggal check-in sama (atau rentang tanggal beririsan) dianggap bentrok pada tipe tersebut. Pesanan ditolak bila sisa kamar tipe itu kurang dari jumlah yang diminta, dan peringatan hanya muncul pada kondisi ini. Bila sisa kamar masih ada, pesanan mendapat kamar fisik yang berbeda dari reservasi lain.
- Tipe kamar berbeda dengan tanggal sama tidak saling memengaruhi dan tidak boleh memunculkan peringatan bentrok.
- Satu kamar fisik tidak boleh memiliki dua reservasi aktif dengan tanggal beririsan. Pemilihan kamar dan pengecekan ketersediaan dilakukan dalam satu transaksi database dengan penguncian baris (`lockForUpdate`), sehingga dua pelanggan yang memesan bersamaan tidak dapat lolos keduanya.
- Pelanggan yang sama tidak boleh memiliki dua reservasi aktif dengan tipe kamar dan tanggal check-in yang sama (mencegah klik ganda atau pengiriman ganda).
- Backend menjadi penentu akhir. Pengecekan di frontend hanya untuk menampilkan pesan lebih awal.

### 4. Bahasa pesan peringatan
Semua peringatan dan pesan kesalahan memakai bahasa Indonesia formal, tidak ada yang berbahasa Inggris. Ini mencakup pesan validasi Laravel (pastikan terjemahan `lang/id` tersedia dan `APP_LOCALE=id`), pesan error API, toast, dan teks di kedua frontend. Contoh:
- "Kamar tipe {nama} tidak tersedia pada tanggal yang dipilih. Silakan pilih tanggal atau tipe kamar lain."
- "Jumlah kamar yang diminta melebihi ketersediaan. Tersisa {n} kamar pada tanggal tersebut."

### 5. Login dengan Google
Cakupan: hanya pelanggan. Akun pengelola tetap masuk memakai email dan kata sandi.
- Di frontend pelanggan (halaman masuk dan daftar), pasang tombol resmi Google Identity Services dengan `locale: 'id'` dan teks "Masuk dengan Google". Bentuk dan ukuran disesuaikan dengan tema. Beri pemisah "atau" antara form email dan tombol Google. Halaman pengelola tidak memiliki tombol ini.
- Frontend mengirim `credential` (ID token) ke endpoint baru `POST /api/auth/google`. Backend memverifikasi token memakai `google/apiclient` (`verifyIdToken`): tanda tangan valid, `aud` sama dengan `GOOGLE_CLIENT_ID`, belum kedaluwarsa, dan `email_verified` bernilai true. Token tidak valid ditolak.
- Pencocokan akun: cari pengguna berdasarkan `google_id`, lalu berdasarkan email. Bila belum ada, buat akun pelanggan baru (nama dan foto dari Google, tanpa kata sandi). Bila email milik akun berperan pengelola, tolak dengan pesan "Akun pengelola harus masuk menggunakan email dan kata sandi." Login Google tidak boleh membuat akun pengelola atau menaikkan peran.
- Respons dan penerbitan token Sanctum sama dengan `POST /api/auth/login`, sehingga frontend memakai alur sesi yang sudah ada. Terapkan pembatasan laju seperti login biasa.
- Buat migrasi baru (jangan mengubah migrasi lama): kolom `google_id` (nullable, unique), `avatar` (nullable), dan ubah `password` menjadi nullable. Login email dan kata sandi harus menolak akun tanpa kata sandi dengan pesan yang wajar.
- Variabel lingkungan: backend `GOOGLE_CLIENT_ID`, frontend pelanggan `VITE_GOOGLE_CLIENT_ID`. Tambahkan placeholder kosong di `.env.example`. Jangan memasukkan nilai asli ke repositori.
- Tambahkan panduan penyiapan di README: di Google Cloud Console buat OAuth Client ID tipe "Web application", isi Authorized JavaScript origins dengan `http://localhost:5173`, lengkapi OAuth consent screen, dan tambahkan email penguji di "Test users" selama berstatus Testing. Redirect URI tidak diperlukan.
- Pesan galat berbahasa Indonesia formal, misalnya "Masuk dengan Google gagal. Silakan coba lagi."

### 6. Notifikasi email
Gunakan Mailable atau Notification Laravel dengan template Blade HTML kustom, bukan tampilan bawaan yang polos.

Email untuk pelanggan:
- Reservasi dibuat (menunggu pembayaran), memuat ringkasan dan instruksi pembayaran bila ada.
- Pembayaran berhasil dan reservasi terkonfirmasi.
- Reservasi dibatalkan.
- Opsional: selamat datang untuk akun baru, dan pemberitahuan reservasi baru untuk pengelola.

Pengiriman lewat antrean (`ShouldQueue`); di lokal `QUEUE_CONNECTION=sync` sudah cukup. Kegagalan mengirim email tidak boleh menggagalkan reservasi atau pembayaran: tangkap errornya dan catat di log.

Desain:
- Satu layout dasar untuk semua email: lebar maksimal 600px, berbasis tabel, CSS inline, dan terbaca baik di ponsel.
- Warna mengikuti tema aplikasi. Ambil nilai heks dari token tema di frontend (cokelat tua untuk header dan tombol, krem untuk latar, teks gelap). Email tidak mendukung variabel CSS, jadi tulis nilai heks langsung. Jangan menambah warna di luar tema.
- Judul memakai font serif dengan cadangan `Georgia, 'Times New Roman', serif`; isi memakai `Arial, Helvetica, sans-serif`. Jangan bergantung pada font web.
- Struktur: header dengan nama homestay, sapaan "Yth. {nama},", kartu ringkasan reservasi (kode reservasi, tipe kamar, jumlah kamar, check-in, check-out, jumlah malam, diskon voucher bila ada, total, status), tombol "Lihat Reservasi" ke `FRONTEND_URL`, lalu footer berisi kontak dan catatan bahwa email dikirim otomatis.
- Bahasa Indonesia formal. Tanggal ditulis "17 Desember 2026" (Carbon locale `id`, zona waktu Asia/Jakarta) dan mata uang "Rp1.500.000".
- `MAIL_FROM_NAME` diisi nama homestay dan `MAIL_FROM_ADDRESS` diisi alamat yang wajar.
- Pratinjau lokal: sediakan rute khusus lingkungan `local` (misalnya `/pratinjau-email/{jenis}`) yang menampilkan tiap email dengan data contoh. Jelaskan di README cara memakai Mailpit (`MAIL_MAILER=smtp`, `MAIL_HOST=127.0.0.1`, `MAIL_PORT=1025`, antarmuka di `http://localhost:8025`). Dengan `MAIL_MAILER=log`, email hanya tertulis di `storage/logs/laravel.log`.

### Kriteria selesai
- Placeholder voucher abu-abu dan berbunyi "Masukkan voucher". Voucher dipilih lewat kartu, total berubah, voucher yang tidak memenuhi syarat tidak bisa dipilih.
- Tipe sama dan check-in sama dengan sisa 1 kamar: pelanggan kedua ditolak. Sisa 2 kamar: keduanya berhasil dengan kamar berbeda. Tipe berbeda dengan tanggal sama: keduanya berhasil.
- Semua pesan berbahasa Indonesia formal.
- Pelanggan dapat masuk dengan Google. Akun pengelola tidak bisa masuk lewat Google.
- Email reservasi dibuat, pembayaran, dan pembatalan muncul di Mailpit dengan tampilan sesuai tema dan terbaca di ponsel.

## Panduan Penyiapan Login Google

1. Buka Google Cloud Console, pilih atau buat proyek, lalu aktifkan Google Identity Services.
2. Buka **APIs & Services > Credentials**, pilih **Create Credentials > OAuth client ID**.
3. Pilih tipe aplikasi **Web application**.
4. Isi **Authorized JavaScript origins** dengan `http://localhost:5173`. Redirect URI tidak diperlukan.
5. Lengkapi **OAuth consent screen**. Selama status aplikasi masih **Testing**, tambahkan alamat email penguji pada bagian **Test users**.
6. Salin Client ID ke variabel lingkungan berikut (jangan menaruh nilai asli di repositori):
   - Backend: `GOOGLE_CLIENT_ID`
   - Frontend pelanggan: `VITE_GOOGLE_CLIENT_ID`
7. Untuk produksi, ganti origin lokal dengan domain frontend pelanggan yang sebenarnya dan tambahkan domain tersebut sebagai JavaScript origin.

Contoh konfigurasi lokal:

```dotenv
# backend/.env
GOOGLE_CLIENT_ID=isi-client-id-anda.apps.googleusercontent.com
```

```dotenv
# frontend/pelanggan/.env
VITE_GOOGLE_CLIENT_ID=isi-client-id-anda.apps.googleusercontent.com
```

Login Google hanya tersedia untuk pelanggan. Akun pengelola tetap wajib menggunakan email dan kata sandi.

## Pratinjau Email dan Mailpit

Rute pratinjau hanya aktif saat `APP_ENV=local`:

- `http://localhost:8000/pratinjau-email/dibuat` — email reservasi dibuat/menunggu pembayaran
- `http://localhost:8000/pratinjau-email/pembayaran` — email pembayaran berhasil/terkonfirmasi
- `http://localhost:8000/pratinjau-email/pembatalan` — email reservasi dibatalkan

Untuk melihat email yang benar-benar dikirim secara lokal, gunakan Mailpit:

```dotenv
# backend/.env
MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025
QUEUE_CONNECTION=sync
```

Jalankan Mailpit, lalu buka antarmukanya di `http://localhost:8025`. Pastikan `FRONTEND_URL=http://localhost:5173` agar tombol **Lihat Reservasi** mengarah ke aplikasi pelanggan. Dengan `MAIL_MAILER=log`, email hanya ditulis ke `storage/logs/laravel.log` dan tidak dikirim ke kotak masuk.
