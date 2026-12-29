FROM php:8.2-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends default-mysql-client \
    && docker-php-ext-install pdo_mysql \
    && rm -rf /var/lib/apt/lists/*

# Konfigurasi Apache aman: AllowOverride All (.htaccess aktif), blokir akses folder sensitif
RUN printf '%s\n' \
    '<Directory /var/www/html>' \
    '    Options -Indexes +FollowSymLinks' \
    '    AllowOverride All' \
    '    Require all granted' \
    '</Directory>' \
    '<Directory /var/www/html/database>' \
    '    Require all denied' \
    '</Directory>' \
    '<FilesMatch "^(Dockerfile|docker-entrypoint\.sh|config(\.local)?\.php|\.htaccess)$">' \
    '    Require all denied' \
    '</FilesMatch>' \
    > /etc/apache2/conf-available/medisys.conf \
    && a2enconf medisys

WORKDIR /var/www/html
COPY . /var/www/html/

RUN sed -i 's/\r$//' /var/www/html/docker-entrypoint.sh \
    && chmod +x /var/www/html/docker-entrypoint.sh \
    && mkdir -p /var/www/html/uploads/sertifikat \
    && chown -R www-data:www-data /var/www/html/uploads

EXPOSE 8080
ENTRYPOINT ["/var/www/html/docker-entrypoint.sh"]
