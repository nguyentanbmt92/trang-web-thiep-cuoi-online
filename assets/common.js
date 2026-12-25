/* ===== Dùng chung cho trình tạo & trang thiệp ===== */

/* ---- Mã hoá dữ liệu vào link (nén deflate + base64url) ---- */
function b64uEncode(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64uDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const bin = atob(str), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function prune(v) {
  if (Array.isArray(v)) { const a = v.map(prune).filter(x => x !== undefined); return a.length ? a : undefined; }
  if (v && typeof v === 'object') {
    const o = {}; let any = false;
    for (const k in v) { const p = prune(v[k]); if (p !== undefined) { o[k] = p; any = true; } }
    return any ? o : undefined;
  }
  if (v === '' || v === null || v === undefined || v === false) return undefined;
  return v;
}
async function encodeData(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(prune(obj) || {}));
  if (window.CompressionStream) {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return 'z' + b64uEncode(new Uint8Array(await new Response(stream).arrayBuffer()));
  }
  return 'b' + b64uEncode(bytes);
}
async function decodeData(str) {
  const kind = str[0], bytes = b64uDecode(str.slice(1));
  let raw = bytes;
  if (kind === 'z') {
    // trình duyệt mới: giải nén có sẵn; trình duyệt cũ / trong app (Zalo…): dùng bộ giải nén dự phòng fflate
    try {
      if (typeof DecompressionStream === 'undefined') throw 0;
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      raw = new Uint8Array(await new Response(stream).arrayBuffer());
    } catch (e) {
      if (!window.fflate) throw new Error('no-inflate');
      raw = window.fflate.inflateSync(bytes);
    }
  }
  return JSON.parse(new TextDecoder().decode(raw));
}

/* ---- Lịch âm Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7) ---- */
const Lunar = (() => {
  const PI = Math.PI, INT = Math.floor;
  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function newMoon(k, tz) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return INT(Jd1 + C1 - deltat + 0.5 + tz / 24);
  }
  function sunLong(jdn, tz) {
    const T = (jdn - 2451545.5 - tz / 24) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return INT(L / PI * 6);
  }
  function month11(yy, tz) {
    const k = INT((jdFromDate(31, 12, yy) - 2415021) / 29.530588853);
    let nm = newMoon(k, tz);
    if (sunLong(nm, tz) >= 9) nm = newMoon(k - 1, tz);
    return nm;
  }
  function leapOffset(a11, tz) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = sunLong(newMoon(k + i, tz), tz);
    do { last = arc; i++; arc = sunLong(newMoon(k + i, tz), tz); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy, tz = 7) {
    const day = jdFromDate(dd, mm, yy), k = INT((day - 2415021.076998695) / 29.530588853);
    let start = newMoon(k + 1, tz);
    if (start > day) start = newMoon(k, tz);
    let a11 = month11(yy, tz), b11 = a11, ly;
    if (a11 >= start) { ly = yy; a11 = month11(yy - 1, tz); } else { ly = yy + 1; b11 = month11(yy + 1, tz); }
    const ld = day - start + 1, diff = INT((start - a11) / 29);
    let leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) {
      const lo = leapOffset(a11, tz);
      if (diff >= lo) { lm = diff + 10; if (diff === lo) leap = 1; }
    }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { day: ld, month: lm, year: ly, leap };
  }
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const yearName = y => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12];
  return { solar2lunar, yearName };
})();

/* ---- Tiện ích ngày tháng ---- */
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
function parseDate(s) { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return y ? new Date(y, m - 1, d) : null; }
function lunarText(s) {
  const d = parseDate(s); if (!d) return '';
  const l = Lunar.solar2lunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
  return `Tức ngày ${String(l.day).padStart(2, '0')} tháng ${String(l.month).padStart(2, '0')}${l.leap ? ' (nhuận)' : ''} năm ${Lunar.yearName(l.year)}`;
}

/* ---- Ngân hàng (mã BIN VietQR) ---- */
const BANKS = [
  ['970436', 'Vietcombank'], ['970407', 'Techcombank'], ['970422', 'MB Bank'], ['970415', 'VietinBank'],
  ['970418', 'BIDV'], ['970405', 'Agribank'], ['970416', 'ACB'], ['970432', 'VPBank'], ['970423', 'TPBank'],
  ['970403', 'Sacombank'], ['970441', 'VIB'], ['970437', 'HDBank'], ['970443', 'SHB'], ['970448', 'OCB'],
  ['970426', 'MSB'], ['970454', 'Bản Việt'], ['970431', 'Eximbank'], ['970429', 'SCB'], ['970440', 'SeABank'],
];
const bankName = bin => (BANKS.find(b => b[0] === bin) || [, ''])[1];

