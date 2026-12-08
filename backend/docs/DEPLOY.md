# DEPLOY — Panduan Singkat

Target: VPS Ubuntu/Debian biasa (Nginx + PHP-FPM) atau Docker. Tidak bergantung panel hosting.

## 1. Nginx + PHP-FPM (manual)

```bash
sudo apt update
sudo apt install -y nginx mysql-server git unzip curl \
  php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml \
  php8.3-curl php8.3-zip php8.3-bcmath php8.3-gd php8.3-intl

curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer

sudo mysql -e "CREATE DATABASE hotel_reservation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mysql -e "CREATE USER 'hotel_user'@'localhost' IDENTIFIED BY 'PASSWORD_KUAT';"
sudo mysql -e "GRANT ALL ON hotel_reservation.* TO 'hotel_user'@'localhost'; FLUSH PRIVILEGES;"

sudo mkdir -p /var/www/app && sudo chown $USER:$USER /var/www/app
git clone <URL_REPO> /var/www/app
cd /var/www/app/backend

composer install --no-dev --optimize-autoloader
cp .env.example .env
nano .env   # isi DB, APP_URL, APP_KEY, kredensial admin
php artisan key:generate
php artisan migrate --force --seed
php artisan storage:link
php artisan config:cache && php artisan route:cache && php artisan view:cache

sudo chown -R www-data:www-data storage bootstrap/cache
sudo chmod -R 775 storage bootstrap/cache
```

Nginx (`/etc/nginx/sites-available/app`):

```nginx
server {
    listen 80;
    server_name domain-kamu.com;
    root /var/www/app/backend/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
    }

    location ~ /\.(?!well-known).* { deny all; }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d domain-kamu.com
```

## 2. Docker

```bash
cd backend
cp .env.example .env      # sesuaikan DB_HOST=db, DB_PORT=3306
docker compose up -d --build
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate --force --seed
```

## 3. Update aplikasi

```bash
cd backend
./deploy.sh
```

## 4. Checklist produksi

- [ ] `APP_DEBUG=false`, `APP_ENV=production`
- [ ] Document root ke `backend/public/`, bukan root project
- [ ] `.env` tidak dapat diakses dari web
- [ ] Permission `storage/` & `bootstrap/cache/` benar
- [ ] HTTPS aktif
- [ ] Ganti password default akun seeder sebelum deploy
- [ ] Backup database terjadwal (`mysqldump` via cron)
