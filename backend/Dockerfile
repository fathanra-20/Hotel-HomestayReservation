FROM php:8.3-fpm-alpine

# Ekstensi PHP yang dibutuhkan aplikasi.
RUN apk add --no-cache \
        libzip-dev libpng-dev oniguruma-dev icu-dev sqlite-dev \
    && docker-php-ext-install pdo_mysql bcmath zip gd intl \
    && apk del --no-network oniguruma-dev

# Composer.
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Install dependency lebih dulu agar layer cache efisien.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-interaction --prefer-dist --optimize-autoloader

COPY . .

RUN composer dump-autoload --no-dev --optimize \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

USER www-data

EXPOSE 9000

CMD ["php-fpm"]
