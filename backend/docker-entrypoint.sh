#!/bin/sh
# INJAZ backend entrypoint — runs at container start, NOT at build time.
# 1. Honour $PORT (Railway/SnapDeploy) or default to 80.
# 2. Fail fast if APP_KEY is missing (production must set it in env vars).
# 3. Wait for MySQL (if DB_CONNECTION=mysql), then migrate.
# 4. Cache config/routes/views with the *runtime* env vars, then start Apache.
set -e

PORT="${PORT:-80}"

# Apache: listen on $PORT instead of the baked-in 80.
sed -ri "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" \
    /etc/apache2/sites-available/000-default.conf

if [ -z "$APP_KEY" ]; then
    echo "ERROR: APP_KEY is not set. Set it in the host's environment variables" >&2
    echo "       (generate one locally with: php artisan key:generate --show)" >&2
    exit 1
fi

# Wait for MySQL to accept connections (skip for SQLite).
if [ "${DB_CONNECTION:-sqlite}" = "mysql" ]; then
    echo "Waiting for MySQL at ${DB_HOST:-127.0.0.1}:${DB_PORT:-3306} ..."
    for i in $(seq 1 30); do
        if php -r '
            try {
                new PDO(
                    "mysql:host=" . getenv("DB_HOST") . ";port=" . getenv("DB_PORT"),
                    getenv("DB_USERNAME"), getenv("DB_PASSWORD")
                );
                exit(0);
            } catch (Throwable $e) { exit(1); }
        '; then
            echo "MySQL is up."
            break
        fi
        if [ "$i" -eq 30 ]; then
            echo "ERROR: MySQL did not become ready in time." >&2
            exit 1
        fi
        sleep 2
    done
fi

# Migrations run here (entrypoint), never at build time.
php artisan migrate --force

# Cache with the runtime env vars (FRONTEND_URL, DB_*, etc.). Clear first so
# a redeploy with changed env vars does not keep stale cached config.
php artisan config:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec "$@"
