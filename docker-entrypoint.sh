#!/usr/bin/env bash
set -euo pipefail

# Sesuaikan port Apache dengan env PORT dari Railway (default 8080)
PORT="${PORT:-8080}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Pastikan folder unggahan dapat ditulisi Apache
mkdir -p /var/www/html/uploads/sertifikat
chown -R www-data:www-data /var/www/html/uploads

# Inisialisasi skema medisys_db otomatis saat pertama kali dijalankan
if [[ -n "${MYSQLHOST:-}" && -n "${MYSQLUSER:-}" ]]; then
    MYSQL_PORT="${MYSQLPORT:-3306}"
    MYSQL_DB="${MYSQLDATABASE:-medisys_db}"
    echo "[medisys] Menunggu MySQL di ${MYSQLHOST}:${MYSQL_PORT}..."
    for i in $(seq 1 30); do
        if mysql --skip-ssl -h "${MYSQLHOST}" -P "${MYSQL_PORT}" -u "${MYSQLUSER}" -p"${MYSQLPASSWORD:-}" -e "SELECT 1" >/dev/null 2>&1; then
            echo "[medisys] MySQL siap."
            break
        fi
        sleep 2
    done

    HAS_TABLE=$(mysql --skip-ssl -N -B -h "${MYSQLHOST}" -P "${MYSQL_PORT}" -u "${MYSQLUSER}" -p"${MYSQLPASSWORD:-}" \
        -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${MYSQL_DB}' AND table_name='tb_alat';" 2>/dev/null || echo "0")

    if [[ "${HAS_TABLE}" == "0" ]]; then
        echo "[medisys] Tabel belum ada, mengimpor database/medisys_db.sql ke '${MYSQL_DB}'..."
        # Sesuaikan nama DB target bila berbeda dari medisys_db dan jangan drop DB managed
        sed -E '/^DROP DATABASE /d; /^CREATE DATABASE /d; /^USE /d' /var/www/html/database/medisys_db.sql \
            | mysql --skip-ssl --default-character-set=utf8mb4 -h "${MYSQLHOST}" -P "${MYSQL_PORT}" -u "${MYSQLUSER}" -p"${MYSQLPASSWORD:-}" "${MYSQL_DB}"
        echo "[medisys] Import medisys_db.sql selesai (14 tabel, 6 view, 3 trigger)."
    else
        echo "[medisys] Skema database sudah tersedia (${MYSQL_DB}.tb_alat ditemukan)."
    fi
fi

exec apache2-foreground
