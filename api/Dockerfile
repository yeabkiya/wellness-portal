# Builds an image that can run the Laravel API anywhere Docker runs.
FROM php:8.4-cli

# System tools Composer needs, plus the PHP extension that talks to MySQL
RUN apt-get update && apt-get install -y git unzip \
    && docker-php-ext-install pdo_mysql \
    && rm -rf /var/lib/apt/lists/*

# Bring in Composer (PHP's package manager) from its official image
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Copy the project in, thesn install only production dependencies
COPY . .
RUN composer install --no-dev --optimize-autoloader --no-interaction

EXPOSE 8000

# Starts Laravel's built-in server, listening on all interfaces so Docker can reach it.
# Fine for a portfolio demo; a production setup would use nginx + php-fpm instead.
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]