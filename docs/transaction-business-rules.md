# Transaction Business Rules & Implementation Contract

Dokumen ini mendokumentasikan **aturan bisnis final yang telah disetujui** untuk modul transaksi reservasi & pembayaran pada proyek **Hotel-HomestayReservation**, serta memisahkan secara tegas antara **Aturan Bisnis** dan **Catatan Implementasi Teknis** berdasarkan audit kesiapan backend saat ini.

---

## 1. Reservation (Pembuatan & Aturan Dasar)

### Aturan Bisnis
1. **Aktor yang berwenang:** Hanya pelanggan yang terautentikasi (`role = 'pelanggan'`) yang dapat membuat reservasi.
2. **Validasi tanggal:** `check_out` harus lebih lambat daripada `check_in` (`check_out > check_in`).
3. **Kalkulasi durasi:** `total_nights` wajib dihitung oleh backend (otoritatif; tidak mempercayai nilai dari client).
4. **Validasi jumlah tamu:** `guest_count` harus lebih besar dari `0` (`guest_count > 0`) dan tidak boleh melebihi kapasitas tipe kamar (`room_types.capacity`).
5. **Sumber & snapshot harga:**
   - Harga per malam diambil dari `room_types.price`.
   - Nilai harga pada saat pemesanan disimpan sebagai snapshot pada `reservations.price_per_night`.
6. **Kalkulasi total biaya:** `total_price` wajib dihitung oleh backend (`price_per_night * total_nights`).
7. **Kode publik:** Sistem menghasilkan `booking_code` yang unik untuk referensi eksternal/publik.
8. **Status awal:** Setiap reservasi baru dimulai dengan status `pending`.
9. **Batas waktu pembayaran:** Setiap reservasi `pending` memiliki batas waktu pembayaran (`payment_deadline`) selama **15 menit** sejak reservasi dibuat.

### Catatan Implementasi Teknis
- Tabel `reservations` sudah memiliki `CHECK` constraints di level database untuk `check_out > check_in`, `total_nights > 0`, `guest_count > 0`, dan `price_per_night >= 0 AND total_price >= 0`.
- Validasi `guest_count <= room_types.capacity` dan status kamar (`rooms.status === 'Aktif'`) harus ditegakkan di layer aplikasi (FormRequest / Service) karena tidak ada `CHECK` lintas tabel di database.
- `booking_code` (`varchar(30)`, unique) sebaiknya di-generate secara deterministik/aman dari collision (misalnya prefix + tanggal + random/sequence) di dalam transaksi.

---

## 2. Availability & Double Booking Prevention

### Aturan Bisnis
1. **Kondisi overlap tanggal:** Dua rentang tanggal dianggap bertumpang tindih jika dan hanya jika:
   ```text
   existing.check_in < requested.check_out AND existing.check_out > requested.check_in
   ```
   *(Check-out pada hari yang sama dengan check-in tamu berikutnya diperbolehkan.)*
2. **Reservasi yang memblokir (blocking):**
   - `pending` yang **belum kedaluwarsa** (`payment_deadline > now()`, atau `payment_deadline IS NULL` jika ada data legacy).
   - `confirmed`.
   - `checked_in`.
3. **Reservasi yang tidak memblokir (non-blocking):**
   - `pending` yang **sudah kedaluwarsa** (`payment_deadline IS NOT NULL AND payment_deadline <= now()`).
   - `cancelled`.
   - `completed`.
4. **Validasi ganda:** Ketersediaan kamar wajib divalidasi saat pencarian kamar dan divalidasi ulang secara otoritatif saat pembuatan reservasi.
5. **Pencegahan race condition:** Pembuatan reservasi harus menggunakan database transaction dan mekanisme locking yang sesuai untuk mencegah double booking pada request konkuren.
6. **Efek kedaluwarsa instan:** Reservasi `pending` yang sudah melewati `payment_deadline` **tidak boleh** memblokir ketersediaan kamar, bahkan sebelum statusnya diubah secara fisik menjadi `cancelled` di database.

