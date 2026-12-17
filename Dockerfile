# syntax=docker/dockerfile:1.7

FROM node:22.14.0-alpine AS pelanggan-build
WORKDIR /build
ARG VITE_API_URL=/api
ARG VITE_GOOGLE_CLIENT_ID=
ARG VITE_MIDTRANS_CLIENT_KEY=
ARG VITE_MIDTRANS_SNAP_URL=https://app.sandbox.midtrans.com/snap/snap.js
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}
ENV VITE_MIDTRANS_CLIENT_KEY=${VITE_MIDTRANS_CLIENT_KEY}
ENV VITE_MIDTRANS_SNAP_URL=${VITE_MIDTRANS_SNAP_URL}
COPY frontend/pelanggan/package.json frontend/pelanggan/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/pelanggan/ ./
RUN npm run build

FROM node:22.14.0-alpine AS pengelola-build
WORKDIR /build
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
COPY frontend/pengelola/package.json frontend/pengelola/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/pengelola/ ./
RUN npm run build

FROM php:8.3.15-fpm-alpine AS app
RUN apk add --no-cache \
        icu-dev \
        libpng-dev \
        libzip-dev \
        oniguruma-dev \
        zip \
        unzip \
    && docker-php-ext-install -j"$(nproc)" \
        bcmath \
        intl \
        mbstring \
        opcache \
        pdo_mysql \
        zip

COPY --from=composer:2.8.4 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY backend/ ./
COPY docker/php.ini /usr/local/etc/php/conf.d/99-rise.ini

ENV COMPOSER_ALLOW_SUPERUSER=1
RUN composer install \
        --no-dev \
        --optimize-autoloader \
        --no-interaction \
        --no-progress \
        --prefer-dist \
    && mkdir -p \
        storage/framework/cache \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && sed -i 's/^pm.max_children = .*/pm.max_children = 6/' /usr/local/etc/php-fpm.d/www.conf

USER www-data
EXPOSE 9000
CMD ["php-fpm", "-F"]

FROM nginx:1.27.4-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=pelanggan-build /build/dist /usr/share/nginx/html/pelanggan
COPY --from=pengelola-build /build/dist /usr/share/nginx/html/pengelola
EXPOSE 8080 8081
