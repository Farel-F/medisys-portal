/* =====================================================================
   MEDISYS PORTAL - Lapisan data
   - Mode "server": data diambil dari api/api.php (MySQL XAMPP)
   - Mode "demo"  : memakai DUMMY (js/data-dummy.js) bila API tidak terjangkau
   Semua nama tabel & kolom sama persis dengan medisys_db.sql
   ===================================================================== */
'use strict';
 
var CFG = {
  API_URL: 'api/api.php',
  RS_LAT: -7.282058, RS_LNG: 112.794812, RADIUS_M: 300,      // geofence RS Cendikia
  IZINKAN_LOKASI_SIMULASI: true,                             // untuk uji coba di luar RS
  DEMO_PASSWORD: { Administrator: 'Admin123!', Teknisi: 'Teknisi123!', Supervisor: 'Supervisor123!' },
  NAMA_RS: 'RS Cendikia', ALAMAT_RS: 'Jl. Cendikia Raya No. 1, Sukolilo, Surabaya 60111',
  TELP_RS: '(031) 599 0000'
};
 
var DB = null;          // { tb_alat: [...], tb_ruangan: [...], ... }
var MODE = 'demo';      // 'demo' | 'server'
var CSRF = null;
 
/* ---------------- util ---------------- */
var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September',
  'Oktober', 'November', 'Desember'];
