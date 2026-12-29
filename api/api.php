<?php
/* =====================================================================
   MEDISYS PORTAL - REST API (PHP + PDO MySQL)
   Dipanggil oleh js/app-data.js :  api/api.php?action=<nama>
   - GET  ping, bootstrap, me
   - POST login, logout, scan, laporan, pengajuan, penugasan, tolak_pengajuan,
          mulai_tugas, hasil_tindakan, simpan_alat, simpan_user, baca_notif, log_export
   Aturan perubahan status (Rusak / Dalam Perbaikan / Selesai) dijalankan
   oleh TRIGGER MySQL di medisys_db.sql, sama dengan TRIGGER di UI.
   ===================================================================== */
require __DIR__ . '/config.php';
 
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict']);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
 
/* ---------------- helper ---------------- */
function kirim(array $d, int $code = 200): void { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function gagal(string $pesan, int $code = 400): void { kirim(['ok' => false, 'pesan' => $pesan], $code); }
function input(): array { $j = json_decode(file_get_contents('php://input'), true); return is_array($j) ? $j : []; }
function sekarang(): string { return date('Y-m-d H:i:s'); }
function ip(): string { return $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'; }
function pengguna(): ?array { return $_SESSION['user'] ?? null; }
function wajibLogin(array $roles = []): array {
    $u = pengguna();
    if (!$u) gagal('Sesi berakhir, silakan masuk kembali', 401);
    if ($roles && !in_array($u['role'], $roles, true)) gagal('Akses ditolak untuk peran ' . $u['role'], 403);
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && !hash_equals($_SESSION['csrf'] ?? '', $token)) gagal('Token keamanan tidak valid', 403);
    return $u;
}
function wajib(array $d, array $fields): void {
    foreach ($fields as $f) if (!isset($d[$f]) || trim((string)$d[$f]) === '') gagal("Kolom $f wajib diisi");
}
function pilihan($v, array $opsi, string $nama) { if (!in_array($v, $opsi, true)) gagal("Nilai $nama tidak valid"); return $v; }
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function satu(string $sql, array $p = []): ?array { $r = q($sql, $p)->fetch(); return $r ?: null; }
function ada(string $tabel, string $kolom, $nilai): bool { return (bool) satu("SELECT 1 FROM $tabel WHERE $kolom = ?", [$nilai]); }
function catatLog(?int $idUser, string $aksi, string $tabel, $id, $sebelum = null, $sesudah = null): void {
    q('INSERT INTO tb_log_aktivitas (id_user, aksi, nama_tabel, id_record, nilai_sebelum, nilai_sesudah, waktu, ip_address) VALUES (?,?,?,?,?,?,?,?)',
      [$idUser, $aksi, $tabel, $id, $sebelum ? json_encode($sebelum, JSON_UNESCAPED_UNICODE) : null,
       $sesudah ? json_encode($sesudah, JSON_UNESCAPED_UNICODE) : null, sekarang(), ip()]);
}
function notif(int $idUser, string $judul, string $pesan, string $tipe): void {
    q('INSERT INTO tb_notifikasi (id_user, judul, pesan, tipe, dibaca, created_at) VALUES (?,?,?,?,0,?)', [$idUser, $judul, $pesan, $tipe, sekarang()]);
}
function notifAdmin(string $judul, string $pesan, string $tipe): void {
    foreach (q("SELECT id_user FROM tb_user WHERE role = 'Administrator'")->fetchAll() as $a) notif((int)$a['id_user'], $judul, $pesan, $tipe);
}
function jarakMeter(float $lat1, float $lng1, float $lat2, float $lng2): int {
    $R = 6371000; $dLat = deg2rad($lat2 - $lat1); $dLng = deg2rad($lng2 - $lng1);
    $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;
    return (int) round($R * 2 * atan2(sqrt($a), sqrt(1 - $a)));
}
function tokenQR(): string {
    $ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $t = 'MDS-';
    for ($i = 0; $i < 10; $i++) $t .= $ch[random_int(0, strlen($ch) - 1)];
    return $t;
}
function tglIndo(string $d): string {
    $b = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    $t = strtotime($d); return date('j', $t) . ' ' . $b[(int)date('n', $t) - 1] . ' ' . date('Y', $t);
}
function alat(int $id): array { $a = satu('SELECT a.*, r.nama_ruangan, r.kode_ruangan FROM tb_alat a JOIN tb_ruangan r ON r.id_ruangan = a.id_ruangan WHERE a.id_alat = ?', [$id]); if (!$a) gagal('Alat tidak ditemukan', 404); return $a; }
function bersihkanUser(array $u): array { unset($u['password']); return $u; }
 
$action = $_GET['action'] ?? '';
$d = $_SERVER['REQUEST_METHOD'] === 'POST' ? input() : [];
 
try {
switch ($action) {
 
/* ---------- koneksi & data awal ---------- */
case 'ping':
    db();
    kirim(['ok' => true, 'app' => 'medisys', 'waktu' => sekarang()]);
 
case 'bootstrap':
    $u = pengguna();
    $tabel = ['tb_ruangan','tb_kategori','tb_vendor','tb_kelompok_penyusutan','tb_user','tb_alat','tb_riwayat_penempatan',
              'tb_pengajuan','tb_laporan_pengguna','tb_penugasan','tb_kalibrasi_maintenance','tb_notifikasi','tb_log_scan','tb_log_aktivitas'];
    $publik = ['tb_ruangan','tb_kategori','tb_kelompok_penyusutan','tb_alat','tb_kalibrasi_maintenance'];
    $data = [];
    foreach ($tabel as $t) {
        $pk = 'id_' . str_replace(['tb_', 'kalibrasi_maintenance', 'kelompok_penyusutan', 'riwayat_penempatan', 'laporan_pengguna', 'log_scan', 'log_aktivitas'],
                                  ['', 'kalibrasi', 'kelompok', 'penempatan', 'laporan', 'scan', 'log'], $t);
        if (!$u && !in_array($t, $publik, true)) { $data[$t] = []; continue; }
        if ($t === 'tb_user') {
            $data[$t] = $u ? array_map('bersihkanUser', q("SELECT * FROM tb_user ORDER BY id_user")->fetchAll())
                           : q("SELECT id_user, nama, username, role, jabatan, status_akun FROM tb_user ORDER BY id_user")->fetchAll();
        } elseif ($t === 'tb_notifikasi') {
            $data[$t] = q('SELECT * FROM tb_notifikasi WHERE id_user = ? ORDER BY id_notifikasi', [$u['id_user']])->fetchAll();
        } elseif ($t === 'tb_log_aktivitas' && $u['role'] !== 'Administrator') {
            $data[$t] = [];                                    // audit trail hanya untuk Administrator
        } else {
            $data[$t] = q("SELECT * FROM $t ORDER BY $pk")->fetchAll();
        }
    }
    if (!$u) $data['tb_user'] = q("SELECT id_user, nama, username, role, jabatan, status_akun FROM tb_user WHERE status_akun = 'Aktif'")->fetchAll();
    kirim(['ok' => true, 'data' => $data, 'csrf' => $_SESSION['csrf'] ?? null]);
 
case 'me':
    $u = pengguna();
    kirim(['ok' => true, 'user' => $u, 'csrf' => $u ? $_SESSION['csrf'] : null]);
 
/* ---------- autentikasi ---------- */
case 'login':
    wajib($d, ['username', 'password']);
    $u = satu('SELECT * FROM tb_user WHERE username = ?', [$d['username']]);
    if (!$u || !password_verify($d['password'], $u['password'])) {
        catatLog(null, 'LOGIN', 'tb_user', $u['id_user'] ?? null, null, ['gagal' => $d['username']]);
        gagal('Username atau password salah', 401);
    }
    if ($u['status_akun'] !== 'Aktif') gagal('Akun dinonaktifkan', 403);
    session_regenerate_id(true);
    $_SESSION['user'] = bersihkanUser($u);
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    q('UPDATE tb_user SET last_login = ? WHERE id_user = ?', [sekarang(), $u['id_user']]);
    catatLog((int)$u['id_user'], 'LOGIN', 'tb_user', (int)$u['id_user']);
    kirim(['ok' => true, 'user' => bersihkanUser($u), 'csrf' => $_SESSION['csrf']]);
 
case 'logout':
    $u = wajibLogin();
    catatLog((int)$u['id_user'], 'LOGOUT', 'tb_user', (int)$u['id_user']);
    session_destroy();
    kirim(['ok' => true]);
 
/* ---------- PENGGUNA (tanpa akun, dicatat sebagai log) ---------- */
case 'scan':
    wajib($d, ['id_alat']); alat((int)$d['id_alat']);
    $u = pengguna();
    q('INSERT INTO tb_log_scan (id_alat, id_user, peran_pemindai, waktu_scan, ip_address, perangkat) VALUES (?,?,?,?,?,?)',
      [(int)$d['id_alat'], $u['id_user'] ?? null, $u ? $u['role'] : 'Pengguna', sekarang(), ip(), substr((string)($d['perangkat'] ?? ''), 0, 60)]);
    kirim(['ok' => true]);
 
case 'laporan':
    wajib($d, ['id_alat', 'nama_pelapor', 'peran_pelapor', 'jenis_masalah', 'deskripsi']);
    $a = alat((int)$d['id_alat']);
    pilihan($d['peran_pelapor'], ['Perawat','Dokter','Pasien/Keluarga','Staf Lain'], 'peran');
    pilihan($d['jenis_masalah'], ['Tidak Berfungsi','Alarm/Error','Pembacaan Tidak Akurat','Kebocoran/Fisik','Lainnya'], 'jenis masalah');
    if (mb_strlen($d['deskripsi']) < 10) gagal('Deskripsi minimal 10 karakter');
    q('INSERT INTO tb_laporan_pengguna (id_alat, nama_pelapor, peran_pelapor, kontak, jenis_masalah, deskripsi, status, tanggal_lapor, ip_address) VALUES (?,?,?,?,?,?,?,?,?)',
      [$a['id_alat'], mb_substr($d['nama_pelapor'], 0, 100), $d['peran_pelapor'], ($d['kontak'] ?? '') ?: null, $d['jenis_masalah'], $d['deskripsi'], 'Baru', sekarang(), ip()]);
    $id = (int) db()->lastInsertId();
    notifAdmin('Laporan pengguna', 'Laporan baru via scan QR: ' . $a['nama_alat'] . ' - ' . $d['jenis_masalah'], 'Laporan');
    catatLog(null, 'TAMBAH', 'tb_laporan_pengguna', $id, null, ['id_alat' => (int)$a['id_alat'], 'jenis_masalah' => $d['jenis_masalah']]);
    kirim(['ok' => true, 'id_laporan' => $id]);
 
/* ---------- SUPERVISOR ---------- */
case 'pengajuan':
    $u = wajibLogin(['Supervisor']);
    wajib($d, ['id_alat', 'jenis_pengajuan', 'prioritas', 'deskripsi']);
    $a = alat((int)$d['id_alat']);
    pilihan($d['jenis_pengajuan'], ['Perbaikan', 'Kalibrasi Ulang'], 'jenis pengajuan');
    pilihan($d['prioritas'], ['Rendah', 'Sedang', 'Tinggi', 'Darurat'], 'prioritas');
    if (mb_strlen($d['deskripsi']) < 10) gagal('Deskripsi minimal 10 karakter');
    $now = sekarang();
    db()->beginTransaction();
    q('INSERT INTO tb_pengajuan (kode_tiket, id_alat, id_ruangan, id_user, jenis_pengajuan, prioritas, deskripsi, status, tanggal_pengajuan) VALUES (?,?,?,?,?,?,?,?,?)',
      ['TMP-' . bin2hex(random_bytes(6)), $a['id_alat'], $a['id_ruangan'], $u['id_user'], $d['jenis_pengajuan'], $d['prioritas'], $d['deskripsi'], 'Menunggu', $now]);
    $id = (int) db()->lastInsertId();                      // trigger trg_pengajuan_ai -> alat Rusak
    q('UPDATE tb_pengajuan SET kode_tiket = ? WHERE id_pengajuan = ?', ['PGJ-' . date('ym') . '-' . str_pad((string)$id, 4, '0', STR_PAD_LEFT), $id]);
    db()->commit();
    notifAdmin('Pengajuan baru', 'Pengajuan ' . strtolower($d['jenis_pengajuan']) . ' ' . $a['nama_alat'] . ' (' . $a['nama_ruangan'] . ') prioritas ' . $d['prioritas'], 'Pengajuan');
    catatLog((int)$u['id_user'], 'TAMBAH', 'tb_pengajuan', $id, null, ['id_alat' => (int)$a['id_alat'], 'jenis_pengajuan' => $d['jenis_pengajuan'], 'prioritas' => $d['prioritas']]);
    $baru = satu('SELECT status_operasional FROM tb_alat WHERE id_alat = ?', [$a['id_alat']]);
    if ($baru['status_operasional'] !== $a['status_operasional'])
        catatLog((int)$u['id_user'], 'UBAH', 'tb_alat', (int)$a['id_alat'], ['status_operasional' => $a['status_operasional']], $baru);
    kirim(['ok' => true, 'id_pengajuan' => $id]);
 
/* ---------- ADMINISTRATOR ---------- */
case 'penugasan':
    $u = wajibLogin(['Administrator']);
    wajib($d, ['id_alat', 'id_teknisi', 'jenis_tugas', 'prioritas', 'tenggat']);
    $a = alat((int)$d['id_alat']);
    $tek = satu("SELECT * FROM tb_user WHERE id_user = ? AND role = 'Teknisi' AND status_akun = 'Aktif'", [(int)$d['id_teknisi']]);
    if (!$tek) gagal('Teknisi tidak valid');
    pilihan($d['jenis_tugas'], ['Kalibrasi', 'Perbaikan', 'Pemeliharaan Preventif'], 'jenis tugas');
    pilihan($d['prioritas'], ['Rendah', 'Sedang', 'Tinggi', 'Darurat'], 'prioritas');
    if ($d['tenggat'] < date('Y-m-d')) gagal('Tenggat tidak boleh sebelum hari ini');
    $idP = !empty($d['id_pengajuan']) ? (int)$d['id_pengajuan'] : null;
    $idL = !empty($d['id_laporan']) ? (int)$d['id_laporan'] : null;
    if ($idP && !ada('tb_pengajuan', 'id_pengajuan', $idP)) gagal('Pengajuan tidak ditemukan');
    if ($idL && !ada('tb_laporan_pengguna', 'id_laporan', $idL)) gagal('Laporan tidak ditemukan');
    db()->beginTransaction();
    q('INSERT INTO tb_penugasan (kode_tugas, id_alat, id_teknisi, id_admin, id_pengajuan, id_laporan, jenis_tugas, prioritas, tanggal_tugas, tenggat, status, catatan) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      ['TMP-' . bin2hex(random_bytes(6)), $a['id_alat'], $tek['id_user'], $u['id_user'], $idP, $idL, $d['jenis_tugas'], $d['prioritas'], sekarang(), $d['tenggat'], 'Baru', ($d['catatan'] ?? '') ?: null]);
    $id = (int) db()->lastInsertId();                      // trigger trg_penugasan_ai
    q('UPDATE tb_penugasan SET kode_tugas = ? WHERE id_penugasan = ?', ['TGS-' . date('ym') . '-' . str_pad((string)$id, 4, '0', STR_PAD_LEFT), $id]);
    if ($idP) q('UPDATE tb_pengajuan SET catatan_admin = ? WHERE id_pengajuan = ?', ['Didelegasikan ke ' . $tek['nama'], $idP]);
    db()->commit();
    notif((int)$tek['id_user'], 'Tugas baru', $d['jenis_tugas'] . ' ' . $a['nama_alat'] . ' (' . $a['nama_ruangan'] . ') - tenggat ' . tglIndo($d['tenggat']), 'Tugas');
    if ($idP) {
        $p = satu('SELECT * FROM tb_pengajuan WHERE id_pengajuan = ?', [$idP]);
        notif((int)$p['id_user'], 'Pengajuan didelegasikan', $p['jenis_pengajuan'] . ' ' . $a['nama_alat'] . ' ditugaskan ke ' . $tek['nama'], 'Pengajuan');
    }
    catatLog((int)$u['id_user'], 'TAMBAH', 'tb_penugasan', $id, null, ['id_alat' => (int)$a['id_alat'], 'id_teknisi' => (int)$tek['id_user'], 'jenis_tugas' => $d['jenis_tugas']]);
    kirim(['ok' => true, 'id_penugasan' => $id]);
 
case 'tolak_pengajuan':
    $u = wajibLogin(['Administrator']);
    wajib($d, ['id_pengajuan', 'alasan']);
    $p = satu('SELECT * FROM tb_pengajuan WHERE id_pengajuan = ?', [(int)$d['id_pengajuan']]);
    if (!$p) gagal('Pengajuan tidak ditemukan', 404);
    q("UPDATE tb_pengajuan SET status = 'Ditolak', catatan_admin = ? WHERE id_pengajuan = ?", [mb_substr($d['alasan'], 0, 200), $p['id_pengajuan']]);
    notif((int)$p['id_user'], 'Pengajuan ditolak', $p['kode_tiket'] . ': ' . $d['alasan'], 'Pengajuan');
    catatLog((int)$u['id_user'], 'UBAH', 'tb_pengajuan', (int)$p['id_pengajuan'], ['status' => $p['status']], ['status' => 'Ditolak']);
    kirim(['ok' => true]);
 
case 'simpan_alat':
    $u = wajibLogin(['Administrator']);
    wajib($d, ['nama_alat', 'merk', 'tipe_model', 'nomor_seri', 'id_kategori', 'id_ruangan', 'id_vendor', 'id_kelompok', 'tanggal_pembelian', 'harga_perolehan', 'sumber_dana', 'interval_kalibrasi']);
    foreach (['id_kategori' => 'tb_kategori', 'id_ruangan' => 'tb_ruangan', 'id_vendor' => 'tb_vendor', 'id_kelompok' => 'tb_kelompok_penyusutan'] as $k => $t)
        if (!ada($t, $k, (int)$d[$k])) gagal("$k tidak ditemukan di $t");        // validasi integritas referensial
    if ((float)$d['harga_perolehan'] <= 0) gagal('Harga perolehan harus lebih dari 0');
    if ((int)$d['interval_kalibrasi'] < 1 || (int)$d['interval_kalibrasi'] > 24) gagal('Interval kalibrasi 1-24 bulan');
    if ($d['tanggal_pembelian'] > date('Y-m-d')) gagal('Tanggal pembelian tidak boleh di masa depan');
    pilihan($d['sumber_dana'], ['APBN', 'APBD', 'BLUD', 'Hibah'], 'sumber dana');
    $kelas = ($d['kelas_risiko'] ?? '') ?: null; if ($kelas) pilihan($kelas, ['A', 'B', 'C', 'D'], 'kelas risiko');
    $dup = satu('SELECT nama_alat FROM tb_alat WHERE nomor_seri = ? AND id_alat <> ?', [$d['nomor_seri'], (int)($d['id_alat'] ?? 0)]);
    if ($dup) gagal('Nomor seri sudah terdaftar pada ' . $dup['nama_alat']);
    $f = ['nama_alat' => $d['nama_alat'], 'merk' => $d['merk'], 'tipe_model' => $d['tipe_model'], 'nomor_seri' => $d['nomor_seri'],
          'id_kategori' => (int)$d['id_kategori'], 'id_ruangan' => (int)$d['id_ruangan'], 'id_vendor' => (int)$d['id_vendor'],
          'id_kelompok' => (int)$d['id_kelompok'], 'kelas_risiko' => $kelas, 'ikon' => preg_replace('/[^a-z]/', '', $d['ikon'] ?? 'monitor') ?: 'monitor',
          'tanggal_pembelian' => $d['tanggal_pembelian'], 'harga_perolehan' => (float)$d['harga_perolehan'], 'sumber_dana' => $d['sumber_dana'],
          'interval_kalibrasi' => (int)$d['interval_kalibrasi'], 'tanggal_kalibrasi_terakhir' => ($d['tanggal_kalibrasi_terakhir'] ?? '') ?: null,
          'keterangan' => ($d['keterangan'] ?? '') ?: null];
    if (!empty($d['id_alat'])) {
        $lama = alat((int)$d['id_alat']); $sebelum = []; $sesudah = [];
        foreach ($f as $k => $v) if ((string)$lama[$k] !== (string)$v) { $sebelum[$k] = $lama[$k]; $sesudah[$k] = $v; }
        db()->beginTransaction();
        if ((int)$lama['id_ruangan'] !== $f['id_ruangan'])
            q('INSERT INTO tb_riwayat_penempatan (id_alat, id_ruangan_asal, id_ruangan_tujuan, tanggal_pindah, alasan, id_user) VALUES (?,?,?,?,?,?)',
              [$lama['id_alat'], $lama['id_ruangan'], $f['id_ruangan'], date('Y-m-d'), ($d['alasan_pindah'] ?? '') ?: 'Pemindahan alat', $u['id_user']]);
        $set = implode(', ', array_map(fn($k) => "$k = ?", array_keys($f)));
        q("UPDATE tb_alat SET $set, updated_by = ?, updated_at = ? WHERE id_alat = ?", array_merge(array_values($f), [$u['id_user'], sekarang(), $lama['id_alat']]));
        db()->commit();
        catatLog((int)$u['id_user'], 'UBAH', 'tb_alat', (int)$lama['id_alat'], $sebelum, $sesudah);
        kirim(['ok' => true, 'id_alat' => (int)$lama['id_alat']]);
    }
    db()->beginTransaction();
    $f['kode_aset'] = 'TMP-' . bin2hex(random_bytes(6));
    $f['kode_qr'] = tokenQR(); $f['status_operasional'] = 'Layak Pakai'; $f['created_by'] = $u['id_user']; $f['created_at'] = sekarang();
    q('INSERT INTO tb_alat (' . implode(', ', array_keys($f)) . ') VALUES (' . implode(', ', array_fill(0, count($f), '?')) . ')', array_values($f));
    $id = (int) db()->lastInsertId();
    $ru = satu('SELECT kode_ruangan FROM tb_ruangan WHERE id_ruangan = ?', [$f['id_ruangan']]);
    q('UPDATE tb_alat SET kode_aset = ? WHERE id_alat = ?', ['RSC/' . $ru['kode_ruangan'] . '/' . substr($f['tanggal_pembelian'], 0, 4) . '/' . str_pad((string)$id, 3, '0', STR_PAD_LEFT), $id]);
    q('INSERT INTO tb_riwayat_penempatan (id_alat, id_ruangan_asal, id_ruangan_tujuan, tanggal_pindah, alasan, id_user) VALUES (?,?,?,?,?,?)',
      [$id, null, $f['id_ruangan'], $f['tanggal_pembelian'], 'Penempatan awal setelah pengadaan', $u['id_user']]);
    db()->commit();
    catatLog((int)$u['id_user'], 'TAMBAH', 'tb_alat', $id, null, ['nama_alat' => $f['nama_alat'], 'id_ruangan' => $f['id_ruangan']]);
    kirim(['ok' => true, 'id_alat' => $id]);
 
case 'simpan_user':
    $u = wajibLogin(['Administrator']);
    wajib($d, ['nip', 'nama', 'username', 'email', 'role', 'jabatan']);
    pilihan($d['role'], ['Administrator', 'Teknisi', 'Supervisor'], 'peran');
    if (!preg_match('/^[0-9]{18}$/', $d['nip'])) gagal('NIP harus 18 digit angka');
    if (!preg_match('/^[a-z0-9._]{4,50}$/', $d['username'])) gagal('Username tidak valid');
    if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL)) gagal('Email tidak valid');
    $idR = $d['role'] === 'Supervisor' ? (int)($d['id_ruangan'] ?? 0) : null;
    if ($d['role'] === 'Supervisor' && !ada('tb_ruangan', 'id_ruangan', $idR)) gagal('Supervisor wajib memiliki ruangan');
    $idU = (int)($d['id_user'] ?? 0);
    if (satu('SELECT 1 FROM tb_user WHERE (username = ? OR email = ? OR nip = ?) AND id_user <> ?', [$d['username'], $d['email'], $d['nip'], $idU]))
        gagal('Username, email, atau NIP sudah dipakai');
    $status = pilihan($d['status_akun'] ?? 'Aktif', ['Aktif', 'Nonaktif'], 'status akun');
    $vals = [$d['nip'], $d['nama'], $d['username'], $d['email'], $d['role'], $d['jabatan'], $idR, ($d['no_hp'] ?? '') ?: null, ($d['spesialisasi'] ?? '') ?: null, $status];
    if ($idU) {
        q('UPDATE tb_user SET nip=?, nama=?, username=?, email=?, role=?, jabatan=?, id_ruangan=?, no_hp=?, spesialisasi=?, status_akun=? WHERE id_user=?', array_merge($vals, [$idU]));
        if (!empty($d['password'])) {
            if (strlen($d['password']) < 8) gagal('Password minimal 8 karakter');
            q('UPDATE tb_user SET password = ? WHERE id_user = ?', [password_hash($d['password'], PASSWORD_BCRYPT), $idU]);
        }
        catatLog((int)$u['id_user'], 'UBAH', 'tb_user', $idU, null, ['nama' => $d['nama'], 'role' => $d['role'], 'status_akun' => $status]);
        kirim(['ok' => true, 'id_user' => $idU]);
    }
    if (strlen($d['password'] ?? '') < 8) gagal('Password minimal 8 karakter');
    q('INSERT INTO tb_user (nip, nama, username, email, role, jabatan, id_ruangan, no_hp, spesialisasi, status_akun, password, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      array_merge($vals, [password_hash($d['password'], PASSWORD_BCRYPT), sekarang()]));
    $id = (int) db()->lastInsertId();
    catatLog((int)$u['id_user'], 'TAMBAH', 'tb_user', $id, null, ['nama' => $d['nama'], 'role' => $d['role']]);
    kirim(['ok' => true, 'id_user' => $id]);
 
/* ---------- TEKNISI ---------- */
case 'mulai_tugas':
    $u = wajibLogin(['Teknisi']);
    $t = satu('SELECT * FROM tb_penugasan WHERE id_penugasan = ? AND id_teknisi = ?', [(int)($d['id_penugasan'] ?? 0), $u['id_user']]);
    if (!$t) gagal('Tugas tidak ditemukan', 404);
    if ($t['status'] !== 'Baru') gagal('Tugas sudah dimulai');
    q("UPDATE tb_penugasan SET status = 'Dikerjakan', tanggal_mulai = ? WHERE id_penugasan = ?", [sekarang(), $t['id_penugasan']]);
    catatLog((int)$u['id_user'], 'UBAH', 'tb_penugasan', (int)$t['id_penugasan'], ['status' => 'Baru'], ['status' => 'Dikerjakan']);
    kirim(['ok' => true]);
 
case 'hasil_tindakan':
    $u = wajibLogin(['Teknisi']);
    wajib($d, ['id_alat', 'jenis_tindakan', 'status_hasil', 'hasil', 'lat', 'lng']);
    $a = alat((int)$d['id_alat']);
    pilihan($d['jenis_tindakan'], ['Kalibrasi', 'Perbaikan', 'Pemeliharaan Preventif'], 'jenis tindakan');
    pilihan($d['status_hasil'], ['Laik Pakai', 'Laik Pakai dengan Catatan', 'Tidak Laik'], 'status hasil');
    if (mb_strlen($d['hasil']) < 10) gagal('Catatan hasil minimal 10 karakter');
    $idT = !empty($d['id_penugasan']) ? (int)$d['id_penugasan'] : null;
    if ($idT && !satu("SELECT 1 FROM tb_penugasan WHERE id_penugasan = ? AND id_teknisi = ? AND status <> 'Selesai'", [$idT, $u['id_user']]))
        gagal('Penugasan tidak valid untuk teknisi ini');
    $lat = (float)$d['lat']; $lng = (float)$d['lng'];
    $jarak = jarakMeter($lat, $lng, RS_LAT, RS_LNG);
    if ($jarak > RADIUS_M) gagal("Lokasi Anda $jarak m dari RS. Tindakan hanya bisa disimpan di area RS (maks. " . RADIUS_M . ' m).', 403);
    // unggah sertifikat (base64) - hanya PDF / JPG / PNG maks 2 MB
    $file = null;
    if (!empty($d['file_base64'])) {
        $bin = base64_decode($d['file_base64'], true);
        if ($bin === false || strlen($bin) > UPLOAD_MAX) gagal('File sertifikat tidak valid atau lebih dari 2 MB');
        $ext = str_starts_with($bin, '%PDF') ? 'pdf' : (str_starts_with($bin, "\x89PNG") ? 'png' : (str_starts_with($bin, "\xFF\xD8") ? 'jpg' : null));
        if (!$ext) gagal('Format sertifikat harus PDF, JPG, atau PNG');
        if (!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR, 0775, true);
        $nama = date('Ymd_His') . '_' . $a['id_alat'] . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
        file_put_contents(UPLOAD_DIR . $nama, $bin);
        $file = 'uploads/sertifikat/' . $nama;
    } elseif (!empty($d['nama_file'])) {
        $file = 'uploads/sertifikat/' . preg_replace('/[^A-Za-z0-9._-]/', '_', $d['nama_file']);
    }
    $now = sekarang();
    db()->beginTransaction();
    q('INSERT INTO tb_kalibrasi_maintenance (id_alat, id_teknisi, id_penugasan, jenis_tindakan, tanggal_pelaksanaan, lokasi_koordinat, jarak_dari_rs_m, hasil, status_hasil, biaya, durasi_jam, no_sertifikat, file_sertifikat, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [$a['id_alat'], $u['id_user'], $idT, $d['jenis_tindakan'], $now, sprintf('%.6f,%.6f', $lat, $lng), $jarak, $d['hasil'], $d['status_hasil'],
       max(0, (float)($d['biaya'] ?? 0)), max(0, (float)($d['durasi_jam'] ?? 0)), null, $file, $now]);
    $id = (int) db()->lastInsertId();                      // trigger trg_kalibrasi_ai memperbarui alat, tugas, pengajuan, laporan
    $kode = ['Kalibrasi' => 'KAL', 'Perbaikan' => 'PRB', 'Pemeliharaan Preventif' => 'PM'][$d['jenis_tindakan']];
    $nos = ($d['no_sertifikat'] ?? '') ?: 'SRT/' . $kode . '/' . date('Y') . '/' . str_pad((string)$id, 4, '0', STR_PAD_LEFT);
    q('UPDATE tb_kalibrasi_maintenance SET no_sertifikat = ? WHERE id_kalibrasi = ?', [$nos, $id]);
    db()->commit();
    $baru = alat((int)$a['id_alat']);
    notifAdmin('Tindakan selesai', $d['jenis_tindakan'] . ' ' . $a['nama_alat'] . ' selesai: ' . $d['status_hasil'], 'Tugas');
    foreach (q("SELECT id_user FROM tb_user WHERE role = 'Supervisor' AND id_ruangan = ?", [$a['id_ruangan']])->fetchAll() as $s)
        notif((int)$s['id_user'], 'Alat siap dipakai', $a['nama_alat'] . ' selesai ' . strtolower($d['jenis_tindakan']) . ' - status ' . $baru['status_operasional'], 'Kalibrasi');
    catatLog((int)$u['id_user'], 'TAMBAH', 'tb_kalibrasi_maintenance', $id, null, ['id_alat' => (int)$a['id_alat'], 'jenis_tindakan' => $d['jenis_tindakan'], 'status_hasil' => $d['status_hasil']]);
    kirim(['ok' => true, 'id_kalibrasi' => $id]);
 
/* ---------- umum ---------- */
case 'baca_notif':
    $u = wajibLogin();
    q('UPDATE tb_notifikasi SET dibaca = 1 WHERE id_user = ?', [$u['id_user']]);
    kirim(['ok' => true]);
 
case 'log_export':
    $u = wajibLogin(['Administrator', 'Supervisor']);
    catatLog((int)$u['id_user'], 'EXPORT', 'laporan', null, null, ['bagian' => $d['bagian'] ?? [], 'format' => $d['format'] ?? '']);
    kirim(['ok' => true]);
 
default:
    gagal('Aksi tidak dikenal', 404);
}
} catch (PDOException $e) {
    if (db()->inTransaction()) db()->rollBack();
    gagal('Kesalahan database: ' . $e->getMessage(), 500);
}