/* ---- Bảng màu (người dùng chọn riêng) – màu tươi, chuẩn RGB ---- */
// P(id, tên, nền, chữ, màu chính, hoạ tiết 1, hoạ tiết 2, lá, nền tối?)
const P = (id, name, paper, ink, accent, deco, deco2, leaf, dark) => ({ id, name, paper, ink, accent, deco, deco2, leaf: leaf || '#3f7d4e', dark: !!dark });
const PALETTES = [
  P('rosegold', 'Hồng Ánh Kim', '#fbf3f1', '#4a2c2f', '#b76e79', '#c9a27e', '#f2d7d3', '#7d8b6a'),
  P('dustyrose', 'Hồng Đất Cổ Điển', '#f8efec', '#4b3034', '#a8676f', '#c48b8b', '#ead2cf', '#6f7d5c'),
  P('sagegold', 'Sage & Vàng', '#f4f5ef', '#2e3a2f', '#6f8565', '#b89b5e', '#dfe5d6', '#6f8565'),
  P('mauve', 'Tím Mauve', '#f6f1f4', '#3f2d3d', '#8e6c8a', '#b08fae', '#e6d6e4', '#6d7d63'),
  P('terracotta', 'Đất Nung', '#f7efe7', '#3e2a20', '#b5643c', '#c98b5e', '#efd3bd', '#6b7a4a'),
  P('ivoryblack', 'Ngà & Đen', '#f7f3ea', '#151515', '#1c1c1c', '#a88a55', '#d9cdb4', '#55624a'),
  P('champsilver', 'Trắng Bạc', '#fbfbfa', '#2b2d31', '#7d838d', '#b8bcc4', '#e6e8ec', '#7d8a7a'),
  P('navygold', 'Navy & Vàng', '#0f1c33', '#f2e8d5', '#c9a96e', '#d8bb80', '#4a6390', '#3f6a5a', 1),
  P('burgold', 'Burgundy & Vàng', '#3d0c17', '#f6e7d2', '#d4b072', '#a0233a', '#e9b9a8', '#3f5a35', 1),
  P('emeraldgold', 'Lục Bảo & Vàng', '#0b2f25', '#efe6cf', '#cfae6a', '#d9bb7c', '#4f9a7c', '#4f9a7c', 1),
  P('trangtinh', 'Trắng Tinh Khôi', '#ffffff', '#1f1f1f', '#b8925a', '#d4af37', '#f3e3c3', '#6f8f5a'),
  P('champagne', 'Champagne', '#fbf5ea', '#3a2e22', '#b08d57', '#c9a227', '#f1dfbf', '#7a8c5a'),
  P('rungthong', 'Xanh Rừng Thông', '#f5f2ea', '#1f2b22', '#2f4a36', '#41634a', '#cfdccb', '#55744f'),
  P('hongsage', 'Hồng Sáp & Sage', '#f6f1e8', '#3b2d2a', '#c7848c', '#e3b7b8', '#f3d9d6', '#8c9a6e'),
  P('hongdat', 'Hồng Đất Tạp Chí', '#f3e4dc', '#2f2420', '#7a4b3a', '#b89270', '#ead2c4', '#6f7a55'),
  P('thienthanh', 'Xanh Thiên Thanh', '#f7fbff', '#2d5676', '#3f8fc4', '#6a93b3', '#b9dcf5', '#4f8f9c'),
  P('burgundy', 'Đỏ Burgundy', '#fff7f6', '#3b0a14', '#800020', '#a3122f', '#f4b8c4', '#2e7d4f'),
  P('dosen', 'Đỏ Son', '#fff8f2', '#3a0b0b', '#c8102e', '#e5243b', '#ffc6a8', '#2f7d3c'),
  P('ruby', 'Hồng Ruby', '#fff5f8', '#4a0f2a', '#d6336c', '#f0508a', '#ffd1df', '#3f8a5c'),
  P('hongphan', 'Hồng Phấn', '#fff6f9', '#5a2440', '#ec6b9b', '#f7a1c0', '#ffe0ec', '#6fa07a'),
  P('sanho', 'Cam San Hô', '#fff7f3', '#4a1e14', '#ff5a4e', '#ff7f6b', '#ffd2c4', '#3f8a5c'),
  P('hoangkim', 'Vàng Hoàng Kim', '#fffbef', '#3d2e0a', '#c9a227', '#e0b528', '#f8e7a8', '#5f8a3a'),
  P('lucbao', 'Xanh Lục Bảo', '#f2fbf7', '#06392a', '#00875a', '#13a36f', '#b4ecd3', '#00875a'),
  P('sage', 'Xanh Sage', '#f5f8f2', '#25361f', '#5b8a4e', '#7fae6e', '#d4e8c8', '#4c7a40'),
  P('ngoc', 'Xanh Ngọc', '#f0fbfb', '#053b3d', '#00a3a3', '#18c1b8', '#b8f0ec', '#2f8a6a'),
  P('hoanggia', 'Xanh Hoàng Gia', '#f5f8ff', '#0b1a4a', '#1f3fa8', '#3d63d6', '#c5d3ff', '#3f7a6a'),
  P('timhoanggia', 'Tím Hoàng Gia', '#faf5ff', '#2b0b45', '#6a1b9a', '#8e3fc4', '#e2c8f7', '#4f8a5c'),
  P('lavender', 'Tím Lavender', '#fbf8ff', '#35295a', '#8b6fd6', '#a98bea', '#e8defc', '#6a9a78'),
  P('denvang', 'Đen Ánh Kim', '#0e0e10', '#f6ead0', '#d4af37', '#e6c55a', '#8a6b22', '#4b6b3a', 1),
  P('ruouvang', 'Rượu Vang Đêm', '#4a0010', '#fbe9d7', '#e8c27a', '#c4243f', '#f3a7b3', '#3f6b3a', 1),
  P('lucbaodem', 'Lục Bảo Đêm', '#043226', '#f1e7cf', '#d9b45a', '#e6c467', '#2fa077', '#2fa077', 1),
  P('navy', 'Xanh Navy Đêm', '#0a1a3a', '#f3e9d2', '#d4af37', '#e3c15a', '#5b7bd6', '#3f7a6a', 1),
  P('dohy', 'Đỏ Hỷ', '#b0001b', '#fff1d6', '#f5c542', '#ffd65c', '#ff8a7a', '#2f7d3c', 1),
  P('timdem', 'Tím Đêm', '#22093d', '#f2e6ff', '#e0b84f', '#b47ce8', '#ff9ec7', '#4f8a5c', 1),
];
// màu tự chọn → bảng màu
function customPalette(c) {
  const hex = /^#[0-9a-f]{6}$/i.test(c && c.accent || '') ? c.accent : '#800020', dark = !!(c && c.dark), m = (a, b, n) => `color-mix(in srgb, ${a} ${n}%, ${b})`;
  return dark ? { id: 'custom', name: 'Màu của bạn', paper: m(hex, '#000', 22), ink: '#fbf3e4', accent: m(hex, '#fff', 45), deco: hex, deco2: m(hex, '#fff', 60), leaf: '#3f7d4e', dark: true }
    : { id: 'custom', name: 'Màu của bạn', paper: m(hex, '#fff', 5), ink: m(hex, '#000', 22), accent: hex, deco: hex, deco2: m(hex, '#fff', 35), leaf: '#3f7d4e', dark: false };
}

/* ---- 30 mẫu – mỗi mẫu một thiết kế riêng ----
   hero: phần mở đầu · panel: khung nội dung · ev: kiểu lễ/tiệc · cal: kiểu lịch · fam: kiểu thông tin gia đình · bg: nền · motif: hoạ tiết */
