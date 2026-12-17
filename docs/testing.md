# Uji Manual

Jalankan backend (`php artisan serve`), frontend pelanggan (`npm run dev`), dan frontend
pengelola (`npm run dev`) di lokal. Isi kolom **Hasil** setelah mengeksekusi skenario.

## Fitur Wajib

| Skenario | Langkah | Hasil diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| Register pelanggan | Buka `/auth`, pilih Daftar Baru, isi nama, telepon, email unik, kata sandi, lalu submit. | Akun tersimpan dengan role `pelanggan`, token disimpan, dan diarahkan ke `/rooms`. | |
| Login pelanggan | Logout lalu login kembali dengan email dan kata sandi terdaftar. | Login berhasil dan halaman `/bookings` dapat dibuka. | |
| Login pengelola | Buka aplikasi pengelola pada `/login`, masuk dengan akun role `pengelola`. | Login berhasil dan dashboard dapat diakses. Akun pelanggan ditolak dengan pesan error. | |
| ProtectedRoute | Buka `/checkout`, `/bookings`, atau `/admin/reservasi` tanpa login. | Diarahkan ke halaman login aplikasi terkait. | |
| CRUD tipe kamar | Pengelola membuat tipe kamar, mengubah harga, lalu menghapus tipe yang tidak memiliki kamar. | Data berubah di tabel dan API; tipe yang masih memiliki kamar ditolak 409. | |
| CRUD kamar | Tambah nomor kamar baru untuk tipe yang ada, ubah status ke `Maintenance`, lalu coba hapus kamar dengan reservasi aktif. | Kamar tersimpan; kamar maintenance tidak muncul di pencarian tersedia; hapus kamar dengan reservasi aktif ditolak 409. | |
| CRUD fasilitas | Tambah fasilitas, atur tipe kamar pemakai melalui modal, ubah nama, lalu hapus fasilitas. | Relasi `room_type_facilities` berubah dan tampil pada data tipe kamar. | |
| Pencarian kamar tersedia | Panggil `GET /api/rooms/available?check_in=...&check_out=...&guests=2` atau filter ketersediaan pengelola. | Hanya kamar `Aktif` yang kapasitasnya cukup dan tidak bentrok yang tampil. | |
| Buat reservasi | Pilih kamar dan tanggal, isi data tamu, pilih metode pembayaran, lalu konfirmasi. | Reservasi dibuat dengan kode unik; pembayaran non-tunai langsung lunas dan berstatus `confirmed`; tunai tetap `pending`. | |
| Riwayat status | Pengelola membuka detail reservasi. | Drawer menampilkan log status dari `reservation_status_logs` berurutan. | |
| Landing page | Buka `/` pelanggan. | Hero, tipe kamar unggulan beserta harga, CTA "Cari Kamar", fasilitas singkat, navbar, dan footer tampil. | |

## Aturan Bisnis

| Skenario | Langkah | Hasil diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| A - Double booking | Buat reservasi untuk kamar dan tanggal yang sudah dipesan (status bukan cancelled). | Server menolak dengan status `409` dan pesan bentrok. | |
| A - Pergantian hari | Buat reservasi baru pada kamar yang sama dengan `check_in` tepat di tanggal `check_out` reservasi sebelumnya. | Reservasi berhasil dibuat (tidak dianggap bentrok). | |
| B - Tanggal tidak valid | Kirim reservasi dengan `check_out <= check_in`. | Server menolak dengan status `422`. | |
| B - Check-in masa lalu | Kirim reservasi dengan `check_in` sebelum hari ini. | Server menolak dengan status `422`. | |
| C - Harga dan malam | Buat reservasi 2 malam dan periksa respons API. | `total_nights=2`; `total_price = price_per_night x 2` dihitung server; nilai kiriman klien diabaikan. | |
| Role pelanggan | Dengan token pelanggan, panggil endpoint pengelola, mis. `POST /api/room-types`. | Ditolak dengan status `403`. | |
| Tanpa token | Panggil `GET /api/reservations` tanpa header Authorization. | Ditolak dengan status `401`. | |

## Pembayaran dan Status

| Skenario | Langkah | Hasil diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| Pembayaran non-tunai | Buat reservasi dengan metode transfer/QRIS/kartu; panggil `POST /api/reservations/{id}/pay`. | Payment menjadi `paid`, reservasi menjadi `confirmed`, log status bertambah. | |
| Pembayaran tunai | Buat reservasi metode `tunai` (tetap `pending`), lalu pengelola menekan konfirmasi pembayaran tunai. | `POST /reservations/{id}/pay` membuat/memperbarui payment menjadi `paid`; reservasi menjadi `confirmed`. | |
| Check-in tanpa bayar | Pengelola mencoba `PATCH /reservations/{id}/status` ke `checked_in` saat payment masih `pending`. | Ditolak `422` dengan pesan pembayaran belum lunas. | |
| Alur check-in selesai | Setelah `confirmed`, pengelola ubah ke `checked_in` lalu `completed`. | Setiap transisi berhasil dan tercatat di riwayat status. | |
| Pembatalan belum bayar | Batalkan reservasi `pending` atau `confirmed` yang bukan `paid`. | Reservasi menjadi `cancelled`; payment tidak di-refund. | |
| Pembatalan sudah bayar | Batalkan reservasi `confirmed` dengan payment `paid`. | Reservasi menjadi `cancelled` dan payment menjadi `refunded` melalui gateway simulasi. | |
| Validasi nominal | Kirim amount palsu pada request pembayaran. | Server tetap memakai `reservations.total_price`. | |

## Docker dan VPS

| Skenario | Langkah | Hasil diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| Data persisten | Buat data, jalankan `docker compose down`, lalu `docker compose up -d`. | Data database dan storage tetap ada setelah container hidup kembali. | |
| Restart otomatis | Matikan/restart container atau host, lalu cek `docker compose ps`. | Container kembali berjalan (`restart: unless-stopped`). | |
| Port database tertutup | Cek `docker compose ps` dan coba akses port 3306 dari luar host. | Hanya proxy yang mempublikasikan 80/443; port database tidak terbuka ke publik. | |
| Log container | Jalankan `docker compose logs --tail=100 app` dan `docker compose logs proxy`. | Log tampil; driver `json-file` dengan rotasi 10 MB x 3. | |
| HTTPS valid | Buka kedua domain dengan `https://`. | Sertifikat valid dan konten aplikasi tampil. | |
| Dua domain aktif | Buka domain pelanggan dan domain pengelola. | Pelanggan tampil di domain pelanggan; panel pengelola tampil di domain pengelola; `/api` berfungsi di keduanya. | |
| Batas memori | Jalankan `docker stats` saat beban normal. | Pemakaian memori di bawah batas: db <= 1 GB, app <= 512 MB, proxy/web <= 128 MB. | |
| Migrasi manual | Jalankan `docker compose exec app php artisan migrate --force`. | Migrasi berjalan dan tidak dipanggil otomatis saat container start. | |
