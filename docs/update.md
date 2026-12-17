# Update Evaluasi — 6 Poin Perbaikan

## 1. Ringkasan
- Tanggal verifikasi: 2026-12-17
- Cakupan: 6 poin dari README bagian "Evaluasi dan Perbaikan (untuk agen AI)".
- Status: **6/6 selesai (verifikasi kode statis)**. Belum ada uji runtime/manual.
- Batasan dipatuhi: tidak mengubah alur login pengelola, login pelanggan, reservasi, pembayaran di luar kebutuhan poin.

## 2. Status Per Poin
| # | Poin | Status | Bukti utama | Delta sesi ini |
|---|---|---|---|---|
| 1 | Kolom voucher | OK | `frontend/pelanggan/src/pages/CheckoutPage.tsx:812-832` | Tidak |
| 2 | Tampilan voucher ala Shopee | OK | `frontend/pelanggan/src/pages/CheckoutPage.tsx:1029-1126,981-986`, `backend/app/Services/VoucherService.php`, `backend/app/Http/Controllers/Api/VoucherController.php` | Tidak |
| 3 | Pencegahan double booking | OK | `backend/app/Http/Controllers/Api/ReservationController.php:73-160`, `frontend/pelanggan/src/pages/CheckoutPage.tsx:188-212` | Ya (guard submit frontend) |
| 4 | Bahasa pesan peringatan | OK | `backend/app/Http/Middleware/RoleMiddleware.php:19`, `backend/lang/id/validation.php:170-174`, `frontend/pelanggan/src/context/AuthContext.tsx:147`, `frontend/pelanggan/src/context/BookingContext.tsx:95` | Ya |
| 5 | Login Google (pelanggan saja) | OK | `backend/app/Http/Controllers/Api/AuthController.php:70-153`, `backend/routes/api.php:25-26`, `backend/database/migrations/2026_12_17_000003_add_google_fields_to_users_table.php`, `frontend/pelanggan/src/pages/AuthPage.tsx:95-115,341-389` | Tidak |
| 6 | Notifikasi email | OK | `backend/app/Mail/ReservationMail.php`, `backend/app/Services/ReservationNotifier.php:38`, `backend/resources/views/emails/layout.blade.php`, `backend/resources/views/emails/reservation.blade.php`, `backend/app/Http/Controllers/EmailPreviewController.php`, `backend/routes/web.php` | Ya (`queue()`) |

## 3. Detail Per Poin

### Poin 1 — Kolom voucher
- Requirement: placeholder abu-abu `"Masukkan voucher"`, gaya sama seperti placeholder kata sandi; tanpa contoh kode; pelanggan tidak mengetik kode; tombol "Pilih Voucher" membuka daftar (fallback ketik tetap boleh asal placeholder benar).
- Implementasi: input `readOnly` + `placeholder="Masukkan voucher"` + klik membuka modal; tombol "Pilih Voucher" membuka modal.
- Bukti: `frontend/pelanggan/src/pages/CheckoutPage.tsx:812-832`.

### Poin 2 — Tampilan voucher ala Shopee
- Requirement: kartu tiket (diskon kiri, rincian kanan, lekukan), isi lengkap (nama, diskon/persen/rupiah+max, min transaksi, masa berlaku), S&K lipat/buka, 1 voucher aktif + bisa batal, ineligible redup/tidak bisa dipilih + alasan, total langsung update + baris "Diskon voucher", warna/token tema existing, data/endpoint existing, backend revalidasi.
- Implementasi: modal kartu voucher dengan `getVoucherReason()`/`voucherDiscount()`; pemilihan satu `appliedVoucher` + tombol "Batalkan"; ringkasan harga menampilkan diskon. Backend memvalidasi ulang voucher saat create reservation (`VoucherService::resolve(..., lockForUpdate)`).
- Bukti: `frontend/pelanggan/src/pages/CheckoutPage.tsx:1029-1126,981-986`; `backend/app/Http/Controllers/Api/VoucherController.php`; `backend/app/Services/VoucherService.php`; `backend/app/Http/Controllers/Api/ReservationController.php:166-193`.