const T = (id, name, photo, tags, hero, pal, intro, fonts, panel, ev, cal, fam, bg, motif) => ({ id, name, photo, tags, hero, pal, intro, fonts, panel, ev, cal, fam, bg, motif });
const F = (names, title, body) => ({ names, title, body });
const TEMPLATES = [
  // ---- CÓ ẢNH ----
  T('rungthong', 'Rừng Thông Tạp Chí', 1, ['Hiện đại', 'Hot', 'Thiên nhiên'], 'x-rung', 'rungthong', 'card', F('Andrade Pro Script', 'Trajan Pro', 'Cormorant Garamond'), 'card', 'classic', 'big', 'two', 'paper', ''),
  T('phongbihong', 'Phong Bì Hồng Sáp', 1, ['Hiện đại', 'Hot', 'Dễ thương'], 'x-hong', 'hongsage', 'envelope', F('Mercury Script', 'Cormorant Garamond', 'Cormorant Garamond'), 'card', 'classic', 'big', 'two', 'paper', ''),
  T('tiemanh', 'Tiệm Ảnh Kỷ Niệm', 1, ['Hiện đại', 'Hot', 'Dễ thương'], 'x-tem', 'ruouvang', 'film', F('Hello Honey', 'Playfair Display', 'Be Vietnam Pro'), 'card', 'classic', 'big', 'two', 'paper', ''),
  T('cattuong', 'Cát Tường Hỷ Sự', 1, ['Hiện đại', 'Truyền thống', 'Hot'], 'x-cat', 'dohy', 'doors', F('Better Signature', 'Trajan Pro', 'Be Vietnam Pro'), 'card', 'classic', 'big', 'two', 'paper', ''),
  T('nganha', 'Ngân Hà Hẹn Ước', 1, ['Hiện đại', 'Sang trọng', 'Hot'], 'x-sao', 'navy', 'film', F('Edwardian Pro', 'Cormorant Garamond', 'Cormorant Garamond'), 'card', 'classic', 'big', 'two', 'stars', ''),
  T('tapchilove', 'Tạp Chí LOVE', 1, ['Hiện đại', 'Hot', 'Tối giản'], 'x-love', 'hongdat', 'card', F('Monte Carlo Pro', 'Didot', 'Cormorant Garamond'), 'card', 'classic', 'big', 'two', 'paper', ''),
  T('dinhlang', 'Đình Làng Xưa', 1, ['Hiện đại', 'Truyền thống', 'Hot'], 'x-dinh', 'burgundy', 'doors', F('Bellanaisa', 'Didot', 'Cormorant Garamond'), 'card', 'classic', 'big', 'two', 'paper', ''),
  T('songhyngoc', 'Song Hỷ Ngọc Trai', 1, ['Sang trọng', 'Truyền thống', 'Hot'], 'x-hyngoc', 'burgundy', 'envelope', F('Aaron Script', 'Cormorant Garamond', 'Cormorant Garamond'), 'glass', 'classic', 'grid', 'two', 'paper', ''),
  T('monogramdo', 'Monogram Đỏ Đen', 0, ['Sang trọng', 'Hot'], 'x-monodo', 'burgundy', 'envelope', F('Edwardian', 'Cormorant Garamond', 'Cormorant Garamond'), 'glass', 'classic', 'grid', 'two', 'paper', ''),
  T('phongbixanh', 'Phong Bì Thiên Thanh', 0, ['Sang trọng', 'Tối giản', 'Hot'], 'x-phongbi', 'thienthanh', 'envelope', F('High Spirited', 'Cormorant Garamond', 'Be Vietnam Pro'), 'glass', 'classic', 'grid', 'two', 'paper', ''),
  T('toancanh', 'Toàn Cảnh', 1, ['Hot', 'Hiện đại'], 'fullbleed', 'ivoryblack', 'curtain', F('Nathalia', 'Trajan Pro', 'Montserrat'), 'glass', 'split', 'strip', 'two', 'paper', 'leaf'),
  T('khoanhkhac', 'Khoảnh Khắc', 1, ['Hot', 'Dễ thương'], 'collage', 'dustyrose', 'card', F('Hummingbird', 'Didot', 'Montserrat'), 'card', 'timeline', 'grid', 'stack', 'dots', 'flower'),
  T('photobooth', 'Photobooth', 1, ['Hot', 'Dễ thương'], 'booth', 'champagne', 'film', F('Beloved', 'Kiều Chinh', 'Josefin Sans'), 'stamp', 'tear', 'big', 'two', 'grid', 'heart'),
  T('trangtron', 'Trăng Tròn', 1, ['Thiên nhiên'], 'circle', 'sagegold', 'seal', F('Aaron Script', 'Didot', 'Montserrat'), 'arch', 'classic', 'ring', 'stack', 'wash', 'flower'),
  T('giayxe', 'Giấy Xé', 1, ['Tối giản'], 'torn', 'champagne', 'envelope', F('Photograph Signature', 'Amoitar', 'Lora'), 'editorial', 'split', 'grid', 'two', 'paper', 'sprig'),
  T('kyniem', 'Kỷ Niệm Polaroid', 1, ['Hot', 'Tối giản'], 'polaroid', 'burgundy', 'envelope', F('Snell Roundhand Script', 'Didot', 'Lora'), 'card', 'classic', 'grid', 'two', 'paper', 'sprig'),
  T('thutay', 'Thư Tay Dấu Sáp', 1, ['Hot', 'Sang trọng'], 'envelope', 'burgundy', 'envelope', F('Betterlett', 'Trajan Pro', 'Be Vietnam Pro'), 'frame', 'tear', 'strip', 'stack', 'damask', 'flower'),
  T('conghy', 'Cổng Song Hỷ', 1, ['Hot', 'Truyền thống'], 'archhy', 'ruouvang', 'doors', F('Familia Script', 'Charlemagne', 'Be Vietnam Pro'), 'deco', 'classic', 'grid', 'two', 'clouds', 'clouds'),
  T('doita', 'Đôi Ta', 1, ['Hiện đại'], 'duo', 'rosegold', 'card', F('Mercury Script', 'Didot', 'Montserrat'), 'scallop', 'timeline', 'ring', 'stack', 'dots', 'flower'),
  T('dayen', 'Dạ Yến Khung Vàng', 1, ['Sang trọng'], 'ornate', 'burgold', 'curtain', F('Charlemagne', 'Didot', 'Lora'), 'deco', 'classic', 'big', 'two', 'damask', 'flower'),
  T('loila', 'Lối Lá', 1, ['Thiên nhiên'], 'ribbon', 'sagegold', 'card', F('Sevillana', 'Amoitar', 'Manrope'), 'card', 'split', 'strip', 'two', 'lines', 'leaf'),
  T('datiec', 'Dạ Tiệc', 1, ['Sang trọng'], 'emerald', 'emeraldgold', 'curtain', F('Edwardian', 'Didot', 'Lora'), 'frame', 'timeline', 'ring', 'stack', 'stars', 'leaf'),
  T('cuonphim', 'Cuộn Phim', 1, ['Hot', 'Hiện đại'], 'film', 'denvang', 'film', F('Qalisha Signature Serif', 'Kiều Chinh', 'Josefin Sans'), 'editorial', 'tear', 'strip', 'two', 'grid', ''),
  T('tapchi', 'Bìa Tạp Chí', 1, ['Hot', 'Hiện đại'], 'magazine', 'ivoryblack', 'card', F('Didot', 'Didot', 'Inter'), 'editorial', 'split', 'big', 'two', 'paper', ''),
  T('vehanhphuc', 'Vé Hạnh Phúc', 1, ['Hot', 'Dễ thương'], 'ticket', 'navygold', 'seal', F('Valentina', 'Kiều Chinh', 'Montserrat'), 'stamp', 'tear', 'strip', 'two', 'grid', 'heart'),
  T('manhinhdoi', 'Màn Hình Đôi', 1, ['Hiện đại'], 'split', 'mauve', 'curtain', F('Harman Script', 'Amoitar', 'Montserrat'), 'editorial', 'split', 'ring', 'two', 'grid', ''),
  T('chonganh', 'Chồng Ảnh', 1, ['Dễ thương', 'Hot'], 'stack', 'champagne', 'card', F('Brittany Signature', 'Didot', 'Montserrat'), 'card', 'tear', 'strip', 'stack', 'paper', 'heart'),
  T('khungtim', 'Khung Trái Tim', 1, ['Dễ thương'], 'heartframe', 'rosegold', 'envelope', F('Flamingo Script', 'Didot', 'Montserrat'), 'scallop', 'classic', 'grid', 'stack', 'dots', 'heart'),
  T('cuasodoi', 'Cửa Sổ Đôi', 1, ['Sang trọng'], 'window', 'sagegold', 'doors', F('Isadora', 'Amoitar', 'Montserrat'), 'arch', 'split', 'big', 'two', 'damask', 'leaf'),
  T('kinhmo', 'Kính Mờ', 1, ['Hiện đại', 'Hot'], 'blurbg', 'mauve', 'film', F('Hollie Script Pro', 'Didot', 'Montserrat'), 'glass', 'timeline', 'ring', 'stack', 'wash', 'stars'),
  // ---- MẪU ĐIỆN ẢNH / TẠP CHÍ MỚI ----
  T('dienanh', 'Điện Ảnh', 1, ['Hot', 'Sang trọng', 'Điện ảnh'], 'cinema', 'ivoryblack', 'cinema', F('Trajan Pro', 'Trajan Pro', 'Montserrat'), 'glass', 'split', 'big', 'two', 'paper', ''),
  T('chuvang', 'Chữ Vàng Vĩnh Cửu', 1, ['Hot', 'Sang trọng'], 'goldscript', 'champagne', 'cinema', F('Champion Script Pro', 'Trajan Pro', 'Montserrat'), 'card', 'classic', 'ring', 'stack', 'paper', 'sprig'),
  T('vietTay', 'Save The Date Viết Tay', 1, ['Hot', 'Tối giản'], 'handsave', 'champsilver', 'envelope', F('Motherland Signature', 'Amoitar', 'Montserrat'), 'frame', 'tear', 'strip', 'two', 'lines', ''),
  T('justmarried', 'Just Married', 1, ['Hot', 'Hiện đại'], 'seascript', 'navygold', 'cinema', F('Monte Carlo Pro', 'Trajan Pro', 'Montserrat'), 'glass', 'timeline', 'ring', 'stack', 'wash', ''),
  T('chukhongllo', 'Chữ Khổng Lồ', 1, ['Hiện đại', 'Tối giản'], 'giantword', 'burgundy', 'card', F('Wedding Script', 'Didot', 'Montserrat'), 'editorial', 'split', 'big', 'two', 'paper', ''),
  T('chudoc', 'Chữ Dọc Thanh Lịch', 1, ['Sang trọng', 'Tối giản'], 'vertical', 'sagegold', 'curtain', F('Charlemagne', 'Charlemagne', 'Josefin Sans'), 'frame', 'classic', 'strip', 'two', 'paper', 'leaf'),
  T('ngaydep', 'Ngày Đẹp', 1, ['Hot', 'Sang trọng'], 'bignum', 'emeraldgold', 'cinema', F('Andrade Pro Script', 'Didot', 'Montserrat'), 'deco', 'tear', 'ring', 'two', 'damask', ''),
  T('phimkyniem', 'Phim Kỷ Niệm', 1, ['Hiện đại', 'Dễ thương'], 'lightleak', 'terracotta', 'film', F('Notera', 'Amoitar', 'Josefin Sans'), 'stamp', 'tear', 'strip', 'two', 'grid', ''),
  T('mongmo', 'Mộng Mơ', 1, ['Dễ thương', 'Sang trọng'], 'dreamy', 'mauve', 'seal', F('Silk Script', 'Didot', 'Montserrat'), 'glass', 'classic', 'ring', 'stack', 'wash', 'stars'),
  T('hyhiendai', 'Hỷ Hiện Đại', 1, ['Truyền thống', 'Hiện đại'], 'redframe', 'dosen', 'doors', F('Valentina', 'Valentina', 'Be Vietnam Pro'), 'frame', 'split', 'grid', 'two', 'clouds', 'clouds'),
  T('tuonganh', 'Bức Tường Kỷ Niệm', 1, ['Dễ thương', 'Hot'], 'polagrid', 'rosegold', 'card', F('Better Signature', 'Kiều Chinh', 'Montserrat'), 'scallop', 'timeline', 'strip', 'stack', 'dots', 'heart'),
  T('songanh', 'Song Ảnh Ngày Cưới', 1, ['Sang trọng'], 'splitdate', 'burgold', 'curtain', F('Scriptina', 'Trajan Pro', 'Montserrat'), 'deco', 'split', 'big', 'two', 'damask', 'flower'),
  // ---- KHÔNG CẦN ẢNH ----
  T('senha', 'Sen Hạ', 0, ['Thiên nhiên', 'Truyền thống'], 'lotus', 'dustyrose', 'seal', F('Nathalia', 'Didot', 'Montserrat'), 'scallop', 'classic', 'ring', 'stack', 'wash', 'flower'),
  T('monogram', 'Huy Hiệu Monogram', 0, ['Sang trọng'], 'monogram', 'navygold', 'doors', F('Edwardian', 'Trajan Pro', 'Montserrat'), 'deco', 'classic', 'big', 'two', 'damask', ''),
  T('chunghia', 'Chữ Nghệ Thuật', 0, ['Tối giản', 'Hiện đại'], 'editorial', 'ivoryblack', 'card', F('Archaic 1897', 'Archaic 1897', 'Montserrat'), 'editorial', 'split', 'strip', 'two', 'lines', ''),
  T('songhy', 'Hỷ Tường Vân', 0, ['Hot', 'Truyền thống'], 'songhy', 'dohy', 'doors', F('Thư Pháp Xuân', 'Charlemagne', 'Be Vietnam Pro'), 'frame', 'classic', 'grid', 'two', 'clouds', 'clouds'),
  T('gatsby', 'Gatsby Art Deco', 0, ['Sang trọng'], 'artdeco', 'denvang', 'curtain', F('Gold Queen', 'Trajan Pro', 'Josefin Sans'), 'deco', 'tear', 'big', 'stack', 'deco', ''),
  T('noxinh', 'Nơ Xinh', 0, ['Hot', 'Dễ thương'], 'bow', 'rosegold', 'envelope', F('Bordemile Script', 'Didot', 'Montserrat'), 'scallop', 'timeline', 'ring', 'stack', 'dots', 'bow'),
  T('thutinh', 'Thư Tình Viết Tay', 0, ['Tối giản'], 'letter', 'champagne', 'envelope', F('Qalisha Signature Script', 'Amoitar', 'Lora'), 'card', 'classic', 'grid', 'two', 'lines', 'sprig'),
  T('vomhoa', 'Vòm Hoa', 0, ['Thiên nhiên', 'Hot'], 'florarch', 'sagegold', 'seal', F('Charlotte', 'Didot', 'Mulish'), 'arch', 'split', 'ring', 'stack', 'wash', 'flower'),
  T('trangsao', 'Trăng Sao', 0, ['Sang trọng'], 'celestial', 'navy', 'film', F('Monte Carlo Pro', 'Didot', 'Be Vietnam Pro'), 'glass', 'timeline', 'ring', 'stack', 'stars', 'stars'),
  T('mauNuoc', 'Màu Nước', 0, ['Thiên nhiên'], 'watercolor', 'mauve', 'card', F('Handsome Script', 'Amoitar', 'Montserrat'), 'glass', 'split', 'grid', 'two', 'wash', 'flower'),
  T('buuthiep', 'Bưu Thiếp', 0, ['Dễ thương'], 'postcard', 'terracotta', 'seal', F('Radja Lover', 'Didot', 'Be Vietnam Pro'), 'stamp', 'tear', 'strip', 'two', 'lines', 'heart'),
  T('tolich', 'Tờ Lịch', 0, ['Hiện đại', 'Tối giản'], 'calpage', 'burgundy', 'card', F('Didot', 'Didot', 'Inter'), 'card', 'tear', 'big', 'stack', 'grid', ''),
  T('hoaep', 'Hoa Ép Khô', 0, ['Thiên nhiên'], 'herbarium', 'sagegold', 'envelope', F('Velvet Berries', 'Didot', 'EB Garamond'), 'frame', 'classic', 'strip', 'two', 'paper', 'sprig'),
  T('huyhieu', 'Gia Huy', 0, ['Sang trọng', 'Truyền thống'], 'crest', 'burgold', 'doors', F('Edwardian Pro', 'Ambrose', 'Lora'), 'deco', 'split', 'ring', 'two', 'damask', 'leaf'),
  T('thuankhiet', 'Thuần Khiết', 0, ['Tối giản'], 'purist', 'champsilver', 'seal', F('Aaron Script', 'Athena', 'Montserrat'), 'frame', 'classic', 'grid', 'stack', 'paper', ''),
  T('thuphap', 'Thư Pháp', 0, ['Truyền thống', 'Tối giản'], 'ink', 'champagne', 'seal', F('Thư Pháp Thiên Ân', 'Didot', 'Be Vietnam Pro'), 'editorial', 'classic', 'big', 'stack', 'paper', ''),
  T('neon', 'Neon Đêm', 0, ['Hiện đại', 'Hot'], 'neon', 'timdem', 'film', F('Neonderthaw', 'Montserrat', 'Montserrat'), 'glass', 'tear', 'ring', 'two', 'grid', 'stars'),
  T('gochoa', 'Góc Hoa', 0, ['Thiên nhiên', 'Hot'], 'corner', 'dustyrose', 'envelope', F('Ciao Bella', 'Didot', 'Montserrat'), 'card', 'classic', 'strip', 'two', 'paper', 'flower'),
  T('lucgiac', 'Lục Giác Vàng', 0, ['Sang trọng'], 'geometric', 'emeraldgold', 'curtain', F('Trajan Pro', 'Trajan Pro', 'Josefin Sans'), 'deco', 'split', 'ring', 'two', 'deco', ''),
  T('epnoi', 'Bìa Ép Nổi', 0, ['Sang trọng', 'Tối giản'], 'letterpress', 'champsilver', 'card', F('Aquarelle', 'Didot', 'EB Garamond'), 'frame', 'classic', 'grid', 'stack', 'paper', ''),
  T('doico', 'Đồi Cỏ', 0, ['Thiên nhiên', 'Dễ thương'], 'garden', 'sagegold', 'card', F('Hollie Script Pro', 'Amoitar', 'Montserrat'), 'card', 'timeline', 'strip', 'two', 'dots', 'leaf'),
  T('bienhen', 'Biển Hẹn', 0, ['Thiên nhiên'], 'sea', 'ngoc', 'film', F('Amelia Script', 'Didot', 'Montserrat'), 'glass', 'split', 'ring', 'stack', 'wash', ''),
  T('nuithe', 'Núi Thề', 0, ['Thiên nhiên', 'Sang trọng'], 'mountain', 'navy', 'curtain', F('Loveya Script', 'Amoitar', 'Mulish'), 'frame', 'timeline', 'big', 'two', 'stars', 'stars'),
  T('tiecvui', 'Tiệc Vui', 0, ['Dễ thương', 'Hiện đại'], 'confetti', 'terracotta', 'card', F('Blenda Script', 'Kiều Chinh', 'Montserrat'), 'stamp', 'tear', 'strip', 'two', 'dots', 'heart'),
  T('honthu', 'Hôn Thư Cổ', 0, ['Truyền thống', 'Hot'], 'scroll', 'dosen', 'doors', F('Ông Đồ Già', 'Charlemagne', 'Noto Serif'), 'frame', 'classic', 'grid', 'two', 'clouds', 'clouds'),
  T('trongdong', 'Trống Đồng', 0, ['Truyền thống'], 'dongson', 'hoangkim', 'seal', F('Thư Pháp Xuân', 'Trajan Pro', 'Be Vietnam Pro'), 'deco', 'split', 'big', 'stack', 'paper', ''),
  T('picnic', 'Picnic Caro', 0, ['Dễ thương'], 'gingham', 'dosen', 'envelope', F('Semilla Script', 'Kiều Chinh', 'Montserrat'), 'stamp', 'tear', 'ring', 'two', 'paper', 'heart'),
  T('buombay', 'Bướm Bay', 0, ['Thiên nhiên', 'Dễ thương'], 'butterfly', 'mauve', 'card', F('Beautiful Heart', 'Didot', 'Montserrat'), 'scallop', 'timeline', 'grid', 'stack', 'wash', 'flower'),
  T('dangten', 'Đăng Ten', 0, ['Sang trọng', 'Tối giản'], 'lace', 'rosegold', 'seal', F('Edwardian Pro', 'Didot', 'Montserrat'), 'scallop', 'classic', 'ring', 'two', 'dots', 'bow'),
  T('maudon', 'Mẫu Đơn', 0, ['Truyền thống', 'Thiên nhiên'], 'peony', 'burgold', 'curtain', F('Harman Script', 'Didot', 'Lora'), 'deco', 'split', 'strip', 'stack', 'damask', 'flower'),
];
const THEMES = TEMPLATES;
const OLD_IDS = { polaroid: 'kyniem', envelope: 'thutay', archhy: 'conghy', duo: 'doita', ornate: 'dayen', ribbon: 'loila', emerald: 'datiec', lotus: 'senha', minimal: 'thuankhiet' };
function findTheme(id) { id = String(id || ''); return TEMPLATES.find(t => t.id === id) || TEMPLATES.find(t => t.id === (OLD_IDS[id] || id.split('-')[0])) || TEMPLATES[0]; }
function findPalette(d, T) {
  if (d && d.palette === 'custom') return customPalette(d.custom);
  return PALETTES.find(p => p.id === (d && d.palette)) || PALETTES.find(p => p.id === T.pal) || PALETTES[0];
}
function themeVars(T, C) {
  const mix = (a, b, n) => `color-mix(in srgb, ${a} ${n}%, ${b})`;
  return {
    '--paper': C.paper, '--ink': C.ink, '--accent': C.accent, '--deco': C.deco, '--deco2': C.deco2, '--leaf': C.leaf,
    '--bg': mix(C.paper, C.dark ? '#000' : C.accent, C.dark ? 55 : 88),
    '--card': C.dark ? 'rgba(255,255,255,.06)' : mix('#fff', C.paper, 70),
    '--line': mix(C.accent, C.paper, C.dark ? 45 : 38),
    '--muted': mix(C.ink, C.paper, C.dark ? 72 : 62),
    '--panel': C.dark ? mix(C.paper, '#fff', 86) : C.accent,
    '--on-panel': C.dark ? C.ink : '#fff',
    '--on-accent': C.dark ? C.paper : '#fff',
    '--acc-hi': mix(C.accent, '#fff', 55), '--acc-lo': mix(C.accent, '#000', 68),
    '--env': C.dark ? mix(C.paper, '#fff', 84) : C.accent,
  };
}