### Catatan Implementasi Teknis
- Indeks `idx_reservations_room_dates (room_id, check_in, check_out)` sudah tersedia pada tabel `reservations`.
- Query referensi pada `database/availability-room-query.sql` saat ini hanya mengecualikan `status <> 'cancelled'`; implementasi backend harus memperbaikinya agar hanya memblokir `status IN ('confirmed', 'checked_in')` atau (`status = 'pending' AND (payment_deadline IS NULL OR payment_deadline > NOW())`).
- Untuk mencegah concurrent double booking di MariaDB/InnoDB:
  - Bungkus proses pembuatan reservasi dalam `DB::transaction(...)`.
  - Kunci baris kamar target (`SELECT ... FROM rooms WHERE room_id = ? FOR UPDATE`) sebelum melakukan pengecekan overlap dan `INSERT` reservasi, sehingga dua transaksi konkuren untuk kamar yang sama akan dieksekusi secara serial pada kamar tersebut.
  - Pastikan kamar berstatus `'Aktif'` (bukan `'Maintenance'`).

---

## 3. Reservation Status & State Machine

### Aturan Bisnis
Status yang diizinkan pada `reservations.status`:
- `pending`
- `confirmed`
- `checked_in`
- `completed`
- `cancelled`

Transisi status yang diizinkan:
| Dari | Ke | Pemicu / Aktor yang Diizinkan |
| :--- | :--- | :--- |
| `pending` | `confirmed` | Pembayaran simulasi berhasil (pelanggan) atau konfirmasi penerimaan tunai (pengelola). |
| `pending` | `cancelled` | Pelanggan (milik sendiri), pengelola, atau kedaluwarsa otomatis oleh sistem. |
| `confirmed` | `checked_in` | Pengelola. |
| `confirmed` | `cancelled` | Pelanggan (milik sendiri) atau pengelola. |
| `checked_in` | `completed` | Pengelola. |

Aturan tambahan:
- **Tidak ada transisi lain yang diizinkan.**
- `cancelled` dan `completed` adalah **terminal states** (tidak dapat diubah ke status lain).

### Catatan Implementasi Teknis
- Gunakan `lockForUpdate()` pada baris `reservations` di dalam `DB::transaction(...)` sebelum mengevaluasi dan mengubah status agar transisi konkuren (misalnya pembayaran bersamaan dengan pembatalan/kedaluwarsa) tidak menyebabkan state corrupt.
- Gunakan enum PHP atau konstanta terpusat untuk daftar status dan peta transisi yang valid.

---

## 4. Payment Deadline & Expiration

### Aturan Bisnis
1. **Durasi seragam:** Batas waktu pembayaran adalah **15 menit** untuk **semua metode pembayaran**, termasuk `tunai`.
2. **Perilaku metode tunai:**
   - Reservasi dengan metode `tunai` tetap berstatus `pending` sampai pengelola mengonfirmasi penerimaan pembayaran.
   - Pengelola harus mengonfirmasi pembayaran tunai sebelum batas waktu 15 menit berakhir.
3. **Mekanisme kedaluwarsa (lazy expiration):**
   - Jika `payment_deadline` telah terlewati sementara reservasi masih `pending`, sistem secara otomatis membatalkannya (`pending` -> `cancelled`) ketika pengecekan sistem yang relevan terjadi (misalnya saat melihat detail/daftar reservasi, mencoba membayar, atau konfirmasi pembayaran).
   - Scheduled job / cron tidak diwajibkan untuk proyek ini.
4. **Keamanan konkurensi:** Proses kedaluwarsa, konfirmasi pembayaran, dan pembuatan reservasi harus aman terhadap request yang berjalan bersamaan.

### Catatan Implementasi Teknis
- Terapkan helper/service expiration (misalnya `expireIfPastDeadline`) yang dijalankan di dalam `DB::transaction(...)` dengan `lockForUpdate()` pada baris reservasi.
- Saat lazy expiration membatalkan reservasi `pending`, sistem wajib mencatat status log dengan `old_status = 'pending'`, `new_status = 'cancelled'`, dan `changed_by = NULL` dalam transaksi yang sama.

