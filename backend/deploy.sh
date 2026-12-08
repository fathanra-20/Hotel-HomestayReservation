#!/usr/bin/env bash
set -e

# Deploy / update aplikasi Laravel di VPS.
# Jalankan dari root project backend (folder yang berisi artisan).

git pull origin main
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan queue:restart || true

echo "Deploy selesai"