/* ---- Kiểu mở thiệp ---- */
const INTROS = {
  cinema: 'Điện ảnh (chuyển cảnh ảnh)', envelope: 'Phong bì sáp', curtain: 'Rèm satin', doors: 'Thiệp gấp song hỷ', card: 'Thiệp gập lật bìa', seal: 'Dấu sáp tách đôi', film: 'Đếm ngược điện ảnh', panels: 'Cửa hỷ toàn màn hình',
};

/* ---- Font chữ (đều hỗ trợ tiếng Việt) ---- */
/* ---- Font Việt hoá (thư viện riêng In Ấn Tấn Nguyễn – nằm trong assets/fonts) ---- */
const LOCAL_FONTS = {"Photograph Signature": ["1ftv-photograph-signature", 140, 44, 60], "Betterlett": ["1ftv-vip-betterlett", 109, 49, 80], "High Spirited": ["1ftv-vip-high-spirited", 83, 44, 113], "Nathalia": ["1ftv-vip-nathalia", 95, 37, 80], "Bordemile Script": ["bordemile-script", 91, 37, 104], "Boheme Floral": ["dfvn-boheme-floral", 105, 55, 82], "Radja Lover": ["dfvn-radja-lover", 125, 57, 68], "Amelia Script": ["fs-ameliascript-fineversion", 124, 56, 67], "Festival Script Pro": ["hlt-festival-script-pro", 103, 68, 91], "Hummingbird": ["hummingbird", 72, 52, 130], "Brittany Signature": ["icielbrittanysignature-regular", 128, 97, 73], "Andrade Pro Script": ["mtd-andrade-pro-script", 140, 74, 60], "Familia Script": ["mtd-familia-script", 123, 43, 78], "Loveya Script": ["mtd-loveya-script", 96, 32, 90], "William Letter": ["mtd-william-letter", 80, 21, 130], "Motherland Signature": ["nvn-motherland-signature", 131, 88, 68], "Edwardian": ["sfuedwardianscriptregular", 83, 37, 100], "Aaron Script": ["svn-aaron-script", 101, 55, 93], "Cattleya Script": ["svn-cattleya-script", 110, 40, 101], "Ciao Bella": ["svn-ciao-bella", 85, 47, 103], "Flamingo Script": ["svn-flamingo-script", 145, 87, 62], "Harman Script": ["svn-harman-script", 122, 48, 74], "Heroe Pro": ["svn-heroe-pro", 129, 56, 77], "Housttely Signature": ["svn-housttely-signature", 217, 143, 60], "Mercury Script": ["svn-mercury-script-regular", 133, 88, 88], "Notera": ["svn-notera", 72, 38, 130], "Qalisha Signature Script": ["svn-qalisha-signature-script", 110, 45, 79], "Sevillana": ["svn-sevillana", 109, 40, 83], "Signatie": ["svn-signatie", 153, 98, 70], "Snell Roundhand Script": ["svn-snell-roundhand-script", 97, 35, 96], "Velvet Berries": ["svn-velvetberries", 101, 27, 90], "Waliglona": ["svn-waliglona", 149, 80, 65], "Aquarelle": ["utm-aquarelle", 116, 61, 78], "Beautiful Caps": ["utm-beautiful-caps", 125, 104, 67], "Charlotte": ["utm-charlotte", 88, 16, 113], "Diana": ["utm-diana", 101, 28, 96], "Edwardian Pro": ["utm-edwardiankt", 92, 38, 100], "Fleur": ["utm-fleur", 86, 54, 95], "French Vanilla": ["utm-french-vanilla", 89, 25, 104], "Isadora": ["utm-isadorar", 93, 30, 103], "Zapfino Việt": ["utm-linotypezapfino-kt", 74, 60, 125], "Scriptina": ["utm-scriptina-kt", 124, 102, 68], "Silk Script": ["utm-silk-script", 116, 32, 82], "Wedding Script": ["utm-wedding-kt", 104, 50, 81], "Aphrodite Pro": ["uvf-aphrodite-pro", 164, 96, 60], "Bellissima": ["uvf-bellissimascriptpro", 98, 67, 93], "Champion Script Pro": ["uvf-champion-script-pro", 92, 98, 95], "Beautiful Heart": ["vanhung-beautifulheart", 95, 61, 88], "Bellanaisa": ["vanhung-bellanaisa", 78, 20, 108], "Better Signature": ["vanhung-better-signature", 129, 62, 70], "Melika Letter": ["vanhung-melika-letter", 83, 43, 119], "Monthglade": ["vanhung-monthglade", 127, 98, 67], "Saint Amour": ["vanhung-saintamour-regular", 94, 22, 100], "Segatha": ["vanhung-segatha", 91, 36, 97], "Handsome Script": ["vl-handsome-script", 97, 34, 99], "Monte Carlo Pro": ["vl-montecarlopro", 93, 41, 92], "The Pallace": ["vl-the-pallace", 63, 47, 125], "Hello Honey": ["dfvn-hello-honey", 89, 23, 106], "Alina": ["iciel-alina", 111, 41, 86], "Seinna Grace": ["icielbcseinnagrace-regular", 104, 45, 83], "Sailing Heart": ["mtd-sailing-heart", 92, 40, 92], "Shalima": ["mtd-shalima", 70, 31, 130], "Angellife": ["svn-angellife", 116, 52, 88], "Angely": ["svn-angely", 96, 33, 89], "Avaline Script": ["svn-avaline-script", 92, 34, 104], "Bellico": ["svn-bellico", 91, 43, 96], "Beloved": ["svn-beloved", 96, 40, 96], "Blenda Script": ["svn-blenda-script", 102, 30, 92], "Bruselo Script": ["svn-bruselo-script", 74, 34, 117], "Egregio Script": ["svn-egregio-script", 112, 50, 81], "Hollie Script Pro": ["svn-hollie-script-pro", 97, 48, 95], "Jane Lotus": ["svn-janelotus", 115, 90, 74], "Madre Script": ["svn-madre-script", 107, 57, 90], "Nickainley Script": ["svn-nickainley-script", 105, 33, 89], "Olivier": ["svn-olivier", 91, 42, 100], "Roselina Script": ["svn-roselina-script", 109, 42, 92], "Rosellinda Alyamore": ["svn-rosellinda-alyamore", 97, 18, 91], "Safina Script": ["svn-safina-script", 72, 39, 130], "Shintia Script": ["svn-shintia-script", 100, 30, 92], "Stella": ["svn-stella", 90, 30, 121], "Zailla Script": ["svn-zailla-script", 69, 38, 119], "Thư Pháp Công Thủy": ["thuphapcongthuy", 130, 66, 68], "Thư Pháp Xuân": ["thuphapxuan", 115, 49, 77], "Graceland": ["utm-as-graceland", 110, 41, 99], "Ông Đồ Già": ["utm-ong-do-gia", 85, 39, 130], "Sarah": ["utm-sarah", 87, 52, 119], "Spring": ["utm-spring", 89, 34, 103], "Thư Pháp Thiên Ân": ["utm-thuphap-thien-an", 160, 174, 61], "Buttermilk Script": ["uvf-buttermilk-script", 89, 37, 97], "Metro Script": ["uvf-metroscript", 90, 42, 106], "Aqualita": ["vl-aqualita", 95, 57, 88], "Semilla Script": ["vnf-semilla-script", 104, 28, 92], "Amoitar": ["1ftv-vip-amoitar", 122, 35, 81], "Archaic 1897": ["svn-archaic-1897", 104, 33, 90], "Athena": ["svn-athena", 88, 25, 117], "Qalisha Signature Serif": ["svn-qalisha-signature-serif", 100, 27, 96], "Valentina": ["svn-valentina", 113, 39, 88], "Trajan Pro": ["trajan-pro-3-regular", 103, 24, 91], "Ambrose": ["utm-ambrose", 106, 21, 104], "Charlemagne": ["utm-charlemagne", 114, 27, 99], "Copperplate": ["utm-copperplate", 95, 21, 104], "Essendine Caps": ["utm-essendine-caps", 106, 26, 88], "Didot": ["uvf-didot-lt-std", 103, 34, 97], "Cadena": ["iciel-cadena", 112, 27, 104], "Pequena": ["icielpequena", 101, 44, 109], "Caprica Script": ["svn-caprica-script", 106, 23, 99], "Cintra": ["svn-cintra", 112, 23, 96], "Marujo": ["svn-marujo", 113, 14, 99], "Alexander": ["utm-alexander", 104, 24, 96], "Bienvenue": ["utm-bienvenue", 104, 24, 93], "Khúc Cầm Ta": ["utm-khuccamta", 96, 19, 101], "Kiều Chinh": ["vlkieuchinh-regular", 93, 22, 101], "Falmera": ["1ftv-falmera-pearsond", 120, 18, 82], "Firlest": ["1ftv-vip-firlest", 108, 25, 95], "Baliho": ["balihoscript", 96, 25, 109], "Blooming Elegant": ["blooming-elegant-hand1", 104, 14, 96], "Gold Queen": ["kd-gold-queen", 108, 22, 100], "Mavera": ["mtd-mavera", 146, 36, 65], "The Hotelio": ["mtd-the-hotelio", 93, 24, 99], "Bali Script": ["svn-bali-script", 83, 25, 117], "Desire": ["svn-desire", 90, 23, 103], "Fontaine": ["svn-fontaine", 90, 17, 101], "Morva": ["svn-morva", 104, 28, 93], "Vanessas Valentine": ["svn-vanessas-valentine", 95, 26, 100], "Ambrosia": ["utm-ambrosia", 86, 25, 106], "Mabella": ["utm-mabella", 100, 16, 89], "Reina": ["uvf-reina-12-pro", 161, 98, 99]};
const FONTS = {
  vscript: { name: "★ Việt hoá – Chữ ký sang trọng", list: ["Photograph Signature", "Betterlett", "High Spirited", "Nathalia", "Bordemile Script", "Boheme Floral", "Radja Lover", "Amelia Script", "Festival Script Pro", "Hummingbird", "Brittany Signature", "Andrade Pro Script", "Familia Script", "Loveya Script", "William Letter", "Motherland Signature", "Edwardian", "Aaron Script", "Cattleya Script", "Ciao Bella", "Flamingo Script", "Harman Script", "Heroe Pro", "Housttely Signature", "Mercury Script", "Notera", "Qalisha Signature Script", "Sevillana", "Signatie", "Snell Roundhand Script", "Velvet Berries", "Waliglona", "Aquarelle", "Beautiful Caps", "Charlotte", "Diana", "Edwardian Pro", "Fleur", "French Vanilla", "Isadora", "Zapfino Việt", "Scriptina", "Silk Script", "Wedding Script", "Aphrodite Pro", "Bellissima", "Champion Script Pro", "Beautiful Heart", "Bellanaisa", "Better Signature", "Melika Letter", "Monthglade", "Saint Amour", "Segatha", "Handsome Script", "Monte Carlo Pro", "The Pallace"] },
  vhand: { name: "★ Việt hoá – Thư pháp & Viết tay", list: ["Hello Honey", "Alina", "Seinna Grace", "Sailing Heart", "Shalima", "Angellife", "Angely", "Avaline Script", "Bellico", "Beloved", "Blenda Script", "Bruselo Script", "Egregio Script", "Hollie Script Pro", "Jane Lotus", "Madre Script", "Nickainley Script", "Olivier", "Roselina Script", "Rosellinda Alyamore", "Safina Script", "Shintia Script", "Stella", "Zailla Script", "Thư Pháp Công Thủy", "Thư Pháp Xuân", "Graceland", "Ông Đồ Già", "Sarah", "Spring", "Thư Pháp Thiên Ân", "Buttermilk Script", "Metro Script", "Aqualita", "Semilla Script"] },
  vserif: { name: "★ Việt hoá – Có chân & Hiện đại", list: ["Amoitar", "Archaic 1897", "Athena", "Qalisha Signature Serif", "Valentina", "Trajan Pro", "Ambrose", "Charlemagne", "Copperplate", "Essendine Caps", "Didot", "Cadena", "Pequena", "Caprica Script", "Cintra", "Marujo", "Alexander", "Bienvenue", "Khúc Cầm Ta", "Kiều Chinh", "Falmera", "Firlest", "Baliho", "Blooming Elegant", "Gold Queen", "Mavera", "The Hotelio", "Bali Script", "Desire", "Fontaine", "Morva", "Vanessas Valentine", "Ambrosia", "Mabella", "Reina"] },
  script: { name: 'Chữ ký uốn lượn', list: ['Great Vibes', 'Alex Brush', 'Allura', 'Pinyon Script', 'Italianno', 'Imperial Script', 'Ballet', 'Bonheur Royale', 'Corinthia', 'Ephesis', 'Estonia', 'Fleur De Leah', 'Grey Qo', 'Hurricane', 'Ingrid Darling', 'Inspiration', 'Lovers Quarrel', 'Mea Culpa', 'Moon Dance', 'Ms Madi', 'Send Flowers', 'Twinkle Star', 'Waterfall', 'WindSong', 'Whisper', 'Love Light', 'Qwitcher Grypen', 'The Nautigal', 'Passions Conflict', 'Comforter', 'Birthstone', 'Carattere', 'Updock', 'Island Moments', 'Lavishly Yours', 'Luxurious Script', 'Charm', 'Charmonman', 'Dancing Script', 'Allison', 'Beau Rivage', 'Caramel', 'Cherish', 'Explora', 'Festive', 'Gwendolyn', 'Kings', 'Licorice', 'Ole', 'Petemoss', 'Praise', 'Qwigley', 'Ruthie', 'Sassy Frass', 'Shalimar', 'Tapestry', 'Vujahday Script', 'My Soul', 'Babylonica', 'Smooch', 'Neonderthaw'] },
  hand: { name: 'Viết tay – Dễ thương', list: ['Pacifico', 'Lobster', 'Oooh Baby', 'Square Peg', 'Water Brush', 'Kolker Brush', 'Comforter Brush', 'Birthstone Bounce', 'Meow Script', 'Mali', 'Itim', 'Patrick Hand', 'Sriracha', 'Grandstander', 'Mynerve', 'Fuggles', 'Splash', 'Grechen Fuemen', 'Puppies Play', 'Pangolin', 'Patrick Hand SC', 'Andika', 'Amatic SC', 'Baloo 2', 'Lemonada', 'Coiny'] },
  serif: { name: 'Có chân – Sang trọng', list: ['Playfair Display', 'Playfair Display SC', 'Cormorant Garamond', 'Cormorant', 'Cormorant Infant', 'Lora', 'Prata', 'Fraunces', 'Old Standard TT', 'Spectral', 'Crimson Pro', 'EB Garamond', 'Literata', 'Yeseva One', 'Philosopher', 'Alegreya', 'Arima', 'Noticia Text', 'Taviraj', 'Trirong', 'Noto Serif Display', 'Noto Serif', 'Cormorant SC', 'Cormorant Upright', 'Gentium Book Plus', 'Petrona', 'Roboto Serif', 'Source Serif 4', 'Spectral SC', 'Vollkorn', 'Vollkorn SC', 'Tinos', 'Hepta Slab', 'Alegreya SC', 'Playfair', 'Hahmlet', 'Brygada 1918', 'Bitter', 'Merriweather', 'Gelasio', 'Newsreader', 'Maitree', 'Pridi', 'Roboto Slab', 'Ysabeau', 'Ysabeau Infant'] },
  sans: { name: 'Hiện đại – Tối giản', list: ['Be Vietnam Pro', 'Montserrat', 'Quicksand', 'Josefin Sans', 'Raleway', 'Lexend', 'Inter', 'Mulish', 'Manrope', 'Comfortaa', 'Nunito', 'Nunito Sans', 'Questrial', 'Bellota Text', 'Sarabun', 'Niramit', 'Krub', 'KoHo', 'Kodchasan', 'Bai Jamjuree', 'Mitr', 'Prompt', 'Kanit', 'Thasadith', 'Dosis', 'Exo 2', 'Work Sans', 'Space Grotesk', 'Inter Tight', 'Open Sans', 'Roboto', 'Noto Sans', 'Oswald', 'Encode Sans', 'Barlow', 'Asap', 'Play', 'Yanone Kaffeesatz', 'Alegreya Sans SC', 'Bricolage Grotesque', 'Onest', 'Afacad'] },
  display: { name: 'Trang trí – Độc đáo', list: ['Gideon Roman', 'Luxurious Roman', 'Grenze', 'Grenze Gotisch', 'Texturina', 'Cormorant Unicase', 'Sansita Swashed', 'Montserrat Alternates', 'Chonburi', 'Pattaya', 'Srisakdi', 'Fahkwang', 'Paytone One', 'Phudu', 'Bellota', 'Chakra Petch', 'Tektur', 'Tourney', 'Big Shoulders Inline Display'] },
};
const fontCat = f => Object.keys(FONTS).find(k => FONTS[k].list.includes(f));
const nameStack = f => LOCAL_FONTS[f] ? `'${f} · tên', ${fontStack(f)}` : fontStack(f);
const fontStack = f => `'${f}', ${({ vscript: 'cursive', vhand: 'cursive', vserif: 'serif', script: 'cursive', hand: 'cursive', serif: 'serif', sans: 'sans-serif', display: 'serif' })[fontCat(f)] || 'serif'}`;
const fontHref = (fams, text) => 'https://fonts.googleapis.com/css2?' + fams.map(f => 'family=' + encodeURIComponent(f).replace(/%20/g, '+')).join('&') + (text ? '&text=' + encodeURIComponent(text) : '') + '&display=swap';
const _localDone = new Set();
function loadLocalFont(f) {
  if (_localDone.has(f)) return; _localDone.add(f);
  const st = document.createElement('style');
  const [file, asc, desc, sa] = LOCAL_FONTS[f], url = `url('assets/fonts/${file}.woff2') format('woff2')`;
  // 1) bản thường: giữ nguyên số đo gốc (dùng cho tiêu đề, ngày tháng, con số)
  // 2) bản "· tên": khai báo đúng chiều cao nét chữ kể cả dấu + cân lại cỡ → tên cô dâu chú rể không đè dòng trên/dưới
  st.textContent = `@font-face{font-family:'${f}';src:${url};font-display:swap}
@font-face{font-family:'${f} · tên';src:${url};font-display:swap;ascent-override:${asc}%;descent-override:${desc}%;line-gap-override:0%;size-adjust:${sa}%}`;
  document.head.appendChild(st);
}
function loadFonts(fams, text) {
  fams = [...new Set(fams.filter(Boolean))];
  fams.filter(f => LOCAL_FONTS[f]).forEach(loadLocalFont);
  fams = fams.filter(f => !LOCAL_FONTS[f]); if (!fams.length) return;
  for (let i = 0; i < fams.length; i += 12) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = fontHref(fams.slice(i, i + 12), text); document.head.appendChild(l);
  }
}

