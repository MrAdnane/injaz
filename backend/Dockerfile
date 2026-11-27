# INJAZ backend — Laravel 13 API (PHP 8.3 + Apache)
#
# Host-agnostic: works on SnapDeploy and Railway (both build from this
# Dockerfile and inject env vars at runtime). No secrets are baked in —
# APP_KEY, DB credentials, FRONTEND_URL, etc. all come from the host's
# environment variables. See README.md "Deploy" for the checklist.
#
# Build locally (Docker required — NOT installed on the build VM, so the
# image was verified by review only, not by a real `docker build`):
#   docker build -t injaz-api ./backend
# Run locally:
#   docker run --env-file backend/.env -p 8000:80 injaz-api

# ---------------------------------------------------------------------------
# Stage 1 — build: install Composer deps (no dev packages)
# ---------------------------------------------------------------------------
FROM php:8.3-cli AS build

RUN apt-get update && apt-get install -y --no-install-recommends \
        git unzip \
        libpng-dev libjpeg-dev libonig-dev libxml2-dev libzip-dev libicu-dev \
    && docker-php-ext-configure gd --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" \
        pdo_mysql pdo_sqlite mbstring xml curl zip intl bcmath gd \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Copy only what Composer needs first, so dependency layers are cached.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

# Copy the rest of the app, then finish the autoloader.
COPY . .
RUN composer dump-autoload --optimize --no-dev \
    && rm -rf /app/.git /app/tests

# ---------------------------------------------------------------------------
# Stage 2 — runtime: Apache serving Laravel's public/ directory
# ---------------------------------------------------------------------------
FROM php:8.3-apache AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends \
        libpng-dev libjpeg-dev libonig-dev libxml2-dev libzip-dev libicu-dev \
    && docker-php-ext-configure gd --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" \
        pdo_mysql pdo_sqlite mbstring xml curl zip intl bcmath gd \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

# Apache must serve Laravel's public/ folder, not the project root.
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' \
        /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' \
        /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

WORKDIR /var/www/html

COPY --from=build /app /var/www/html

# Writable dirs Laravel needs at runtime.
RUN mkdir -p storage/logs storage/framework/cache storage/framework/sessions \
        storage/framework/views bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Railway/SnapDeploy set $PORT; default to 80. The entrypoint rewrites the
# Apache Listen/VirtualHost port before starting Apache.
EXPOSE 80

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["apache2-foreground"]
