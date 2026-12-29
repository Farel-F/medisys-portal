/* =====================================================================
   MEDISYS PORTAL - Antarmuka (UI) untuk 4 peran:
   Administrator, Teknisi Alat Kesehatan, Supervisor/Kepala Ruangan, Pengguna
   ===================================================================== */
'use strict';
 
var S = { role: null, user: null, tab: null, ruang: 'all', q: '', f: {}, sub: null, scanAlat: null, loginRole: null };
var root = document.getElementById('root');
 
/* ---------------- ikon garis ---------------- */
var IC = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
  hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 20a7 7 0 0 0-4-6.3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  down: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  alert: '<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L3 11l2-2 3 3 2-2-3-3 2-2z"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0M12 18l4-6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>',
  bld: '<path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v.5M18 14.5v.5"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.4 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c6.4 0 10 7 10 7a21.8 21.8 0 0 1-3.16 4.19M14.12 14.12a3 3 0 1 1-4.24-4.24M3 3l18 18"/>'
};
function ic(n, size, color, w) {
  return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') +
    '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>';
}
var LOGO = '<svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#00AA13"/>' +
  '<path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#fff"/><path d="M8 16h4l2-4 3 8 2-4h5" stroke="#00AA13" stroke-width="1.8" fill="none"/></svg>';
 
/* ---------------- badge status ---------------- */
function bStatus(s) {
  var m = { 'Layak Pakai': 'b-ok', 'Dalam Perbaikan': 'b-warn', 'Rusak': 'b-crit' };
  return '<span class="badge ' + (m[s] || 'b-mute') + '"><i></i>' + esc(s) + '</span>';
}
function bKal(k) {
  var m = { 'Lewat Jatuh Tempo': 'b-crit', 'Segera Jatuh Tempo': 'b-ser', 'Terjadwal': 'b-info' };
  var t = k.status === 'Lewat Jatuh Tempo' ? 'Kalibrasi lewat ' + Math.abs(k.sisa) + ' hr'
    : k.status === 'Segera Jatuh Tempo' ? 'Kalibrasi ' + k.sisa + ' hr lagi' : 'Kalibrasi ' + tgl(k.jadwal);
  return '<span class="badge ' + (m[k.status] || 'b-mute') + '"><i></i>' + esc(t) + '</span>';
}
function bGen(s) {
  var m = { Menunggu: 'b-ser', Didelegasikan: 'b-info', Selesai: 'b-ok', Ditolak: 'b-crit', Baru: 'b-ser', Dikerjakan: 'b-warn',
    Diteruskan: 'b-info', Darurat: 'b-crit', Tinggi: 'b-ser', Sedang: 'b-info', Rendah: 'b-mute',
    'Laik Pakai': 'b-ok', 'Laik Pakai dengan Catatan': 'b-warn', 'Tidak Laik': 'b-crit', Aktif: 'b-ok', Nonaktif: 'b-mute' };
  return '<span class="badge ' + (m[s] || 'b-mute') + '"><i></i>' + esc(s) + '</span>';
}
function inisial(n) { return String(n || '?').replace(/^(Ns\.|dr\.)\s*/, '').split(/[ ,]/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
function sapaan() { var h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; }
function thumb(a, cls) { return '<div class="thumb ' + (cls || '') + '">' + ILUS.alat(a.ikon) + '</div>'; }
function urlScan(a) { return location.origin + location.pathname + '?scan=' + encodeURIComponent(a.kode_qr); }
 
/* ---------------- toast & tooltip ---------------- */
var toastT;
function toast(msg, type) {
  var t = document.getElementById('toast');
  t.className = 'show ' + (type || 'ok');
  t.innerHTML = ic(type === 'bad' ? 'alert' : 'check', 18) + '<span>' + esc(msg) + '</span>';
  clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, 3500);
}
(function () {
  var tip = document.getElementById('tip');
  function show(e) {
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { tip.style.opacity = 0; return; }
    var p = el.getAttribute('data-tip').split('|');
    tip.innerHTML = '<b>' + esc(p[0]) + '</b>' + p.slice(1).map(esc).join('<br>');
    var x = (e.touches ? e.touches[0].clientX : e.clientX), y = (e.touches ? e.touches[0].clientY : e.clientY);
    tip.style.opacity = 1;
    var w = tip.offsetWidth, hgt = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x + 14)) + 'px';
    tip.style.top = Math.max(8, y - hgt - 12) + 'px';
  }
  document.addEventListener('mousemove', show);
  document.addEventListener('touchstart', show, { passive: true });
  document.addEventListener('scroll', function () { tip.style.opacity = 0; }, true);
})();
 
/* =====================================================================
   GRAFIK (SVG tanpa pustaka luar)
   ===================================================================== */
var C = { s1: '#2A78D6', s2: '#EB6834', s3: '#1BAF7A', ok: '#0CA30C', warn: '#FAB219', ser: '#EC835A', crit: '#D03B3B', grid: '#E8EAED', axis: '#8A8F98' };
function CW(full) {
  var w = window.innerWidth;
  if (w < 900) return Math.max(340, Math.min(640, w - 60));
  return full ? Math.min(1040, w - 180) : Math.max(340, Math.min(640, Math.round((Math.min(w, 1196) - 210) / 2)));
}
function niceMax(v) { if (v <= 0) return 1; var e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
function legend(items) { return '<div class="legend">' + items.map(function (i) { return '<span><i style="background:' + i[1] + '"></i>' + esc(i[0]) + '</span>'; }).join('') + '</div>'; }
function roundTop(x, y, w, h, r) {
  r = Math.min(r, w / 2, h);
  return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
}
function roundRight(x, y, w, h, r) {
  r = Math.min(r, h / 2, w);
  return 'M' + x + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h - r) + 'Q' + (x + w) + ',' + (y + h) + ' ' + (x + w - r) + ',' + (y + h) + 'H' + x + 'Z';
}
// kolom bertumpuk vertikal
function chartKolom(cats, series, fmt) {
  var W = CW(), H = W < 500 ? 220 : 240, L = 52, R = 8, T = 12, B = 30, iw = W - L - R, ih = H - T - B;
  var tot = cats.map(function (_, i) { return series.reduce(function (s, se) { return s + se.values[i]; }, 0); });
  var max = niceMax(Math.max.apply(null, tot)), band = iw / cats.length, bw = Math.min(34, band * 0.56);
  var g = '';
  for (var k = 0; k <= 4; k++) {
    var y = T + ih - ih * k / 4;
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="' + C.grid + '"/>' +
      '<text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="' + C.axis + '">' + esc(fmt(max * k / 4)) + '</text>';
  }
  cats.forEach(function (c, i) {
    var x = L + band * i + (band - bw) / 2, y0 = T + ih, lastIdx = -1;
    series.forEach(function (se, j) { if (se.values[i] > 0) lastIdx = j; });
    series.forEach(function (se, j) {
      var v = se.values[i]; if (v <= 0) return;
      var h = ih * v / max, y = y0 - h, hh = Math.max(1, h - (j === lastIdx ? 0 : 2));
      var d = j === lastIdx ? roundTop(x, y, bw, hh, 4) : 'M' + x + ',' + (y + (h - hh)) + 'h' + bw + 'v' + hh + 'h-' + bw + 'z';
      g += '<path d="' + d + '" fill="' + se.color + '" data-tip="' + esc(c + '|' + se.name + ': ' + fmt(v, true) + '|Total: ' + fmt(tot[i], true)) + '"/>';
      y0 = y;
    });
    g += '<rect class="hit" x="' + (L + band * i) + '" y="' + T + '" width="' + band + '" height="' + (ih - 2) + '" data-tip="' +
      esc(c + '|' + series.map(function (se) { return se.name + ': ' + fmt(se.values[i], true); }).join('|') + '|Total: ' + fmt(tot[i], true)) + '" style="pointer-events:' + (tot[i] ? 'none' : 'all') + '"/>';
    if (cats.length <= (W < 500 ? 6 : 12) || i % 2 === 0)
      g += '<text x="' + (L + band * i + band / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="' + C.axis + '">' + esc(c) + '</text>';
  });
  g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ih) + '" y2="' + (T + ih) + '" stroke="' + C.axis + '"/>';
  return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + g + '</svg></div>';
}
// batang bertumpuk horizontal
function chartBatangH(rows, fmt, opt) {
  opt = opt || {};
  var W = CW(opt.full), L = Math.min(opt.L || 150, Math.round(W * 0.38)), R = W < 500 ? 70 : 56, rh = 30, bh = 16, T = 6, H = T + rows.length * rh + 6, iw = W - L - R;
  var tot = rows.map(function (r) { return r.parts.reduce(function (s, p) { return s + p.v; }, 0); });
  var max = opt.max || Math.max.apply(null, tot.concat([1]));
  var g = '';
  rows.forEach(function (r, i) {
    var y = T + i * rh + (rh - bh) / 2, x = L, last = -1;
    r.parts.forEach(function (p, j) { if (p.v > 0) last = j; });
    g += '<text x="' + (L - 10) + '" y="' + (y + bh / 2 + 4) + '" text-anchor="end" font-size="12" fill="#3C4043">' + esc(r.label) + '</text>';
    r.parts.forEach(function (p, j) {
      if (p.v <= 0) return;
      var w = iw * p.v / max, ww = Math.max(1, w - (j === last ? 0 : 2));
      var d = j === last ? roundRight(x, y, ww, bh, 4) : 'M' + x + ',' + y + 'h' + ww + 'v' + bh + 'h-' + ww + 'z';
      g += '<path d="' + d + '" fill="' + p.c + '" data-tip="' + esc(r.label + '|' + p.n + ': ' + fmt(p.v, true) + '|Total: ' + fmt(tot[i], true)) + '"/>';
      x += w;
    });
    g += '<text x="' + (x + 8) + '" y="' + (y + bh / 2 + 4) + '" font-size="11.5" fill="#5F6368" class="num">' + esc(opt.label ? opt.label(r, tot[i]) : fmt(tot[i])) + '</text>';
  });
  g += '<line x1="' + L + '" x2="' + L + '" y1="0" y2="' + H + '" stroke="' + C.axis + '"/>';
  return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + g + '</svg></div>';
}
// garis tunggal dengan crosshair
function chartGaris(pts, fmt, markX) {
  var W = CW(), H = W < 500 ? 210 : 230, L = 56, R = 14, T = 14, B = 30, iw = W - L - R, ih = H - T - B;
  var max = niceMax(Math.max.apply(null, pts.map(function (p) { return p.y; }))), n = pts.length;
  var X = function (i) { return L + (n === 1 ? iw / 2 : iw * i / (n - 1)); }, Y = function (v) { return T + ih - ih * v / max; };
  var g = '';
  for (var k = 0; k <= 4; k++) {
    var y = T + ih - ih * k / 4;
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="' + C.grid + '"/>' +
      '<text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="' + C.axis + '">' + esc(fmt(max * k / 4)) + '</text>';
  }
  var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(p.y).toFixed(1); }).join('');
  var area = d + 'L' + X(n - 1) + ',' + (T + ih) + 'L' + X(0) + ',' + (T + ih) + 'Z';
  g += '<path d="' + area + '" fill="' + C.s1 + '" opacity=".08"/><path d="' + d + '" fill="none" stroke="' + C.s1 + '" stroke-width="2"/>';
  pts.forEach(function (p, i) {
    var step = Math.ceil(n / (W < 500 ? 5 : 9));
    if (i % step === 0 || i === n - 1)
      g += '<text x="' + X(i) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="' + C.axis + '">' + esc(p.x) + '</text>';
    if (markX != null && p.x === markX)
      g += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="' + T + '" y2="' + (T + ih) + '" stroke="' + C.s2 + '" stroke-dasharray="4 3"/>' +
        '<circle cx="' + X(i) + '" cy="' + Y(p.y) + '" r="5" fill="' + C.s2 + '" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + (X(i) + 8) + '" y="' + (T + 12) + '" font-size="11" fill="#A8441B" font-weight="700">Saat ini</text>';
    var hw = n === 1 ? iw : iw / (n - 1);
    g += '<g><rect class="hit" x="' + (X(i) - hw / 2) + '" y="' + T + '" width="' + hw + '" height="' + ih + '" data-tip="' + esc(p.x + '|' + fmt(p.y, true)) + '"/>' +
      '<g class="hl" style="opacity:0;pointer-events:none"><line x1="' + X(i) + '" x2="' + X(i) + '" y1="' + T + '" y2="' + (T + ih) + '" stroke="#5F6368"/>' +
      '<circle cx="' + X(i) + '" cy="' + Y(p.y) + '" r="5" fill="' + C.s1 + '" stroke="#fff" stroke-width="2"/></g></g>';
  });
  g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ih) + '" y2="' + (T + ih) + '" stroke="' + C.axis + '"/>';
  return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + g + '</svg></div>';
}
function tabelData(head, rows) {
  return '<details class="data"><summary>Lihat data dalam tabel</summary><div class="tbl-wrap"><table class="tbl"><tr>' +
    head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td class="' + (i ? 'r num' : '') + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
    '</table></div></details>';
}
var fRp = function (v, full) { return full ? rp(v) : rpSingkat(v).replace('Rp ', ''); };
var fN = function (v) { return Math.round(v).toLocaleString('id-ID'); };
 
/* ---- grafik siap pakai ---- */
function grafikStatusRuangan(rk, full) {
  var rows = rk.map(function (c) {
    return { label: c.r.kode_ruangan + ' · ' + c.r.nama_ruangan.replace(/\s*\(.*\)/, '').replace('Instalasi ', '').replace('Rawat Inap ', ''),
      parts: [{ v: c.layak, c: C.ok, n: 'Layak Pakai' }, { v: c.perbaikan, c: C.warn, n: 'Dalam Perbaikan' }, { v: c.rusak, c: C.crit, n: 'Rusak' }], c: c };
  });
  return '<div class="card chart-card"><h4>Kesiapan alat per ruangan</h4><div class="cap">Jumlah alat menurut status operasional</div>' +
    legend([['Layak Pakai', C.ok], ['Dalam Perbaikan', C.warn], ['Rusak', C.crit]]) +
    chartBatangH(rows, fN, { L: 168, full: full, label: function (r, t) { return t + ' alat · ' + r.c.persen + '%'; } }) +
    tabelData(['Ruangan', 'Layak', 'Perbaikan', 'Rusak', 'Kesiapan'], rk.map(function (c) { return [c.r.nama_ruangan, c.layak, c.perbaikan, c.rusak, c.persen + '%']; })) + '</div>';
}
function grafikBiayaBulanan(n) {
  var b = biayaBulanan(n || 12);
  var ser = [{ name: 'Kalibrasi', color: C.s1, values: b.map(function (x) { return x.Kalibrasi; }) },
    { name: 'Perbaikan', color: C.s2, values: b.map(function (x) { return x.Perbaikan; }) },
    { name: 'Pemeliharaan Preventif', color: C.s3, values: b.map(function (x) { return x['Pemeliharaan Preventif']; }) }];
  var tot = b.reduce(function (s, x) { return s + x.Kalibrasi + x.Perbaikan + x['Pemeliharaan Preventif']; }, 0);
  return '<div class="card chart-card"><h4>Biaya pemeliharaan 12 bulan terakhir</h4><div class="cap">Total ' + rp(tot) + ' · dicatat sebagai beban, tidak disusutkan</div>' +
    legend(ser.map(function (s) { return [s.name, s.color]; })) +
    chartKolom(b.map(function (x) { return x.label; }), ser, fRp) +
    tabelData(['Bulan', 'Kalibrasi', 'Perbaikan', 'Preventif'], b.map(function (x) { return [x.label, rp(x.Kalibrasi), rp(x.Perbaikan), rp(x['Pemeliharaan Preventif'])]; })) + '</div>';
}
function grafikNilaiKategori() {
  var rows = DB.tb_kategori.map(function (k) {
    var al = DB.tb_alat.filter(function (a) { return num(a.id_kategori) === num(k.id_kategori); });
    var nb = 0, ak = 0;
    al.forEach(function (a) { var p = penyusutan(a); nb += p.nilai_buku; ak += p.akumulasi; });
    return { label: k.nama_kategori.replace('Elektromedik ', 'Elektromedik ').replace(' & Life Support', ''), parts: [{ v: nb, c: C.s1, n: 'Nilai buku' }, { v: ak, c: C.s2, n: 'Akumulasi penyusutan' }], nb: nb, ak: ak, k: k };
  }).filter(function (r) { return r.nb + r.ak > 0; }).sort(function (a, b) { return (b.nb + b.ak) - (a.nb + a.ak); });
  return '<div class="card chart-card"><h4>Nilai aset per kategori</h4><div class="cap">Harga perolehan = nilai buku + akumulasi penyusutan</div>' +
    legend([['Nilai buku', C.s1], ['Akumulasi penyusutan', C.s2]]) + chartBatangH(rows, fRp, { L: 200 }) +
    tabelData(['Kategori', 'Nilai buku', 'Akumulasi'], rows.map(function (r) { return [r.k.nama_kategori, rp(r.nb), rp(r.ak)]; })) + '</div>';
}
function grafikProyeksi() {
  var th = hariIni().getFullYear(), awal = Math.min.apply(null, DB.tb_alat.map(function (a) { return parseTgl(a.tanggal_pembelian).getFullYear(); }));
  var akhir = th + 10, pts = [];
  for (var y = awal; y <= akhir; y++) {
    var ref = new Date(y, 11, 31), v = 0;
    DB.tb_alat.forEach(function (a) { if (parseTgl(a.tanggal_pembelian) <= ref) v += penyusutan(a, ref).nilai_buku; });
    pts.push({ x: String(y), y: v });
  }
  return '<div class="card chart-card"><h4>Proyeksi nilai buku aset (akhir tahun)</h4><div class="cap">Garis lurus PMK 72/2023 · tanpa pengadaan baru</div>' +
    chartGaris(pts, fRp, String(th)) + tabelData(['Tahun', 'Nilai buku'], pts.map(function (p) { return [p.x, rp(p.y)]; })) + '</div>';
}
 
/* =====================================================================
   SPLASH & LOGIN
   ===================================================================== */
var ROLES = [
  { k: 'Administrator', t: 'Administrator', d: 'Mengelola seluruh inventaris, penugasan teknisi, penilaian aset (biaya & penyusutan), dan audit sistem.', i: 'shield', c: '#E7F0FC', s: '#2A78D6' },
  { k: 'Teknisi', t: 'Teknisi Alat Kesehatan', d: 'Menerima penugasan, mencatat hasil kalibrasi / perbaikan, dan mengunggah sertifikat.', i: 'wrench', c: '#FDEEE7', s: '#EB6834' },
  { k: 'Supervisor', t: 'Supervisor / Kepala Ruangan', d: 'Memantau laporan kesiapan seluruh ruangan, kinerja teknisi, mengajukan perbaikan, dan export laporan.', i: 'chart', c: '#EEECFB', s: '#6250D6' },
  { k: 'Pengguna', t: 'Pengguna', d: 'Memindai QR alat untuk melihat data live dan mengirim laporan kerusakan (tanpa akun, tercatat sebagai log).', i: 'scan', c: '#E6F7E8', s: '#00AA13' }
];
function viewSplash() {
  return '<div class="splash"><div class="splash-in">' +
    '<div class="brand"><div class="brand-logo">' + LOGO + '</div><div><h1>Medisys Portal</h1><p>Manajemen Aset & Pemeliharaan Alat Kesehatan · ' + CFG.NAMA_RS + '</p></div></div>' +
    '<span class="mode-pill"><i></i>' + (MODE === 'server' ? 'Terhubung ke database MySQL' : 'Mode demo · data dummy') + '</span>' +
    '<div class="hero">' + ILUS.hospital(520) + '<h2>Alat siap, pasien selamat</h2><p>Pilih peran untuk masuk. Setiap peran melihat menu yang berbeda sesuai hak aksesnya.</p></div>' +
    '<div class="role-list">' + ROLES.map(function (r) {
      return '<button class="role" data-a="pilihPeran" data-k="' + r.k + '"><span class="role-ic" style="background:' + r.c + '">' + ic(r.i, 26, r.s) + '</span>' +
        '<span class="grow"><h3>' + r.t + '</h3><p>' + r.d + '</p></span><span class="go">Masuk ' + ic('chev', 16) + '</span></button>';
    }).join('') + '</div></div></div>';
}
function viewLogin() {
  var r = ROLES.filter(function (x) { return x.k === S.loginRole; })[0];
  var akun = DB.tb_user.filter(function (u) { return u.role === r.k && u.status_akun === 'Aktif'; });
  return '<div class="login"><button class="back" data-a="keSplash">' + ic('left', 18) + 'Ganti peran</button>' +
    '<div class="login-card stack"><div class="row"><span class="role-ic" style="background:' + r.c + ';width:48px;height:48px;border-radius:14px;display:grid;place-items:center">' + ic(r.i, 24, r.s) + '</span>' +
    '<div><div class="muted small">Masuk sebagai</div><h2>' + r.t + '</h2></div></div>' +
    '<form data-f="login" class="stack" autocomplete="off">' +
    '<label class="field"><span>Username <i class="req">*</i></span><input class="input" name="username" required placeholder="mis. ' + esc(akun[0] ? akun[0].username : '') + '"><div class="err">Username wajib diisi</div></label>' +
    '<label class="field"><span>Password <i class="req">*</i></span><div class="pw-wrap"><input class="input" name="password" type="password" required placeholder="••••••••"><button type="button" class="pw-eye" data-a="togglePw" aria-label="Tampilkan password" title="Tampilkan password" aria-pressed="false">' + ic('eye', 18) + '</button></div><div class="err">Password wajib diisi</div></label>' +
    '<button class="btn block" type="submit">' + ic('out', 18) + 'Masuk</button></form>' +
    '<div><div class="small muted sb" style="margin-bottom:8px">Akun ' + (MODE === 'demo' ? 'demo' : 'terdaftar') + ' (ketuk untuk mengisi)</div><div class="chips">' +
    akun.map(function (u) { return '<button class="chip" data-a="isiAkun" data-u="' + esc(u.username) + '">' + esc(u.username) + '</button>'; }).join('') + '</div>' +
    '<p class="xs muted" style="margin-top:10px">Password demo peran ini: <b>' + esc(CFG.DEMO_PASSWORD[r.k]) + '</b> · disimpan di database sebagai hash bcrypt.</p></div>' +
    '</div></div>';
}
 