/* ---- Hiệu ứng chuyển động tuỳ chọn (kiểu Canva) ---- */
// [tên, cấp độ (el = cả khối, w = từng từ, c = từng ký tự), keyframes]
const TEXT_ANIMS = {
  auto: ['Theo mẫu', ''], none: ['Không chuyển động', ''],
  fade: ['Hiện dần', 'el', 'ta-fade'], rise: ['Trồi lên', 'el', 'ta-rise'], pan: ['Lướt ngang', 'el', 'ta-pan'], drop: ['Rơi xuống', 'el', 'ta-drop'],
  pop: ['Bật nảy', 'el', 'ta-pop'], zoom: ['Phóng to', 'el', 'ta-zoom'], blur: ['Lấy nét', 'el', 'ta-blur'], wipe: ['Quét chữ', 'el', 'ta-wipe'],
  reveal: ['Hé lộ', 'el', 'ta-reveal'], merge: ['Hợp nhất', 'el', 'ta-merge'], flicker: ['Neon chớp', 'el', 'ta-flicker'], skew: ['Nghiêng lướt', 'el', 'ta-skew'],
  glow: ['Toả sáng', 'el', 'ta-glow'], breathe: ['Nhịp thở (lặp)', 'el', 'ta-breathe'],
  ascend: ['Bay lên từng từ', 'w', 'tw-ascend'], bounce: ['Nảy từng từ', 'w', 'tw-bounce'], flipw: ['Lật từng từ', 'w', 'tw-flip'],
  type: ['Đánh máy', 'c', 'tc-type'], wave: ['Sóng chữ', 'c', 'tc-wave'], tumble: ['Lộn nhào', 'c', 'tc-tumble'], spark: ['Lấp lánh', 'c', 'tc-spark'], fall: ['Rơi từng chữ', 'c', 'tc-fall'],
};
const BLOCK_ANIMS = {
  auto: ['Theo mẫu', ''], none: ['Không chuyển động', ''],
  fade: ['Hiện dần', 'ba-fade'], rise: ['Trồi lên', 'ba-rise'], zoom: ['Phóng to', 'ba-zoom'], zoomout: ['Thu vào', 'ba-zoomout'],
  pop: ['Bật nảy', 'ba-pop'], flip: ['Lật 3D', 'ba-flip'], tilt: ['Xoay nghiêng 3D', 'ba-tilt'], swing: ['Đung đưa', 'ba-swing'],
  slide: ['Trượt so le', 'ba-slide'], drop: ['Rơi & nảy', 'ba-drop'], rotate: ['Xoay vào', 'ba-rotate'], unfold: ['Mở cuộn', 'ba-unfold'],
  curtain: ['Mở rèm', 'ba-curtain'], blur: ['Lấy nét', 'ba-blur'], float: ['Lơ lửng (lặp)', 'ba-float'],
};