function esc(s) {
  return s == null ? '' : String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function num(v) { return v == null || v === '' ? 0 : Number(v); }
function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
function round2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
function round6(x) { return Math.round(x * 1e6) / 1e6; }   // = presisi pembagian DECIMAL MySQL
function rp(n) { return 'Rp ' + Math.round(num(n)).toLocaleString('id-ID'); }
function rpSingkat(n) {
  n = num(n);
  if (Math.abs(n) >= 1e9) return 'Rp ' + (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M';
  if (Math.abs(n) >= 1e6) return 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (Math.abs(n) >= 1e3) return 'Rp ' + (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' rb';
  return 'Rp ' + n;
}
function parseTgl(s) {                       // 'YYYY-MM-DD' atau 'YYYY-MM-DD HH:MM:SS' -> Date lokal
  if (!s) return null;
  var p = String(s).split(/[- :T]/).map(Number);
  return new Date(p[0], p[1] - 1, p[2], p[3] || 0, p[4] || 0, p[5] || 0);
}
function hariIni() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function tglStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function sekarang() {
  var d = new Date();
  return tglStr(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}
function tgl(s) { var d = parseTgl(s); return d ? d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
function tglJam(s) { var d = parseTgl(s); return d ? tgl(s) + ', ' + pad(d.getHours()) + '.' + pad(d.getMinutes()) : '-'; }
function tambahBulan(s, n) {                 // sama dengan DATE_ADD(.., INTERVAL n MONTH) MySQL
  var d = parseTgl(s), y = d.getFullYear(), m = d.getMonth() + n, day = d.getDate();
  var akhir = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(day, akhir));
}
function selisihHari(a, b) { return Math.round((a - b) / 86400000); }
function nextId(t, k) { return DB[t].reduce(function (m, r) { return Math.max(m, num(r[k])); }, 0) + 1; }
function yymm(s) { var d = parseTgl(s); return pad(d.getFullYear() % 100) + pad(d.getMonth() + 1); }
function tokenQR() {
  var ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', t = 'MDS-';
  for (var i = 0; i < 10; i++) t += ch[Math.floor(Math.random() * ch.length)];
  return t;
}
function jarakMeter(lat1, lng1, lat2, lng2) {   // haversine
  var R = 6371000, rad = Math.PI / 180, dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
 
/* ---------------- akses tabel ---------------- */
function find(t, k, v) { for (var i = 0; i < DB[t].length; i++) if (num(DB[t][i][k]) === num(v)) return DB[t][i]; return null; }
function RU(id) { return find('tb_ruangan', 'id_ruangan', id) || {}; }
function US(id) { return find('tb_user', 'id_user', id) || {}; }
function AL(id) { return find('tb_alat', 'id_alat', id) || {}; }
function KA(id) { return find('tb_kategori', 'id_kategori', id) || {}; }
function VE(id) { return find('tb_vendor', 'id_vendor', id) || {}; }
function KE(id) { return find('tb_kelompok_penyusutan', 'id_kelompok', id) || {}; }
function teknisiList() { return DB.tb_user.filter(function (u) { return u.role === 'Teknisi' && u.status_akun === 'Aktif'; }); }
 
/* ---------------- perhitungan (cermin VIEW di MySQL) ---------------- */
// v_alat_lengkap
function infoKalibrasi(a) {
  if (!a.tanggal_kalibrasi_terakhir) return { jadwal: null, sisa: null, status: 'Belum Ada Data' };
  var jadwal = tambahBulan(a.tanggal_kalibrasi_terakhir, num(a.interval_kalibrasi));
  var sisa = selisihHari(jadwal, hariIni());
  return { jadwal: tglStr(jadwal), sisa: sisa,
    status: sisa < 0 ? 'Lewat Jatuh Tempo' : (sisa <= 30 ? 'Segera Jatuh Tempo' : 'Terjadwal') };
}
// v_penyusutan_alat : garis lurus per bulan, mulai bulan perolehan, tanpa nilai sisa (PMK 72/2023)
function penyusutan(a, acuan) {
  var kel = KE(a.id_kelompok), harga = num(a.harga_perolehan);
  var masa = num(kel.masa_manfaat_tahun) * 12;
  var bb = round6(harga / masa);
  var ref = acuan || hariIni(), beli = parseTgl(a.tanggal_pembelian);
  var diff = (ref.getFullYear() - beli.getFullYear()) * 12 + (ref.getMonth() - beli.getMonth()) + 1;
  var jalan = Math.min(masa, Math.max(0, diff));
  return {
    kelompok: kel.nama_kelompok, masa_tahun: num(kel.masa_manfaat_tahun), tarif: num(kel.tarif_garis_lurus),
    masa_bulan: masa, beban_bulanan: bb, beban_tahunan: round2(harga * num(kel.tarif_garis_lurus) / 100),
    bulan_berjalan: jalan, akumulasi: round2(bb * jalan), nilai_buku: round2(harga - bb * jalan),
    persen: Math.round(jalan / masa * 1000) / 10, sisa_bulan: masa - jalan,
    selesai: tglStr(new Date(beli.getFullYear(), beli.getMonth() + masa - 1, 1))
  };
}
// jadwal penyusutan per tahun (bulan pertama = bulan perolehan)
function jadwalPenyusutan(a) {
  var p = penyusutan(a), beli = parseTgl(a.tanggal_pembelian), rows = [], sisa = p.masa_bulan, akum = 0;
  var y = beli.getFullYear(), bulanAwal = beli.getMonth();
  while (sisa > 0) {
    var n = Math.min(12 - bulanAwal, sisa);
    var beban = round2(p.beban_bulanan * n);
    if (sisa - n === 0) beban = round2(num(a.harga_perolehan) - akum);   // tahun terakhir: habiskan nilai buku
    akum = round2(akum + beban);
    rows.push({ tahun: y, bulan: n, dari: BULAN[bulanAwal], sampai: BULAN[bulanAwal + n - 1], beban: beban, akumulasi: akum,
      nilai_buku: round2(num(a.harga_perolehan) - akum) });
    sisa -= n; y++; bulanAwal = 0;
  }
  return rows;
}
function jadwalBulanan(a, tahun) {
  var p = penyusutan(a), beli = parseTgl(a.tanggal_pembelian), out = [];
  for (var m = 0; m < 12; m++) {
    var ref = new Date(tahun, m, 1);
    var diff = (tahun - beli.getFullYear()) * 12 + (m - beli.getMonth()) + 1;
    if (diff < 1 || diff > p.masa_bulan) continue;
    var akum = diff === p.masa_bulan ? num(a.harga_perolehan) : round2(p.beban_bulanan * diff);
    out.push({ bulan: BULAN_PANJANG[m] + ' ' + tahun, ke: diff, beban: diff === p.masa_bulan ? round2(num(a.harga_perolehan) - p.beban_bulanan * (diff - 1)) : p.beban_bulanan,
      akumulasi: akum, nilai_buku: round2(num(a.harga_perolehan) - akum), berjalan: ref <= hariIni() });
  }
  return out;
}
function biayaAlat(id) {                      // v_biaya_pemeliharaan_alat
  var r = { kalibrasi: 0, perbaikan: 0, preventif: 0, total: 0, jumlah: 0 };
  DB.tb_kalibrasi_maintenance.forEach(function (m) {
    if (num(m.id_alat) !== num(id)) return;
    var b = num(m.biaya);
    if (m.jenis_tindakan === 'Kalibrasi') r.kalibrasi += b;
    else if (m.jenis_tindakan === 'Perbaikan') r.perbaikan += b; else r.preventif += b;
    r.total += b; r.jumlah++;
  });
  return r;
}
function rekapRuangan(ids) {                  // v_rekap_ruangan
  return DB.tb_ruangan.filter(function (r) { return !ids || ids.indexOf(num(r.id_ruangan)) >= 0; }).map(function (r) {
    var al = DB.tb_alat.filter(function (a) { return num(a.id_ruangan) === num(r.id_ruangan); });
    var c = { r: r, total: al.length, layak: 0, perbaikan: 0, rusak: 0, jatuh: 0, segera: 0 };
    al.forEach(function (a) {
      if (a.status_operasional === 'Layak Pakai') c.layak++;
      else if (a.status_operasional === 'Dalam Perbaikan') c.perbaikan++; else c.rusak++;
      var k = infoKalibrasi(a).status;
      if (k === 'Lewat Jatuh Tempo') c.jatuh++; if (k === 'Segera Jatuh Tempo') c.segera++;
    });
    c.persen = c.total ? Math.round(c.layak / c.total * 1000) / 10 : 0;
    return c;
  });
}
function jamSelisih(a, b) { return Math.floor((parseTgl(b) - parseTgl(a)) / 3600000); }   // TIMESTAMPDIFF(HOUR)
function tepatWaktu(t) { return t.status === 'Selesai' && t.tanggal_selesai.slice(0, 10) <= t.tenggat; }
function kinerjaTeknisi(alatIds) {            // v_kinerja_teknisi
  return DB.tb_user.filter(function (u) { return u.role === 'Teknisi'; }).map(function (u) {
    var tg = DB.tb_penugasan.filter(function (t) {
      return num(t.id_teknisi) === num(u.id_user) && (!alatIds || alatIds.indexOf(num(t.id_alat)) >= 0);
    });
    var sel = tg.filter(function (t) { return t.status === 'Selesai'; });
    var tepat = sel.filter(tepatWaktu).length;
    var jam = sel.map(function (t) { return jamSelisih(t.tanggal_tugas, t.tanggal_selesai); });
    return { u: u, total: tg.length, selesai: sel.length, aktif: tg.length - sel.length, tepat: tepat,
      persen: sel.length ? Math.round(tepat / sel.length * 1000) / 10 : null,
      rata_jam: jam.length ? Math.round(jam.reduce(function (s, x) { return s + x; }, 0) / jam.length * 10) / 10 : null,
      terlambat_aktif: tg.filter(function (t) { return t.status !== 'Selesai' && parseTgl(t.tenggat) < hariIni(); }).length };
  });
}
function kinerjaPerAlat(alatIds) {            // v_kinerja_teknisi_per_alat
  var g = {};
  DB.tb_penugasan.forEach(function (t) {
    if (alatIds && alatIds.indexOf(num(t.id_alat)) < 0) return;
    var k = t.id_alat + '-' + t.id_teknisi;
    if (!g[k]) g[k] = { a: AL(t.id_alat), u: US(t.id_teknisi), total: 0, selesai: 0, tepat: 0, jam: [], terakhir: null, aktif: 0 };
    var x = g[k]; x.total++;
    if (t.status === 'Selesai') {
      x.selesai++; if (tepatWaktu(t)) x.tepat++;
      x.jam.push(jamSelisih(t.tanggal_tugas, t.tanggal_selesai));
      if (!x.terakhir || t.tanggal_selesai > x.terakhir) x.terakhir = t.tanggal_selesai;
    } else x.aktif++;
  });
  return Object.keys(g).map(function (k) {
    var x = g[k];
    x.rata_jam = x.jam.length ? Math.round(x.jam.reduce(function (s, v) { return s + v; }, 0) / x.jam.length * 10) / 10 : null;
    x.persen = x.selesai ? Math.round(x.tepat / x.selesai * 1000) / 10 : null;
    return x;
  }).sort(function (p, q) { return num(p.a.id_alat) - num(q.a.id_alat) || q.total - p.total; });
}
function biayaBulanan(n) {                    // n bulan terakhir, dipisah per jenis tindakan
  var out = [], now = hariIni();
  for (var i = n - 1; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ key: d.getFullYear() + '-' + pad(d.getMonth() + 1), label: BULAN[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2),
      Kalibrasi: 0, Perbaikan: 0, 'Pemeliharaan Preventif': 0 });
  }
  DB.tb_kalibrasi_maintenance.forEach(function (m) {
    var k = m.tanggal_pelaksanaan.slice(0, 7);
    out.forEach(function (o) { if (o.key === k) o[m.jenis_tindakan] += num(m.biaya); });
  });
  return out;
}
 
/* ---------------- notifikasi & log (cermin logika api.php) ---------------- */
function notif(idUser, judul, pesan, tipe) {
  DB.tb_notifikasi.push({ id_notifikasi: nextId('tb_notifikasi', 'id_notifikasi'), id_user: idUser, judul: judul,
    pesan: pesan, tipe: tipe, dibaca: 0, created_at: sekarang() });
}
function notifAdmin(judul, pesan, tipe) {
  DB.tb_user.forEach(function (u) { if (u.role === 'Administrator') notif(u.id_user, judul, pesan, tipe); });
}
function catatLog(aksi, tabel, id, sebelum, sesudah) {
  DB.tb_log_aktivitas.push({ id_log: nextId('tb_log_aktivitas', 'id_log'), id_user: S.user ? S.user.id_user : null,
    aksi: aksi, nama_tabel: tabel, id_record: id, nilai_sebelum: sebelum ? JSON.stringify(sebelum) : null,
    nilai_sesudah: sesudah ? JSON.stringify(sesudah) : null, waktu: sekarang(), ip_address: '127.0.0.1' });
}
 
/* ---------------- trigger (cermin trigger MySQL) ---------------- */
var TRIGGER = {
  pengajuan_ai: function (p) {
    var a = AL(p.id_alat);
    if (p.jenis_pengajuan === 'Perbaikan' && a.status_operasional === 'Layak Pakai') {
      a.status_operasional = 'Rusak'; a.updated_at = sekarang();
    }
  },
  penugasan_ai: function (t) {
    if (t.id_pengajuan) find('tb_pengajuan', 'id_pengajuan', t.id_pengajuan).status = 'Didelegasikan';
    if (t.id_laporan) find('tb_laporan_pengguna', 'id_laporan', t.id_laporan).status = 'Diteruskan';
    if (t.jenis_tugas === 'Perbaikan') { var a = AL(t.id_alat); a.status_operasional = 'Dalam Perbaikan'; a.updated_at = sekarang(); }
  },
  kalibrasi_ai: function (k) {
    var a = AL(k.id_alat), jenis = KA(a.id_kategori).jenis;
    a.status_operasional = k.status_hasil === 'Tidak Laik' ? 'Rusak' : 'Layak Pakai';
    if (k.jenis_tindakan === 'Kalibrasi' || (k.jenis_tindakan === 'Pemeliharaan Preventif' && jenis === 'Non-Medis'))
      a.tanggal_kalibrasi_terakhir = k.tanggal_pelaksanaan.slice(0, 10);
    a.updated_by = k.id_teknisi; a.updated_at = sekarang();
    if (k.id_penugasan) {
      var t = find('tb_penugasan', 'id_penugasan', k.id_penugasan);
      t.status = 'Selesai'; t.tanggal_selesai = k.tanggal_pelaksanaan; t.tanggal_mulai = t.tanggal_mulai || k.tanggal_pelaksanaan;
      if (t.id_pengajuan) {
        find('tb_pengajuan', 'id_pengajuan', t.id_pengajuan).status = 'Selesai';
        DB.tb_laporan_pengguna.forEach(function (l) { if (num(l.id_pengajuan) === num(t.id_pengajuan)) l.status = 'Selesai'; });
      }
    }
  }
};
 
/* ---------------- koneksi server ---------------- */
function api(action, body) {
  var opt = { method: body ? 'POST' : 'GET', credentials: 'same-origin', headers: {} };
  if (body) { opt.headers['Content-Type'] = 'application/json'; opt.headers['X-CSRF-Token'] = CSRF || ''; opt.body = JSON.stringify(body); }
  return fetch(CFG.API_URL + '?action=' + action, opt).then(function (r) {
    return r.json().then(function (j) { if (!r.ok || j.ok === false) throw new Error(j.pesan || 'Gagal terhubung ke server'); return j; });
  });
}
function muatData() {
  if (MODE === 'demo') {
    if (!DB) DB = JSON.parse(JSON.stringify(DUMMY));
    return Promise.resolve();
  }
  return api('bootstrap').then(function (j) { DB = j.data; CSRF = j.csrf || CSRF; });
}
function deteksiServer() {
  if (location.protocol === 'file:') return Promise.resolve(false);
  var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 2500);
  return fetch(CFG.API_URL + '?action=ping', { signal: ctrl ? ctrl.signal : undefined, credentials: 'same-origin' })
    .then(function (r) { return r.json(); })
    .then(function (j) { clearTimeout(timer); return !!(j && j.ok && j.app === 'medisys'); })
    .catch(function () { clearTimeout(timer); return false; });
}
 
/* ---------------- AKSI (dipanggil UI) ---------------- */
// Setiap aksi: mode server -> kirim ke api.php lalu muat ulang data; mode demo -> ubah DB lokal + trigger + log
var AKSI = {
  login: function (username, password) {
    if (MODE === 'server') return api('login', { username: username, password: password }).then(function (j) {
      CSRF = j.csrf; return muatData().then(function () { return find('tb_user', 'id_user', j.user.id_user); });
    });
    var u = DB.tb_user.filter(function (x) { return x.username === username; })[0];
    if (!u || u.status_akun !== 'Aktif' || CFG.DEMO_PASSWORD[u.role] !== password)
      return Promise.reject(new Error('Username atau password salah'));
    u.last_login = sekarang(); S.user = u; catatLog('LOGIN', 'tb_user', u.id_user);
    return Promise.resolve(u);
  },
  logout: function () {
    if (MODE === 'server') return api('logout', {}).catch(function () {}).then(function () { CSRF = null; return muatData(); });
    catatLog('LOGOUT', 'tb_user', S.user.id_user); return Promise.resolve();
  },
  scan: function (idAlat, peran) {
    if (MODE === 'server') return api('scan', { id_alat: idAlat, peran_pemindai: peran, perangkat: perangkat() }).catch(function () {});
    DB.tb_log_scan.push({ id_scan: nextId('tb_log_scan', 'id_scan'), id_alat: idAlat, id_user: S.user ? S.user.id_user : null,
      peran_pemindai: peran, waktu_scan: sekarang(), ip_address: '127.0.0.1', perangkat: perangkat() });
    return Promise.resolve();
  },
  laporan: function (d) {                    // role Pengguna (tanpa akun)
    if (MODE === 'server') return api('laporan', d).then(muatData);
    var l = { id_laporan: nextId('tb_laporan_pengguna', 'id_laporan'), id_alat: num(d.id_alat), nama_pelapor: d.nama_pelapor,
      peran_pelapor: d.peran_pelapor, kontak: d.kontak || null, jenis_masalah: d.jenis_masalah, deskripsi: d.deskripsi,
      status: 'Baru', id_pengajuan: null, tanggal_lapor: sekarang(), ip_address: '127.0.0.1' };
    DB.tb_laporan_pengguna.push(l);
    notifAdmin('Laporan pengguna', 'Laporan baru via scan QR: ' + AL(l.id_alat).nama_alat + ' - ' + l.jenis_masalah, 'Laporan');
    catatLog('TAMBAH', 'tb_laporan_pengguna', l.id_laporan, null, { id_alat: l.id_alat, jenis_masalah: l.jenis_masalah });
    return Promise.resolve(l);
  },
  pengajuan: function (d) {                  // role Supervisor
    if (MODE === 'server') return api('pengajuan', d).then(muatData);
    var id = nextId('tb_pengajuan', 'id_pengajuan'), now = sekarang(), a = AL(d.id_alat), sebelum = a.status_operasional;
    var p = { id_pengajuan: id, kode_tiket: 'PGJ-' + yymm(now) + '-' + pad(id, 4), id_alat: num(d.id_alat),
      id_ruangan: num(a.id_ruangan), id_user: S.user.id_user, jenis_pengajuan: d.jenis_pengajuan, prioritas: d.prioritas,
      deskripsi: d.deskripsi, status: 'Menunggu', tanggal_pengajuan: now, catatan_admin: null };
    DB.tb_pengajuan.push(p); TRIGGER.pengajuan_ai(p);
    notifAdmin('Pengajuan baru', 'Pengajuan ' + p.jenis_pengajuan.toLowerCase() + ' ' + a.nama_alat + ' (' + RU(a.id_ruangan).nama_ruangan + ') prioritas ' + p.prioritas, 'Pengajuan');
    catatLog('TAMBAH', 'tb_pengajuan', id, null, { id_alat: p.id_alat, jenis_pengajuan: p.jenis_pengajuan, prioritas: p.prioritas });
    if (sebelum !== a.status_operasional) catatLog('UBAH', 'tb_alat', a.id_alat, { status_operasional: sebelum }, { status_operasional: a.status_operasional });
    return Promise.resolve(p);
  },
  penugasan: function (d) {                  // role Administrator
    if (MODE === 'server') return api('penugasan', d).then(muatData);
    var id = nextId('tb_penugasan', 'id_penugasan'), now = sekarang(), a = AL(d.id_alat);
    var t = { id_penugasan: id, kode_tugas: 'TGS-' + yymm(now) + '-' + pad(id, 4), id_alat: num(d.id_alat),
      id_teknisi: num(d.id_teknisi), id_admin: S.user.id_user, id_pengajuan: d.id_pengajuan ? num(d.id_pengajuan) : null,
      id_laporan: d.id_laporan ? num(d.id_laporan) : null, jenis_tugas: d.jenis_tugas, prioritas: d.prioritas,
      tanggal_tugas: now, tenggat: d.tenggat, status: 'Baru', tanggal_mulai: null, tanggal_selesai: null, catatan: d.catatan || null };
    DB.tb_penugasan.push(t); TRIGGER.penugasan_ai(t);
    notif(t.id_teknisi, 'Tugas baru', t.jenis_tugas + ' ' + a.nama_alat + ' (' + RU(a.id_ruangan).nama_ruangan + ') - tenggat ' + tgl(t.tenggat), 'Tugas');
    if (t.id_pengajuan) {
      var p = find('tb_pengajuan', 'id_pengajuan', t.id_pengajuan); p.catatan_admin = 'Didelegasikan ke ' + US(t.id_teknisi).nama;
      notif(p.id_user, 'Pengajuan didelegasikan', p.jenis_pengajuan + ' ' + a.nama_alat + ' ditugaskan ke ' + US(t.id_teknisi).nama, 'Pengajuan');
    }
    catatLog('TAMBAH', 'tb_penugasan', id, null, { id_alat: t.id_alat, id_teknisi: t.id_teknisi, jenis_tugas: t.jenis_tugas });
    return Promise.resolve(t);
  },
  tolakPengajuan: function (id, alasan) {
    if (MODE === 'server') return api('tolak_pengajuan', { id_pengajuan: id, alasan: alasan }).then(muatData);
    var p = find('tb_pengajuan', 'id_pengajuan', id);
    catatLog('UBAH', 'tb_pengajuan', id, { status: p.status }, { status: 'Ditolak' });
    p.status = 'Ditolak'; p.catatan_admin = alasan;
    notif(p.id_user, 'Pengajuan ditolak', p.kode_tiket + ': ' + alasan, 'Pengajuan');
    return Promise.resolve();
  },
  mulaiTugas: function (id) {                // role Teknisi
    if (MODE === 'server') return api('mulai_tugas', { id_penugasan: id }).then(muatData);
    var t = find('tb_penugasan', 'id_penugasan', id);
    catatLog('UBAH', 'tb_penugasan', id, { status: t.status }, { status: 'Dikerjakan' });
    t.status = 'Dikerjakan'; t.tanggal_mulai = sekarang();
    return Promise.resolve();
  },
  hasilTindakan: function (d) {              // role Teknisi
    if (MODE === 'server') return api('hasil_tindakan', d).then(muatData);
    var lat = Number(d.lat), lng = Number(d.lng), jarak = jarakMeter(lat, lng, CFG.RS_LAT, CFG.RS_LNG);
    if (jarak > CFG.RADIUS_M) return Promise.reject(new Error('Lokasi Anda ' + jarak + ' m dari RS. Tindakan hanya bisa disimpan di area RS (maks. ' + CFG.RADIUS_M + ' m).'));
    var id = nextId('tb_kalibrasi_maintenance', 'id_kalibrasi'), now = sekarang();
    var kode = d.jenis_tindakan === 'Kalibrasi' ? 'KAL' : (d.jenis_tindakan === 'Perbaikan' ? 'PRB' : 'PM');
    var nos = d.no_sertifikat || ('SRT/' + kode + '/' + now.slice(0, 4) + '/' + pad(id, 4));
    var k = { id_kalibrasi: id, id_alat: num(d.id_alat), id_teknisi: S.user.id_user,
      id_penugasan: d.id_penugasan ? num(d.id_penugasan) : null, jenis_tindakan: d.jenis_tindakan, tanggal_pelaksanaan: now,
      lokasi_koordinat: lat.toFixed(6) + ',' + lng.toFixed(6), jarak_dari_rs_m: jarak, hasil: d.hasil, status_hasil: d.status_hasil,
      biaya: num(d.biaya), durasi_jam: num(d.durasi_jam), no_sertifikat: nos,
      file_sertifikat: d.nama_file ? 'uploads/sertifikat/' + d.nama_file : null, created_at: now };
    DB.tb_kalibrasi_maintenance.push(k); TRIGGER.kalibrasi_ai(k);
    var a = AL(k.id_alat);
    notifAdmin('Tindakan selesai', k.jenis_tindakan + ' ' + a.nama_alat + ' selesai: ' + k.status_hasil, 'Tugas');
    DB.tb_user.forEach(function (u) {
      if (u.role === 'Supervisor' && num(u.id_ruangan) === num(a.id_ruangan))
        notif(u.id_user, 'Alat siap dipakai', a.nama_alat + ' selesai ' + k.jenis_tindakan.toLowerCase() + ' - status ' + a.status_operasional, 'Kalibrasi');
    });
    catatLog('TAMBAH', 'tb_kalibrasi_maintenance', id, null, { id_alat: k.id_alat, jenis_tindakan: k.jenis_tindakan, status_hasil: k.status_hasil });
    return Promise.resolve(k);
  },
  simpanAlat: function (d) {                 // role Administrator (tambah / ubah)
    if (MODE === 'server') return api('simpan_alat', d).then(function (j) { return muatData().then(function () { return j; }); });
    var now = sekarang(), fields = ['nama_alat', 'merk', 'tipe_model', 'nomor_seri', 'id_kategori', 'id_ruangan', 'id_vendor',
      'id_kelompok', 'kelas_risiko', 'ikon', 'tanggal_pembelian', 'harga_perolehan', 'sumber_dana', 'interval_kalibrasi',
      'tanggal_kalibrasi_terakhir', 'keterangan'];
    var dup = DB.tb_alat.filter(function (x) { return x.nomor_seri === d.nomor_seri && num(x.id_alat) !== num(d.id_alat); });
    if (dup.length) return Promise.reject(new Error('Nomor seri sudah terdaftar pada ' + dup[0].nama_alat));
    ['id_kategori', 'id_ruangan', 'id_vendor', 'id_kelompok', 'harga_perolehan', 'interval_kalibrasi'].forEach(function (k) { d[k] = num(d[k]); });
    ['kelas_risiko', 'tanggal_kalibrasi_terakhir', 'keterangan'].forEach(function (k) { if (d[k] === '') d[k] = null; });
    if (d.id_alat) {
      var a = AL(d.id_alat), before = {}, after = {};
      fields.forEach(function (f) { if (String(a[f]) !== String(d[f])) { before[f] = a[f]; after[f] = d[f]; } });
      if (num(a.id_ruangan) !== d.id_ruangan) {
        DB.tb_riwayat_penempatan.push({ id_penempatan: nextId('tb_riwayat_penempatan', 'id_penempatan'), id_alat: a.id_alat,
          id_ruangan_asal: a.id_ruangan, id_ruangan_tujuan: d.id_ruangan, tanggal_pindah: now.slice(0, 10),
          alasan: d.alasan_pindah || 'Pemindahan alat', id_user: S.user.id_user });
      }
      fields.forEach(function (f) { a[f] = d[f]; });
      a.updated_by = S.user.id_user; a.updated_at = now;
      catatLog('UBAH', 'tb_alat', a.id_alat, before, after);
      return Promise.resolve(a);
    }
    var id = nextId('tb_alat', 'id_alat'), n = { id_alat: id };
    fields.forEach(function (f) { n[f] = d[f]; });
    n.kode_aset = 'RSC/' + RU(d.id_ruangan).kode_ruangan + '/' + d.tanggal_pembelian.slice(0, 4) + '/' + pad(id, 3);
    n.kode_qr = tokenQR(); n.status_operasional = 'Layak Pakai';
    n.created_by = S.user.id_user; n.created_at = now; n.updated_by = null; n.updated_at = null;
    DB.tb_alat.push(n);
    DB.tb_riwayat_penempatan.push({ id_penempatan: nextId('tb_riwayat_penempatan', 'id_penempatan'), id_alat: id,
      id_ruangan_asal: null, id_ruangan_tujuan: n.id_ruangan, tanggal_pindah: d.tanggal_pembelian,
      alasan: 'Penempatan awal setelah pengadaan', id_user: S.user.id_user });
    catatLog('TAMBAH', 'tb_alat', id, null, { nama_alat: n.nama_alat, id_ruangan: n.id_ruangan });
    return Promise.resolve(n);
  },
  simpanUser: function (d) {                 // role Administrator
    if (MODE === 'server') return api('simpan_user', d).then(muatData);
    var dup = DB.tb_user.filter(function (x) {
      return (x.username === d.username || x.email === d.email || x.nip === d.nip) && num(x.id_user) !== num(d.id_user);
    });
    if (dup.length) return Promise.reject(new Error('Username, email, atau NIP sudah dipakai'));
    var f = ['nip', 'nama', 'username', 'email', 'role', 'jabatan', 'id_ruangan', 'no_hp', 'spesialisasi', 'status_akun'];
    d.id_ruangan = d.role === 'Supervisor' ? num(d.id_ruangan) : null;
    if (d.id_user) {
      var u = US(d.id_user); f.forEach(function (k) { u[k] = d[k] || null; });
      catatLog('UBAH', 'tb_user', u.id_user, null, { nama: u.nama, role: u.role, status_akun: u.status_akun });
      return Promise.resolve(u);
    }
    var n = { id_user: nextId('tb_user', 'id_user'), created_at: sekarang(), last_login: null };
    f.forEach(function (k) { n[k] = d[k] || null; });
    n.status_akun = d.status_akun || 'Aktif';
    DB.tb_user.push(n);
    catatLog('TAMBAH', 'tb_user', n.id_user, null, { nama: n.nama, role: n.role });
    return Promise.resolve(n);
  },
  bacaNotif: function () {
    if (MODE === 'server') return api('baca_notif', {}).then(muatData);
    DB.tb_notifikasi.forEach(function (n) { if (num(n.id_user) === num(S.user.id_user)) n.dibaca = 1; });
    return Promise.resolve();
  },
  logExport: function (bagian, format) {
    if (MODE === 'server') return api('log_export', { bagian: bagian, format: format }).catch(function () {});
    catatLog('EXPORT', 'laporan', null, null, { bagian: bagian, format: format });
    return Promise.resolve();
  }
};
function perangkat() {
  var ua = navigator.userAgent, os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'macOS' : 'Lainnya';
  var br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : 'Browser';
  return os + ' - ' + br;
}
