# Skenario Pengujian Sistem (Black-Box Testing)

Dokumen ini berisi daftar kasus uji fungsional untuk memvalidasi alur **Pelanggan**, **Pengelola**, dan aturan bisnis **Backend/Database** pada aplikasi Reservasi Hotel & Homestay.

---

## 1. Modul Autentikasi & Hak Akses (`USERS`)

| ID | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan (Expected) | Status |
| :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | Registrasi akun pelanggan baru | Isi nama, email unik, nomor HP, dan password valid pada form Register. | Akun tersimpan dengan `role = pelanggan`, mengembalikan token/sesi aktif, dan masuk ke halaman utama. | `[ ]` |
| **AUTH-02** | Validasi email duplikat saat registrasi | Daftar menggunakan alamat email yang sudah terdaftar di database. | Sistem menolak registrasi dengan status `422` dan menampilkan pesan bahwa email sudah digunakan. | `[ ]` |
| **AUTH-03** | Login sebagai Pelanggan | Masukkan kredensial akun ber-role `pelanggan`. | Berhasil login dan diarahkan ke antarmuka Pelanggan (`/`). | `[ ]` |
| **AUTH-04** | Login sebagai Pengelola | Masukkan kredensial akun ber-role `pengelola`. | Berhasil login dan memiliki akses penuh ke Dashboard Pengelola (`/admin`). | `[ ]` |
| **AUTH-05** | Proteksi endpoint/halaman Pengelola | Akses API/halaman Pengelola menggunakan akun `pelanggan` atau tanpa token login. | Sistem menolak akses dengan respons `401 Unauthorized` atau `403 Forbidden`. | `[ ]` |

---

## 2. Modul Master Data Pengelola (`ROOM_TYPES`, `ROOMS`, `FACILITIES`)

| ID | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan (Expected) | Status |
| :--- | :--- | :--- | :--- | :--- |
| **MSTR-01** | Tambah tipe kamar & relasi fasilitas | Buat tipe kamar baru beserta harga/malam, kapasitas, foto, dan centang beberapa fasilitas. | Tipe kamar tersimpan dan relasi fasilitas tercatat pada tabel pivot `room_type_facilities`. | `[ ]` |
| **MSTR-02** | Tambah unit kamar fisik | Tambahkan nomor kamar (misal `SV-103`) yang terhubung ke salah satu tipe kamar. | Kamar berhasil disimpan; duplikasi nomor kamar yang sama ditolak oleh sistem. | `[ ]` |
| **MSTR-03** | Ubah status kamar ke `maintenance` | Ubah status unit kamar dari `aktif` menjadi `maintenance`. | Status tersimpan dan unit kamar otomatis tidak dihitung sebagai kamar tersedia di sisi Pelanggan. | `[ ]` |
| **MSTR-04** | Kelola master fasilitas | Tambah, ubah ikon/nama, dan hapus fasilitas yang tidak terikat reservasi aktif. | Perubahan fasilitas langsung tercermin pada daftar tipe kamar terkait. | `[ ]` |

---

## 3. Modul Ketersediaan & Anti-Double Booking (`RESERVATIONS`)

| ID | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan (Expected) | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BOOK-01** | Pencarian kamar berdasarkan tanggal | Cari kamar tersedia untuk rentang `check_in` dan `check_out` serta jumlah tamu tertentu. | Hanya menampilkan tipe/unit kamar berstatus `aktif` dengan kapasitas mencukupi dan bebas bentrok jadwal. | `[ ]` |
| **BOOK-02** | Buat reservasi baru oleh Pelanggan | Pilih kamar tersedia, konfirmasi tanggal menginap, dan submit checkout. | Reservasi terbuat dengan `booking_code` unik, `total_nights` & `total_price` terhitung akurat oleh server, `status = pending`, dan `payment_deadline` terisi. | `[ ]` |
| **BOOK-03** | Validasi *anti-double booking* (bentrok) | Ajukan reservasi baru pada unit kamar yang sama dengan tanggal bertumpuk (`existing.check_in < new.check_out` dan `existing.check_out > new.check_in`). | Server menolak transaksi dan mengembalikan pesan bahwa kamar tidak tersedia pada tanggal tersebut. | `[ ]` |
| **BOOK-04** | Reservasi berurutan di tanggal check-out | Ajukan reservasi baru pada unit kamar yang sama dengan `check_in` tepat di tanggal `check_out` tamu sebelumnya. | Reservasi diizinkan dan berhasil dibuat karena tidak terjadi tumpang tindih malam menginap. | `[ ]` |
| **BOOK-05** | Kalender ketersediaan 7 hari (Pengelola) | Buka halaman Ketersediaan Kamar di panel Pengelola dan filter berdasarkan tipe kamar. | Grid 7 hari menampilkan status akurat (`Tersedia`, `Terisi/Pending`, atau `Maintenance`) sesuai data reservasi. | `[ ]` |

---

## 4. Modul Pembayaran & Siklus Status (`PAYMENTS`, `RESERVATION_STATUS_LOGS`)

| ID | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan (Expected) | Status |
| :--- | :--- | :--- | :--- | :--- |
| **PAY-01** | Simulasi pembayaran non-tunai (Pelanggan) | Lakukan konfirmasi pembayaran simulasi (`transfer`/`qris`/`ewallet`) sebelum melewati `payment_deadline`. | Status pembayaran berubah menjadi `paid` (`paid_at` terisi), status reservasi menjadi `confirmed`, dan log perubahan tercatat. | `[ ]` |
| **PAY-02** | Konfirmasi pembayaran tunai oleh Pengelola | Pada reservasi `pending`, klik konfirmasi pembayaran tunai di panel Pengelola. | Terbentuk entri di tabel `payments` (`method = tunai`, `status = paid`), reservasi berubah `confirmed`, dan tercatat `changed_by` ID Pengelola. | `[ ]` |
| **PAY-03** | Kedaluwarsa batas waktu bayar (*deadline*) | Akses detail reservasi `pending` yang sudah melewati waktu `payment_deadline`. | Sistem otomatis mengubah status reservasi menjadi `cancelled` sehingga kamar kembali tersedia untuk tamu lain. | `[ ]` |
| **PAY-04** | Alur Check-in hingga Selesai | Pengelola mengubah status reservasi dari `confirmed` -> `checked_in` -> `completed`. | Setiap transisi status valid tersimpan dan tampil berurutan di panel Riwayat Status Reservasi. | `[ ]` |
| **PAY-05** | Pembatalan reservasi yang sudah lunas | Batalkan reservasi yang status pembayarannya sudah `paid`. | Status reservasi menjadi `cancelled` dan status pembayaran terkait diperbarui menjadi `refunded`. | `[ ]` |