/* ---- Ảnh mẫu (Unsplash – miễn phí bản quyền) ---- */
const DEMO = {
  covers: [1, 2, 3, 4, 5, 6].map(i => `assets/demo/cover${i}.jpg`),
  groom: 'assets/demo/groom.jpg', bride: 'assets/demo/bride.jpg',
  gallery: [1, 2, 3, 4, 5, 6, 7, 8].map(i => `assets/demo/g${i}.jpg`),
};

/* ---- Kiểu thiệp theo bên mời ---- */
const HOSTS = {
  bride: { label: 'Nhà gái', sub: 'Lễ Vu Quy', ceremony: 'Lễ Vu Quy', first: 'bride' },
  groom: { label: 'Nhà trai', sub: 'Lễ Tân Hôn', ceremony: 'Lễ Tân Hôn', first: 'groom' },
  joint: { label: 'Làm chung', sub: 'Lễ Thành Hôn', ceremony: 'Lễ Thành Hôn', first: 'groom' },
  baohy: { label: 'Báo hỷ', sub: 'Tiệc Báo Hỷ', ceremony: 'Tiệc Báo Hỷ', first: 'groom' },
};
const RANKS_M = ['Trưởng nam', 'Thứ nam', 'Út nam', 'Quý nam', 'Con trai'];
const RANKS_F = ['Trưởng nữ', 'Thứ nữ', 'Út nữ', 'Ái nữ', 'Con gái'];
const EV = {
  vuquy: { title: 'Lễ Vu Quy', date: '2026-12-26', time: '08:00', place: 'Tư gia nhà gái', address: '25 Bạch Đằng, Hải Châu, Đà Nẵng' },
  tanhon: { title: 'Lễ Tân Hôn', date: '2026-12-27', time: '09:00', place: 'Tư gia nhà trai', address: '12 Kim Mã, Ba Đình, Hà Nội' },
  thanhhon: { title: 'Lễ Thành Hôn', date: '2026-12-27', time: '09:00', place: 'Tư gia nhà trai', address: '12 Kim Mã, Ba Đình, Hà Nội' },
  tiec: { title: 'Tiệc Cưới', date: '2026-12-27', welcome: '17:30', time: '18:00', place: 'Trung tâm tiệc cưới Hoa Sen – Sảnh Lotus', address: '108 Láng Hạ, Đống Đa, Hà Nội', map: true },
  baohy: { title: 'Tiệc Báo Hỷ', date: '2026-12-27', welcome: '17:30', time: '18:00', place: 'Nhà hàng Hoa Sen', address: '108 Láng Hạ, Đống Đa, Hà Nội', map: true },
};
const HOST_EVENTS = {
  bride: () => [EV.vuquy, { ...EV.tiec, date: '2026-12-26', place: 'Nhà hàng Biển Xanh', address: '30 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng' }],
  groom: () => [EV.tanhon, EV.tiec],
  joint: () => [EV.vuquy, EV.thanhhon, EV.tiec],
  baohy: () => [EV.baohy],
};