---

## 5. Payment

### Aturan Bisnis
1. **Metode pembayaran yang diizinkan:**
   - `tunai`
   - `qris`
   - `transfer`
2. **Status pembayaran yang diizinkan:**
   - `pending`
   - `paid`
   - `refunded`
3. **Aturan pemrosesan:**
   - `qris` dan `transfer` menggunakan mekanisme pembayaran simulasi.
   - Pembayaran yang berhasil mengubah `payments.status` menjadi `paid` dan `reservations.status` menjadi `confirmed`.
   - Pembayaran yang gagal membiarkan reservasi tetap `pending` (dan `payments.status` tetap `pending`).
   - Pembayaran **tidak boleh** berhasil setelah `payment_deadline` terlewati.
   - Request pembayaran duplikat harus ditangani secara **idempoten** (tidak menggandakan record pembayaran atau mengulang efek samping yang sudah terjadi).
   - Metode `tunai` tetap `pending` hingga pengelola mengonfirmasi penerimaan uang.
   - Konfirmasi oleh pengelola menandai `payments.status = 'paid'` dan `reservations.status = 'confirmed'`.
   - `payments.amount` harus sama dengan `reservations.total_price`.
   - `payments.paid_at` wajib diisi saat pembayaran berhasil (`paid`).
   - Pembaruan pada `payments` dan `reservations` harus terjadi dalam **satu database transaction**.
   - Mengikuti desain ERD: **satu record pembayaran per reservasi** (`payments.reservation_id` bersifat `UNIQUE`).