### Poin 3 — Pencegahan double booking
- Requirement: ketersediaan per tipe kamar; overlap `check_in_baru < check_out_lama && check_out_baru > check_in_lama`; hanya status aktif (`pending/confirmed/checked_in`); tolak bila sisa kamar < jumlah diminta; tipe berbeda tidak konflik; satu kamar fisik tidak boleh overlap; transaksi DB + `lockForUpdate`; cegah duplikat pelanggan (tipe sama + check-in sama); backend penentu akhir.
- Implementasi: `DB::transaction` mengunci user/room/roomType/daftar kamar tipe terkait/reservasi overlap aktif, menghitung kamar tersedia (`availableRooms`), menolak jika kosong, memilih kamar fisik tersedia, menyimpan reservasi+payment+log status. Frontend hanya peringatan dini ketersediaan.
- Bukti: `backend/app/Http/Controllers/Api/ReservationController.php:73-215`; `frontend/pelanggan/src/pages/CheckoutPage.tsx:188-212`.
- Delta sesi ini: tambah guard `isSubmitting` untuk mencegah klik ganda frontend (`frontend/pelanggan/src/pages/CheckoutPage.tsx`).

### Poin 4 — Bahasa pesan peringatan
- Requirement: semua pesan peringatan/error validasi Laravel/API/toast/teks frontend Indonesia formal; `lang/id` tersedia dan `APP_LOCALE=id`.
- Implementasi: ganti pesan English `Unauthenticated.`; tambah alias atribut validasi camelCase agar pesan validasi Indonesia; terjemahkan error hook frontend.
- Bukti: `backend/app/Http/Middleware/RoleMiddleware.php:19`; `backend/lang/id/validation.php:170-174`; `frontend/pelanggan/src/context/AuthContext.tsx:147`; `frontend/pelanggan/src/context/BookingContext.tsx:95`; `backend/config/app.php:81`; `backend/.env.example` (`APP_LOCALE=id`).

### Poin 5 — Login Google (pelanggan saja)
- Requirement: hanya pelanggan; tombol GIS resmi `locale:'id'` + teks "Masuk dengan Google" + pemisah "atau"; kirim `credential` ke `POST /api/auth/google`; verifikasi `verifyIdToken` (signature, aud, exp, email_verified); match `google_id` lalu email; akun baru pelanggan (tanpa password); tolak pengelola; Sanctum sama seperti login biasa; throttle sama; migrasi baru (`google_id` nullable unique, `avatar` nullable, `password` nullable); tolak login password untuk akun tanpa password; env placeholder kosong; README panduan.
- Implementasi: sesuai requirement.
- Bukti: `backend/app/Http/Controllers/Api/AuthController.php:70-153`; `backend/routes/api.php:25-26`; `backend/database/migrations/2026_12_17_000003_add_google_fields_to_users_table.php`; `backend/app/Models/User.php`; `frontend/pelanggan/src/pages/AuthPage.tsx:95-115,341-389`; `frontend/pelanggan/src/context/AuthContext.tsx`; `frontend/pelanggan/src/services/hotelService.ts`; `backend/.env.example`; `frontend/pelanggan/.env.example`; `README.md:71-95`.
- Catatan: tidak ada tombol Google di frontend pengelola.

