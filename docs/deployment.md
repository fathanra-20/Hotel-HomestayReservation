# Deployment VPS dengan Docker Compose

Panduan ini untuk server VPS Linux milik sendiri (target: 2 vCPU, 4 GB RAM, 60 GB NVMe)
dengan Laravel (PHP-FPM), React/Vite yang sudah di-build menjadi file statis, MariaDB,
Nginx, dan Caddy. Semua layanan berjalan sebagai container; Caddy tidak dipasang di host.

## 1. Prasyarat VPS

- Spesifikasi minimum: 2 vCPU, 4 GB RAM, 60 GB NVMe, Linux x86_64.
- Akses SSH menggunakan user non-root yang memiliki kunci SSH (tanpa password SSH).
- Docker Engine dan plugin Docker Compose. Cek dengan:

  ```bash
  docker --version
  docker compose version
  ```

  Jika belum tersedia, pasang dari dokumentasi resmi Docker untuk distribusi Linux yang
  digunakan, lalu pastikan user non-root tergabung dalam grup `docker` dan login ulang.
- Firewall host (mis. UFW) hanya membuka port `22/tcp`, `80/tcp`, dan `443/tcp`.
  Port database `3306` dan port internal container lain tidak dibuka ke publik.
- Jangan memasang Caddy di host agar tidak bentrok dengan container `proxy` pada port 80/443.

## 2. DNS dan Domain

Buat record DNS `A` untuk dua domain yang diarahkan ke IP publik VPS:

- `DOMAIN_PELANGGAN` (contoh: `booking.example.id`)
- `DOMAIN_PENGELOLA` (contoh: `admin.example.id`)

Contoh untuk uji lokal tanpa TLS sungguhan: `pelanggan.localhost` dan `admin.localhost`.
Tunggu propagasi DNS sebelum start; Caddy memerlukan domain dapat dijangkau dari internet
untuk menerbitkan sertifikat HTTPS otomatis (ACME).

## 3. Menyiapkan `.env`

Dari root repositori:

```bash
cp .env.example .env
```

Isi nilai berikut di `.env` (jangan commit file `.env`):

- `APP_KEY`: kunci Laravel berformat `base64:...` (dapat dibuat di server/Lokal dengan
  `openssl rand -base64 32` lalu diberi awalan `base64:`).
- `APP_ENV=production`, `APP_DEBUG=false`.
- `MARIADB_DATABASE`, `MARIADB_USER`, `MARIADB_PASSWORD`, `MARIADB_ROOT_PASSWORD`:
  rahasia milik pemilik server. Compose meneruskan nilai `MARIADB_*` menjadi `DB_*`
  untuk container `app`; `DB_HOST` di container selalu `db`.
- `DOMAIN_PELANGGAN`, `DOMAIN_PENGELOLA`: domain final tanpa skema, mis.
  `booking.example.id`.
- `HTTP_PORT=80`, `HTTPS_PORT=443`.
- `VITE_API_URL=/api`: dipakai saat build frontend agar kedua aplikasi memanggil API
  melalui domain masing-masing.
- `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_CUSTOMER_EMAIL`,
  `SEED_CUSTOMER_PASSWORD`: hanya diperlukan saat menjalankan seeder.
- `CORS_ALLOWED_ORIGINS` dapat dibiarkan karena compose mengisi otomatis dari kedua domain.

Jika build di VPS kehabisan RAM, tambahkan swap 2 GB sementara:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 4. Clone, Build, dan Start

```bash
git clone <url-repositori> hotel-homestay
cd hotel-homestay
cp .env.example .env
# edit .env sesuai bagian 3
docker compose build
docker compose up -d
```

Urutan lengkap setelah start:

```bash
docker compose ps
docker compose logs --tail=100 app
docker compose logs --tail=100 proxy
docker compose exec app php artisan migrate --force
docker compose exec app php artisan db:seed --force
```

Migrasi dan seed tidak dijalankan otomatis oleh container. Jalankan sekali saat deploy
pertama, atau setiap ada migrasi baru saat update.

## 5. Verifikasi

```bash
docker compose ps
docker compose logs -f --tail=100 app
curl -I https://${DOMAIN_PELANGGAN}
curl -I https://${DOMAIN_PENGELOLA}
curl -s https://${DOMAIN_PELANGGAN}/api/room-types | head
```

- Hanya container `proxy` yang mempublikasikan port `80`/`443`; `db`, `app`, dan `web`
  tidak memiliki `ports:`.
- Sertifikat HTTPS harus valid untuk kedua domain.
- Login pelanggan melalui `https://DOMAIN_PELANGGAN/auth`.
- Login pengelola melalui `https://DOMAIN_PENGELOLA/login`.

## 6. Update Aplikasi

```bash
git pull --ff-only
docker compose build
docker compose up -d
docker compose exec app php artisan migrate --force
docker compose ps
docker compose logs --tail=100 app
```

Volume bernama `db_data`, `storage_data`, `caddy_data`, dan `caddy_config` dipertahankan
saat container dibuat ulang.

## 7. Backup dan Restore Database

Backup logis MariaDB:

```bash
docker compose exec -T db sh -c \
  'exec mariadb-dump --single-transaction -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' \
  > backup-$(date +%F).sql
```

Restore ke database yang sama (hati-hati menimpa data):

```bash
docker compose exec -T db sh -c \
  'exec mariadb -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' \
  < backup-2026-01-01.sql
```

## 8. Perintah Penting

| Perintah | Fungsi |
| :--- | :--- |
| `docker build` | Membangun image dari `Dockerfile` secara manual (Compose memakai perintah ini di balik layar). |
| `docker images` | Melihat image yang tersedia di host beserta ukurannya. |
| `docker ps` | Melihat container yang sedang berjalan. |
| `docker logs <container>` | Menampilkan log container. |
| `docker exec -it <container> sh` | Masuk ke shell container untuk inspeksi. |
| `docker compose up -d` | Membangun (bila perlu) dan menjalankan seluruh stack di latar belakang. |
| `docker compose down` | Menghentikan dan menghapus container serta network; volume tetap ada. |
| `docker compose ps` | Melihat status container pada proyek Compose. |
| `docker compose logs` | Menampilkan log gabungan layanan Compose. |
| `docker stats` | Memantau pemakaian CPU/RAM container terhadap batas memori. |

Batas memori di `compose.yaml`: `db` 1 GB, `app` 512 MB, `web` 128 MB, `proxy` 128 MB.
MariaDB dibatasi `innodb_buffer_pool_size=256M` dan `max_connections=50`; PHP-FPM memakai
`pm.max_children=6` dan `memory_limit=256M`.
