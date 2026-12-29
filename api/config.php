<?php
/* =====================================================================
   MEDISYS PORTAL - Konfigurasi koneksi database (XAMPP)
   Sesuaikan bila user/password MySQL Anda berbeda.
   ===================================================================== */
if (getenv('MYSQLHOST') === false && is_file(__DIR__ . '/config.local.php')) {
    require_once __DIR__ . '/config.local.php';
}
if (!defined('DB_HOST')) define('DB_HOST', getenv('MYSQLHOST') ?: '127.0.0.1');
if (!defined('DB_PORT')) define('DB_PORT', getenv('MYSQLPORT') ?: '3306');
if (!defined('DB_NAME')) define('DB_NAME', getenv('MYSQLDATABASE') ?: 'medisys_db');
if (!defined('DB_USER')) define('DB_USER', getenv('MYSQLUSER') ?: 'root');      // default XAMPP
if (!defined('DB_PASS')) define('DB_PASS', getenv('MYSQLPASSWORD') !== false ? getenv('MYSQLPASSWORD') : '');          // default XAMPP: kosong
 
define('RS_LAT', -7.282058);    // titik pusat RS Cendikia (sama dengan CFG di js/app-data.js)
define('RS_LNG', 112.794812);
define('RADIUS_M', 300);        // geofence teknisi (meter)
 
define('UPLOAD_DIR', __DIR__ . '/../uploads/sertifikat/');
define('UPLOAD_MAX', 2 * 1024 * 1024);   // 2 MB
 
date_default_timezone_set('Asia/Jakarta');
 
function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $dsn = getenv('MEDISYS_DSN') ?: 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $pdo = new PDO($dsn, getenv('MEDISYS_DSN') ? null : DB_USER, getenv('MEDISYS_DSN') ? null : DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,      // prepared statement asli (anti SQL injection)
        PDO::ATTR_TIMEOUT            => 15,
    ]);
    if (str_starts_with($dsn, 'mysql')) $pdo->exec("SET time_zone = '+07:00'");
    return $pdo;
}
