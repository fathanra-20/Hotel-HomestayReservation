# DATABASE — Skema, Relasi, dan Indeks

Database: MySQL / MariaDB. Semua migrasi dapat dijalankan dari nol dengan `php artisan migrate:fresh --seed`.

## Tabel

### `users`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | BIGINT UNSIGNED PK | - |
| `name` | VARCHAR(255) | - |
| `email` | VARCHAR(255) UNIQUE | dipakai untuk login |
| `phone` | VARCHAR(30) NULL | no. telepon/WhatsApp |
| `email_verified_at` | TIMESTAMP NULL | - |
| `password` | VARCHAR(255) | hash bcrypt/argon2, **tidak pernah plain text** |
| `role` | ENUM(`admin`,`receptionist`,`customer`) INDEX | default `customer` |
| `remember_token` | VARCHAR(100) NULL | - |
| `created_at`, `updated_at` | TIMESTAMP | - |

### `tipe_kamar`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | BIGINT UNSIGNED PK | - |
| `nama` | VARCHAR(100) UNIQUE | mis. Deluxe Suite |
| `deskripsi` | TEXT NULL | - |
| `harga_dasar` | DECIMAL(12,2) | default 0 |
| `kapasitas` | INT UNSIGNED | default 1 |
| `gambar` | TEXT NULL | URL/path/base64 |
| `created_at`, `updated_at` | TIMESTAMP | - |

### `kamar`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | BIGINT UNSIGNED PK | - |
| `tipe_kamar_id` | BIGINT UNSIGNED FK → `tipe_kamar.id` | `restrictOnDelete`, `cascadeOnUpdate` |
| `nomor_kamar` | VARCHAR(20) UNIQUE | - |
| `nama` | VARCHAR(100) | mis. Kamar 101 |
| `status` | ENUM(`Aktif`,`Maintenance`) INDEX | default `Aktif` |
| `harga` | DECIMAL(12,2) NULL | snapshot harga |
| `foto` | TEXT NULL | URL/path/base64 |
| `created_at`, `updated_at` | TIMESTAMP | - |

### `fasilitas`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | BIGINT UNSIGNED PK | - |
| `nama` | VARCHAR(100) UNIQUE | - |
| `ikon` | VARCHAR(100) | default `sparkles` |
| `deskripsi` | TEXT NULL | - |
| `created_at`, `updated_at` | TIMESTAMP | - |

### `fasilitas_kamar` (pivot sesuai README)

| Kolom | Tipe |
|---|---|
| `kamar_id` | FK → `kamar.id` (`cascadeOnDelete`) |
| `fasilitas_id` | FK → `fasilitas.id` (`cascadeOnDelete`) |
| PK | (`kamar_id`, `fasilitas_id`) |

### `fasilitas_tipe_kamar` (pivot tambahan sesuai frontend)

Dibuat karena form frontend pengelola menempelkan fasilitas ke **tipe kamar**.

| Kolom | Tipe |
|---|---|
| `tipe_kamar_id` | FK → `tipe_kamar.id` (`cascadeOnDelete`) |
| `fasilitas_id` | FK → `fasilitas.id` (`cascadeOnDelete`) |
| PK | (`tipe_kamar_id`, `fasilitas_id`) |

### Tabel pendukung Laravel

`password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens` (Sanctum).

## Relasi

```mermaid
erDiagram
    USERS ||--o{ PERSONAL_ACCESS_TOKENS : has
    TIPE_KAMAR ||--o{ KAMAR : "punya banyak"
    TIPE_KAMAR ||--o{ FASILITAS_TIPE_KAMAR : has
    FASILITAS ||--o{ FASILITAS_TIPE_KAMAR : has
    KAMAR ||--o{ FASILITAS_KAMAR : has
    FASILITAS ||--o{ FASILITAS_KAMAR : has

    USERS {
        bigint id PK
        string name
        string email UK
        string phone
        string password
        enum role
    }
    TIPE_KAMAR {
        bigint id PK
        string nama UK
        text deskripsi
        decimal harga_dasar
        int kapasitas
        text gambar
    }
    KAMAR {
        bigint id PK
        bigint tipe_kamar_id FK
        string nomor_kamar UK
        string nama
        enum status
        decimal harga
        text foto
    }
    FASILITAS {
        bigint id PK
        string nama UK
        string ikon
        text deskripsi
    }
```

## Aturan integritas

- Hapus `tipe_kamar` yang masih dipakai `kamar` → ditolak (`409`).
- Hapus `kamar` → baris pivot `fasilitas_kamar` ikut terhapus (FK cascade + `detach`).
- Hapus `fasilitas` → baris pivot `fasilitas_kamar` & `fasilitas_tipe_kamar` dilepas; kamar/tipe tetap ada.
- `nomor_kamar` dan `nama` tipe/fasilitas unik (validasi + unique index).