### Poin 6 — Notifikasi email
- Requirement: Mailable/Notification + Blade HTML kustom; email reservasi dibuat (menunggu bayar + instruksi), bayar berhasil/konfirmasi, batal; ShouldQueue + sync lokal; gagal kirim tidak menggagalkan flow (log); layout 600px tabel inline mobile tema; struktur lengkap (header, "Yth.", ringkasan, tombol "Lihat Reservasi" ke `FRONTEND_URL`, footer kontak+otomatis); Indonesia formal, tanggal Carbon `id` `Asia/Jakarta`, rupiah; MAIL_FROM_*; pratinjau lokal; README Mailpit/log.
- Implementasi: `ReservationMail` (ShouldQueue, format tanggal/rupiah), `ReservationNotifier` (try/catch + Log + queue), template `emails.layout`/`emails.reservation`, trigger dari `ReservationController` (created/paid/cancelled), preview route lokal.
- Bukti: `backend/app/Mail/ReservationMail.php`; `backend/app/Services/ReservationNotifier.php`; `backend/resources/views/emails/layout.blade.php`; `backend/resources/views/emails/reservation.blade.php`; `backend/app/Http/Controllers/Api/ReservationController.php:209,253,313,384`; `backend/app/Http/Controllers/EmailPreviewController.php`; `backend/routes/web.php`; `backend/.env.example`; `README.md:97-115`.
- Delta sesi ini: `ReservationNotifier` diubah dari `send()` ke `queue()` agar konsisten dengan antrean/ShouldQueue.

## 4. Perubahan yang Dilakukan Sesi Ini
- `backend/app/Http/Middleware/RoleMiddleware.php:19` — pesan 401 Indonesia.
- `backend/lang/id/validation.php:170-174` — tambah alias atribut (`tipeKamar`, `hargaPermalam`, `nomorKamar`, `foto`, `fasilitas`).
- `frontend/pelanggan/src/context/AuthContext.tsx:147` — error hook Indonesia.
- `frontend/pelanggan/src/context/BookingContext.tsx:95` — error hook Indonesia.
- `backend/app/Services/ReservationNotifier.php:38` — `send()` -> `queue()`.
- `frontend/pelanggan/src/pages/CheckoutPage.tsx` — guard `isSubmitting` (anti double submit frontend).

> Catatan: working tree juga berisi perubahan implementasi poin 1-3,5,6 dari sesi/sebelumnya; file di atas adalah delta yang saya sentuh pada sesi ini.

## 5. Verifikasi

### Sudah dicek (statis)
- [x] Audit kode untuk 6 poin (frontend + backend + config + README).
- [x] `APP_LOCALE=id` dan terjemahan `backend/lang/id/*` tersedia.
- [x] Placeholder `.env.example` Google kosong (`GOOGLE_CLIENT_ID=`, `VITE_GOOGLE_CLIENT_ID=`).
- [x] Route preview email hanya `APP_ENV=local`.
- [x] Trigger email dipanggil pada create/pay/cancel.

### Perlu cek runtime/manual
- [ ] Jalankan migrasi dan alur utama: login pelanggan/pengelola, reservasi, bayar, batal.
- [ ] Double booking concurrency: 2 user pesan tipe sama/tanggal sama (sisa 1 harus tolak 1; sisa 2 sukses kamar berbeda; tipe beda tidak konflik).
- [ ] Login Google dengan Client ID asli (OAuth consent Testing + Test users).
- [ ] Mailpit: `MAIL_MAILER=smtp`, `MAIL_HOST=127.0.0.1`, `MAIL_PORT=1025`, `QUEUE_CONNECTION=sync`, buka `http://localhost:8025`, cek 3 email.
- [ ] `MAIL_MAILER=log` menulis ke `storage/logs/laravel.log`.

## 6. Risiko / Catatan
- Tidak ada uji runtime/PHP/Node yang dijalankan pada audit ini.
- `isSubmitting` adalah guard UX; backend tetap otoritas akhir (transaksi + lock + validasi).
- README bagian pratinjau email sempat menampilkan artefak encoding em dash (`�?"`) di terminal; konten/rute benar. Normalisasi encoding bisa dilakukan bila ada izin edit README.
- Pastikan tidak ada nilai `GOOGLE_CLIENT_ID` nyata yang masuk ke repo.