/* =====================================================================
   SHELL APLIKASI
   ===================================================================== */
var NAV = {
  Administrator: [['beranda', 'Beranda', 'home'], ['aset', 'Aset', 'box'], ['tugas', 'Tugas', 'clip'], ['biaya', 'Biaya', 'wallet'], ['lainnya', 'Lainnya', 'grid']],
  Teknisi: [['beranda', 'Beranda', 'home'], ['tugas', 'Tugas', 'clip'], ['pindai', 'Pindai', 'scan'], ['riwayat', 'Riwayat', 'hist'], ['akun', 'Akun', 'user']],
  Supervisor: [['laporan', 'Laporan', 'chart'], ['inventaris', 'Inventaris', 'box'], ['ajukan', 'Ajukan', 'plus'], ['kinerja', 'Kinerja', 'users'], ['akun', 'Akun', 'user']],
  Pengguna: [['pindai', 'Pindai', 'scan'], ['cari', 'Cari Alat', 'search'], ['info', 'Info', 'info']]
};
function notifSaya() { return S.user ? DB.tb_notifikasi.filter(function (n) { return num(n.id_user) === num(S.user.id_user); }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }) : []; }
function viewApp() {
  var nav = NAV[S.role], unread = notifSaya().filter(function (n) { return !num(n.dibaca); }).length;
  var head;
  if (S.role === 'Pengguna') {
    head = '<div class="row between"><div class="row"><div class="ava" style="border-radius:12px">' + LOGO + '</div><div><div class="hello">Medisys Portal · ' + CFG.NAMA_RS + '</div><div class="hname">Cek alat kesehatan</div></div></div>' +
      '<button class="exportbtn" data-a="keSplash">' + ic('user', 16) + 'Masuk staf</button></div>';
  } else {
    head = '<div class="row between"><div class="row grow"><div class="ava">' + esc(inisial(S.user.nama)) + '</div><div class="grow"><div class="hello">' + sapaan() + ',</div>' +
      '<div class="hname ellipsis">' + esc(S.user.nama) + '</div><div class="hello ellipsis">' + esc(S.user.jabatan) + '</div></div></div>' +
      ((S.role === 'Supervisor' || S.role === 'Administrator') ? '<button class="exportbtn" data-a="bukaExport" title="Export laporan resmi">' + ic('down', 16) + 'Export</button>' : '') +
      '<button class="icbtn" data-a="bukaNotif" aria-label="Notifikasi">' + ic('bell', 20, '#fff') + (unread ? '<span class="dot">' + unread + '</span>' : '') + '</button></div>';
  }
  var cari = S.role !== 'Pengguna' ? '<form class="search" data-f="cari">' + ic('search', 18) + '<input name="q" value="' + esc(S.q) + '" placeholder="Cari alat, kode aset, nomor seri, ruangan…"></form>' : '';
  var page = (PAGES[S.role][S.tab] || function () { return ''; })();
  return '<div class="app"><div class="top"><div class="top-in">' + head + cari + '</div></div><main class="main">' + page + '</main>' +
    '<nav class="nav"><div class="logo-rail">' + LOGO + '</div>' + nav.map(function (n) {
      return '<button class="' + (S.tab === n[0] ? 'on' : '') + '" data-a="tab" data-t="' + n[0] + '">' + ic(n[2], 22, S.tab === n[0] ? '#00AA13' : '#8A8F98') + n[1] + '</button>';
    }).join('') + '</nav></div>';
}
function render() {
  var y = window.scrollY;
  root.innerHTML = !S.role ? viewSplash() : (S.role !== 'Pengguna' && !S.user) ? viewLogin() : viewApp();
  window.scrollTo(0, S.keepScroll ? y : 0); S.keepScroll = false;
  if (S.afterRender) { var f = S.afterRender; S.afterRender = null; f(); }
}
function rerender() { S.keepScroll = true; render(); }
 
/* ---------------- modal / sheet ---------------- */
function modal(title, body, wide) {
  tutupModal();
  var d = document.createElement('div');
  d.className = 'ov'; d.id = 'ov';
  d.innerHTML = '<div class="sheet ' + (wide ? 'wide' : '') + '" role="dialog" aria-label="' + esc(title) + '"><div class="grab"></div><div class="sh-h"><h3>' + esc(title) + '</h3>' +
    '<button class="x" data-a="tutup" aria-label="Tutup">' + ic('x', 18) + '</button></div><div class="sh-b">' + body + '</div></div>';
  d.addEventListener('click', function (e) { if (e.target === d) tutupModal(); });
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
}
function tutupModal() { stopKamera(); var o = document.getElementById('ov'); if (o) o.remove(); document.body.style.overflow = ''; }
 
/* ---------------- helper alat ---------------- */
function alatDiRuang(r) { return DB.tb_alat.filter(function (a) { return r === 'all' || num(a.id_ruangan) === num(r); }); }
function cocokCari(a, q) {
  if (!q) return true; q = q.toLowerCase();
  return [a.nama_alat, a.merk, a.tipe_model, a.kode_aset, a.nomor_seri, a.kode_qr, RU(a.id_ruangan).nama_ruangan, RU(a.id_ruangan).kode_ruangan]
    .join(' ').toLowerCase().indexOf(q) >= 0;
}
function itemAlat(a, extra) {
  var k = infoKalibrasi(a);
  return '<button class="item" data-a="detailAlat" data-id="' + a.id_alat + '">' + thumb(a) +
    '<div class="grow"><div class="it-t ellipsis">' + esc(a.nama_alat) + '</div><div class="it-s ellipsis">' + esc(a.merk + ' ' + a.tipe_model) + ' · ' + esc(RU(a.id_ruangan).kode_ruangan) + '</div>' +
    '<div class="row wrap" style="gap:6px;margin-top:6px">' + bStatus(a.status_operasional) + bKal(k) + (extra || '') + '</div></div>' + ic('chev', 18, '#8A8F98') + '</button>';
}
function pilihRuang(withAll, aksi) {
  var mine = S.user && S.user.id_ruangan ? num(S.user.id_ruangan) : null;
  return '<div class="room-select">' + ic('bld', 22, '#00AA13') + '<select data-c="' + (aksi || 'ruang') + '" aria-label="Pilih ruangan">' +
    (withAll ? '<option value="all"' + (S.ruang === 'all' ? ' selected' : '') + '>Semua Ruangan (' + DB.tb_ruangan.length + ' ruangan)</option>' : '') +
    DB.tb_ruangan.map(function (r) {
      return '<option value="' + r.id_ruangan + '"' + (String(S.ruang) === String(r.id_ruangan) ? ' selected' : '') + '>' + esc(r.kode_ruangan + ' — ' + r.nama_ruangan) + (num(r.id_ruangan) === mine ? '  ★ Ruangan saya' : '') + '</option>';
    }).join('') + '</select></div>';
}
function kosong(t) { return '<div class="empty">' + ic('check', 32, '#B9BDC3') + esc(t) + '</div>'; }
 
/* =====================================================================
   HALAMAN
   ===================================================================== */
var PAGES = { Administrator: {}, Teknisi: {}, Supervisor: {}, Pengguna: {} };
 
