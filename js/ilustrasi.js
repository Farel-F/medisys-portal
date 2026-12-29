/* =====================================================================
   Ilustrasi SVG orisinal: gedung rumah sakit & alat kesehatan
   Kunci ikon disimpan di kolom tb_alat.ikon
   ===================================================================== */
var ILUS = (function () {
  var G = '#00AA13', GD = '#00880F', GL = '#E6F7E8', B = '#2A78D6', BL = '#E7F0FC', O = '#EB6834',
      OL = '#FDEEE7', R = '#E34948', RL = '#FCE9E9', Y = '#EDA100', YL = '#FDF4DD', V = '#6250D6', VL = '#EEECFB',
      K = '#2B2B2B', S = '#5F6368', W = '#FFFFFF', L = '#DADCE0', BG = '#F1F3F4';
 
  function wrap(body, bg) {
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect width="64" height="64" rx="16" fill="' + (bg || BG) + '"/>' + body + '</svg>';
  }
  var screen = function (x, y, w, h, c) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + (c || '#16323A') + '"/>';
  };
  var icons = {
    ventilator: wrap('<rect x="17" y="12" width="30" height="34" rx="5" fill="' + W + '" stroke="' + B + '" stroke-width="2"/>' +
      screen(21, 16, 22, 13) + '<path d="M23 25l4-5 3 7 3-9 3 7h5" stroke="' + G + '" stroke-width="1.6" fill="none"/>' +
      '<circle cx="25" cy="37" r="3" fill="' + B + '"/><circle cx="33" cy="37" r="3" fill="' + O + '"/>' +
      '<path d="M47 30c8 0 8 14 0 16" stroke="' + S + '" stroke-width="2.5" fill="none"/>' +
      '<rect x="22" y="46" width="20" height="4" rx="2" fill="' + S + '"/><circle cx="24" cy="53" r="2.5" fill="' + K + '"/><circle cx="40" cy="53" r="2.5" fill="' + K + '"/>', BL),
    monitor: wrap('<rect x="10" y="13" width="44" height="31" rx="4" fill="' + K + '"/>' + screen(13, 16, 38, 25, '#0E2A30') +
      '<path d="M15 30h7l3-7 4 13 3-9 2 3h15" stroke="' + G + '" stroke-width="1.8" fill="none"/>' +
      '<text x="40" y="23" font-size="6" fill="' + Y + '" font-family="Arial" font-weight="700">98</text>' +
      '<path d="M28 44h8l2 7H26z" fill="' + S + '"/><rect x="22" y="50" width="20" height="3" rx="1.5" fill="' + S + '"/>', GL),
    syringe: wrap('<rect x="12" y="20" width="40" height="22" rx="4" fill="' + W + '" stroke="' + B + '" stroke-width="2"/>' +
      screen(15, 23, 12, 8) + '<text x="16.5" y="29.5" font-size="5" fill="' + G + '" font-family="Arial">5.0</text>' +
      '<rect x="30" y="25" width="18" height="6" rx="3" fill="' + BL + '" stroke="' + B + '"/><rect x="31" y="26" width="10" height="4" rx="2" fill="' + O + '"/>' +
      '<circle cx="18" cy="36" r="2" fill="' + G + '"/><circle cx="24" cy="36" r="2" fill="' + R + '"/>', BL),
    defib: wrap('<rect x="11" y="16" width="42" height="30" rx="5" fill="' + R + '"/>' + screen(15, 20, 20, 13) +
      '<path d="M17 28h4l2-5 3 9 2-4h5" stroke="' + G + '" stroke-width="1.5" fill="none"/>' +
      '<path d="M43 20l-4 8h4l-3 8 8-10h-4l3-6z" fill="' + Y + '"/>' +
      '<rect x="15" y="37" width="10" height="5" rx="2" fill="' + W + '"/><rect x="28" y="37" width="10" height="5" rx="2" fill="' + W + '"/>', RL),
    suction: wrap('<rect x="16" y="28" width="32" height="20" rx="4" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<path d="M21 14h12v16H21z" fill="' + BL + '" stroke="' + B + '" stroke-width="1.5"/><rect x="22" y="22" width="10" height="7" fill="' + Y + '" opacity=".7"/>' +
      '<circle cx="40" cy="36" r="5" fill="' + W + '" stroke="' + K + '" stroke-width="1.5"/><path d="M40 36l3-2" stroke="' + R + '" stroke-width="1.5"/>' +
      '<path d="M33 16c10-4 18 2 14 12" stroke="' + S + '" stroke-width="2" fill="none"/>', YL),
    ekg: wrap('<rect x="10" y="20" width="44" height="24" rx="4" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<rect x="14" y="12" width="20" height="12" fill="#FFF7EE" stroke="' + O + '"/><path d="M15 19h4l2-5 2 9 2-4h8" stroke="' + R + '" stroke-width="1.3" fill="none"/>' +
      screen(37, 24, 13, 9) + '<circle cx="18" cy="38" r="2" fill="' + G + '"/><rect x="23" y="36" width="12" height="4" rx="2" fill="' + L + '"/>', OL),
    anestesi: wrap('<rect x="14" y="10" width="36" height="40" rx="4" fill="' + W + '" stroke="' + V + '" stroke-width="2"/>' +
      screen(18, 14, 18, 11) + '<circle cx="42" cy="19" r="4" fill="' + VL + '" stroke="' + V + '"/>' +
      '<rect x="18" y="29" width="6" height="12" rx="2" fill="' + Y + '"/><rect x="26" y="29" width="6" height="12" rx="2" fill="' + B + '"/>' +
      '<rect x="34" y="29" width="12" height="12" rx="2" fill="' + BG + '" stroke="' + S + '"/>' +
      '<circle cx="19" cy="54" r="2.5" fill="' + K + '"/><circle cx="45" cy="54" r="2.5" fill="' + K + '"/>', VL),
    esu: wrap('<rect x="10" y="18" width="44" height="26" rx="4" fill="' + W + '" stroke="' + B + '" stroke-width="2"/>' +
      screen(14, 22, 16, 10) + '<text x="15.5" y="29.5" font-size="5.5" fill="' + Y + '" font-family="Arial">40W</text>' +
      '<rect x="34" y="22" width="7" height="5" rx="1" fill="' + Y + '"/><rect x="43" y="22" width="7" height="5" rx="1" fill="' + B + '"/>' +
      '<circle cx="18" cy="38" r="2.5" fill="' + K + '"/><circle cx="26" cy="38" r="2.5" fill="' + K + '"/>' +
      '<path d="M44 44c0 6 6 6 8 12" stroke="' + S + '" stroke-width="2" fill="none"/>', BL),
    lampu: wrap('<path d="M32 6v12" stroke="' + S + '" stroke-width="3"/><ellipse cx="32" cy="30" rx="20" ry="11" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<circle cx="24" cy="30" r="3" fill="' + Y + '"/><circle cx="32" cy="30" r="3" fill="' + Y + '"/><circle cx="40" cy="30" r="3" fill="' + Y + '"/>' +
      '<path d="M20 42l-6 14M32 42v14M44 42l6 14" stroke="' + Y + '" stroke-width="2" opacity=".45"/>', YL),
    usg: wrap('<rect x="22" y="8" width="26" height="20" rx="3" fill="' + K + '"/><path d="M28 24a8 8 0 0 1 14 0z" fill="#9AA5A8"/>' +
      '<rect x="16" y="30" width="34" height="10" rx="3" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<path d="M33 40v14M24 54h18" stroke="' + S + '" stroke-width="3"/><path d="M13 31c-3 4-1 10 4 10" stroke="' + B + '" stroke-width="2" fill="none"/>' +
      '<rect x="9" y="38" width="7" height="10" rx="3" fill="' + B + '"/>', BL),
    xray: wrap('<rect x="14" y="36" width="34" height="14" rx="3" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<path d="M22 36V14h22" stroke="' + S + '" stroke-width="3" fill="none"/><rect x="38" y="14" width="12" height="10" rx="2" fill="' + O + '"/>' +
      '<path d="M44 24l-4 8h8z" fill="' + Y + '" opacity=".6"/><circle cx="19" cy="53" r="3" fill="' + K + '"/><circle cx="43" cy="53" r="3" fill="' + K + '"/>', OL),
    komputer: wrap('<rect x="10" y="14" width="34" height="24" rx="3" fill="' + K + '"/>' + screen(13, 17, 28, 18, '#2B4C7E') +
      '<path d="M16 31l5-6 4 4 5-7 6 9" stroke="' + W + '" stroke-width="1.5" fill="none"/>' +
      '<rect x="24" y="38" width="6" height="6" fill="' + S + '"/><rect x="18" y="44" width="18" height="3" rx="1.5" fill="' + S + '"/>' +
      '<rect x="46" y="16" width="10" height="30" rx="2" fill="' + S + '"/><circle cx="51" cy="21" r="1.5" fill="' + G + '"/>', BG),
    analyzer: wrap('<rect x="10" y="16" width="44" height="32" rx="4" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      screen(14, 20, 16, 11) + '<rect x="34" y="20" width="16" height="11" rx="2" fill="' + BG + '" stroke="' + L + '"/>' +
      '<rect x="15" y="36" width="3" height="9" rx="1.5" fill="' + R + '"/><rect x="20" y="36" width="3" height="9" rx="1.5" fill="' + V + '"/>' +
      '<rect x="25" y="36" width="3" height="9" rx="1.5" fill="' + Y + '"/><circle cx="44" cy="40" r="3" fill="' + G + '"/>', GL),
    sentrifus: wrap('<ellipse cx="32" cy="42" rx="20" ry="8" fill="' + S + '"/><rect x="12" y="24" width="40" height="18" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<ellipse cx="32" cy="24" rx="20" ry="8" fill="' + BL + '" stroke="' + B + '" stroke-width="2"/>' +
      '<circle cx="32" cy="24" r="3" fill="' + B + '"/><path d="M32 24l9-3M32 24l-9-3M32 24v6" stroke="' + B + '" stroke-width="1.5"/>' +
      screen(26, 31, 12, 6), BL),
    bsc: wrap('<rect x="12" y="10" width="40" height="40" rx="3" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<rect x="16" y="20" width="32" height="20" rx="2" fill="' + BL + '" stroke="' + B + '"/><path d="M16 20l32 0" stroke="' + B + '" stroke-width="2"/>' +
      '<rect x="16" y="13" width="20" height="4" rx="1" fill="' + G + '"/><rect x="40" y="13" width="8" height="4" rx="1" fill="' + K + '"/>' +
      '<path d="M14 50v6M50 50v6" stroke="' + S + '" stroke-width="3"/>', GL),
    infus: wrap('<path d="M32 4v8" stroke="' + S + '" stroke-width="2"/><path d="M26 8h12v14a6 6 0 0 1-12 0z" fill="' + BL + '" stroke="' + B + '" stroke-width="1.5"/>' +
      '<path d="M32 28v6" stroke="' + B + '" stroke-width="1.5"/><rect x="18" y="34" width="28" height="20" rx="4" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      screen(22, 38, 14, 8) + '<text x="23" y="44.5" font-size="5" fill="' + G + '" font-family="Arial">120</text><circle cx="41" cy="42" r="2.2" fill="' + R + '"/>', BL),
    bed: wrap('<rect x="8" y="30" width="48" height="8" rx="2" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<path d="M12 30l8-10h10l4 10" fill="' + BL + '" stroke="' + B + '" stroke-width="1.5"/><rect x="40" y="26" width="14" height="5" rx="2" fill="' + G + '"/>' +
      '<path d="M8 22v26M56 26v22" stroke="' + S + '" stroke-width="3"/><circle cx="14" cy="50" r="3" fill="' + K + '"/><circle cx="50" cy="50" r="3" fill="' + K + '"/>', BG),
    ac: wrap('<rect x="8" y="18" width="48" height="18" rx="5" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' +
      '<path d="M12 31h40" stroke="' + L + '" stroke-width="2"/><circle cx="48" cy="24" r="1.8" fill="' + G + '"/>' +
      '<path d="M18 42c2 3 0 6 2 9M30 42c2 3 0 6 2 9M42 42c2 3 0 6 2 9" stroke="' + B + '" stroke-width="2" fill="none" stroke-linecap="round"/>', BL),
    hd: wrap('<rect x="18" y="8" width="28" height="46" rx="4" fill="' + W + '" stroke="' + B + '" stroke-width="2"/>' + screen(22, 12, 20, 12) +
      '<text x="24" y="20" font-size="5" fill="' + G + '" font-family="Arial">BFR 300</text>' +
      '<circle cx="27" cy="31" r="4" fill="' + RL + '" stroke="' + R + '" stroke-width="1.5"/><rect x="35" y="27" width="6" height="16" rx="3" fill="' + Y + '" opacity=".8"/>' +
      '<path d="M27 35c0 8-8 6-12 12" stroke="' + R + '" stroke-width="1.6" fill="none"/>' +
      '<circle cx="22" cy="57" r="2.5" fill="' + K + '"/><circle cx="42" cy="57" r="2.5" fill="' + K + '"/>', RL),
    ro: wrap('<rect x="10" y="14" width="10" height="34" rx="5" fill="' + BL + '" stroke="' + B + '" stroke-width="1.5"/>' +
      '<rect x="24" y="14" width="10" height="34" rx="5" fill="' + BL + '" stroke="' + B + '" stroke-width="1.5"/>' +
      '<rect x="38" y="22" width="16" height="26" rx="3" fill="' + W + '" stroke="' + S + '" stroke-width="2"/>' + screen(41, 26, 10, 6) +
      '<path d="M20 20h4M34 20h4M15 48v6h32v-6" stroke="' + S + '" stroke-width="2" fill="none"/>' +
      '<path d="M46 36c-2 3-2 5 0 6 2-1 2-3 0-6z" fill="' + B + '"/>', BL)
  };
 
  function hospital(w) {
    return '<svg viewBox="0 0 320 170" width="' + (w || 320) + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="270" cy="34" r="18" fill="#FFE7A3"/>' +
      '<path d="M0 150c40-14 90-14 140-4s110 10 180-6v30H0z" fill="#CDEFD2"/>' +
      '<ellipse cx="34" cy="128" rx="20" ry="24" fill="#58C46A"/><rect x="32" y="130" width="4" height="22" fill="#7A5A3A"/>' +
      '<ellipse cx="292" cy="126" rx="18" ry="22" fill="#58C46A"/><rect x="290" y="128" width="4" height="22" fill="#7A5A3A"/>' +
      '<rect x="70" y="58" width="180" height="94" rx="4" fill="#FFFFFF" stroke="#DADCE0" stroke-width="2"/>' +
      '<rect x="125" y="30" width="70" height="122" rx="4" fill="#F7FBF8" stroke="#DADCE0" stroke-width="2"/>' +
      '<rect x="146" y="38" width="28" height="28" rx="6" fill="#00AA13"/><path d="M156 44h8v8h8v8h-8v8h-8v-8h-8v-8h8z" transform="translate(0 -4) scale(1 1)" fill="#fff"/>' +
      [0, 1, 2].map(function (r) {
        return [0, 1, 2, 3].map(function (c) {
          return '<rect x="' + (80 + c * 10) + '" y="' + (70 + r * 24) + '" width="7" height="12" rx="1.5" fill="#BFE3F7"/>' +
            '<rect x="' + (205 + c * 10) + '" y="' + (70 + r * 24) + '" width="7" height="12" rx="1.5" fill="#BFE3F7"/>';
        }).join('');
      }).join('') +
      [0, 1].map(function (r) {
        return '<rect x="136" y="' + (78 + r * 22) + '" width="48" height="12" rx="2" fill="#BFE3F7"/>';
      }).join('') +
      '<rect x="146" y="124" width="28" height="28" rx="2" fill="#2A78D6"/><path d="M160 124v28" stroke="#fff" stroke-width="1.5"/>' +
      '<rect x="128" y="113" width="64" height="9" rx="2" fill="#00880F"/><text x="160" y="120" font-size="6.5" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="700">RS CENDIKIA</text>' +
      '<rect x="40" y="140" width="30" height="12" rx="3" fill="#E34948"/><rect x="44" y="136" width="14" height="8" rx="2" fill="#BFE3F7"/>' +
      '<circle cx="46" cy="153" r="3" fill="#2B2B2B"/><circle cx="64" cy="153" r="3" fill="#2B2B2B"/><path d="M60 140v-4" stroke="#2A78D6" stroke-width="3"/>' +
      '</svg>';
  }
 
  function scanArt(w) {
    return '<svg viewBox="0 0 200 140" width="' + (w || 200) + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="62" y="10" width="76" height="124" rx="14" fill="#2B2B2B"/><rect x="68" y="20" width="64" height="104" rx="6" fill="#E6F7E8"/>' +
      '<rect x="80" y="40" width="40" height="40" fill="#fff"/>' +
      '<path d="M82 42h12v12H82zM106 42h12v12h-12zM82 66h12v12H82z" fill="#2B2B2B"/><path d="M100 60h4v4h-4zM108 66h4v8h-4zM100 70h4v4h-4z" fill="#2B2B2B"/>' +
      '<path d="M74 34v-6h8M126 28h-8M74 86v6h8M126 92h-8M126 34v-6" stroke="#00AA13" stroke-width="3" fill="none"/>' +
      '<rect x="74" y="58" width="52" height="3" fill="#00AA13" opacity=".7"/>' +
      '<rect x="78" y="100" width="44" height="10" rx="5" fill="#00AA13"/>' +
      '<circle cx="34" cy="70" r="20" fill="#FCE9E9"/><path d="M28 64h12v12H28z" fill="#E34948" opacity=".2"/><path d="M34 58v24M22 70h24" stroke="#E34948" stroke-width="5"/>' +
      '<circle cx="168" cy="54" r="18" fill="#E7F0FC"/><path d="M160 58l5-8 4 10 4-6h6" stroke="#2A78D6" stroke-width="2.5" fill="none"/>' +
      '</svg>';
  }
  return {
    alat: function (k) { return icons[k] || icons.monitor; },
    keys: Object.keys(icons),
    hospital: hospital,
    scan: scanArt
  };
})();