### Catatan Implementasi Teknis
- Skema `payments` saat ini menggunakan `reservation_id` `UNIQUE` dan `method` bertipe `VARCHAR(50)` (`NOT NULL`), sehingga validasi nilai enum `method` (`tunai`, `qris`, `transfer`) harus ditegakkan pada layer aplikasi.
- **Alur pemilihan metode & pembuatan record `payments`:**
  - Karena `payments.method` bersifat `NOT NULL`, record `payments` dapat dibuat dengan `status = 'pending'` saat reservasi dibuat (jika `method` dipilih saat checkout/create reservation) **atau** dibuat secara upsert/firstOrCreate saat pelanggan memilih metode/membayar. Karena `reservation_id` unik, kedua pendekatan tetap kompatibel dengan skema asalkan di-handle idempoten di dalam transaksi.
  - Perlu perhatian: [PaymentSeeder.php](file:///d:/!Project/PAW-Akhir/Hotel-HomestayReservation/backend/database/seeders/PaymentSeeder.php#L24) saat ini mengisi `'method' => 'Transfer Bank'`, sedangkan aturan final menetapkan `'transfer'`.
- **Idempotensi:** Jika `payments.status` sudah `paid` pada reservasi `confirmed` dan request pembayaran simulasi yang sama datang lagi, kembalikan respons sukses/state saat ini tanpa error 500 atau duplikasi log, atau tolak dengan pesan konsisten sesuai kontrak API yang dipilih—tetapi jangan pernah mengubah state atau membuat record kedua.

---

## 6. Cancellation & Refund

### Aturan Bisnis
1. **Otorisasi pembatalan:**
   - Pelanggan dapat membatalkan reservasi miliknya sendiri yang berstatus `pending` atau `confirmed`.
   - Pengelola dapat membatalkan reservasi siapa pun yang berstatus `pending` atau `confirmed`.
   - Pelanggan **tidak boleh** membatalkan reservasi milik pelanggan lain.
2. **Batasan pasca check-in:** Pembatalan standar tidak diizinkan setelah reservasi berstatus `checked_in` (atau `completed` / `cancelled`).
3. **Aturan refund:**
   - Pembatalan reservasi `pending` tidak menghasilkan refund.
   - Pembatalan reservasi `confirmed` yang sudah `paid` mengubah `payments.status` menjadi `refunded`.
   - Refund bersifat **simulasi** (tidak ada integrasi payment gateway atau transfer uang sungguhan).
   - Nilai refund adalah **penuh (full)** berdasarkan jumlah yang telah dibayar (`payments.amount`).
   - Pembayaran yang sudah berstatus `refunded` **tidak dapat** di-refund ulang.

### Catatan Implementasi Teknis
- Pembatalan reservasi `confirmed` dengan pembayaran `paid` harus memperbarui `reservations.status = 'cancelled'`, `payments.status = 'refunded'`, dan menyisipkan baris ke `reservation_status_logs` dalam satu `DB::transaction(...)` dengan row lock (`lockForUpdate()`).

---

## 7. Status Logs

### Aturan Bisnis
1. Setiap perubahan status reservasi wajib dicatat di `reservation_status_logs` (termasuk pembuatan reservasi awal jika dicatat sebagai `NULL -> pending`).
2. `changed_by` merujuk ke `users.user_id`.
3. Perubahan yang dihasilkan oleh sistem (misalnya auto-cancel karena `payment_deadline` habis) menggunakan `NULL` untuk `changed_by`.
4. Perubahan status reservasi dan penyimpanan log harus bersifat **atomik** (dalam satu database transaction).

### Catatan Implementasi Teknis
- Skema tabel `reservation_status_logs` sudah mendukung `old_status` nullable, `changed_by` nullable dengan `ON DELETE SET NULL`, dan `changed_at` default `CURRENT_TIMESTAMP`.

---

## 8. Roles & Authorization Matrix

### Aturan Bisnis
| Aktor | Kemampuan yang Diizinkan |
| :--- | :--- |
| **Pelanggan** (`pelanggan`) | Membuat reservasi; melihat reservasi miliknya sendiri; membayar reservasi miliknya sendiri; membatalkan reservasi miliknya sendiri yang eligible (`pending` / `confirmed`). |
| **Pengelola** (`pengelola`) | Melihat semua reservasi; mengonfirmasi pembayaran tunai; membatalkan reservasi yang eligible (`pending` / `confirmed`); melakukan check-in tamu (`confirmed` -> `checked_in`); menandai reservasi selesai (`checked_in` -> `completed`). |
| **Sistem** | Memproses kedaluwarsa reservasi `pending` ketika operasi terkait terjadi (`changed_by = NULL`). |

### Catatan Implementasi Teknis
- Middleware/otorisasi berbasis `role` belum ada di backend saat ini; perlu ditambahkan middleware/Policy (misalnya `EnsureUserHasRole` + Laravel Policy untuk kepemilikan reservasi) sebelum endpoint transaksi diekspos.

---

## 9. API & Data Conventions

### Aturan Bisnis
1. Primary key dan foreign key internal menggunakan `BIGINT` (`user_id`, `room_type_id`, `room_id`, `facility_id`, `reservation_id`, `payment_id`, `log_id`).
2. Gunakan `booking_code` dan `payment_code` publik untuk referensi eksternal bila sesuai.
3. Timestamp pada API wajib menggunakan format **ISO 8601 dengan informasi timezone eksplisit** (misalnya UTC `Z` atau offset `+07:00`).
4. Frontend menampilkan tanggal dan waktu dalam zona waktu **Asia/Jakarta** (WIB).
5. Operasi multi-entitas wajib menggunakan database transaction.

### Catatan Implementasi Teknis
- `config/app.php` saat ini menggunakan `'timezone' => 'UTC'`. Eloquent/Carbon secara default menserialisasi timestamp ke ISO-8601 UTC (`...Z`), yang memenuhi aturan timezone eksplisit selama kolom tanggal-waktu pada model di-cast sebagai `datetime` / `immutable_datetime`.
- Untuk kolom `DATE` (`check_in`, `check_out`), pastikan format respons tetap `YYYY-MM-DD` tanpa pergeseran timezone.