/* ---------- ADMINISTRATOR ---------- */
PAGES.Administrator.beranda = function () {
  var nb = 0, hp = 0, bb = 0;
  DB.tb_alat.forEach(function (a) { var p = penyusutan(a); nb += p.nilai_buku; hp += num(a.harga_perolehan); if (p.sisa_bulan > 0) bb += p.beban_bulanan; });
  var rk = rekapRuangan(), tot = { l: 0, p: 0, r: 0, j: 0, s: 0 };
  rk.forEach(function (c) { tot.l += c.layak; tot.p += c.perbaikan; tot.r += c.rusak; tot.j += c.jatuh; tot.s += c.segera; });
  var menunggu = DB.tb_pengajuan.filter(function (p) { return p.status === 'Menunggu'; }).length;
  var lapBaru = DB.tb_laporan_pengguna.filter(function (l) { return l.status === 'Baru'; }).length;
  var aktif = DB.tb_penugasan.filter(function (t) { return t.status !== 'Selesai'; }).length;
  var perhatian = DB.tb_alat.filter(function (a) { var k = infoKalibrasi(a).status; return a.status_operasional !== 'Layak Pakai' || k !== 'Terjadwal'; });
  var svc = [['Kelola Alat', 'box', '#E7F0FC', '#2A78D6', 'tab', 'aset'], ['Kalibrasi', 'gauge', '#E6F7E8', '#00AA13', 'filterAset', 'jatuh'],
    ['Perbaikan', 'wrench', '#FDEEE7', '#EB6834', 'tab', 'tugas'], ['Penugasan', 'clip', '#EEECFB', '#6250D6', 'tugaskanBaru', ''],
    ['Biaya', 'money', '#FEF4DC', '#B07A00', 'tab', 'biaya'], ['Penyusutan', 'trend', '#E7F0FC', '#2A78D6', 'subBiaya', 'penyusutan'],
    ['Vendor', 'truck', '#FCE9E9', '#D03B3B', 'subLain', 'vendor'], ['Audit Trail', 'shield', '#E6F7E8', '#00880F', 'subLain', 'audit']];
  return '<div class="wallet"><div class="wallet-main"><div class="lbl">Nilai buku seluruh aset</div><div class="val num">' + rp(nb) + '</div>' +
    '<div class="sub">Perolehan ' + rpSingkat(hp) + ' · Penyusutan ' + rpSingkat(bb) + '/bln</div></div>' +
    '<div class="wallet-acts">' + [['plus', 'Tambah Alat', 'formAlat'], ['clip', 'Tugaskan', 'tugaskanBaru'], ['scan', 'Pindai', 'bukaScanner'], ['down', 'Export', 'bukaExport']].map(function (w) {
      return '<button class="wact" data-a="' + w[2] + '"><i>' + ic(w[0], 20, '#00880F') + '</i>' + w[1] + '</button>';
    }).join('') + '</div></div>' +
    '<div class="svc">' + svc.map(function (s) { return '<button data-a="' + s[4] + '" data-t="' + s[5] + '"><i style="background:' + s[2] + '">' + ic(s[1], 24, s[3]) + '</i>' + s[0] + '</button>'; }).join('') + '</div>' +
    '<div class="sec"><div class="banner">' +
    '<button class="bn" style="background:linear-gradient(135deg,#D03B3B,#EC835A)" data-a="filterAset" data-t="jatuh"><div class="grow"><h4>' + tot.j + ' alat lewat jatuh tempo kalibrasi</h4><p>' + tot.s + ' alat lain jatuh tempo ≤ 30 hari. Segera tugaskan teknisi agar alat tetap laik pakai (Permenkes 54/2015).</p></div><div class="art">' + ILUS.alat('monitor') + '</div></button>' +
    '<button class="bn" style="background:linear-gradient(135deg,#6250D6,#2A78D6)" data-a="tab" data-t="tugas"><div class="grow"><h4>' + menunggu + ' pengajuan & ' + lapBaru + ' laporan menunggu</h4><p>' + aktif + ' penugasan teknisi sedang berjalan. Ketuk untuk mendelegasikan.</p></div><div class="art">' + ILUS.alat('esu') + '</div></button>' +
    '<button class="bn" style="background:linear-gradient(135deg,#0B6E4F,#00AA13)" data-a="subBiaya" data-t="penyusutan"><div class="grow"><h4>Penyusutan garis lurus PMK 72/2023</h4><p>Beban ' + rp(bb) + ' per bulan, dihitung mulai bulan perolehan tanpa biaya servis.</p></div><div class="art">' + ILUS.hospital(72) + '</div></button>' +
    '</div></div>' +
    '<div class="sec"><div class="kpis k6">' +
    kpi('Total alat', DB.tb_alat.length, DB.tb_ruangan.length + ' ruangan', 'box', '#2A78D6', 'tab', 'aset') +
    kpi('Layak pakai', tot.l, Math.round(tot.l / DB.tb_alat.length * 100) + '% kesiapan', 'check', C.ok, 'filterAset', 'Layak Pakai') +
    kpi('Dalam perbaikan', tot.p, 'sedang ditangani', 'wrench', '#B07A00', 'filterAset', 'Dalam Perbaikan') +
    kpi('Rusak', tot.r, 'menunggu tindakan', 'alert', C.crit, 'filterAset', 'Rusak') +
    kpi('Kalibrasi jatuh tempo', tot.j + tot.s, tot.j + ' lewat · ' + tot.s + ' ≤30 hari', 'cal', '#A8441B', 'filterAset', 'jatuh') +
    kpi('Pengajuan menunggu', menunggu, lapBaru + ' laporan pengguna baru', 'clip', '#6250D6', 'tab', 'tugas') + '</div></div>' +
    '<div class="sec cols c2">' + grafikStatusRuangan(rk) + grafikBiayaBulanan(12) + '</div>' +
    '<div class="sec cols c2">' + grafikNilaiKategori() + grafikProyeksi() + '</div>' +
    '<div class="sec"><div class="sec-h"><h3>Perlu perhatian</h3><button class="lnk" data-a="tab" data-t="aset">Lihat semua</button></div>' +
    '<div class="list">' + (perhatian.length ? perhatian.map(function (a) { return itemAlat(a); }).join('') : kosong('Semua alat layak pakai')) + '</div></div>';
};
function kpi(l, v, s, i, c, a, t) {
  return '<button class="kpi" data-a="' + a + '" data-t="' + t + '"><div class="k-l">' + ic(i, 15, c) + esc(l) + '</div><div class="k-v num">' + esc(v) + '</div><div class="k-s">' + esc(s) + '</div></button>';
}
PAGES.Administrator.aset = function () {
  var f = S.f.aset || 'all', q = S.q, r = S.ruang;
  var al = alatDiRuang(r).filter(function (a) {
    var k = infoKalibrasi(a).status;
    if (f === 'Medis' || f === 'Non-Medis') return KA(a.id_kategori).jenis === f;
    if (f === 'jatuh') return k !== 'Terjadwal';
    if (f !== 'all') return a.status_operasional === f;
    return true;
  }).filter(function (a) { return cocokCari(a, q); });
  var tabs = [['all', 'Semua'], ['Medis', 'Medis'], ['Non-Medis', 'Non-Medis'], ['jatuh', 'Kalibrasi jatuh tempo'], ['Layak Pakai', 'Layak pakai'], ['Dalam Perbaikan', 'Dalam perbaikan'], ['Rusak', 'Rusak']];
  return pilihRuang(true) + '<div class="sec"><div class="sec-h"><h3>Inventaris alat <span class="muted small">(' + al.length + ')</span></h3><button class="btn sm" data-a="formAlat">' + ic('plus', 16) + 'Tambah alat</button></div>' +
    (q ? '<div class="note" style="margin-bottom:10px">Hasil pencarian "<b>' + esc(q) + '</b>" · <a href="#" data-a="hapusCari">hapus pencarian</a></div>' : '') +
    '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab ' + (f === t[0] ? 'on' : '') + '" data-a="filterAset" data-t="' + t[0] + '" data-stay="1">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="list">' + (al.length ? al.map(function (a) { return itemAlat(a, '<span class="badge b-mute">' + esc(KA(a.id_kategori).jenis) + '</span>'); }).join('') : kosong('Tidak ada alat yang cocok')) + '</div></div>';
};
PAGES.Administrator.tugas = function () {
  var t = S.f.tugas || 'pengajuan';
  var peng = DB.tb_pengajuan.filter(function (p) { return p.status === 'Menunggu'; });
  var lap = DB.tb_laporan_pengguna.filter(function (l) { return l.status === 'Baru'; });
  var akt = DB.tb_penugasan.filter(function (x) { return x.status !== 'Selesai'; });
  var sel = DB.tb_penugasan.filter(function (x) { return x.status === 'Selesai'; }).sort(function (a, b) { return a.tanggal_selesai < b.tanggal_selesai ? 1 : -1; }).slice(0, 30);
  var tabs = [['pengajuan', 'Pengajuan', peng.length], ['laporan', 'Laporan pengguna', lap.length], ['aktif', 'Penugasan aktif', akt.length], ['selesai', 'Selesai', null], ['semua', 'Semua pengajuan', null]];
  var body = '';
  if (t === 'pengajuan') body = peng.length ? '<div class="stack">' + peng.map(kartuPengajuan).join('') + '</div>' : '<div class="list">' + kosong('Tidak ada pengajuan yang menunggu') + '</div>';
  if (t === 'laporan') body = lap.length ? '<div class="stack">' + lap.map(kartuLaporan).join('') + '</div>' : '<div class="list">' + kosong('Tidak ada laporan pengguna baru') + '</div>';
  if (t === 'aktif') body = '<div class="stack">' + akt.map(function (x) { return kartuTugas(x, 'admin'); }).join('') + '</div>';
  if (t === 'selesai') body = '<div class="list">' + sel.map(itemTugasSelesai).join('') + '</div>';
  if (t === 'semua') body = tabelPengajuan(DB.tb_pengajuan.slice().reverse());
  return '<div class="card"><div class="row between wrap"><div><h3 style="font-size:16px">Pengajuan & penugasan</h3><div class="small muted">Delegasikan laporan kerusakan menjadi tugas resmi teknisi</div></div>' +
    '<button class="btn sm" data-a="tugaskanBaru">' + ic('plus', 16) + 'Penugasan baru</button></div></div>' +
    '<div class="sec"><div class="tabs">' + tabs.map(function (x) { return '<button class="tab ' + (t === x[0] ? 'on' : '') + '" data-a="setF" data-k="tugas" data-v="' + x[0] + '">' + x[1] + (x[2] != null ? '<span class="cnt">' + x[2] + '</span>' : '') + '</button>'; }).join('') + '</div>' + body + '</div>';
};
function kartuPengajuan(p) {
  var a = AL(p.id_alat);
  return '<div class="card"><div class="row">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t">' + esc(a.nama_alat) + '</div><div class="it-s">' + esc(p.kode_tiket) + ' · ' + esc(RU(p.id_ruangan).nama_ruangan) + '</div></div>' + bGen(p.prioritas) + '</div>' +
    '<p style="margin:10px 0">' + esc(p.deskripsi) + '</p><div class="row between wrap small muted"><span>' + esc(p.jenis_pengajuan) + ' · oleh ' + esc(US(p.id_user).nama) + '</span><span>' + tglJam(p.tanggal_pengajuan) + '</span></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn sm" data-a="tugaskanBaru" data-p="' + p.id_pengajuan + '">' + ic('clip', 16) + 'Tugaskan teknisi</button>' +
    '<button class="btn sm line" data-a="tolak" data-id="' + p.id_pengajuan + '">Tolak</button><button class="btn sm ghost" data-a="detailAlat" data-id="' + a.id_alat + '">Detail alat</button></div></div>';
}
function kartuLaporan(l) {
  var a = AL(l.id_alat);
  return '<div class="card"><div class="row">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t">' + esc(a.nama_alat) + '</div><div class="it-s">' + esc(RU(a.id_ruangan).nama_ruangan) + ' · via scan QR</div></div>' + bGen(l.status) + '</div>' +
    '<p style="margin:10px 0"><b>' + esc(l.jenis_masalah) + ':</b> ' + esc(l.deskripsi) + '</p><div class="row between wrap small muted"><span>' + esc(l.nama_pelapor) + ' (' + esc(l.peran_pelapor) + ')' + (l.kontak ? ' · ' + esc(l.kontak) : '') + '</span><span>' + tglJam(l.tanggal_lapor) + '</span></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn sm" data-a="tugaskanBaru" data-l="' + l.id_laporan + '">' + ic('clip', 16) + 'Tugaskan teknisi</button><button class="btn sm ghost" data-a="detailAlat" data-id="' + a.id_alat + '">Detail alat</button></div></div>';
}
function langkahTugas(t) {
  var st = ['Ditugaskan', 'Dikerjakan', 'Selesai'], idx = t.status === 'Baru' ? 0 : t.status === 'Dikerjakan' ? 1 : 2;
  return '<div class="steps">' + st.map(function (s, i) { return '<div class="step ' + (i <= idx ? 'done' : '') + '"><i>' + (i <= idx ? '✓' : i + 1) + '</i>' + s + '</div>'; }).join('') + '</div>';
}
function kartuTugas(t, mode) {
  var a = AL(t.id_alat), telat = t.status !== 'Selesai' && parseTgl(t.tenggat) < hariIni();
  var sisa = selisihHari(parseTgl(t.tenggat), hariIni());
  var act = '';
  if (mode === 'teknisi') {
    if (t.status === 'Baru') act = '<button class="btn sm" data-a="mulai" data-id="' + t.id_penugasan + '">' + ic('play', 16) + 'Mulai kerjakan</button>';
    if (t.status !== 'Selesai') act += '<button class="btn sm ' + (t.status === 'Baru' ? 'ghost' : '') + '" data-a="formHasil" data-id="' + t.id_penugasan + '">' + ic('file', 16) + 'Input hasil ' + esc(t.jenis_tugas.toLowerCase()) + '</button>';
  }
  act += '<button class="btn sm line" data-a="detailAlat" data-id="' + a.id_alat + '">Detail alat</button>';
  return '<div class="card"><div class="row">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t">' + esc(t.jenis_tugas) + ' · ' + esc(a.nama_alat) + '</div><div class="it-s">' + esc(t.kode_tugas) + ' · ' + esc(RU(a.id_ruangan).nama_ruangan) + '</div></div>' + bGen(t.prioritas) + '</div>' +
    langkahTugas(t) + '<div class="row between wrap small" style="margin-top:6px"><span class="muted">' + (mode === 'admin' ? 'Teknisi: <b style="color:#1C1C1C">' + esc(US(t.id_teknisi).nama) + '</b>' : 'Ditugaskan ' + tglJam(t.tanggal_tugas)) + '</span>' +
    '<span class="' + (telat ? 'b' : 'muted') + '" style="' + (telat ? 'color:#A82626' : '') + '">Tenggat ' + tgl(t.tenggat) + (telat ? ' · terlambat ' + Math.abs(sisa) + ' hr' : (t.status !== 'Selesai' ? ' · ' + sisa + ' hr lagi' : '')) + '</span></div>' +
    (t.catatan ? '<div class="note" style="margin-top:8px">' + esc(t.catatan) + '</div>' : '') + '<div class="row wrap" style="margin-top:12px">' + act + '</div></div>';
}
function itemTugasSelesai(t) {
  var a = AL(t.id_alat), tepat = tepatWaktu(t);
  return '<button class="item" data-a="detailAlat" data-id="' + a.id_alat + '">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t ellipsis">' + esc(t.jenis_tugas + ' · ' + a.nama_alat) + '</div>' +
    '<div class="it-s ellipsis">' + esc(US(t.id_teknisi).nama) + ' · selesai ' + tglJam(t.tanggal_selesai) + '</div></div>' +
    '<span class="badge ' + (tepat ? 'b-ok' : 'b-ser') + '"><i></i>' + (tepat ? 'Tepat waktu' : 'Terlambat') + '</span></button>';
}
function tabelPengajuan(rows) {
  return '<div class="tbl-wrap"><table class="tbl"><tr><th>Tiket</th><th>Alat</th><th>Ruangan</th><th>Jenis</th><th>Prioritas</th><th>Status</th><th>Tanggal</th></tr>' +
    rows.map(function (p) {
      return '<tr class="click" data-a="detailAlat" data-id="' + p.id_alat + '"><td class="num">' + esc(p.kode_tiket) + '</td><td>' + esc(AL(p.id_alat).nama_alat) + '</td><td>' + esc(RU(p.id_ruangan).kode_ruangan) +
        '</td><td>' + esc(p.jenis_pengajuan) + '</td><td>' + bGen(p.prioritas) + '</td><td>' + bGen(p.status) + '</td><td class="num">' + tgl(p.tanggal_pengajuan) + '</td></tr>';
    }).join('') + '</table></div>';
}
PAGES.Administrator.biaya = function () {
  var t = S.f.biaya || 'ringkasan';
  var tabs = [['ringkasan', 'Ringkasan'], ['penyusutan', 'Penyusutan aset'], ['pemeliharaan', 'Biaya pemeliharaan']];
  return '<div class="card"><h3 style="font-size:16px">Biaya & penilaian aset</h3><div class="small muted">Nilai perolehan, beban pemeliharaan, dan penyusutan per bulan / per tahun</div></div>' +
    '<div class="sec"><div class="tabs">' + tabs.map(function (x) { return '<button class="tab ' + (t === x[0] ? 'on' : '') + '" data-a="setF" data-k="biaya" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    (t === 'ringkasan' ? biayaRingkasan() : t === 'penyusutan' ? biayaPenyusutan() : biayaPemeliharaan()) + '</div>';
};
function totalAset(list) {
  var o = { hp: 0, ak: 0, nb: 0, bb: 0, bt: 0 };
  (list || DB.tb_alat).forEach(function (a) {
    var p = penyusutan(a); o.hp += num(a.harga_perolehan); o.ak += p.akumulasi; o.nb += p.nilai_buku;
    if (p.sisa_bulan > 0) { o.bb += p.beban_bulanan; o.bt += p.beban_tahunan; }
  });
  return o;
}
function biayaRingkasan() {
  var o = totalAset(), th = String(hariIni().getFullYear());
  var bThn = DB.tb_kalibrasi_maintenance.filter(function (m) { return m.tanggal_pelaksanaan.slice(0, 4) === th; }).reduce(function (s, m) { return s + num(m.biaya); }, 0);
  var top = DB.tb_alat.map(function (a) { return { a: a, b: biayaAlat(a.id_alat) }; }).sort(function (x, y) { return y.b.total - x.b.total; }).slice(0, 5);
  return '<div class="kpis k6">' +
    kpi('Nilai perolehan', rpSingkat(o.hp), DB.tb_alat.length + ' alat', 'tag', '#2A78D6', 'setF', '') +
    kpi('Akumulasi penyusutan', rpSingkat(o.ak), Math.round(o.ak / o.hp * 100) + '% dari perolehan', 'trend', '#EB6834', 'setF', '') +
    kpi('Nilai buku', rpSingkat(o.nb), 'per ' + tgl(tglStr(hariIni())), 'wallet', '#00880F', 'setF', '') +
    kpi('Penyusutan / bulan', rpSingkat(o.bb), 'garis lurus', 'cal', '#6250D6', 'setF', '') +
    kpi('Penyusutan / tahun', rpSingkat(o.bt), 'tarif × perolehan', 'chart', '#6250D6', 'setF', '') +
    kpi('Biaya pemeliharaan ' + th, rpSingkat(bThn), 'kalibrasi + perbaikan + servis', 'wrench', '#B07A00', 'setF', '') + '</div>' +
    '<div class="sec cols c2">' + grafikBiayaBulanan(12) + grafikNilaiKategori() + '</div>' +
    '<div class="sec"><div class="sec-h"><h3>Alat dengan biaya pemeliharaan tertinggi</h3></div><div class="tbl-wrap"><table class="tbl"><tr><th>Alat</th><th>Ruangan</th><th class="r">Total biaya</th><th class="r">Nilai buku</th><th class="r">Rasio</th></tr>' +
    top.map(function (x) {
      var nb = penyusutan(x.a).nilai_buku, ras = nb ? x.b.total / nb * 100 : 0;
      return '<tr class="click" data-a="jadwalSusut" data-id="' + x.a.id_alat + '"><td>' + esc(x.a.nama_alat) + '</td><td>' + esc(RU(x.a.id_ruangan).kode_ruangan) + '</td><td class="r num">' + rp(x.b.total) + '</td><td class="r num">' + rp(nb) + '</td><td class="r num">' + ras.toFixed(1) + '%</td></tr>';
    }).join('') + '</table></div></div>';
}
function biayaPenyusutan() {
  var kel = S.f.kel || 'all', r = S.ruang;
  var al = alatDiRuang(r).filter(function (a) { return kel === 'all' || String(a.id_kelompok) === kel; });
  var o = totalAset(al);
  return '<div class="card stack"><div class="row">' + ic('info', 20, '#2A78D6') + '<h4 style="font-size:15px">Metode penyusutan yang dipakai</h4></div>' +
    '<p class="small">Mengacu pada <b>PMK No. 72 Tahun 2023</b> (rujukan artikel pengaturan penyusutan aset faskes): metode <b>garis lurus</b> — harga perolehan dibagi rata sepanjang masa manfaat. ' +
    'Penyusutan <b>dimulai pada bulan perolehan</b>, dihitung <b>per bulan</b> (harga ÷ (masa manfaat × 12)) dan <b>per tahun</b> (harga × tarif), tanpa nilai sisa (nilai buku akhir = 0).</p>' +
    '<div class="note green small"><b>Tidak ada penyusutan atas biaya perbaikan, kalibrasi, atau servis.</b> Biaya tersebut dicatat sebagai beban pemeliharaan pada periode terjadinya dan tidak menambah nilai buku alat.</div>' +
    '<div class="tbl-wrap"><table class="tbl"><tr><th>Kelompok</th><th class="r">Masa manfaat</th><th class="r">Tarif / tahun</th><th>Contoh harta</th></tr>' +
    DB.tb_kelompok_penyusutan.map(function (k) { return '<tr><td class="b">' + esc(k.nama_kelompok) + '</td><td class="r num">' + k.masa_manfaat_tahun + ' tahun</td><td class="r num">' + Number(k.tarif_garis_lurus).toLocaleString('id-ID') + '%</td><td class="small">' + esc(k.contoh_harta) + '</td></tr>'; }).join('') +
    '</table></div><p class="xs muted">Alat kesehatan tidak tercantum dalam Lampiran PMK 72/2023, sehingga default memakai Kelompok 3 (16 tahun). Komputer memakai Kelompok 1; AC dan tempat tidur logam Kelompok 2.</p></div>' +
    '<div class="sec">' + pilihRuang(true) + '</div>' +
    '<div class="filters" style="margin-top:12px"><select data-c="kel"><option value="all">Semua kelompok</option>' + DB.tb_kelompok_penyusutan.map(function (k) { return '<option value="' + k.id_kelompok + '"' + (kel === String(k.id_kelompok) ? ' selected' : '') + '>' + esc(k.nama_kelompok) + ' (' + k.masa_manfaat_tahun + ' th)</option>'; }).join('') + '</select>' +
    '<span class="small muted">' + al.length + ' alat · per bulan ' + rp(o.bb) + ' · per tahun ' + rp(o.bt) + '</span></div>' +
    '<div class="tbl-wrap"><table class="tbl"><tr><th>Alat</th><th>Kel.</th><th>Mulai</th><th class="r">Harga perolehan</th><th class="r">Per bulan</th><th class="r">Per tahun</th><th class="r">Bulan ke</th><th class="r">Akumulasi</th><th class="r">Nilai buku</th><th style="min-width:90px">Tersusut</th></tr>' +
    al.map(function (a) {
      var p = penyusutan(a);
      return '<tr class="click" data-a="jadwalSusut" data-id="' + a.id_alat + '"><td><div class="b">' + esc(a.nama_alat) + '</div><div class="xs muted">' + esc(RU(a.id_ruangan).kode_ruangan) + ' · ' + esc(a.kode_aset) + '</div></td><td>' + esc(p.kelompok.replace('Kelompok ', 'K')) + '</td>' +
        '<td class="num">' + BULAN[parseTgl(a.tanggal_pembelian).getMonth()] + ' ' + parseTgl(a.tanggal_pembelian).getFullYear() + '</td><td class="r num">' + rp(a.harga_perolehan) + '</td><td class="r num">' + rp(p.beban_bulanan) + '</td><td class="r num">' + rp(p.beban_tahunan) +
        '</td><td class="r num">' + p.bulan_berjalan + '/' + p.masa_bulan + '</td><td class="r num">' + rp(p.akumulasi) + '</td><td class="r num b">' + rp(p.nilai_buku) + '</td>' +
        '<td><div class="progress"><i style="width:' + p.persen + '%;background:' + C.s2 + '"></i></div><div class="xs muted num" style="margin-top:3px">' + p.persen + '%</div></td></tr>';
    }).join('') +
    '<tr><td class="b" colspan="3">Total</td><td class="r num b">' + rp(o.hp) + '</td><td class="r num b">' + rp(o.bb) + '</td><td class="r num b">' + rp(o.bt) + '</td><td></td><td class="r num b">' + rp(o.ak) + '</td><td class="r num b">' + rp(o.nb) + '</td><td></td></tr>' +
    '</table></div><p class="xs muted" style="margin-top:8px">Ketuk baris untuk melihat jadwal penyusutan per tahun dan per bulan.</p>';
}
function biayaPemeliharaan() {
  var r = S.ruang, th = S.f.thn || 'all';
  var tahun = []; DB.tb_kalibrasi_maintenance.forEach(function (m) { var y = m.tanggal_pelaksanaan.slice(0, 4); if (tahun.indexOf(y) < 0) tahun.push(y); });
  tahun.sort().reverse();
  var rec = DB.tb_kalibrasi_maintenance.filter(function (m) { return (r === 'all' || num(AL(m.id_alat).id_ruangan) === num(r)) && (th === 'all' || m.tanggal_pelaksanaan.slice(0, 4) === th); });
  var per = {};
  rec.forEach(function (m) {
    var x = per[m.id_alat] || (per[m.id_alat] = { a: AL(m.id_alat), k: 0, p: 0, v: 0, n: 0 });
    if (m.jenis_tindakan === 'Kalibrasi') x.k += num(m.biaya); else if (m.jenis_tindakan === 'Perbaikan') x.p += num(m.biaya); else x.v += num(m.biaya); x.n++;
  });
  var rows = Object.keys(per).map(function (k) { return per[k]; }).sort(function (a, b) { return (b.k + b.p + b.v) - (a.k + a.p + a.v); });
  var tot = rows.reduce(function (s, x) { s.k += x.k; s.p += x.p; s.v += x.v; s.n += x.n; return s; }, { k: 0, p: 0, v: 0, n: 0 });
  return pilihRuang(true) + '<div class="filters" style="margin-top:12px"><select data-c="thn"><option value="all">Semua tahun</option>' + tahun.map(function (y) { return '<option' + (th === y ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select>' +
    '<span class="small muted">' + tot.n + ' tindakan · total ' + rp(tot.k + tot.p + tot.v) + '</span></div>' +
    '<div class="tbl-wrap"><table class="tbl"><tr><th>Alat</th><th>Ruangan</th><th class="r">Kalibrasi</th><th class="r">Perbaikan</th><th class="r">Preventif</th><th class="r">Total</th><th class="r">Tindakan</th></tr>' +
    rows.map(function (x) {
      return '<tr class="click" data-a="detailAlat" data-id="' + x.a.id_alat + '"><td class="b">' + esc(x.a.nama_alat) + '</td><td>' + esc(RU(x.a.id_ruangan).kode_ruangan) + '</td><td class="r num">' + rp(x.k) + '</td><td class="r num">' + rp(x.p) + '</td><td class="r num">' + rp(x.v) +
        '</td><td class="r num b">' + rp(x.k + x.p + x.v) + '</td><td class="r num">' + x.n + '</td></tr>';
    }).join('') + '<tr><td class="b" colspan="2">Total</td><td class="r num b">' + rp(tot.k) + '</td><td class="r num b">' + rp(tot.p) + '</td><td class="r num b">' + rp(tot.v) + '</td><td class="r num b">' + rp(tot.k + tot.p + tot.v) + '</td><td class="r num b">' + tot.n + '</td></tr></table></div>' +
    '<div class="sec"><div class="sec-h"><h3>Rincian transaksi</h3></div><div class="tbl-wrap"><table class="tbl"><tr><th>Tanggal</th><th>Alat</th><th>Tindakan</th><th>Teknisi</th><th>No. sertifikat</th><th class="r">Biaya</th></tr>' +
    rec.slice().sort(function (a, b) { return a.tanggal_pelaksanaan < b.tanggal_pelaksanaan ? 1 : -1; }).map(function (m) {
      return '<tr><td class="num">' + tgl(m.tanggal_pelaksanaan) + '</td><td>' + esc(AL(m.id_alat).nama_alat) + '</td><td>' + esc(m.jenis_tindakan) + '</td><td>' + esc(US(m.id_teknisi).nama) + '</td><td class="num xs">' + esc(m.no_sertifikat) + '</td><td class="r num">' + rp(m.biaya) + '</td></tr>';
    }).join('') + '</table></div></div>';
}
PAGES.Administrator.lainnya = function () {
  var sub = S.sub;
  if (sub && SUB[sub]) return '<button class="back" data-a="subLain" data-t="" style="background:#fff;border-radius:12px;padding:8px 12px;box-shadow:var(--sh)">' + ic('left', 18) + 'Menu lainnya</button><div class="sec">' + SUB[sub]() + '</div>';
  var m = [['pengguna', 'Manajemen pengguna', 'Akun admin, teknisi, supervisor', 'users', '#E7F0FC', '#2A78D6'],
    ['vendor', 'Vendor & kontrak', 'Distributor, jasa kalibrasi, servis', 'truck', '#FCE9E9', '#D03B3B'],
    ['penempatan', 'Riwayat penempatan', 'Mutasi alat antar ruangan', 'pin', '#E6F7E8', '#00AA13'],
    ['audit', 'Audit trail', 'Log aktivitas (sebelum/sesudah)', 'shield', '#EEECFB', '#6250D6'],
    ['scan', 'Log scan QR', 'Pemindaian oleh pengguna & staf', 'scan', '#FEF4DC', '#B07A00'],
    ['kinerja', 'Kinerja teknisi', 'Ketepatan waktu & beban kerja', 'gauge', '#FDEEE7', '#EB6834'],
    ['master', 'Data master', 'Ruangan, kategori, kelompok penyusutan', 'layers', '#E7F0FC', '#2A78D6'],
    ['akun', 'Akun saya', 'Profil & keluar', 'user', '#F1F3F4', '#5F6368']];
  return '<div class="menu-grid">' + m.map(function (x) {
    return '<button data-a="subLain" data-t="' + x[0] + '"><i style="background:' + x[4] + '">' + ic(x[3], 22, x[5]) + '</i><h4>' + x[1] + '</h4><p>' + x[2] + '</p></button>';
  }).join('') + '</div>';
};
var SUB = {
  pengguna: function () {
    return '<div class="sec-h"><h3>Manajemen pengguna <span class="muted small">(' + DB.tb_user.length + ')</span></h3><button class="btn sm" data-a="formUser">' + ic('plus', 16) + 'Tambah</button></div>' +
      '<div class="tbl-wrap"><table class="tbl"><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Jabatan / ruangan</th><th>Status</th><th>Login terakhir</th></tr>' +
      DB.tb_user.map(function (u) {
        return '<tr class="click" data-a="formUser" data-id="' + u.id_user + '"><td><div class="b">' + esc(u.nama) + '</div><div class="xs muted num">NIP ' + esc(u.nip) + '</div></td><td>' + esc(u.username) + '</td><td>' + esc(u.role) +
          '</td><td>' + esc(u.jabatan) + (u.id_ruangan ? '<div class="xs muted">' + esc(RU(u.id_ruangan).nama_ruangan) + '</div>' : (u.spesialisasi ? '<div class="xs muted">' + esc(u.spesialisasi) + '</div>' : '')) + '</td><td>' + bGen(u.status_akun) + '</td><td class="num small">' + (u.last_login ? tglJam(u.last_login) : '-') + '</td></tr>';
      }).join('') + '</table></div>';
  },
  vendor: function () {
    return '<div class="sec-h"><h3>Vendor & kontrak</h3></div><div class="cols c2">' + DB.tb_vendor.map(function (v) {
      var sisa = v.kontrak_selesai ? selisihHari(parseTgl(v.kontrak_selesai), hariIni()) : null;
      var n = DB.tb_alat.filter(function (a) { return num(a.id_vendor) === num(v.id_vendor); }).length;
      return '<div class="card"><div class="row between"><h4>' + esc(v.nama_vendor) + '</h4>' + (sisa == null ? '' : sisa < 0 ? '<span class="badge b-crit"><i></i>Kontrak berakhir</span>' : sisa <= 60 ? '<span class="badge b-ser"><i></i>Berakhir ' + sisa + ' hr</span>' : '<span class="badge b-ok"><i></i>Aktif</span>') + '</div>' +
        '<div class="small muted">' + esc(v.jenis_layanan) + '</div><dl class="dl" style="margin-top:10px"><dt>Kontak</dt><dd>' + esc(v.kontak) + '</dd><dt>Email</dt><dd>' + esc(v.email) + '</dd><dt>No. kontrak</dt><dd>' + esc(v.no_kontrak) + '</dd>' +
        '<dt>Periode</dt><dd>' + tgl(v.kontrak_mulai) + ' – ' + tgl(v.kontrak_selesai) + '</dd><dt>Nilai kontrak</dt><dd>' + rp(v.nilai_kontrak) + '</dd><dt>Alat ditangani</dt><dd>' + n + ' alat</dd></dl><p class="xs muted" style="margin-top:8px">' + esc(v.alamat) + '</p></div>';
    }).join('') + '</div>';
  },
  penempatan: function () {
    return '<div class="sec-h"><h3>Riwayat penempatan alat</h3><span class="small muted">Pindahkan alat lewat Edit alat</span></div><div class="tbl-wrap"><table class="tbl"><tr><th>Tanggal</th><th>Alat</th><th>Dari</th><th>Ke</th><th>Alasan</th><th>Oleh</th></tr>' +
      DB.tb_riwayat_penempatan.slice().reverse().map(function (p) {
        return '<tr class="click" data-a="detailAlat" data-id="' + p.id_alat + '"><td class="num">' + tgl(p.tanggal_pindah) + '</td><td>' + esc(AL(p.id_alat).nama_alat) + '</td><td>' + (p.id_ruangan_asal ? esc(RU(p.id_ruangan_asal).kode_ruangan) : '<span class="muted">— (awal)</span>') + '</td><td class="b">' + esc(RU(p.id_ruangan_tujuan).kode_ruangan) + '</td><td class="small">' + esc(p.alasan) + '</td><td class="small">' + esc(US(p.id_user).nama) + '</td></tr>';
      }).join('') + '</table></div>';
  },
  audit: function () {
    var f = S.f.aksi || 'all';
    var rows = DB.tb_log_aktivitas.filter(function (l) { return f === 'all' || l.aksi === f; }).slice().reverse();
    return '<div class="sec-h"><h3>Audit trail</h3><button class="btn sm" data-a="bukaExport" data-pre="audit">' + ic('down', 16) + 'Export</button></div>' +
      '<div class="tabs">' + ['all', 'LOGIN', 'TAMBAH', 'UBAH', 'HAPUS', 'EXPORT'].map(function (x) { return '<button class="tab ' + (f === x ? 'on' : '') + '" data-a="setF" data-k="aksi" data-v="' + x + '">' + (x === 'all' ? 'Semua' : x) + '</button>'; }).join('') + '</div>' +
      '<div class="tbl-wrap"><table class="tbl"><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Tabel</th><th>ID</th><th>Sebelum</th><th>Sesudah</th><th>IP</th></tr>' +
      rows.map(function (l) {
        return '<tr><td class="num small">' + tglJam(l.waktu) + '</td><td>' + (l.id_user ? esc(US(l.id_user).nama) : '<span class="muted">Pengguna (tanpa akun)</span>') + '</td><td>' + bGen(l.aksi) + '</td><td class="small">' + esc(l.nama_tabel) + '</td><td class="num">' + esc(l.id_record == null ? '-' : l.id_record) +
          '</td><td class="xs" style="max-width:180px;word-break:break-all">' + esc(l.nilai_sebelum || '-') + '</td><td class="xs" style="max-width:220px;word-break:break-all">' + esc(l.nilai_sesudah || '-') + '</td><td class="num xs">' + esc(l.ip_address) + '</td></tr>';
      }).join('') + '</table></div>';
  },
  scan: function () {
    return '<div class="sec-h"><h3>Log scan QR</h3><span class="small muted">' + DB.tb_log_scan.length + ' pemindaian</span></div><div class="tbl-wrap"><table class="tbl"><tr><th>Waktu</th><th>Alat</th><th>Ruangan</th><th>Pemindai</th><th>Perangkat</th><th>IP</th></tr>' +
      DB.tb_log_scan.slice().reverse().map(function (s) {
        var a = AL(s.id_alat);
        return '<tr class="click" data-a="detailAlat" data-id="' + a.id_alat + '"><td class="num small">' + tglJam(s.waktu_scan) + '</td><td>' + esc(a.nama_alat) + '</td><td>' + esc(RU(a.id_ruangan).kode_ruangan) + '</td><td>' + esc(s.peran_pemindai) + (s.id_user ? '<div class="xs muted">' + esc(US(s.id_user).nama) + '</div>' : '') + '</td><td class="small">' + esc(s.perangkat) + '</td><td class="num xs">' + esc(s.ip_address) + '</td></tr>';
      }).join('') + '</table></div>';
  },
  kinerja: function () { return halamanKinerja(); },
  master: function () {
    return '<div class="cols c2"><div><div class="sec-h"><h3>Ruangan</h3></div><div class="tbl-wrap"><table class="tbl"><tr><th>Kode</th><th>Nama</th><th>Lokasi</th><th>Kategori</th></tr>' +
      DB.tb_ruangan.map(function (r) { return '<tr><td class="b">' + esc(r.kode_ruangan) + '</td><td>' + esc(r.nama_ruangan) + '</td><td class="small">' + esc(r.gedung) + ', Lt ' + esc(r.lantai) + '</td><td>' + esc(r.kategori_ruangan) + '</td></tr>'; }).join('') + '</table></div></div>' +
      '<div><div class="sec-h"><h3>Kategori alat</h3></div><div class="tbl-wrap"><table class="tbl"><tr><th>Kategori</th><th>Jenis</th><th class="r">Alat</th></tr>' +
      DB.tb_kategori.map(function (k) { return '<tr><td>' + esc(k.nama_kategori) + '<div class="xs muted">' + esc(k.keterangan) + '</div></td><td>' + esc(k.jenis) + '</td><td class="r num">' + DB.tb_alat.filter(function (a) { return num(a.id_kategori) === num(k.id_kategori); }).length + '</td></tr>'; }).join('') + '</table></div></div></div>';
  },
  akun: function () { return halamanAkun(); }
};
 
/* ---------- TEKNISI ---------- */
function tugasSaya() { return DB.tb_penugasan.filter(function (t) { return num(t.id_teknisi) === num(S.user.id_user); }); }
PAGES.Teknisi.beranda = function () {
  var tg = tugasSaya(), baru = tg.filter(function (t) { return t.status === 'Baru'; }), dk = tg.filter(function (t) { return t.status === 'Dikerjakan'; });
  var k = kinerjaTeknisi().filter(function (x) { return num(x.u.id_user) === num(S.user.id_user); })[0];
  var bln = sekarang().slice(0, 7);
  var selBln = DB.tb_kalibrasi_maintenance.filter(function (m) { return num(m.id_teknisi) === num(S.user.id_user) && m.tanggal_pelaksanaan.slice(0, 7) === bln; }).length;
  var aktif = baru.concat(dk).sort(function (a, b) { return a.tenggat < b.tenggat ? -1 : 1; });
  var alatSaya = {}; tg.forEach(function (t) { alatSaya[t.id_alat] = 1; });
  var jatuh = DB.tb_alat.filter(function (a) { return alatSaya[a.id_alat] && infoKalibrasi(a).status !== 'Terjadwal'; });
  return '<div class="wallet"><div class="wallet-main"><div class="lbl">Tugas aktif hari ini</div><div class="val">' + aktif.length + ' tugas</div><div class="sub">' + baru.length + ' baru · ' + dk.length + ' sedang dikerjakan</div></div>' +
    '<div class="wallet-acts">' + [['scan', 'Pindai QR', 'tab', 'pindai'], ['clip', 'Tugas', 'tab', 'tugas'], ['hist', 'Riwayat', 'tab', 'riwayat'], ['bell', 'Notifikasi', 'bukaNotif', '']].map(function (w) {
      return '<button class="wact" data-a="' + w[2] + '" data-t="' + w[3] + '"><i>' + ic(w[0], 20, '#00880F') + '</i>' + w[1] + '</button>';
    }).join('') + '</div></div>' +
    '<div class="sec"><div class="kpis">' + kpi('Tugas baru', baru.length, 'belum dimulai', 'clip', '#A8441B', 'tab', 'tugas') + kpi('Dikerjakan', dk.length, 'sedang berjalan', 'wrench', '#B07A00', 'tab', 'tugas') +
    kpi('Selesai bulan ini', selBln, 'tindakan tercatat', 'check', C.ok, 'tab', 'riwayat') + kpi('Tepat waktu', (k.persen == null ? '-' : k.persen + '%'), k.selesai + ' tugas selesai', 'gauge', '#2A78D6', 'tab', 'akun') +
    kpi('Rata-rata penyelesaian', (k.rata_jam == null ? '-' : k.rata_jam + ' jam'), 'sejak ditugaskan', 'hist', '#6250D6', 'tab', 'akun') + kpi('Terlambat', k.terlambat_aktif, 'tugas aktif lewat tenggat', 'alert', C.crit, 'tab', 'tugas') + '</div></div>' +
    '<div class="sec"><div class="sec-h"><h3>Tugas mendesak</h3><button class="lnk" data-a="tab" data-t="tugas">Semua tugas</button></div>' +
    (aktif.length ? '<div class="stack">' + aktif.slice(0, 3).map(function (t) { return kartuTugas(t, 'teknisi'); }).join('') + '</div>' : '<div class="list">' + kosong('Tidak ada tugas aktif') + '</div>') + '</div>' +
    '<div class="sec"><div class="sec-h"><h3>Kalibrasi alat yang Anda tangani</h3></div><div class="list">' + (jatuh.length ? jatuh.map(function (a) { return itemAlat(a); }).join('') : kosong('Tidak ada yang jatuh tempo')) + '</div></div>';
};
PAGES.Teknisi.tugas = function () {
  var t = S.f.ttab || 'aktif', tg = tugasSaya();
  var list = t === 'aktif' ? tg.filter(function (x) { return x.status !== 'Selesai'; }).sort(function (a, b) { return a.tenggat < b.tenggat ? -1 : 1; })
    : tg.filter(function (x) { return x.status === 'Selesai'; }).sort(function (a, b) { return a.tanggal_selesai < b.tanggal_selesai ? 1 : -1; });
  return '<div class="card"><h3 style="font-size:16px">Daftar tugas saya</h3><div class="small muted">Mulai tugas, lalu input hasil kalibrasi / perbaikan beserta sertifikat. Lokasi diverifikasi GPS.</div></div>' +
    '<div class="sec"><div class="tabs"><button class="tab ' + (t === 'aktif' ? 'on' : '') + '" data-a="setF" data-k="ttab" data-v="aktif">Aktif<span class="cnt">' + tg.filter(function (x) { return x.status !== 'Selesai'; }).length + '</span></button>' +
    '<button class="tab ' + (t === 'selesai' ? 'on' : '') + '" data-a="setF" data-k="ttab" data-v="selesai">Selesai</button></div>' +
    (t === 'aktif' ? (list.length ? '<div class="stack">' + list.map(function (x) { return kartuTugas(x, 'teknisi'); }).join('') + '</div>' : '<div class="list">' + kosong('Semua tugas selesai') + '</div>') :
      '<div class="list">' + list.map(itemTugasSelesai).join('') + '</div>') + '</div>';
};
PAGES.Teknisi.pindai = function () { return halamanPindai(); };
PAGES.Teknisi.riwayat = function () {
  var f = S.f.rj || 'all';
  var rec = DB.tb_kalibrasi_maintenance.filter(function (m) { return num(m.id_teknisi) === num(S.user.id_user) && (f === 'all' || m.jenis_tindakan === f); })
    .sort(function (a, b) { return a.tanggal_pelaksanaan < b.tanggal_pelaksanaan ? 1 : -1; });
  return '<div class="card"><h3 style="font-size:16px">Riwayat tindakan</h3><div class="small muted">' + rec.length + ' tindakan · sertifikat tersimpan per tindakan</div></div><div class="sec"><div class="tabs">' +
    ['all', 'Kalibrasi', 'Perbaikan', 'Pemeliharaan Preventif'].map(function (x) { return '<button class="tab ' + (f === x ? 'on' : '') + '" data-a="setF" data-k="rj" data-v="' + x + '">' + (x === 'all' ? 'Semua' : x) + '</button>'; }).join('') + '</div>' +
    '<div class="list">' + (rec.length ? rec.map(itemRiwayat).join('') : kosong('Belum ada riwayat')) + '</div></div>';
};
function itemRiwayat(m) {
  var a = AL(m.id_alat);
  return '<button class="item" data-a="detailTindakan" data-id="' + m.id_kalibrasi + '">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t ellipsis">' + esc(m.jenis_tindakan + ' · ' + a.nama_alat) + '</div>' +
    '<div class="it-s ellipsis">' + tglJam(m.tanggal_pelaksanaan) + ' · ' + esc(m.no_sertifikat || '-') + '</div></div><div style="text-align:right">' + bGen(m.status_hasil) + '<div class="xs muted num" style="margin-top:4px">' + rp(m.biaya) + '</div></div></button>';
}
PAGES.Teknisi.akun = function () { return halamanAkun(); };
 
/* ---------- SUPERVISOR ---------- */
function idsRuang() { return alatDiRuang(S.ruang).map(function (a) { return num(a.id_alat); }); }
PAGES.Supervisor.laporan = function () {
  var r = S.ruang, al = alatDiRuang(r), ids = al.map(function (a) { return num(a.id_alat); });
  var rk = rekapRuangan(r === 'all' ? null : [num(r)]), t = { l: 0, p: 0, r: 0, j: 0, s: 0 };
  rk.forEach(function (c) { t.l += c.layak; t.p += c.perbaikan; t.r += c.rusak; t.j += c.jatuh; t.s += c.segera; });
  var peng = DB.tb_pengajuan.filter(function (p) { return ids.indexOf(num(p.id_alat)) >= 0; }).sort(function (a, b) { return a.tanggal_pengajuan < b.tanggal_pengajuan ? 1 : -1; });
  var aktifP = peng.filter(function (p) { return p.status === 'Menunggu' || p.status === 'Didelegasikan'; });
  var jadwal = al.map(function (a) { return { a: a, k: infoKalibrasi(a) }; }).filter(function (x) { return x.k.sisa != null && x.k.sisa <= 60; }).sort(function (a, b) { return a.k.sisa - b.k.sisa; });
  var masalah = al.filter(function (a) { return a.status_operasional !== 'Layak Pakai'; });
  var judul = r === 'all' ? 'Laporan seluruh ruangan' : 'Laporan ' + RU(r).nama_ruangan;
  return pilihRuang(true) +
    '<div class="sec"><div class="sec-h"><h3>' + esc(judul) + '</h3><span class="live"><i></i>Data langsung</span></div>' +
    '<div class="kpis k6">' + kpi('Total alat', al.length, r === 'all' ? DB.tb_ruangan.length + ' ruangan' : RU(r).gedung + ', Lt ' + RU(r).lantai, 'box', '#2A78D6', 'tab', 'inventaris') +
    kpi('Kesiapan alat', (al.length ? Math.round(t.l / al.length * 1000) / 10 : 0) + '%', t.l + ' layak pakai', 'check', C.ok, 'tab', 'inventaris') +
    kpi('Dalam perbaikan', t.p, 'ditangani teknisi', 'wrench', '#B07A00', 'tab', 'inventaris') + kpi('Rusak', t.r, 'belum ditangani', 'alert', C.crit, 'tab', 'inventaris') +
    kpi('Kalibrasi jatuh tempo', t.j + t.s, t.j + ' lewat · ' + t.s + ' ≤30 hari', 'cal', '#A8441B', 'tab', 'inventaris') + kpi('Pengajuan aktif', aktifP.length, peng.length + ' total pengajuan', 'clip', '#6250D6', 'tab', 'ajukan') + '</div></div>' +
    (r === 'all' ? '<div class="sec"><div class="sec-h"><h3>Rekap per ruangan</h3><span class="small muted">Ketuk baris untuk mengerucutkan</span></div><div class="tbl-wrap"><table class="tbl"><tr><th>Ruangan</th><th class="r">Total</th><th class="r">Layak</th><th class="r">Perbaikan</th><th class="r">Rusak</th><th class="r">Jatuh tempo</th><th style="min-width:120px">Kesiapan</th></tr>' +
      rekapRuangan().map(function (c) {
        return '<tr class="click" data-a="setRuang" data-id="' + c.r.id_ruangan + '"><td><div class="b">' + esc(c.r.nama_ruangan) + '</div><div class="xs muted">' + esc(c.r.kode_ruangan) + ' · ' + esc(c.r.gedung) + ', Lt ' + esc(c.r.lantai) + '</div></td><td class="r num">' + c.total + '</td><td class="r num">' + c.layak +
          '</td><td class="r num">' + c.perbaikan + '</td><td class="r num">' + c.rusak + '</td><td class="r num">' + (c.jatuh + c.segera) + '</td><td><div class="progress"><i style="width:' + c.persen + '%"></i></div><div class="xs muted num" style="margin-top:3px">' + c.persen + '%</div></td></tr>';
      }).join('') + '</table></div></div><div class="sec">' + grafikStatusRuangan(rekapRuangan(), true) + '</div>' : '') +
    '<div class="sec cols c2"><div><div class="sec-h"><h3>Alat bermasalah</h3></div><div class="list">' + (masalah.length ? masalah.map(function (a) { return itemAlat(a); }).join('') : kosong('Semua alat layak pakai')) + '</div></div>' +
    '<div><div class="sec-h"><h3>Jadwal kalibrasi ≤ 60 hari</h3></div><div class="list">' + (jadwal.length ? jadwal.map(function (x) { return itemAlat(x.a); }).join('') : kosong('Tidak ada jadwal dekat')) + '</div></div></div>' +
    '<div class="sec"><div class="sec-h"><h3>Status pengajuan perbaikan / kalibrasi</h3><button class="lnk" data-a="tab" data-t="ajukan">Ajukan baru</button></div>' + (peng.length ? tabelPengajuan(peng.slice(0, 10)) : '<div class="list">' + kosong('Belum ada pengajuan') + '</div>') + '</div>' +
    '<div class="sec">' + ringkasKinerja(r === 'all' ? null : ids) + '</div>';
};
PAGES.Supervisor.inventaris = function () {
  var f = S.f.inv || 'all';
  var al = alatDiRuang(S.ruang).filter(function (a) { return cocokCari(a, S.q); }).filter(function (a) {
    var k = infoKalibrasi(a).status;
    if (f === 'Medis' || f === 'Non-Medis') return KA(a.id_kategori).jenis === f;
    if (f === 'jatuh') return k !== 'Terjadwal';
    if (f === 'masalah') return a.status_operasional !== 'Layak Pakai';
    return true;
  });
  return pilihRuang(true) + '<div class="sec"><div class="sec-h"><h3>Daftar inventaris <span class="muted small">(' + al.length + ')</span></h3></div>' +
    (S.q ? '<div class="note" style="margin-bottom:10px">Hasil pencarian "<b>' + esc(S.q) + '</b>" · <a href="#" data-a="hapusCari">hapus pencarian</a></div>' : '') +
    '<div class="tabs">' + [['all', 'Semua'], ['Medis', 'Alat medis'], ['Non-Medis', 'Non-medis'], ['masalah', 'Bermasalah'], ['jatuh', 'Kalibrasi jatuh tempo']].map(function (x) {
      return '<button class="tab ' + (f === x[0] ? 'on' : '') + '" data-a="setF" data-k="inv" data-v="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div><div class="list">' + (al.length ? al.map(function (a) { return itemAlat(a); }).join('') : kosong('Tidak ada alat')) + '</div></div>';
};
PAGES.Supervisor.ajukan = function () {
  var r = S.ruang === 'all' ? (S.user.id_ruangan || 'all') : S.ruang;
  var pre = S.f.preAlat || '';
  var al = alatDiRuang(r);
  var mine = DB.tb_pengajuan.filter(function (p) { return num(p.id_user) === num(S.user.id_user); }).sort(function (a, b) { return a.tanggal_pengajuan < b.tanggal_pengajuan ? 1 : -1; });
  return '<div class="card"><h3 style="font-size:16px">Form pengajuan</h3><div class="small muted">Laporkan kerusakan atau minta kalibrasi ulang. Admin akan mendelegasikan ke teknisi.</div>' +
    '<form data-f="pengajuan" class="stack" style="margin-top:14px" novalidate>' +
    '<label class="field"><span>Ruangan</span><select class="input" data-c="ruangAjukan">' + DB.tb_ruangan.map(function (x) { return '<option value="' + x.id_ruangan + '"' + (String(r) === String(x.id_ruangan) ? ' selected' : '') + '>' + esc(x.nama_ruangan) + (num(x.id_ruangan) === num(S.user.id_ruangan) ? ' ★' : '') + '</option>'; }).join('') + '</select></label>' +
    '<label class="field"><span>Alat <i class="req">*</i></span><select class="input" name="id_alat" required><option value="">— Pilih alat —</option>' + al.map(function (a) { return '<option value="' + a.id_alat + '"' + (String(pre) === String(a.id_alat) ? ' selected' : '') + '>' + esc(a.nama_alat + ' · ' + a.kode_aset + ' (' + a.status_operasional + ')') + '</option>'; }).join('') + '</select><div class="err">Pilih alat yang diajukan</div></label>' +
    '<div class="grid2"><label class="field"><span>Jenis pengajuan <i class="req">*</i></span><select class="input" name="jenis_pengajuan"><option>Perbaikan</option><option' + (S.f.preJenis === 'Kalibrasi Ulang' ? ' selected' : '') + '>Kalibrasi Ulang</option></select></label>' +
    '<label class="field"><span>Prioritas <i class="req">*</i></span><select class="input" name="prioritas"><option>Rendah</option><option selected>Sedang</option><option>Tinggi</option><option>Darurat</option></select></label></div>' +
    '<label class="field"><span>Deskripsi kerusakan / kondisi <i class="req">*</i></span><textarea class="input" name="deskripsi" required minlength="10" placeholder="Contoh: alarm oklusi terus berbunyi walau selang tidak tertekuk"></textarea><div class="err">Deskripsi minimal 10 karakter</div></label>' +
    '<label class="drop">' + ic('cam', 22, '#8A8F98') + '<div style="margin-top:4px">Lampirkan foto kerusakan (opsional) · JPG/PNG maks 2 MB</div><input type="file" accept="image/*" data-c="namaFile"><div class="fname sb" style="color:#00880F"></div></label>' +
    '<button class="btn block" type="submit">' + ic('check', 18) + 'Kirim pengajuan</button></form></div>' +
    '<div class="sec"><div class="sec-h"><h3>Pengajuan saya</h3><span class="small muted">' + mine.length + ' pengajuan</span></div>' + (mine.length ? '<div class="stack">' + mine.map(kartuLacak).join('') + '</div>' : '<div class="list">' + kosong('Belum ada pengajuan') + '</div>') + '</div>';
};
function kartuLacak(p) {
  var a = AL(p.id_alat), t = DB.tb_penugasan.filter(function (x) { return num(x.id_pengajuan) === num(p.id_pengajuan); })[0];
  var st = ['Diajukan', 'Didelegasikan', 'Dikerjakan', 'Selesai'];
  var idx = p.status === 'Menunggu' ? 0 : p.status === 'Didelegasikan' ? (t && t.status === 'Dikerjakan' ? 2 : 1) : p.status === 'Selesai' ? 3 : 0;
  var tolak = p.status === 'Ditolak';
  return '<div class="card"><div class="row">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t">' + esc(a.nama_alat) + '</div><div class="it-s">' + esc(p.kode_tiket) + ' · ' + esc(p.jenis_pengajuan) + ' · ' + tglJam(p.tanggal_pengajuan) + '</div></div>' + bGen(p.status) + '</div>' +
    (tolak ? '<div class="note warn" style="margin-top:10px">Ditolak: ' + esc(p.catatan_admin || '-') + '</div>' :
      '<div class="steps">' + st.map(function (s, i) { return '<div class="step ' + (i <= idx ? 'done' : '') + '"><i>' + (i <= idx ? '✓' : i + 1) + '</i>' + s + '</div>'; }).join('') + '</div>') +
    '<p class="small" style="margin-top:6px">' + esc(p.deskripsi) + '</p>' + (t ? '<div class="small muted" style="margin-top:6px">Teknisi: <b style="color:#1C1C1C">' + esc(US(t.id_teknisi).nama) + '</b> · tenggat ' + tgl(t.tenggat) + '</div>' : '') + '</div>';
}
function ringkasKinerja(ids) {
  var k = kinerjaTeknisi(ids).filter(function (x) { return x.total > 0; });
  return '<div class="sec-h"><h3>Kinerja teknisi' + (ids ? ' di ruangan ini' : '') + '</h3><button class="lnk" data-a="tab" data-t="kinerja">Detail per alat</button></div><div class="cols c2">' +
    k.map(function (x) {
      return '<div class="card"><div class="row"><div class="ava" style="background:#E6F7E8">' + esc(inisial(x.u.nama)) + '</div><div class="grow"><div class="it-t">' + esc(x.u.nama) + '</div><div class="it-s">' + esc(x.u.spesialisasi) + '</div></div>' +
        (x.terlambat_aktif ? '<span class="badge b-crit"><i></i>' + x.terlambat_aktif + ' terlambat</span>' : '<span class="badge b-ok"><i></i>On track</span>') + '</div>' +
        '<div class="grid2" style="margin-top:12px;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center">' +
        [['Tugas', x.total], ['Selesai', x.selesai], ['Tepat waktu', x.persen == null ? '-' : x.persen + '%'], ['Rata-rata', x.rata_jam == null ? '-' : x.rata_jam + ' j']].map(function (v) { return '<div><div class="b num" style="font-size:16px">' + v[1] + '</div><div class="xs muted">' + v[0] + '</div></div>'; }).join('') + '</div>' +
        '<div class="progress" style="margin-top:10px"><i style="width:' + (x.persen || 0) + '%"></i></div></div>';
    }).join('') + '</div>';
}
function halamanKinerja() {
  var ids = S.ruang === 'all' ? null : idsRuang();
  var rows = kinerjaPerAlat(ids);
  return pilihRuang(true) + '<div class="sec">' + ringkasKinerja(ids) + '</div>' +
    '<div class="sec"><div class="sec-h"><h3>Pengawasan kinerja teknisi untuk setiap alat</h3></div><div class="tbl-wrap"><table class="tbl"><tr><th>Alat</th><th>Ruangan</th><th>Teknisi</th><th class="r">Tugas</th><th class="r">Selesai</th><th class="r">Tepat waktu</th><th class="r">Rata-rata jam</th><th>Terakhir ditangani</th><th>Status alat</th></tr>' +
    rows.map(function (x) {
      return '<tr class="click" data-a="detailAlat" data-id="' + x.a.id_alat + '"><td class="b">' + esc(x.a.nama_alat) + '</td><td>' + esc(RU(x.a.id_ruangan).kode_ruangan) + '</td><td>' + esc(x.u.nama) + '</td><td class="r num">' + x.total + (x.aktif ? ' <span class="xs muted">(' + x.aktif + ' aktif)</span>' : '') + '</td><td class="r num">' + x.selesai +
        '</td><td class="r num">' + (x.persen == null ? '-' : x.persen + '%') + '</td><td class="r num">' + (x.rata_jam == null ? '-' : x.rata_jam) + '</td><td class="num small">' + (x.terakhir ? tgl(x.terakhir) : '-') + '</td><td>' + bStatus(x.a.status_operasional) + '</td></tr>';
    }).join('') + '</table></div><p class="xs muted" style="margin-top:8px">Tepat waktu = tanggal selesai ≤ tenggat. Rata-rata jam = waktu dari penugasan sampai hasil diinput.</p></div>';
}
PAGES.Supervisor.kinerja = halamanKinerja;
PAGES.Supervisor.akun = function () { return halamanAkun(); };
 
/* ---------- PENGGUNA ---------- */
PAGES.Pengguna.pindai = function () {
  if (S.scanAlat) return tampilanLive(AL(S.scanAlat));
  return halamanPindai();
};
PAGES.Pengguna.cari = function () {
  var q = S.f.pq || '';
  var al = DB.tb_alat.filter(function (a) { return cocokCari(a, q); });
  return '<div class="card"><form data-f="cariPublik" class="search" style="margin:0;border:1.5px solid var(--line)">' + ic('search', 18) + '<input name="q" value="' + esc(q) + '" placeholder="Cari nama alat atau ruangan"></form></div>' +
    '<div class="sec"><div class="list">' + al.map(function (a) {
      return '<button class="item" data-a="lihatLive" data-id="' + a.id_alat + '">' + thumb(a) + '<div class="grow"><div class="it-t ellipsis">' + esc(a.nama_alat) + '</div><div class="it-s">' + esc(RU(a.id_ruangan).nama_ruangan) + '</div><div style="margin-top:6px">' + bStatus(a.status_operasional) + '</div></div>' + ic('chev', 18, '#8A8F98') + '</button>';
    }).join('') + '</div></div>';
};
PAGES.Pengguna.info = function () {
  return '<div class="card stack"><h3 style="font-size:16px">Arti status alat</h3>' +
    '<div class="row">' + bStatus('Layak Pakai') + '<span class="small">Alat berfungsi baik dan kalibrasi masih berlaku.</span></div>' +
    '<div class="row">' + bStatus('Dalam Perbaikan') + '<span class="small">Sedang ditangani teknisi, gunakan alat cadangan.</span></div>' +
    '<div class="row">' + bStatus('Rusak') + '<span class="small">Jangan digunakan. Laporan sudah diterima RS.</span></div></div>' +
    '<div class="card stack"><h3 style="font-size:16px">Cara melapor kerusakan</h3><ol class="small" style="padding-left:18px;line-height:1.8"><li>Pindai QR pada label alat (atau ketik kodenya).</li><li>Periksa status alat secara langsung.</li><li>Ketuk <b>Laporkan kerusakan</b>, isi nama dan masalah.</li><li>Laporan masuk ke Administrator dan diteruskan ke teknisi.</li></ol>' +
    '<div class="note small">Pengguna tidak memerlukan akun. Setiap pemindaian dan laporan dicatat sebagai log (waktu, perangkat, alamat IP) untuk keperluan audit sesuai UU No. 27/2022 tentang Pelindungan Data Pribadi.</div></div>' +
    '<div class="card"><div class="row">' + ILUS.alat('bed').replace('<svg', '<svg width="56" height="56"') + '<div class="grow"><div class="b">Petugas rumah sakit?</div><div class="small muted">Masuk sebagai Administrator, Teknisi, atau Supervisor.</div></div><button class="btn sm" data-a="keSplash">Masuk</button></div></div>';
};
function halamanPindai() {
  var demo = S.role === 'Pengguna' || S.role === 'Teknisi' || S.role === 'Administrator' || S.role === 'Supervisor';
  return '<div class="card" style="text-align:center">' + ILUS.scan(240).replace('<svg', '<svg style="margin:0 auto;max-width:100%"') +
    '<h3 style="font-size:18px;margin-top:6px">Pindai QR alat kesehatan</h3><p class="small muted" style="margin:4px 0 14px">Arahkan kamera ke label QR pada alat untuk melihat status, jadwal kalibrasi, dan riwayat pemeliharaan secara langsung.</p>' +
    '<button class="btn block" data-a="bukaKamera">' + ic('cam', 18) + 'Buka kamera pemindai</button>' +
    '<form data-f="kodeManual" class="row" style="margin-top:12px"><input class="input" name="kode" placeholder="atau ketik kode, mis. ' + esc(DB.tb_alat[0].kode_qr) + '" style="text-transform:uppercase"><button class="btn line" type="submit">Cek</button></form></div>' +
    (demo ? '<div class="sec"><div class="sec-h"><h3>Simulasi pindai</h3><span class="small muted">ketuk QR seperti memindai label</span></div><div class="banner">' + DB.tb_alat.map(function (a) {
      return '<button class="card" data-a="simulasiScan" data-id="' + a.id_alat + '" style="flex:0 0 150px;text-align:center;padding:12px"><div style="width:110px;margin:0 auto">' + QR.svg(urlScan(a), 110) + '</div><div class="xs b ellipsis" style="margin-top:6px">' + esc(a.nama_alat) + '</div><div class="xs muted">' + esc(RU(a.id_ruangan).kode_ruangan) + '</div></button>';
    }).join('') + '</div></div>' : '');
}
function tampilanLive(a) {
  var k = infoKalibrasi(a), st = a.status_operasional;
  var warna = st === 'Layak Pakai' ? ['#E5F6E5', '#06730A', 'check'] : st === 'Dalam Perbaikan' ? ['#FEF4DC', '#8A5A00', 'wrench'] : ['#FBE7E7', '#A82626', 'alert'];
  var rec = DB.tb_kalibrasi_maintenance.filter(function (m) { return num(m.id_alat) === num(a.id_alat); }).sort(function (x, y) { return x.tanggal_pelaksanaan < y.tanggal_pelaksanaan ? 1 : -1; });
  var lastKal = rec.filter(function (m) { return m.jenis_tindakan !== 'Perbaikan'; })[0];
  var pesan = st === 'Layak Pakai' ? 'Alat aman digunakan.' : st === 'Dalam Perbaikan' ? 'Alat sedang diperbaiki teknisi. Gunakan alat cadangan.' : 'Jangan gunakan alat ini. Kerusakan sudah tercatat.';
  return '<button class="back" data-a="tutupLive" style="background:#fff;border-radius:12px;padding:8px 12px;box-shadow:var(--sh)">' + ic('left', 18) + 'Pindai alat lain</button>' +
    '<div class="sec card"><div class="row between"><span class="live"><i></i>Data langsung · ' + tglJam(sekarang()) + '</span><span class="xs muted num">' + esc(a.kode_qr) + '</span></div>' +
    '<div class="row" style="margin-top:12px">' + thumb(a) + '<div class="grow"><h2 style="font-size:19px">' + esc(a.nama_alat) + '</h2><div class="small muted">' + esc(a.merk + ' ' + a.tipe_model) + '</div><div class="small muted">' + esc(RU(a.id_ruangan).nama_ruangan) + ' · ' + esc(RU(a.id_ruangan).gedung) + ' Lt ' + esc(RU(a.id_ruangan).lantai) + '</div></div></div>' +
    '<div class="big-status" style="margin-top:14px;background:' + warna[0] + ';color:' + warna[1] + '">' + ic(warna[2], 34, warna[1], 2.4) + '<div><h2>' + esc(st.toUpperCase()) + '</h2><div class="small">' + esc(pesan) + '</div></div></div>' +
    '<dl class="dl" style="margin-top:14px"><dt>Kalibrasi / servis terakhir</dt><dd>' + tgl(a.tanggal_kalibrasi_terakhir) + '</dd><dt>Jadwal berikutnya</dt><dd>' + tgl(k.jadwal) + '</dd><dt>Status jadwal</dt><dd>' + bKal(k) + '</dd>' +
    '<dt>Hasil terakhir</dt><dd>' + (lastKal ? bGen(lastKal.status_hasil) : '-') + '</dd><dt>No. sertifikat</dt><dd class="num small">' + esc(lastKal ? lastKal.no_sertifikat : '-') + '</dd><dt>Kode aset</dt><dd class="num small">' + esc(a.kode_aset) + '</dd></dl>' +
    '<button class="btn block red" style="margin-top:16px" data-a="formLaporan" data-id="' + a.id_alat + '">' + ic('alert', 18) + 'Laporkan kerusakan</button></div>' +
    '<div class="sec"><div class="sec-h"><h3>Riwayat pemeliharaan terakhir</h3></div><div class="list">' + rec.slice(0, 5).map(function (m) {
      return '<div class="item"><div class="thumb sm" style="display:grid;place-items:center;background:' + (m.jenis_tindakan === 'Perbaikan' ? '#FDEEE7' : '#E7F0FC') + '">' + ic(m.jenis_tindakan === 'Perbaikan' ? 'wrench' : 'gauge', 20, m.jenis_tindakan === 'Perbaikan' ? '#EB6834' : '#2A78D6') + '</div>' +
        '<div class="grow"><div class="it-t">' + esc(m.jenis_tindakan) + '</div><div class="it-s">' + tgl(m.tanggal_pelaksanaan) + ' · ' + esc(m.hasil) + '</div></div>' + bGen(m.status_hasil) + '</div>';
    }).join('') + '</div></div>';
}
 
/* ---------- AKUN (bersama) ---------- */
function halamanAkun() {
  var u = S.user;
  var k = u.role === 'Teknisi' ? kinerjaTeknisi().filter(function (x) { return num(x.u.id_user) === num(u.id_user); })[0] : null;
  return '<div class="card"><div class="row"><div class="ava" style="width:56px;height:56px;background:#E6F7E8;font-size:18px">' + esc(inisial(u.nama)) + '</div><div class="grow"><h3 style="font-size:17px">' + esc(u.nama) + '</h3><div class="small muted">' + esc(u.jabatan) + ' · ' + esc(u.role) + '</div></div></div>' +
    '<dl class="dl" style="margin-top:14px"><dt>NIP</dt><dd class="num">' + esc(u.nip) + '</dd><dt>Username</dt><dd>' + esc(u.username) + '</dd><dt>Email</dt><dd>' + esc(u.email) + '</dd><dt>No. HP</dt><dd>' + esc(u.no_hp || '-') + '</dd>' +
    (u.id_ruangan ? '<dt>Ruangan</dt><dd>' + esc(RU(u.id_ruangan).nama_ruangan) + '</dd>' : '') + (u.spesialisasi ? '<dt>Spesialisasi</dt><dd>' + esc(u.spesialisasi) + '</dd>' : '') +
    '<dt>Login terakhir</dt><dd>' + tglJam(u.last_login) + '</dd><dt>Koneksi</dt><dd>' + (MODE === 'server' ? 'Database MySQL (XAMPP)' : 'Mode demo') + '</dd></dl></div>' +
    (k ? '<div class="sec card"><h4>Kinerja saya</h4><div class="grid2" style="margin-top:10px;grid-template-columns:repeat(4,1fr);text-align:center">' +
      [['Tugas', k.total], ['Selesai', k.selesai], ['Tepat waktu', k.persen == null ? '-' : k.persen + '%'], ['Rata-rata', k.rata_jam == null ? '-' : k.rata_jam + ' jam']].map(function (v) { return '<div><div class="b num" style="font-size:18px">' + v[1] + '</div><div class="xs muted">' + v[0] + '</div></div>'; }).join('') + '</div></div>' : '') +
    '<div class="sec"><button class="btn block line" data-a="logout">' + ic('out', 18) + 'Keluar</button></div>';
}
 
/* =====================================================================
   SHEET DETAIL & FORM
   ===================================================================== */
function detailAlat(id) {
  var a = AL(id), k = infoKalibrasi(a), p = penyusutan(a), b = biayaAlat(id), role = S.role;
  var rec = DB.tb_kalibrasi_maintenance.filter(function (m) { return num(m.id_alat) === num(id); }).sort(function (x, y) { return x.tanggal_pelaksanaan < y.tanggal_pelaksanaan ? 1 : -1; });
  var pen = DB.tb_riwayat_penempatan.filter(function (x) { return num(x.id_alat) === num(id); });
  var kin = kinerjaPerAlat([num(id)]);
  var tugasku = role === 'Teknisi' ? DB.tb_penugasan.filter(function (t) { return num(t.id_alat) === num(id) && num(t.id_teknisi) === num(S.user.id_user) && t.status !== 'Selesai'; })[0] : null;
  var act = '';
  if (role === 'Administrator') act = '<button class="btn sm" data-a="tugaskanBaru" data-alat="' + id + '">' + ic('clip', 16) + 'Tugaskan teknisi</button><button class="btn sm ghost" data-a="formAlat" data-id="' + id + '">Edit alat</button><button class="btn sm line" data-a="jadwalSusut" data-id="' + id + '">Jadwal penyusutan</button>';
  if (role === 'Supervisor') act = '<button class="btn sm" data-a="ajukanAlat" data-id="' + id + '" data-j="Perbaikan">' + ic('wrench', 16) + 'Ajukan perbaikan</button><button class="btn sm ghost" data-a="ajukanAlat" data-id="' + id + '" data-j="Kalibrasi Ulang">Ajukan kalibrasi ulang</button>';
  if (role === 'Teknisi') act = tugasku ? '<button class="btn sm" data-a="formHasil" data-id="' + tugasku.id_penugasan + '">' + ic('file', 16) + 'Catat hasil tugas ' + esc(tugasku.kode_tugas) + '</button>' : '<button class="btn sm ghost" data-a="formHasil" data-alat="' + id + '">' + ic('file', 16) + 'Catat tindakan mandiri</button>';
  var html = '<div class="row">' + thumb(a) + '<div class="grow"><h3 style="font-size:18px">' + esc(a.nama_alat) + '</h3><div class="small muted">' + esc(a.merk + ' ' + a.tipe_model) + ' · SN ' + esc(a.nomor_seri) + '</div>' +
    '<div class="row wrap" style="gap:6px;margin-top:6px">' + bStatus(a.status_operasional) + bKal(k) + '</div></div></div>' +
    (act ? '<div class="row wrap" style="margin-top:14px">' + act + '</div>' : '') +
    '<div class="cols c2" style="margin-top:14px"><div class="card" style="box-shadow:none;border:1px solid var(--line)"><dl class="dl">' +
    '<dt>Kode aset</dt><dd class="num">' + esc(a.kode_aset) + '</dd><dt>Kategori</dt><dd>' + esc(KA(a.id_kategori).nama_kategori) + '</dd><dt>Jenis</dt><dd>' + esc(KA(a.id_kategori).jenis) + '</dd>' +
    '<dt>Ruangan</dt><dd>' + esc(RU(a.id_ruangan).nama_ruangan) + '</dd><dt>Vendor</dt><dd>' + esc(VE(a.id_vendor).nama_vendor) + '</dd><dt>Kelas risiko</dt><dd>' + esc(a.kelas_risiko || '-') + '</dd>' +
    '<dt>Tanggal pembelian</dt><dd>' + tgl(a.tanggal_pembelian) + '</dd><dt>Sumber dana</dt><dd>' + esc(a.sumber_dana) + '</dd><dt>Interval kalibrasi</dt><dd>' + a.interval_kalibrasi + ' bulan</dd>' +
    '<dt>Kalibrasi terakhir</dt><dd>' + tgl(a.tanggal_kalibrasi_terakhir) + '</dd><dt>Jadwal berikutnya</dt><dd>' + tgl(k.jadwal) + '</dd></dl></div>' +
    '<div class="stack"><div class="qrbox">' + QR.svg(urlScan(a), 120) + '<div class="grow"><div class="b">Label QR alat</div><div class="xs muted num" style="word-break:break-all">' + esc(a.kode_qr) + '</div><p class="xs muted" style="margin:6px 0">Berisi tautan unik acak, bukan data mentah.</p>' +
    '<button class="btn sm line" data-a="cetakLabel" data-id="' + id + '">' + ic('print', 14) + 'Cetak label</button></div></div>' +
    (role === 'Administrator' ? '<div class="card" style="box-shadow:none;border:1px solid var(--line)"><div class="b">Nilai & penyusutan</div><dl class="dl" style="margin-top:8px"><dt>Harga perolehan</dt><dd>' + rp(a.harga_perolehan) + '</dd><dt>' + esc(p.kelompok) + '</dt><dd>' + p.masa_tahun + ' th · ' + p.tarif + '%/th</dd>' +
      '<dt>Penyusutan / bulan</dt><dd>' + rp(p.beban_bulanan) + '</dd><dt>Penyusutan / tahun</dt><dd>' + rp(p.beban_tahunan) + '</dd><dt>Akumulasi (' + p.bulan_berjalan + ' bln)</dt><dd>' + rp(p.akumulasi) + '</dd><dt>Nilai buku</dt><dd style="color:#00880F">' + rp(p.nilai_buku) + '</dd>' +
      '<dt>Biaya pemeliharaan</dt><dd>' + rp(b.total) + '</dd></dl></div>' : '') + '</div></div>' +
    '<div class="sec"><div class="sec-h"><h3>Riwayat kalibrasi & perbaikan</h3><span class="small muted">' + rec.length + ' tindakan</span></div><div class="list">' + (rec.length ? rec.map(itemRiwayat).join('') : kosong('Belum ada riwayat')) + '</div></div>' +
    (role === 'Administrator' || role === 'Supervisor' ? '<div class="sec"><div class="sec-h"><h3>Kinerja teknisi pada alat ini</h3></div><div class="tbl-wrap"><table class="tbl"><tr><th>Teknisi</th><th class="r">Tugas</th><th class="r">Tepat waktu</th><th class="r">Rata-rata jam</th><th>Terakhir</th></tr>' +
      kin.map(function (x) { return '<tr><td>' + esc(x.u.nama) + '</td><td class="r num">' + x.total + '</td><td class="r num">' + (x.persen == null ? '-' : x.persen + '%') + '</td><td class="r num">' + (x.rata_jam == null ? '-' : x.rata_jam) + '</td><td class="num small">' + (x.terakhir ? tgl(x.terakhir) : '-') + '</td></tr>'; }).join('') + '</table></div></div>' : '') +
    (role === 'Administrator' ? '<div class="sec"><div class="sec-h"><h3>Riwayat penempatan</h3></div><div class="list">' + pen.map(function (x) {
      return '<div class="item">' + ic('pin', 20, '#00AA13') + '<div class="grow"><div class="it-t">' + (x.id_ruangan_asal ? esc(RU(x.id_ruangan_asal).kode_ruangan) + ' → ' : '') + esc(RU(x.id_ruangan_tujuan).nama_ruangan) + '</div><div class="it-s">' + tgl(x.tanggal_pindah) + ' · ' + esc(x.alasan) + '</div></div></div>';
    }).join('') + '</div></div>' : '');
  modal('Detail alat', html, true);
}
function detailTindakan(id) {
  var m = find('tb_kalibrasi_maintenance', 'id_kalibrasi', id), a = AL(m.id_alat), t = m.id_penugasan ? find('tb_penugasan', 'id_penugasan', m.id_penugasan) : null;
  modal('Detail tindakan', '<div class="row">' + thumb(a) + '<div class="grow"><h3 style="font-size:17px">' + esc(m.jenis_tindakan + ' · ' + a.nama_alat) + '</h3><div class="small muted">' + esc(RU(a.id_ruangan).nama_ruangan) + '</div></div>' + bGen(m.status_hasil) + '</div>' +
    '<dl class="dl" style="margin-top:14px"><dt>Waktu pelaksanaan</dt><dd>' + tglJam(m.tanggal_pelaksanaan) + '</dd><dt>Teknisi</dt><dd>' + esc(US(m.id_teknisi).nama) + '</dd><dt>Penugasan</dt><dd>' + esc(t ? t.kode_tugas : 'Tindakan mandiri') + '</dd>' +
    '<dt>Koordinat GPS</dt><dd class="num small">' + esc(m.lokasi_koordinat) + '</dd><dt>Jarak dari RS</dt><dd>' + m.jarak_dari_rs_m + ' m <span class="badge b-ok"><i></i>Terverifikasi</span></dd><dt>Durasi</dt><dd>' + m.durasi_jam + ' jam</dd><dt>Biaya</dt><dd>' + rp(m.biaya) + '</dd>' +
    '<dt>No. sertifikat</dt><dd class="num small">' + esc(m.no_sertifikat || '-') + '</dd><dt>File sertifikat</dt><dd class="small" style="word-break:break-all">' + (m.file_sertifikat ? (MODE === 'server' ? '<a href="' + esc(m.file_sertifikat) + '" target="_blank">' + esc(m.file_sertifikat.split('/').pop()) + '</a>' : esc(m.file_sertifikat.split('/').pop())) : '-') + '</dd></dl>' +
    '<div class="note" style="margin-top:14px"><b>Hasil:</b> ' + esc(m.hasil) + '</div>');
}
function formTugaskan(o) {
  o = o || {};
  var p = o.p ? find('tb_pengajuan', 'id_pengajuan', o.p) : null, l = o.l ? find('tb_laporan_pengguna', 'id_laporan', o.l) : null;
  var alat = p ? p.id_alat : l ? l.id_alat : o.alat || '';
  var jenis = p ? (p.jenis_pengajuan === 'Perbaikan' ? 'Perbaikan' : 'Kalibrasi') : l ? 'Perbaikan' : (alat && infoKalibrasi(AL(alat)).status !== 'Terjadwal' ? 'Kalibrasi' : 'Perbaikan');
  var prio = p ? p.prioritas : 'Sedang', hari = { Darurat: 1, Tinggi: 3, Sedang: 5, Rendah: 7 }[prio];
  var tg = new Date(hariIni().getTime() + hari * 86400000);
  var beban = {}; DB.tb_penugasan.forEach(function (t) { if (t.status !== 'Selesai') beban[t.id_teknisi] = (beban[t.id_teknisi] || 0) + 1; });
  modal('Tugaskan teknisi', (p ? '<div class="note" style="margin-bottom:12px">Dari pengajuan <b>' + esc(p.kode_tiket) + '</b>: ' + esc(p.deskripsi) + '</div>' : '') +
    (l ? '<div class="note" style="margin-bottom:12px">Dari laporan pengguna <b>' + esc(l.nama_pelapor) + '</b>: ' + esc(l.deskripsi) + '</div>' : '') +
    '<form data-f="tugaskan" class="stack" novalidate><input type="hidden" name="id_pengajuan" value="' + (p ? p.id_pengajuan : '') + '"><input type="hidden" name="id_laporan" value="' + (l ? l.id_laporan : '') + '">' +
    '<label class="field"><span>Alat <i class="req">*</i></span><select class="input" name="id_alat" required ' + (p || l ? 'disabled' : '') + '><option value="">— Pilih alat —</option>' + DB.tb_alat.map(function (a) { return '<option value="' + a.id_alat + '"' + (String(alat) === String(a.id_alat) ? ' selected' : '') + '>' + esc(a.nama_alat + ' · ' + RU(a.id_ruangan).kode_ruangan + ' · ' + a.status_operasional) + '</option>'; }).join('') + '</select><div class="err">Pilih alat</div></label>' +
    (p || l ? '<input type="hidden" name="id_alat" value="' + alat + '">' : '') +
    '<label class="field"><span>Teknisi <i class="req">*</i></span><select class="input" name="id_teknisi" required><option value="">— Pilih teknisi —</option>' + teknisiList().map(function (u) { return '<option value="' + u.id_user + '">' + esc(u.nama + ' · ' + u.spesialisasi + ' · ' + (beban[u.id_user] || 0) + ' tugas aktif') + '</option>'; }).join('') + '</select><div class="err">Pilih teknisi</div></label>' +
    '<div class="grid2"><label class="field"><span>Jenis tugas</span><select class="input" name="jenis_tugas">' + ['Kalibrasi', 'Perbaikan', 'Pemeliharaan Preventif'].map(function (j) { return '<option' + (j === jenis ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></label>' +
    '<label class="field"><span>Prioritas</span><select class="input" name="prioritas">' + ['Rendah', 'Sedang', 'Tinggi', 'Darurat'].map(function (j) { return '<option' + (j === prio ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></label></div>' +
    '<label class="field"><span>Tenggat <i class="req">*</i></span><input class="input" type="date" name="tenggat" required min="' + tglStr(hariIni()) + '" value="' + tglStr(tg) + '"><div class="err">Tenggat tidak boleh sebelum hari ini</div></label>' +
    '<label class="field"><span>Catatan untuk teknisi</span><textarea class="input" name="catatan" placeholder="Opsional"></textarea></label>' +
    '<button class="btn block" type="submit">' + ic('check', 18) + 'Kirim penugasan</button></form>');
}
function formHasil(o) {
  var t = o.id ? find('tb_penugasan', 'id_penugasan', o.id) : null, a = AL(t ? t.id_alat : o.alat);
  var jenis = t ? t.jenis_tugas : (KA(a.id_kategori).jenis === 'Medis' ? 'Kalibrasi' : 'Pemeliharaan Preventif');
  modal('Input hasil tindakan', '<div class="row" style="margin-bottom:12px">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t">' + esc(a.nama_alat) + '</div><div class="it-s">' + esc(t ? t.kode_tugas : 'Tindakan mandiri') + ' · ' + esc(RU(a.id_ruangan).nama_ruangan) + '</div></div></div>' +
    '<form data-f="hasil" class="stack" novalidate><input type="hidden" name="id_penugasan" value="' + (t ? t.id_penugasan : '') + '"><input type="hidden" name="id_alat" value="' + a.id_alat + '">' +
    '<input type="hidden" name="lat"><input type="hidden" name="lng">' +
    '<div class="grid2"><label class="field"><span>Jenis tindakan</span><select class="input" name="jenis_tindakan">' + ['Kalibrasi', 'Perbaikan', 'Pemeliharaan Preventif'].map(function (j) { return '<option' + (j === jenis ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></label>' +
    '<label class="field"><span>Status hasil <i class="req">*</i></span><select class="input" name="status_hasil"><option>Laik Pakai</option><option>Laik Pakai dengan Catatan</option><option>Tidak Laik</option></select></label></div>' +
    '<label class="field"><span>Catatan hasil tindakan <i class="req">*</i></span><textarea class="input" name="hasil" required minlength="10" placeholder="Parameter yang diuji, nilai terukur, suku cadang yang diganti…"></textarea><div class="err">Catatan minimal 10 karakter</div></label>' +
    '<div class="grid2"><label class="field"><span>Biaya (Rp) <i class="req">*</i></span><input class="input num" type="number" name="biaya" min="0" step="1000" required value="0"><div class="err">Isi biaya (0 bila tanpa biaya)</div></label>' +
    '<label class="field"><span>Durasi (jam) <i class="req">*</i></span><input class="input num" type="number" name="durasi_jam" min="0.1" step="0.1" required value="1"><div class="err">Durasi minimal 0,1 jam</div></label></div>' +
    '<label class="field"><span>No. sertifikat</span><input class="input" name="no_sertifikat" placeholder="Kosongkan untuk dibuat otomatis"></label>' +
    '<label class="drop">' + ic('file', 22, '#8A8F98') + '<div style="margin-top:4px">Unggah sertifikat / laporan kerja · PDF/JPG/PNG maks 2 MB</div><input type="file" name="file" accept=".pdf,image/*" data-c="namaFile"><div class="fname sb" style="color:#00880F"></div></label>' +
    '<div class="card" style="box-shadow:none;border:1.5px solid var(--line)"><div class="row between"><div><div class="b">' + ic('pin', 16, '#00AA13') + ' Verifikasi lokasi</div><div class="xs muted gpsinfo">Wajib berada ≤ ' + CFG.RADIUS_M + ' m dari RS</div></div>' +
    '<button type="button" class="btn sm ghost" data-a="cekGPS">Cek GPS</button></div></div>' +
    '<button class="btn block" type="submit">' + ic('check', 18) + 'Simpan hasil</button></form>');
}
function formAlat(id) {
  var a = id ? AL(id) : { interval_kalibrasi: 12, id_kelompok: 3, sumber_dana: 'BLUD', ikon: 'monitor', id_ruangan: S.ruang !== 'all' ? S.ruang : 1 };
  function opt(list, k, label, val) { return list.map(function (x) { return '<option value="' + x[k] + '"' + (String(val) === String(x[k]) ? ' selected' : '') + '>' + esc(label(x)) + '</option>'; }).join(''); }
  modal(id ? 'Edit alat' : 'Tambah alat baru', '<form data-f="alat" class="stack" novalidate><input type="hidden" name="id_alat" value="' + (id || '') + '">' +
    '<label class="field"><span>Nama alat <i class="req">*</i></span><input class="input" name="nama_alat" required value="' + esc(a.nama_alat || '') + '"><div class="err">Nama alat wajib diisi</div></label>' +
    '<div class="grid2"><label class="field"><span>Merk <i class="req">*</i></span><input class="input" name="merk" required value="' + esc(a.merk || '') + '"><div class="err">Wajib diisi</div></label>' +
    '<label class="field"><span>Tipe / model <i class="req">*</i></span><input class="input" name="tipe_model" required value="' + esc(a.tipe_model || '') + '"><div class="err">Wajib diisi</div></label></div>' +
    '<div class="grid2"><label class="field"><span>Nomor seri <i class="req">*</i></span><input class="input" name="nomor_seri" required value="' + esc(a.nomor_seri || '') + '"><div class="err">Wajib diisi</div></label>' +
    '<label class="field"><span>Ilustrasi</span><select class="input" name="ikon">' + ILUS.keys.map(function (k) { return '<option' + (a.ikon === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="grid2"><label class="field"><span>Kategori <i class="req">*</i></span><select class="input" name="id_kategori">' + opt(DB.tb_kategori, 'id_kategori', function (x) { return x.nama_kategori + ' (' + x.jenis + ')'; }, a.id_kategori) + '</select></label>' +
    '<label class="field"><span>Ruangan <i class="req">*</i></span><select class="input" name="id_ruangan">' + opt(DB.tb_ruangan, 'id_ruangan', function (x) { return x.nama_ruangan; }, a.id_ruangan) + '</select></label></div>' +
    (id ? '<label class="field"><span>Alasan pindah (jika ruangan diubah)</span><input class="input" name="alasan_pindah" placeholder="Opsional"></label>' : '') +
    '<div class="grid2"><label class="field"><span>Vendor <i class="req">*</i></span><select class="input" name="id_vendor">' + opt(DB.tb_vendor, 'id_vendor', function (x) { return x.nama_vendor; }, a.id_vendor) + '</select></label>' +
    '<label class="field"><span>Kelas risiko</span><select class="input" name="kelas_risiko"><option value="">— (non-medis)</option>' + ['A', 'B', 'C', 'D'].map(function (k) { return '<option' + (a.kelas_risiko === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="grid2"><label class="field"><span>Tanggal pembelian <i class="req">*</i></span><input class="input" type="date" name="tanggal_pembelian" required max="' + tglStr(hariIni()) + '" value="' + esc(a.tanggal_pembelian || '') + '"><div class="err">Tanggal wajib & tidak boleh di masa depan</div></label>' +
    '<label class="field"><span>Harga perolehan (Rp) <i class="req">*</i></span><input class="input num" type="number" name="harga_perolehan" min="1" required value="' + esc(a.harga_perolehan || '') + '"><div class="err">Harga harus lebih dari 0</div></label></div>' +
    '<div class="grid2"><label class="field"><span>Kelompok penyusutan</span><select class="input" name="id_kelompok">' + opt(DB.tb_kelompok_penyusutan, 'id_kelompok', function (x) { return x.nama_kelompok + ' · ' + x.masa_manfaat_tahun + ' th · ' + Number(x.tarif_garis_lurus) + '%'; }, a.id_kelompok) + '</select></label>' +
    '<label class="field"><span>Sumber dana</span><select class="input" name="sumber_dana">' + ['APBN', 'APBD', 'BLUD', 'Hibah'].map(function (k) { return '<option' + (a.sumber_dana === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="grid2"><label class="field"><span>Interval kalibrasi (bulan) <i class="req">*</i></span><input class="input num" type="number" name="interval_kalibrasi" min="1" max="24" required value="' + esc(a.interval_kalibrasi) + '"><div class="err">1–24 bulan</div></label>' +
    '<label class="field"><span>Kalibrasi terakhir</span><input class="input" type="date" name="tanggal_kalibrasi_terakhir" value="' + esc(a.tanggal_kalibrasi_terakhir || '') + '"></label></div>' +
    '<label class="field"><span>Keterangan</span><textarea class="input" name="keterangan">' + esc(a.keterangan || '') + '</textarea></label>' +
    '<button class="btn block" type="submit">' + ic('check', 18) + (id ? 'Simpan perubahan' : 'Simpan & buat QR') + '</button></form>');
}
function formUser(id) {
  var u = id ? US(id) : { role: 'Teknisi', status_akun: 'Aktif' };
  modal(id ? 'Edit pengguna' : 'Tambah pengguna', '<form data-f="user" class="stack" novalidate><input type="hidden" name="id_user" value="' + (id || '') + '">' +
    '<div class="grid2"><label class="field"><span>Nama lengkap <i class="req">*</i></span><input class="input" name="nama" required value="' + esc(u.nama || '') + '"><div class="err">Wajib diisi</div></label>' +
    '<label class="field"><span>NIP <i class="req">*</i></span><input class="input num" name="nip" required pattern="[0-9]{18}" value="' + esc(u.nip || '') + '"><div class="err">NIP 18 digit angka</div></label></div>' +
    '<div class="grid2"><label class="field"><span>Username <i class="req">*</i></span><input class="input" name="username" required pattern="[a-z0-9._]{4,50}" value="' + esc(u.username || '') + '"><div class="err">4–50 karakter: huruf kecil, angka, titik</div></label>' +
    '<label class="field"><span>Email <i class="req">*</i></span><input class="input" type="email" name="email" required value="' + esc(u.email || '') + '"><div class="err">Format email tidak valid</div></label></div>' +
    '<div class="grid2"><label class="field"><span>Peran <i class="req">*</i></span><select class="input" name="role">' + ['Administrator', 'Teknisi', 'Supervisor'].map(function (r) { return '<option' + (u.role === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label>' +
    '<label class="field"><span>Ruangan (wajib untuk Supervisor)</span><select class="input" name="id_ruangan"><option value="">—</option>' + DB.tb_ruangan.map(function (r) { return '<option value="' + r.id_ruangan + '"' + (num(u.id_ruangan) === num(r.id_ruangan) ? ' selected' : '') + '>' + esc(r.nama_ruangan) + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="grid2"><label class="field"><span>Jabatan <i class="req">*</i></span><input class="input" name="jabatan" required value="' + esc(u.jabatan || '') + '"><div class="err">Wajib diisi</div></label>' +
    '<label class="field"><span>Spesialisasi (teknisi)</span><input class="input" name="spesialisasi" value="' + esc(u.spesialisasi || '') + '"></label></div>' +
    '<div class="grid2"><label class="field"><span>No. HP</span><input class="input" name="no_hp" value="' + esc(u.no_hp || '') + '"></label>' +
    '<label class="field"><span>Status akun</span><select class="input" name="status_akun"><option' + (u.status_akun === 'Aktif' ? ' selected' : '') + '>Aktif</option><option' + (u.status_akun === 'Nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></label></div>' +
    '<label class="field"><span>Password ' + (id ? '(kosongkan bila tidak diubah)' : '<i class="req">*</i>') + '</span><div class="pw-wrap"><input class="input" type="password" name="password" ' + (id ? '' : 'required') + ' minlength="8" autocomplete="new-password"><button type="button" class="pw-eye" data-a="togglePw" aria-label="Tampilkan password" title="Tampilkan password" aria-pressed="false">' + ic('eye', 18) + '</button></div><div class="err">Minimal 8 karakter</div></label>' +
    '<button class="btn block" type="submit">' + ic('check', 18) + 'Simpan pengguna</button></form>');
}
function formLaporan(id) {
  var a = AL(id);
  modal('Laporkan kerusakan', '<div class="row" style="margin-bottom:12px">' + thumb(a, 'sm') + '<div class="grow"><div class="it-t">' + esc(a.nama_alat) + '</div><div class="it-s">' + esc(RU(a.id_ruangan).nama_ruangan) + '</div></div></div>' +
    '<form data-f="laporan" class="stack" novalidate><input type="hidden" name="id_alat" value="' + id + '">' +
    '<div class="grid2"><label class="field"><span>Nama pelapor <i class="req">*</i></span><input class="input" name="nama_pelapor" required><div class="err">Wajib diisi</div></label>' +
    '<label class="field"><span>Peran <i class="req">*</i></span><select class="input" name="peran_pelapor"><option>Perawat</option><option>Dokter</option><option>Pasien/Keluarga</option><option>Staf Lain</option></select></label></div>' +
    '<label class="field"><span>Kontak (opsional)</span><input class="input" name="kontak" placeholder="No. HP / ekstensi"></label>' +
    '<label class="field"><span>Jenis masalah <i class="req">*</i></span><select class="input" name="jenis_masalah"><option>Tidak Berfungsi</option><option>Alarm/Error</option><option>Pembacaan Tidak Akurat</option><option>Kebocoran/Fisik</option><option>Lainnya</option></select></label>' +
    '<label class="field"><span>Deskripsi <i class="req">*</i></span><textarea class="input" name="deskripsi" required minlength="10" placeholder="Ceritakan apa yang terjadi"></textarea><div class="err">Minimal 10 karakter</div></label>' +
    '<p class="xs muted">Laporan dicatat sebagai log beserta waktu dan alamat IP perangkat Anda.</p><button class="btn block red" type="submit">' + ic('alert', 18) + 'Kirim laporan</button></form>');
}
function jadwalSusut(id, tahun) {
  var a = AL(id), p = penyusutan(a), rows = jadwalPenyusutan(a), th = tahun || hariIni().getFullYear();
  var bul = jadwalBulanan(a, th), yrs = rows.map(function (r) { return r.tahun; });
  modal('Jadwal penyusutan', '<div class="row">' + thumb(a) + '<div class="grow"><h3 style="font-size:17px">' + esc(a.nama_alat) + '</h3><div class="small muted">' + esc(a.kode_aset) + ' · ' + esc(RU(a.id_ruangan).nama_ruangan) + '</div></div></div>' +
    '<div class="kpis" style="margin-top:14px">' + kpi('Harga perolehan', rpSingkat(a.harga_perolehan), tgl(a.tanggal_pembelian), 'tag', '#2A78D6', 'none', '') + kpi(p.kelompok, p.masa_tahun + ' tahun', 'tarif ' + p.tarif + '% / tahun', 'layers', '#6250D6', 'none', '') +
    kpi('Per bulan', rp(p.beban_bulanan), 'harga ÷ ' + p.masa_bulan + ' bulan', 'cal', '#EB6834', 'none', '') + kpi('Per tahun', rp(p.beban_tahunan), 'harga × ' + p.tarif + '%', 'chart', '#EB6834', 'none', '') +
    kpi('Akumulasi', rpSingkat(p.akumulasi), 'bulan ke-' + p.bulan_berjalan + ' dari ' + p.masa_bulan, 'trend', '#A8441B', 'none', '') + kpi('Nilai buku', rpSingkat(p.nilai_buku), 'habis ' + BULAN[parseTgl(p.selesai).getMonth()] + ' ' + parseTgl(p.selesai).getFullYear(), 'wallet', '#00880F', 'none', '') + '</div>' +
    '<div class="note green small" style="margin-top:12px">Rumus: penyusutan per bulan = ' + rp(a.harga_perolehan) + ' ÷ (' + p.masa_tahun + ' × 12) = <b>' + rp(p.beban_bulanan) + '</b>. Bulan pertama = bulan perolehan (' + BULAN_PANJANG[parseTgl(a.tanggal_pembelian).getMonth()] + ' ' + parseTgl(a.tanggal_pembelian).getFullYear() + '). Biaya kalibrasi/perbaikan/servis tidak ikut disusutkan.</div>' +
    '<div class="sec"><div class="sec-h"><h3>Per tahun</h3></div><div class="tbl-wrap"><table class="tbl"><tr><th>Tahun</th><th>Periode</th><th class="r">Bulan</th><th class="r">Beban penyusutan</th><th class="r">Akumulasi</th><th class="r">Nilai buku akhir</th></tr>' +
    rows.map(function (r) { return '<tr class="click ' + (r.tahun === hariIni().getFullYear() ? 'cur' : '') + '" data-a="jadwalSusut" data-id="' + id + '" data-y="' + r.tahun + '"><td class="b num">' + r.tahun + '</td><td>' + r.dari + '–' + r.sampai + '</td><td class="r num">' + r.bulan + '</td><td class="r num">' + rp(r.beban) + '</td><td class="r num">' + rp(r.akumulasi) + '</td><td class="r num b">' + rp(r.nilai_buku) + '</td></tr>'; }).join('') + '</table></div></div>' +
    '<div class="sec"><div class="sec-h"><h3>Per bulan · ' + th + '</h3><select class="input" style="width:auto;padding:6px 10px" data-c="tahunSusut" data-id="' + id + '">' + yrs.map(function (y) { return '<option' + (y === th ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div>' +
    '<div class="tbl-wrap"><table class="tbl"><tr><th>Bulan</th><th class="r">Bulan ke</th><th class="r">Beban</th><th class="r">Akumulasi</th><th class="r">Nilai buku</th></tr>' +
    bul.map(function (r) { return '<tr class="' + (r.berjalan ? '' : 'muted') + '"><td>' + r.bulan + '</td><td class="r num">' + r.ke + '</td><td class="r num">' + rp(r.beban) + '</td><td class="r num">' + rp(r.akumulasi) + '</td><td class="r num b">' + rp(r.nilai_buku) + '</td></tr>'; }).join('') + '</table></div><p class="xs muted" style="margin-top:6px">Baris abu-abu = proyeksi bulan yang belum berjalan.</p></div>', true);
}
function bukaNotif() {
  var n = notifSaya();
  modal('Notifikasi', n.length ? '<div class="list">' + n.map(function (x) {
    var c = { Tugas: ['clip', '#6250D6', '#EEECFB'], Pengajuan: ['wrench', '#EB6834', '#FDEEE7'], Kalibrasi: ['gauge', '#2A78D6', '#E7F0FC'], Laporan: ['alert', '#D03B3B', '#FCE9E9'], Sistem: ['info', '#00880F', '#E6F7E8'] }[x.tipe] || ['bell', '#5F6368', '#F1F3F4'];
    return '<div class="item" style="' + (num(x.dibaca) ? '' : 'background:#F2FBF3') + '"><div class="thumb sm" style="display:grid;place-items:center;background:' + c[2] + '">' + ic(c[0], 20, c[1]) + '</div><div class="grow"><div class="it-t">' + esc(x.judul) + (num(x.dibaca) ? '' : ' <span class="badge b-ok" style="margin-left:4px"><i></i>Baru</span>') + '</div><div class="it-s">' + esc(x.pesan) + '</div><div class="xs muted" style="margin-top:2px">' + tglJam(x.created_at) + '</div></div></div>';
  }).join('') + '</div><button class="btn block ghost" style="margin-top:12px" data-a="bacaSemua">Tandai semua sudah dibaca</button>' : kosong('Belum ada notifikasi'));
}
 
/* =====================================================================
   EXPORT LAPORAN RESMI (Supervisor & Administrator)
   ===================================================================== */
var BAGIAN = [
  ['ringkasan', 'Ringkasan kesiapan alat per ruangan', true],
  ['inventaris', 'Daftar inventaris alat', true],
  ['kalibrasi', 'Jadwal kalibrasi & status jatuh tempo', true],
  ['riwayat', 'Riwayat kalibrasi / perbaikan (periode)', false],
  ['pengajuan', 'Status pengajuan perbaikan / kalibrasi ulang', true],
  ['kinerja', 'Kinerja teknisi per alat', false],
  ['laporan_pengguna', 'Laporan kerusakan dari pengguna (scan QR)', false],
  ['biaya', 'Biaya pemeliharaan per alat', false, 'Administrator'],
  ['penyusutan', 'Penyusutan aset (per bulan & per tahun)', false, 'Administrator'],
  ['audit', 'Audit trail aktivitas sistem', false, 'Administrator']
];
function bukaExport(pre) {
  var th = hariIni().getFullYear();
  var list = BAGIAN.filter(function (b) { return !b[3] || b[3] === S.role; });
  modal('Export laporan resmi', '<p class="small muted" style="margin-bottom:12px">Pilih bagian yang akan dimasukkan ke laporan berkop surat ' + CFG.NAMA_RS + '.</p>' +
    '<form data-f="export" class="stack"><div class="list">' + list.map(function (b) {
      var on = pre ? b[0] === pre : b[2];
      return '<label class="item" style="cursor:pointer"><input type="checkbox" name="bagian" value="' + b[0] + '"' + (on ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:#00AA13"><span class="grow sb">' + b[1] + '</span></label>';
    }).join('') + '</div>' +
    '<div class="row"><button type="button" class="btn sm ghost" data-a="centangSemua" data-v="1">Pilih semua</button><button type="button" class="btn sm line" data-a="centangSemua" data-v="0">Kosongkan</button></div>' +
    '<label class="field"><span>Ruangan</span><select class="input" name="ruang"><option value="all">Semua ruangan</option>' + DB.tb_ruangan.map(function (r) { return '<option value="' + r.id_ruangan + '"' + (String(S.ruang) === String(r.id_ruangan) ? ' selected' : '') + '>' + esc(r.nama_ruangan) + '</option>'; }).join('') + '</select></label>' +
    '<div class="grid2"><label class="field"><span>Periode dari</span><input class="input" type="date" name="dari" value="' + th + '-01-01"></label><label class="field"><span>Sampai</span><input class="input" type="date" name="sampai" value="' + tglStr(hariIni()) + '"></label></div>' +
    '<button class="btn block" type="submit">' + ic('file', 18) + 'Pratinjau laporan</button></form>');
}
function rTable(head, rows, alignR) {
  return '<table><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' + (rows.length ? rows.map(function (r) {
    return '<tr>' + r.map(function (c, i) { return '<td' + (alignR && alignR.indexOf(i) >= 0 ? ' class="r"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>';
  }).join('') : '<tr><td colspan="' + head.length + '">Tidak ada data</td></tr>') + '</table>';
}
function buatLaporan(o) {
  var al = alatDiRuang(o.ruang), ids = al.map(function (a) { return num(a.id_alat); });
  var inP = function (s) { var d = String(s).slice(0, 10); return d >= o.dari && d <= o.sampai; };
  var no = 0, sec = {};
  sec.ringkasan = function () {
    var rk = rekapRuangan(o.ruang === 'all' ? null : [num(o.ruang)]);
    return rTable(['Ruangan', 'Total', 'Layak Pakai', 'Dalam Perbaikan', 'Rusak', 'Lewat Jatuh Tempo', 'Kesiapan'], rk.map(function (c) { return [c.r.nama_ruangan, c.total, c.layak, c.perbaikan, c.rusak, c.jatuh, c.persen + '%']; }), [1, 2, 3, 4, 5, 6]);
  };
  sec.inventaris = function () {
    return rTable(['No', 'Kode Aset', 'Nama Alat', 'Merk / Tipe', 'No. Seri', 'Ruangan', 'Kategori', 'Tgl Beli', 'Status'], al.map(function (a, i) {
      return [i + 1, a.kode_aset, a.nama_alat, a.merk + ' ' + a.tipe_model, a.nomor_seri, RU(a.id_ruangan).kode_ruangan, KA(a.id_kategori).nama_kategori, tgl(a.tanggal_pembelian), a.status_operasional];
    }));
  };
  sec.kalibrasi = function () {
    return rTable(['No', 'Nama Alat', 'Ruangan', 'Interval', 'Terakhir', 'Berikutnya', 'Sisa Hari', 'Status'], al.map(function (a, i) {
      var k = infoKalibrasi(a); return [i + 1, a.nama_alat, RU(a.id_ruangan).kode_ruangan, a.interval_kalibrasi + ' bln', tgl(a.tanggal_kalibrasi_terakhir), tgl(k.jadwal), k.sisa, k.status];
    }), [6]);
  };
  sec.riwayat = function () {
    var r = DB.tb_kalibrasi_maintenance.filter(function (m) { return ids.indexOf(num(m.id_alat)) >= 0 && inP(m.tanggal_pelaksanaan); }).sort(function (a, b) { return a.tanggal_pelaksanaan < b.tanggal_pelaksanaan ? -1 : 1; });
    return rTable(['No', 'Tanggal', 'Alat', 'Tindakan', 'Teknisi', 'Hasil', 'No. Sertifikat'], r.map(function (m, i) { return [i + 1, tgl(m.tanggal_pelaksanaan), AL(m.id_alat).nama_alat, m.jenis_tindakan, US(m.id_teknisi).nama, m.status_hasil, m.no_sertifikat]; }));
  };
  sec.pengajuan = function () {
    var r = DB.tb_pengajuan.filter(function (p) { return ids.indexOf(num(p.id_alat)) >= 0 && inP(p.tanggal_pengajuan); });
    return rTable(['No', 'Tiket', 'Tanggal', 'Alat', 'Jenis', 'Prioritas', 'Pengaju', 'Status'], r.map(function (p, i) { return [i + 1, p.kode_tiket, tgl(p.tanggal_pengajuan), AL(p.id_alat).nama_alat, p.jenis_pengajuan, p.prioritas, US(p.id_user).nama, p.status]; }));
  };
  sec.kinerja = function () {
    return rTable(['Alat', 'Ruangan', 'Teknisi', 'Tugas', 'Selesai', 'Tepat Waktu', 'Rata-rata Jam', 'Terakhir'], kinerjaPerAlat(ids).map(function (x) {
      return [x.a.nama_alat, RU(x.a.id_ruangan).kode_ruangan, x.u.nama, x.total, x.selesai, x.persen == null ? '-' : x.persen + '%', x.rata_jam == null ? '-' : x.rata_jam, x.terakhir ? tgl(x.terakhir) : '-'];
    }), [3, 4, 5, 6]);
  };
  sec.laporan_pengguna = function () {
    var r = DB.tb_laporan_pengguna.filter(function (l) { return ids.indexOf(num(l.id_alat)) >= 0 && inP(l.tanggal_lapor); });
    return rTable(['No', 'Tanggal', 'Alat', 'Pelapor', 'Masalah', 'Deskripsi', 'Status'], r.map(function (l, i) { return [i + 1, tglJam(l.tanggal_lapor), AL(l.id_alat).nama_alat, l.nama_pelapor + ' (' + l.peran_pelapor + ')', l.jenis_masalah, l.deskripsi, l.status]; }));
  };
  sec.biaya = function () {
    var tot = [0, 0, 0, 0];
    var rows = al.map(function (a) {
      var b = { k: 0, p: 0, v: 0 };
      DB.tb_kalibrasi_maintenance.forEach(function (m) { if (num(m.id_alat) === num(a.id_alat) && inP(m.tanggal_pelaksanaan)) { if (m.jenis_tindakan === 'Kalibrasi') b.k += num(m.biaya); else if (m.jenis_tindakan === 'Perbaikan') b.p += num(m.biaya); else b.v += num(m.biaya); } });
      tot[0] += b.k; tot[1] += b.p; tot[2] += b.v; tot[3] += b.k + b.p + b.v;
      return [a.nama_alat, RU(a.id_ruangan).kode_ruangan, rp(b.k), rp(b.p), rp(b.v), rp(b.k + b.p + b.v)];
    });
    rows.push(['TOTAL', '', rp(tot[0]), rp(tot[1]), rp(tot[2]), rp(tot[3])]);
    return rTable(['Alat', 'Ruangan', 'Kalibrasi', 'Perbaikan', 'Preventif', 'Total'], rows, [2, 3, 4, 5]) + '<p style="font-size:10.5px;margin-top:4px">Biaya pemeliharaan diakui sebagai beban periode berjalan dan tidak dikapitalisasi/tidak disusutkan.</p>';
  };
  sec.penyusutan = function () {
    var o2 = totalAset(al);
    var rows = al.map(function (a) { var p = penyusutan(a); return [a.kode_aset, a.nama_alat, p.kelompok, tgl(a.tanggal_pembelian), rp(a.harga_perolehan), rp(p.beban_bulanan), rp(p.beban_tahunan), p.bulan_berjalan + '/' + p.masa_bulan, rp(p.akumulasi), rp(p.nilai_buku)]; });
    rows.push(['', 'TOTAL', '', '', rp(o2.hp), rp(o2.bb), rp(o2.bt), '', rp(o2.ak), rp(o2.nb)]);
    return rTable(['Kode Aset', 'Nama Alat', 'Kelompok', 'Perolehan', 'Harga', 'Per Bulan', 'Per Tahun', 'Bulan ke', 'Akumulasi', 'Nilai Buku'], rows, [4, 5, 6, 7, 8, 9]) +
      '<p style="font-size:10.5px;margin-top:4px">Metode garis lurus sesuai PMK No. 72 Tahun 2023, dimulai pada bulan perolehan, tanpa nilai sisa. Biaya kalibrasi, perbaikan, dan servis tidak termasuk dasar penyusutan.</p>';
  };
  sec.audit = function () {
    var r = DB.tb_log_aktivitas.filter(function (l) { return inP(l.waktu); });
    return rTable(['Waktu', 'Pengguna', 'Aksi', 'Tabel', 'ID', 'Sebelum', 'Sesudah'], r.map(function (l) { return [tglJam(l.waktu), l.id_user ? US(l.id_user).nama : 'Pengguna', l.aksi, l.nama_tabel, l.id_record == null ? '-' : l.id_record, l.nilai_sebelum || '-', l.nilai_sesudah || '-']; }));
  };
  var judulRuang = o.ruang === 'all' ? 'Seluruh Ruangan' : RU(o.ruang).nama_ruangan;
  var kode = o.ruang === 'all' ? 'ALL' : RU(o.ruang).kode_ruangan, d = hariIni();
  var nomor = 'LAP/IPSRS/' + kode + '/' + d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(DB.tb_log_aktivitas.length % 1000, 3);
  var kepala = DB.tb_user.filter(function (u) { return u.jabatan === 'Kepala Instalasi IPSRS'; })[0] || DB.tb_user[0];
  var isi = o.bagian.map(function (b) {
    no++; var lbl = BAGIAN.filter(function (x) { return x[0] === b; })[0][1];
    return '<h3>' + String.fromCharCode(64 + no) + '. ' + esc(lbl) + '</h3>' + sec[b]();
  }).join('');
  return '<div class="rep"><table class="meta kop" style="width:100%;border-bottom:3px double #000"><tr><td style="width:64px"><svg width="56" height="56" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#00AA13"/><path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#fff"/></svg></td>' +
    '<td style="text-align:center"><h1>RUMAH SAKIT CENDIKIA</h1><p><b>Instalasi Pemeliharaan Sarana Rumah Sakit (IPSRS)</b></p><p>' + esc(CFG.ALAMAT_RS) + ' · Telp ' + esc(CFG.TELP_RS) + '</p></td><td style="width:64px"></td></tr></table>' +
    '<h2>LAPORAN KESIAPAN DAN PEMELIHARAAN ALAT KESEHATAN</h2><div class="no">Nomor: ' + esc(nomor) + '</div>' +
    '<table class="meta" style="margin-top:12px;width:auto"><tr><td>Unit / Ruangan</td><td>: ' + esc(judulRuang) + '</td></tr><tr><td>Periode</td><td>: ' + tgl(o.dari) + ' s.d. ' + tgl(o.sampai) + '</td></tr>' +
    '<tr><td>Tanggal cetak</td><td>: ' + tglJam(sekarang()) + '</td></tr><tr><td>Disusun oleh</td><td>: ' + esc(S.user.nama) + ' (' + esc(S.user.jabatan) + ')</td></tr><tr><td>Sumber data</td><td>: Medisys Portal (' + (MODE === 'server' ? 'database medisys_db' : 'data demo') + ')</td></tr></table>' +
    isi +
    '<table class="meta ttd" style="width:100%;margin-top:28px"><tr><td style="text-align:center;width:50%">Mengetahui,<br>Kepala Instalasi IPSRS<div class="sp"></div><b><u>' + esc(kepala.nama) + '</u></b><br>NIP ' + esc(kepala.nip) + '</td>' +
    '<td style="text-align:center;width:50%">Surabaya, ' + tgl(tglStr(d)) + '<br>' + esc(S.user.jabatan) + '<div class="sp"></div><b><u>' + esc(S.user.nama) + '</u></b><br>NIP ' + esc(S.user.nip) + '</td></tr></table></div>';
}
function unduh(nama, isi, mime) {
  var blob = new Blob(['﻿' + isi], { type: mime }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function bungkusOffice(html, word) {
  var css = '<style>body{font-family:"Times New Roman";font-size:11pt}h1{font-size:15pt;margin:0}h2{font-size:13pt;text-align:center;text-decoration:underline}.no{text-align:center}' +
    'h3{font-size:11.5pt}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:3px 5px;font-size:9.5pt;vertical-align:top}th{background:#E9EDE9}.meta td{border:0}.r{text-align:right}.sp{height:48pt}</style>';
  return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:' + (word ? 'w="urn:schemas-microsoft-com:office:word"' : 'x="urn:schemas-microsoft-com:office:excel"') + '><head><meta charset="utf-8">' + css + '</head><body>' +
    html.replace(/<svg[\s\S]*?<\/svg>/, '<b style="color:#00AA13;font-size:20pt">+</b>') + '</body></html>';
}
 
/* =====================================================================
   PEMINDAI KAMERA (BarcodeDetector bawaan peramban)
   ===================================================================== */
var kamera = { stream: null, timer: null };
function stopKamera() { if (kamera.timer) clearInterval(kamera.timer); if (kamera.stream) kamera.stream.getTracks().forEach(function (t) { t.stop(); }); kamera.stream = null; kamera.timer = null; }
function bukaKamera() {
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices) {
    modal('Pemindai kamera', '<div class="note warn">Peramban ini belum mendukung pemindai QR bawaan. Gunakan kamera bawaan HP (QR berisi tautan langsung ke halaman alat), ketik kode alat, atau gunakan Chrome di Android.</div>');
    return;
  }
  modal('Pindai QR', '<div class="cam"><video playsinline muted></video><div class="frame"></div></div><p class="small muted" style="text-align:center;margin-top:10px">Posisikan QR di dalam bingkai</p>');
  var v = document.querySelector('#ov video'), det = new window.BarcodeDetector({ formats: ['qr_code'] });
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
    kamera.stream = s; v.srcObject = s; v.play();
    kamera.timer = setInterval(function () {
      det.detect(v).then(function (c) { if (c.length) { var val = c[0].rawValue; tutupModal(); prosesKode(val); } }).catch(function () {});
    }, 350);
  }).catch(function () { tutupModal(); toast('Akses kamera ditolak', 'bad'); });
}
function prosesKode(val) {
  var tok = String(val || '').trim(), m = tok.match(/[?&]scan=([^&#]+)/);
  if (m) tok = decodeURIComponent(m[1]);
  tok = tok.toUpperCase();
  var a = DB.tb_alat.filter(function (x) { return x.kode_qr === tok || x.kode_aset.toUpperCase() === tok; })[0];
  if (!a) { toast('Kode QR tidak dikenali', 'bad'); return; }
  hasilScan(a);
}
function hasilScan(a) {
  AKSI.scan(a.id_alat, S.role === 'Pengguna' ? 'Pengguna' : S.role);
  if (S.role === 'Pengguna') { S.scanAlat = a.id_alat; S.tab = 'pindai'; render(); }
  else detailAlat(a.id_alat);
}
 
/* =====================================================================
   EVENT
   ===================================================================== */
function validasi(form) {
  var ok = true;
  form.querySelectorAll('.field').forEach(function (f) {
    var el = f.querySelector('input,select,textarea'); if (!el || el.disabled) return;
    var bad = !el.checkValidity();
    f.classList.toggle('invalid', bad); if (bad) ok = false;
  });
  return ok;
}
function dataForm(form) {
  var o = {}; new FormData(form).forEach(function (v, k) { if (!(v instanceof File)) o[k] = typeof v === 'string' ? v.trim() : v; });
  return o;
}
function gagal(e) { toast(e && e.message ? e.message : 'Terjadi kesalahan', 'bad'); }
function ke(role, tab) { S.tab = tab || NAV[role][0][0]; render(); }
 
var A = {
  pilihPeran: function (d) {
    if (d.k === 'Pengguna') { S.role = 'Pengguna'; S.user = null; S.scanAlat = null; ke('Pengguna'); return; }
    S.loginRole = d.k; S.role = d.k; S.user = null; render();
  },
  keSplash: function () { S.role = null; S.user = null; S.loginRole = null; S.scanAlat = null; render(); },
  isiAkun: function (d) {
    var f = document.querySelector('[data-f=login]'); f.username.value = d.u; f.password.value = CFG.DEMO_PASSWORD[S.loginRole];
    document.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('on', c.dataset.u === d.u); });
  },
  togglePw: function (d, el, e) {
    if (e) e.preventDefault();
    var inp = el.closest('.pw-wrap').querySelector('input');
    if (!inp) return;
    var show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    el.innerHTML = ic(show ? 'eyeOff' : 'eye', 18);
    el.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
    el.setAttribute('title', show ? 'Sembunyikan password' : 'Tampilkan password');
    el.setAttribute('aria-pressed', show ? 'true' : 'false');
    inp.focus();
  },
  tab: function (d) { S.tab = d.t; S.sub = null; S.scanAlat = null; if (d.t !== 'ajukan') { S.f.preAlat = ''; S.f.preJenis = ''; } render(); },
  tutup: tutupModal,
  bukaNotif: bukaNotif,
  bacaSemua: function () { AKSI.bacaNotif().then(function () { tutupModal(); rerender(); }); },
  bukaExport: function (d) { bukaExport(d.pre); },
  centangSemua: function (d) { document.querySelectorAll('#ov [name=bagian]').forEach(function (c) { c.checked = d.v === '1'; }); },
  detailAlat: function (d) { detailAlat(d.id); },
  detailTindakan: function (d) { detailTindakan(d.id); },
  formAlat: function (d) { formAlat(d.id); },
  formUser: function (d) { formUser(d.id); },
  tugaskanBaru: function (d) { formTugaskan({ p: d.p, l: d.l, alat: d.alat }); },
  formHasil: function (d) { formHasil({ id: d.id, alat: d.alat }); },
  formLaporan: function (d) { formLaporan(d.id); },
  jadwalSusut: function (d) { jadwalSusut(d.id, d.y ? Number(d.y) : null); },
  filterAset: function (d) { S.f.aset = d.t; if (S.tab !== 'aset') { S.tab = 'aset'; render(); } else rerender(); },
  setF: function (d) { if (d.k) { S.f[d.k] = d.v; rerender(); } },
  subBiaya: function (d) { S.tab = 'biaya'; S.f.biaya = d.t; render(); },
  subLain: function (d) { S.tab = 'lainnya'; S.sub = d.t || null; render(); },
  setRuang: function (d) { S.ruang = d.id; render(); },
  hapusCari: function () { S.q = ''; rerender(); },
  bukaScanner: function () { if (S.role === 'Pengguna' || S.role === 'Teknisi') ke(S.role, 'pindai'); else bukaKamera(); },
  bukaKamera: bukaKamera,
  simulasiScan: function (d) { hasilScan(AL(d.id)); },
  lihatLive: function (d) { hasilScan(AL(d.id)); },
  tutupLive: function () { S.scanAlat = null; render(); },
  ajukanAlat: function (d) { tutupModal(); S.f.preAlat = d.id; S.f.preJenis = d.j; S.ruang = AL(d.id).id_ruangan; S.tab = 'ajukan'; render(); },
  mulai: function (d) { AKSI.mulaiTugas(d.id).then(function () { toast('Tugas dimulai'); rerender(); }).catch(gagal); },
  tolak: function (d) {
    modal('Tolak pengajuan', '<form data-f="tolak" class="stack"><input type="hidden" name="id" value="' + d.id + '"><label class="field"><span>Alasan penolakan <i class="req">*</i></span><textarea class="input" name="alasan" required minlength="5"></textarea><div class="err">Isi alasan</div></label><button class="btn block red">Tolak pengajuan</button></form>');
  },
  cekGPS: function (d, el) {
    var f = el.closest('form'), info = f.querySelector('.gpsinfo');
    function set(lat, lng, sim) {
      var j = jarakMeter(lat, lng, CFG.RS_LAT, CFG.RS_LNG), ok = j <= CFG.RADIUS_M;
      f.lat.value = lat; f.lng.value = lng;
      info.innerHTML = (ok ? '<span class="badge b-ok"><i></i>Terverifikasi</span> ' : '<span class="badge b-crit"><i></i>Di luar area</span> ') + j + ' m dari RS' + (sim ? ' (simulasi)' : '') + ' · ' + lat.toFixed(5) + ', ' + lng.toFixed(5) +
        (!ok && CFG.IZINKAN_LOKASI_SIMULASI ? '<br><button type="button" class="btn sm ghost" style="margin-top:6px" data-a="gpsSimulasi">Gunakan lokasi simulasi di area RS</button>' : '');
    }
    info.textContent = 'Mengambil lokasi…';
    if (!navigator.geolocation) { info.textContent = 'GPS tidak tersedia.'; A.gpsSimulasi(null, el); return; }
    navigator.geolocation.getCurrentPosition(function (p) { set(p.coords.latitude, p.coords.longitude); }, function () {
      info.innerHTML = 'Izin lokasi ditolak / tidak tersedia.' + (CFG.IZINKAN_LOKASI_SIMULASI ? '<br><button type="button" class="btn sm ghost" style="margin-top:6px" data-a="gpsSimulasi">Gunakan lokasi simulasi di area RS</button>' : '');
    }, { enableHighAccuracy: true, timeout: 8000 });
  },
  gpsSimulasi: function (d, el) {
    var f = (el || document.querySelector('[data-f=hasil]')).closest('form'), info = f.querySelector('.gpsinfo');
    var lat = CFG.RS_LAT + (Math.random() - 0.5) * 0.002, lng = CFG.RS_LNG + (Math.random() - 0.5) * 0.002;
    f.lat.value = lat.toFixed(6); f.lng.value = lng.toFixed(6);
    info.innerHTML = '<span class="badge b-ok"><i></i>Terverifikasi</span> ' + jarakMeter(lat, lng, CFG.RS_LAT, CFG.RS_LNG) + ' m dari RS (simulasi) · ' + lat.toFixed(5) + ', ' + lng.toFixed(5);
  },
  cetakLabel: function (d) {
    var a = AL(d.id);
    document.getElementById('report').innerHTML = '<div class="rep" style="width:70mm;border:1px dashed #999;padding:10px;text-align:center"><b>RS CENDIKIA · MEDISYS</b><div style="width:46mm;margin:6px auto">' + QR.svg(urlScan(a), 170) +
      '</div><div style="font-size:12px;font-weight:700">' + esc(a.nama_alat) + '</div><div style="font-size:10px">' + esc(a.kode_aset) + '</div><div style="font-size:9px">' + esc(a.kode_qr) + '</div><div style="font-size:9px;margin-top:4px">Pindai untuk status & laporkan kerusakan</div></div>';
    window.print();
  },
  logout: function () { AKSI.logout().then(function () { S.user = null; S.role = null; S.tab = null; S.ruang = 'all'; S.f = {}; S.sub = null; render(); }); },
  cetak: function () { window.print(); },
  unduhWord: function () {
    AKSI.logExport(S.lapBagian, 'Word');
    if (DL) return simpanDL(S.lapNama + '.html', bungkusOffice(S.lapHtml, true));
    unduh(S.lapNama + '.doc', bungkusOffice(S.lapHtml, true), 'application/msword');
  },
  unduhExcel: function () {
    AKSI.logExport(S.lapBagian, 'Excel');
    if (DL) return simpanDL(S.lapNama + '.csv', laporanCSV());
    unduh(S.lapNama + '.xls', bungkusOffice(S.lapHtml, false), 'application/vnd.ms-excel');
  },
  none: function () {}
};
var F = {
  login: function (f, d) {
    AKSI.login(d.username, d.password).then(function (u) {
      if (u.role !== S.loginRole) { throw new Error('Akun ini terdaftar sebagai ' + u.role); }
      S.user = u; S.role = u.role; S.ruang = 'all'; toast('Selamat datang, ' + u.nama.split(',')[0]); ke(u.role);
    }).catch(function (e) { S.user = null; gagal(e); });
  },
  cari: function (f, d) {
    S.q = d.q || '';
    if (S.role === 'Administrator') { S.tab = 'aset'; S.f.aset = 'all'; }
    else if (S.role === 'Supervisor') { S.tab = 'inventaris'; S.f.inv = 'all'; }
    else if (S.role === 'Teknisi') {
      var hasil = DB.tb_alat.filter(function (a) { return cocokCari(a, S.q); });
      modal('Hasil pencarian', '<div class="list">' + (hasil.length ? hasil.map(function (a) { return itemAlat(a); }).join('') : kosong('Tidak ditemukan')) + '</div>'); return;
    }
    render();
  },
  cariPublik: function (f, d) { S.f.pq = d.q; rerender(); },
  kodeManual: function (f, d) { if (d.kode) prosesKode(d.kode); },
  pengajuan: function (f, d) {
    AKSI.pengajuan(d).then(function (p) { S.f.preAlat = ''; toast('Pengajuan terkirim ke Administrator'); rerender(); }).catch(gagal);
  },
  tugaskan: function (f, d) {
    if (d.tenggat < tglStr(hariIni())) { f.tenggat.closest('.field').classList.add('invalid'); return; }
    AKSI.penugasan(d).then(function () { tutupModal(); toast('Penugasan dikirim ke teknisi'); rerender(); }).catch(gagal);
  },
  tolak: function (f, d) { AKSI.tolakPengajuan(d.id, d.alasan).then(function () { tutupModal(); toast('Pengajuan ditolak'); rerender(); }).catch(gagal); },
  hasil: function (f, d) {
    if (!d.lat) { f.querySelector('.gpsinfo').innerHTML = '<span style="color:#A82626;font-weight:700">Verifikasi lokasi dulu (tombol Cek GPS)</span>'; return; }
    var file = f.file && f.file.files[0];
    function kirim(b64) {
      if (file) { d.nama_file = file.name; d.file_base64 = b64 || null; }
      AKSI.hasilTindakan(d).then(function () { tutupModal(); toast('Hasil tersimpan · status alat diperbarui'); rerender(); }).catch(gagal);
    }
    if (file && file.size > 2 * 1024 * 1024) { toast('File maksimal 2 MB', 'bad'); return; }
    if (file && MODE === 'server') { var r = new FileReader(); r.onload = function () { kirim(String(r.result).split(',')[1]); }; r.readAsDataURL(file); }
    else kirim(null);
  },
  alat: function (f, d) {
    AKSI.simpanAlat(d).then(function (a) { tutupModal(); toast(d.id_alat ? 'Data alat diperbarui' : 'Alat ditambahkan · QR dibuat'); rerender(); if (!d.id_alat && a && a.id_alat) detailAlat(a.id_alat); }).catch(gagal);
  },
  user: function (f, d) {
    if (d.role === 'Supervisor' && !d.id_ruangan) { toast('Supervisor wajib memiliki ruangan', 'bad'); return; }
    AKSI.simpanUser(d).then(function () { tutupModal(); toast('Pengguna tersimpan'); rerender(); }).catch(gagal);
  },
  laporan: function (f, d) {
    AKSI.laporan(d).then(function () { tutupModal(); toast('Laporan terkirim. Terima kasih!'); rerender(); }).catch(gagal);
  },
  export: function (f, d) {
    var bag = Array.prototype.map.call(f.querySelectorAll('[name=bagian]:checked'), function (c) { return c.value; });
    if (!bag.length) { toast('Pilih minimal satu bagian', 'bad'); return; }
    if (d.dari > d.sampai) { toast('Periode tidak valid', 'bad'); return; }
    var html = buatLaporan({ bagian: bag, ruang: d.ruang, dari: d.dari, sampai: d.sampai });
    S.lapHtml = html; S.lapBagian = bag; S.lapNama = 'Laporan_Alkes_' + (d.ruang === 'all' ? 'Semua' : RU(d.ruang).kode_ruangan) + '_' + tglStr(hariIni());
    document.getElementById('report').innerHTML = html;
    modal('Pratinjau laporan', '<div class="row wrap" style="margin-bottom:12px"><button class="btn sm" data-a="cetakPDF">' + ic('print', 16) + 'Cetak / simpan PDF</button><button class="btn sm ghost" data-a="unduhWord">' + ic('file', 16) + (DL ? 'Unduh untuk Word (.html)' : 'Unduh Word (.doc)') + '</button>' +
      '<button class="btn sm line" data-a="unduhExcel">' + ic('down', 16) + (DL ? 'Unduh Excel (.csv)' : 'Unduh Excel (.xls)') + '</button></div><div style="border:1px solid var(--line);border-radius:12px;overflow:auto;max-height:64vh">' + html + '</div>', true);
  }
};
A.cetakPDF = function () {
  if (DL) { toast('Cetak tidak tersedia di pratinjau ini. Unduh HTML lalu cetak dari peramban.', 'bad'); return; }
  document.getElementById('report').innerHTML = S.lapHtml; AKSI.logExport(S.lapBagian, 'PDF'); window.print();
};
/* unduhan saat aplikasi dibuka sebagai artifact claude.ai (sandbox) */
var DL = null;
if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(function (n) { DL = n; }).catch(function () {});
function simpanDL(nama, isi) {
  DL.save({ filename: nama, data: '\ufeff' + isi }).then(function () { toast('File disimpan: ' + nama); })
    .catch(function (e) { if (e && e.code !== 'declined') toast('Unduhan tidak tersedia di tampilan ini', 'bad'); });
}
function laporanCSV() {
  var box = document.createElement('div'); box.innerHTML = S.lapHtml; var out = [];
  function sel(t) { return '"' + String(t).replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"'; }
  box.querySelectorAll('h2, h3, table:not(.meta)').forEach(function (el) {
    if (el.tagName !== 'TABLE') { out.push('', sel(el.textContent)); return; }
    Array.prototype.forEach.call(el.rows, function (r) { out.push(Array.prototype.map.call(r.cells, function (c) { return sel(c.textContent); }).join(';')); });
  });
  return out.join('\r\n');
}
var CH = {
  ruang: function (el) { S.ruang = el.value === 'all' ? 'all' : Number(el.value); rerender(); },
  ruangAjukan: function (el) { S.ruang = Number(el.value); S.f.preAlat = ''; rerender(); },
  kel: function (el) { S.f.kel = el.value; rerender(); },
  thn: function (el) { S.f.thn = el.value; rerender(); },
  tahunSusut: function (el) { jadwalSusut(el.dataset.id, Number(el.value)); },
  namaFile: function (el) { var n = el.closest('.drop').querySelector('.fname'); n.textContent = el.files[0] ? '✓ ' + el.files[0].name : ''; }
};
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-a]'); if (!el) return;
  if (el.tagName === 'A') e.preventDefault();
  var fn = A[el.dataset.a]; if (fn) fn(el.dataset, el, e);
});
document.addEventListener('submit', function (e) {
  var f = e.target; if (!f.dataset.f) return;
  e.preventDefault();
  if (f.dataset.f !== 'cari' && f.dataset.f !== 'cariPublik' && f.dataset.f !== 'kodeManual' && f.dataset.f !== 'export' && !validasi(f)) { toast('Lengkapi isian yang ditandai merah', 'bad'); return; }
  F[f.dataset.f](f, dataForm(f));
});
document.addEventListener('change', function (e) { var el = e.target.closest('[data-c]'); if (el && CH[el.dataset.c]) CH[el.dataset.c](el); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutupModal(); });
var lastCW = null, rsT;
window.addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(function () { if (S.role && CW() !== lastCW && !document.getElementById('ov')) { lastCW = CW(); rerender(); } }, 250); });
 
/* =====================================================================
   MULAI
   ===================================================================== */
(function mulai() {
  root.innerHTML = '<div class="splash"><div class="splash-in"><div class="brand"><div class="brand-logo">' + LOGO + '</div><div><h1>Medisys Portal</h1><p>Memuat data…</p></div></div></div></div>';
  deteksiServer().then(function (ada) {
    MODE = ada ? 'server' : 'demo';
    return muatData().then(function () { return MODE === 'server' ? api('me').catch(function () { return null; }) : null; });
  }).then(function (me) {
    if (me && me.user) { CSRF = me.csrf; S.user = find('tb_user', 'id_user', me.user.id_user); S.role = S.user.role; S.tab = NAV[S.role][0][0]; }
    var q = new URLSearchParams(location.search).get('scan');
    if (q) {
      var a = DB.tb_alat.filter(function (x) { return x.kode_qr === q.toUpperCase(); })[0];
      if (a) { if (!S.user) { S.role = 'Pengguna'; S.tab = 'pindai'; } render(); hasilScan(a); return; }
    }
    render();
  }).catch(function (e) {
    root.innerHTML = '<div class="login"><div class="login-card"><h2>Gagal memuat</h2><p class="muted">' + esc(e.message) + '</p></div></div>';
  });
})();
