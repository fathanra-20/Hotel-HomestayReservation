# Database

Folder ini menyimpan skrip awal opsional dan dokumentasi skema database.

- `schema-hotel-homestay.sql`: skrip awal MariaDB untuk tabel pengguna, tipe kamar,
  fasilitas, kamar, relasi tipe-fasilitas, reservasi, pembayaran, dan log status reservasi.
- `availability-room-query.sql`: contoh query pencarian kamar tersedia berdasarkan rentang
  tanggal.

Sumber kebenaran skema saat pengembangan adalah migrasi Laravel di `backend/database/migrations/`.
Kontrak ERD dan aturan bisnis transaksi dijelaskan di `docs/erd-contract.md` dan
`docs/transaction-business-rules.md`.