/* ---- Dữ liệu mẫu ---- */
const SAMPLE = {
  theme: 'toancanh',
  palette: '',
  custom: { accent: '#800020', dark: false },
  intro: '',
  fonts: { names: '', title: '', body: '' },
  host: 'joint',
  groom: { name: 'Nguyễn Minh Khang', nick: 'Minh Khang', rank: 'Trưởng nam', father: 'Nguyễn Văn Hùng', mother: 'Trần Thị Lan', address: 'Ba Đình, Hà Nội' },
  bride: { name: 'Lê Thảo Vy', nick: 'Thảo Vy', rank: 'Út nữ', father: 'Lê Quang Thành', mother: 'Phạm Thu Hà', address: 'Hải Châu, Đà Nẵng' },
  events: JSON.parse(JSON.stringify([EV.vuquy, EV.thanhhon, EV.tiec])),
  invite: 'Trân trọng kính mời bạn tới dự bữa tiệc chung vui cùng gia đình chúng tôi. Sự hiện diện của bạn là niềm vinh hạnh lớn lao!',
  quote: 'Gặp nhau là duyên, ở lại cùng nhau là chọn lựa. Và chúng mình đã chọn nhau – cho hôm nay và mãi về sau.',
  schedule: [
    { time: '17:30', label: 'Đón khách' }, { time: '18:00', label: 'Khai tiệc' }, { time: '18:30', label: 'Nghi thức cưới' },
    { time: '19:00', label: 'Cắt bánh & nâng ly' }, { time: '21:00', label: 'Kết thúc tiệc' },
  ],
  dress: { colors: ['#1f2a22', '#d9b77c', '#7d1f2a', '#efe3cf'], note: 'Rất mong bạn chọn trang phục theo tông màu này nhé!' },
  story: [
    { date: '2019', title: 'Lần đầu gặp gỡ', text: 'Một buổi chiều mưa ở quán cà phê nhỏ trên phố Trần Phú.' },
    { date: '2022', title: 'Chính thức bên nhau', text: 'Sau ba năm làm bạn, anh lấy hết can đảm để nói lời thương.' },
    { date: '2026', title: 'Lời cầu hôn', text: 'Trên bãi biển Mỹ Khê lúc bình minh, em đã nói "Đồng ý".' },
  ],
  photos: { cover: DEMO.covers[0], groom: DEMO.groom, bride: DEMO.bride, gallery: DEMO.gallery.slice(0, 6) },
  music: '',
  musicFrom: '',
  musicTo: '',
  gift: { show: true, groom: { bank: '970436', acc: '', name: '' }, bride: { bank: '970407', acc: '', name: '' } },
  rsvp: { show: true, auto: true, zalo: '', form: '' },
  closing: 'Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi!',
};
// "1:30" → 90 giây
const toSec = t => { t = String(t || '').trim(); if (!t) return 0; const p = t.split(':').map(Number); return p.some(isNaN) ? 0 : p.reduce((a, v) => a * 60 + v, 0); };
// chuyển link chia sẻ thành link trực tiếp
function directImage(u) {
  u = String(u || '').trim(); const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
  if (m) return `https://lh3.googleusercontent.com/d/${m[1]}=w1600`;
  if (/dropbox\.com/.test(u)) return u.replace(/[?&]dl=0/, '').replace(/(\?|$)/, m => (u.includes('?') ? '&' : '?') + 'raw=1').replace('?&', '?');
  return u;
}
const isAudioLink = u => /\.(mp3|m4a|aac|wav|ogg)(\?|#|$)/i.test(u || '') || /drive\.google\.com|drive\.usercontent|dropbox\.com|dropboxusercontent/i.test(u || '');
function directAudio(u) {
  u = String(u || '').trim(); const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
  if (m) return `https://drive.usercontent.google.com/download?id=${m[1]}&export=download&confirm=t`;
  if (/dropbox\.com/.test(u)) return u.replace(/dl=0/, 'raw=1').replace(/www\.dropbox\.com/, 'dl.dropboxusercontent.com');
  return nhacNhe(u);
}
function nhacNhe(u) { return String(u || ''); } // nhạc thư viện dùng file .mp3 (đã nén 96kbps, phát được trên mọi máy)
const BRAND = { name: 'In Ấn Tấn Nguyễn', slogan: 'Mỗi chiếc thiệp, là một câu chuyện' };

/* ===== Đưa tấm thiệp bay vào CHÍNH GIỮA màn hình rồi phóng to =====
   Đo vị trí thật của thiệp lúc đó (không đoán theo %), nên trên mọi điện thoại thiệp đều nằm giữa. */
function flyCenter(el, opt) {
  if (!el || !el.animate) return null; opt = opt || {};
  const r = el.getBoundingClientRect(); if (!r.width) return null;
  const cs = getComputedStyle(el), m = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform);
  const par = el.parentElement, pr = par.getBoundingClientRect(), k = par.offsetWidth ? pr.width / par.offsetWidth : 1;
  const vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight;
  const sc = Math.hypot(m.a, m.b) || 1, w0 = r.width / sc, h0 = r.height / sc;
  const S = Math.min((opt.w || .84) * vw / w0, (opt.h || .6) * vh / h0, opt.max || 1.8);
  const dx = (vw / 2 - (r.left + r.width / 2)) / k, dy = (vh / 2 - (r.top + r.height / 2)) / k;
  return el.animate([{ transform: m.toString(), zIndex: 6, easing: 'cubic-bezier(.3,.7,.3,1)' },
    { transform: `translate(${m.m41 + dx}px,${m.m42 + dy}px) scale(${S * .94})`, zIndex: 6, offset: .7, easing: 'ease-in-out' },
    { transform: `translate(${m.m41 + dx}px,${m.m42 + dy}px) scale(${S})`, zIndex: 6 }],
    { duration: opt.dur || 1500, fill: 'forwards' });
}
function flyLater(root) { (root || document).querySelectorAll('[data-fly]').forEach(el => setTimeout(() => flyCenter(el), +el.dataset.fly || 1500)); }
