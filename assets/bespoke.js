/* =====================================================================
   3 MẪU SANG TRỌNG DỰNG RIÊNG (bố cục đặc biệt, không dùng khung chung)
   x-hyngoc  : Song Hỷ Ngọc Trai   x-monodo : Monogram Đỏ Đen   x-phongbi : Phong Bì Thiên Thanh
   Mọi màu lấy từ bảng màu khách chọn → đổi màu là cả thiệp đổi theo.
   ===================================================================== */
const bxHex = h => { h = String(h || '#800020').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) || 0); };
const bxMix = (a, b, t) => { const A = bxHex(a), B = bxHex(b); return '#' + A.map((v, i) => Math.round(v * (1 - t) + B[i] * t).toString(16).padStart(2, '0')).join(''); };
const bxLum = h => { const [r, g, b] = bxHex(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const bxRGB = h => bxHex(h).join(',');
let bxTimer = null;

/* ---------- hình vẽ ---------- */
// chữ Song Hỷ dựng bằng khối (không phụ thuộc font máy khách)
const HY_PATH = (() => {
  const r = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
  const box = (x, y, w, h, t) => `M${x} ${y}h${w}v${h}h${-w}zM${x + t} ${y + t}v${h - 2 * t}h${w - 2 * t}v${-(h - 2 * t)}z`;
  const one = ox => [r(ox + 20, 4, 6, 18), r(ox + 10, 15, 26, 6), box(ox + 9, 26, 28, 19, 6), r(ox + 13, 49, 5, 7), r(ox + 28, 49, 5, 7), box(ox + 9, 66, 28, 26, 6)].join('');
  return one(2) + one(52) + r(4, 4, 92, 6) + r(1, 56, 98, 6);
})();
const hySVG = (id, fill, depth, stroke) => `<svg viewBox="-2 -2 106 100" class="hy-svg" aria-label="Song Hỷ">
  <defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d6"/><stop offset=".35" stop-color="#f3d58e"/><stop offset=".6" stop-color="#d7a94f"/><stop offset="1" stop-color="#fbe7b0"/></linearGradient></defs>
  ${depth ? [...Array(depth)].map((_, i) => `<path d="${HY_PATH}" fill-rule="evenodd" fill="${i < depth - 2 ? '#7a5a22' : '#a37a33'}" transform="translate(${(depth - i) * .55} ${(depth - i) * .8})"/>`).join('') : ''}
  <path d="${HY_PATH}" fill-rule="evenodd" fill="${fill || `url(#g${id})`}" ${stroke ? `stroke="${stroke}" stroke-width=".6"` : ''}/></svg>`;
// nhánh hoa nét mảnh
const sprigSVG = col => `<svg viewBox="0 0 120 160" fill="none" stroke="${col}" stroke-width="1.1" stroke-linecap="round">
  <path d="M10 155C30 120 40 95 62 70S95 25 112 6"/><path d="M38 108c-14-2-22 4-26 12 10 2 20-2 26-12zM55 84c4-13 0-22-8-27-3 10 0 20 8 27zM72 58c13 0 20-6 23-15-11-1-19 4-23 15zM86 36c-2-12-9-18-18-19 1 10 7 17 18 19z"/>
  ${[[24, 132], [48, 96], [80, 50], [104, 16]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 37})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="3.4" ry="6" transform="rotate(${a})"/>`).join('')}<circle r="1.8"/></g>`).join('')}
  ${[[30, 122], [66, 66], [96, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</svg>`;
// hoa môn (anthurium) cho mẫu phong bì
// hoa môn trong suốt (gân toả, nhụy hạt) – vẽ bằng mã nên đổi màu theo bảng màu
const callaSVG = (a, b) => {
  const dk = bxMix(a, '#06222e', .55), id = 'cl' + Math.random().toString(36).slice(2, 7);
  const sp = 'M0 0C-30 30-82 42-98 10C-112-30-92-82-52-106C-26-121-2-124 20-141C25-135 19-128 23-124C57-110 88-80 90-40C92 2 62 31 31 25C16 22 6 10 0 0Z';
  const edge = [[-98, 10], [-104, -22], [-92, -62], [-68, -96], [-40, -114], [-12, -124], [20, -138], [50, -112], [76, -86], [90, -46], [86, -8], [62, 20], [32, 25]];
  const veins = edge.map(([x, y]) => `M0 0Q${(x * .45 - y * .18).toFixed(1)} ${(y * .45 + x * .18).toFixed(1)} ${x * .96} ${y * .96}`).join('');
  const flower = (tx, ty, rot, sc, spRot) => `<g transform="translate(${tx} ${ty}) rotate(${rot}) scale(${sc})">
    <path d="${sp}" fill="url(#${id}g)" stroke="${a}" stroke-width="1.3" stroke-opacity=".75"/><path d="${veins}" fill="none" stroke="${a}" stroke-width=".7" stroke-opacity=".5"/>
    <g transform="rotate(${spRot})"><rect x="-7" y="-78" width="14" height="80" rx="7" fill="${dk}"/><rect x="-7" y="-78" width="14" height="80" rx="7" fill="url(#${id}d)"/></g></g>`;
  return `<svg viewBox="0 0 300 520" fill="none"><defs>
    <radialGradient id="${id}g" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="${b}" stop-opacity=".7"/><stop offset="1" stop-color="${a}" stop-opacity=".55"/></radialGradient>
    <pattern id="${id}d" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" fill-opacity=".22"/></pattern>
    <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="${a}" stop-opacity=".45"/></linearGradient></defs>
    <path d="M150 515C128 450 182 400 140 330S110 230 118 172" stroke="${dk}" stroke-width="5" stroke-linecap="round"/>
    <path d="M140 515C170 440 120 400 150 340S190 300 186 286" stroke="${dk}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M122 400C96 368 88 330 70 300C100 318 128 350 132 392Z" fill="url(#${id}l)" stroke="${a}" stroke-width=".9" stroke-opacity=".6"/>
    <path d="M136 330C146 290 168 262 190 240C182 272 164 300 140 334Z" fill="url(#${id}l)" stroke="${a}" stroke-width=".9" stroke-opacity=".6"/>
    <g class="cl-f" style="transform-origin:118px 172px">${flower(118, 172, -8, .98, 2)}</g>
    <g class="cl-f2" style="transform-origin:186px 286px">${flower(186, 286, 78, .78, -78)}</g></svg>`;
};
const pinSVG = c => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${c}" stroke-width="1.5"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></svg>`;
const houseSVG = c => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"><path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/><path d="M12 13.2c-.9-1-2.4-.4-2-.9.3-1 1.6-1 2 0 .4-1 1.7-1 2 0 .4.5-1.1-.1-2 .9z" fill="${c}"/></svg>`;
const navSVG = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 3L3 10.5l7.5 3L14 21z"/></svg>`;
const calSVG = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`;
// bản đồ minh hoạ (không cần mạng)
const mapSVG = (place, road, pin, txt, bg) => `<svg viewBox="0 0 300 200" class="bx-mapsvg"><rect width="300" height="200" rx="14" fill="${bg}"/>
  <path d="M-10 70L310 52" stroke="${road}" stroke-width="7" stroke-dasharray="${bg === 'none' ? '' : ''}"/><path d="M-10 142H310" stroke="${road}" stroke-width="6"/><path d="M78 -10V210M232 -10V210" stroke="${road}" stroke-width="6"/>
  <path d="M-10 142H310" stroke="${bg}" stroke-width="1" stroke-dasharray="6 6" opacity=".7"/>
  <g transform="translate(150 66)"><path d="M0 26S-16 10-16 0a16 16 0 0132 0C16 10 0 26 0 26z" fill="${pin}"/><circle r="6" fill="${bg === 'none' ? '#fff' : bg}"/></g>
  <rect x="96" y="96" width="108" height="34" rx="6" fill="${bg}" stroke="${pin}" stroke-width="1"/><text x="150" y="112" text-anchor="middle" font-size="10.5" fill="${txt}" font-family="Cormorant Garamond,serif">${esc((place || 'Địa điểm').slice(0, 26))}</text>
  <text x="270" y="40" font-size="9" fill="${txt}" text-anchor="middle">B</text><path d="M270 64V46m-4 5l4-5 4 5" stroke="${txt}" fill="none"/></svg>`;

// nhánh hoa mai vàng: cánh có khía, tô vàng kim chuyển sắc, nhị hoa, nụ, lá
const BR_PETAL = 'M0 0C-7.5-3-10-11.5-5.6-16C-3.4-18-1.2-16.4 0-14.2C1.2-16.4 3.4-18 5.6-16C10-11.5 7.5-3 0 0Z';
const brBloom = (x, y, s, r, id) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  ${[0, 72, 144, 216, 288].map(a => `<path d="${BR_PETAL}" transform="rotate(${a})" fill="url(#${id}p)" stroke="#fff6dc" stroke-opacity=".55" stroke-width=".5"/>`).join('')}
  ${[...Array(9)].map((_, i) => { const a = i * 40 * Math.PI / 180, L = 6.5 + (i % 2) * 1.6; return `<path d="M0 0L${(Math.sin(a) * L).toFixed(1)} ${(-Math.cos(a) * L).toFixed(1)}" stroke="#7a4a12" stroke-width=".45"/><circle cx="${(Math.sin(a) * L).toFixed(1)}" cy="${(-Math.cos(a) * L).toFixed(1)}" r=".9" fill="#fff1c0"/>`; }).join('')}
  <circle r="2.3" fill="url(#${id}c)"/></g>`;
const brBud = (x, y, r, id) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0C-3.4-3-3.6-8.5 0-11C3.6-8.5 3.4-3 0 0Z" fill="url(#${id}p)" stroke="#fff6dc" stroke-opacity=".5" stroke-width=".4"/><path d="M-2.2-1.2L0 1 2.2-1.2" stroke="#6d7a3a" stroke-width="1"/></g>`;
const brLeaf = (x, y, r, id) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C4-4 12-5 18-2C12 2 4 3 0 0Z" fill="url(#${id}l)" opacity=".85"/>`;
const branchSVG = () => {
  const id = 'br' + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 200 140" fill="none"><defs>
    <radialGradient id="${id}p" cx=".5" cy=".9" r="1"><stop offset="0" stop-color="#fff7da"/><stop offset=".45" stop-color="#f3d68f"/><stop offset=".85" stop-color="#d6a650"/><stop offset="1" stop-color="#b9852f"/></radialGradient>
    <radialGradient id="${id}c"><stop offset="0" stop-color="#fff2c4"/><stop offset="1" stop-color="#a86d1c"/></radialGradient>
    <linearGradient id="${id}b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8a5a24" stop-opacity="0"/><stop offset=".25" stop-color="#9c6b2e"/><stop offset="1" stop-color="#d8b26a"/></linearGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa65a"/><stop offset="1" stop-color="#d9d29a"/></linearGradient></defs>
    <path d="M-6 138C30 118 52 96 80 76S140 34 196 6" stroke="url(#${id}b)" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M80 76C92 88 108 92 126 90" stroke="url(#${id}b)" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M118 48C120 34 130 24 144 20" stroke="url(#${id}b)" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M44 104C40 94 42 84 50 76" stroke="url(#${id}b)" stroke-width="1.4" stroke-linecap="round"/>
    ${brLeaf(60, 92, -40, id)}${brLeaf(104, 60, -70, id)}${brLeaf(150, 30, -20, id)}${brLeaf(122, 89, 10, id)}
    ${brBloom(80, 74, 1.25, 10, id)}${brBloom(128, 88, .95, -20, id)}${brBloom(146, 19, 1, 25, id)}${brBloom(50, 74, .8, -15, id)}${brBloom(184, 10, .7, 40, id)}
    ${brBud(102, 56, 30, id)}${brBud(30, 116, -50, id)}${brBud(166, 26, 60, id)}${brBud(112, 92, 100, id)}</svg>`;
};
// đặt nhánh hoa ở góc/khoảng trống giữa các phần (không đè chữ)
const bxBr = pos => `<div class="bx-br deco ${pos}">${branchSVG()}</div>`;

// hoa văn vàng cân đối (đặt dưới tiêu đề)
const flourishSVG = () => `<svg class="bx-flo" viewBox="0 0 220 26" fill="none" stroke="currentColor" stroke-linecap="round">
  <path d="M110 4l7 9-7 9-7-9z" stroke-width="1"/><circle cx="110" cy="13" r="1.8" fill="currentColor" stroke="none"/>
  <g stroke-width=".9"><path d="M98 13C90 13 86 6 79 6s-9 7-4 9 7-3 3-5"/><path d="M98 13H18"/><path d="M60 13c-6 0-8 5-14 5"/><circle cx="14" cy="13" r="1.6" fill="currentColor" stroke="none"/></g>
  <g stroke-width=".9" transform="translate(220 0) scale(-1 1)"><path d="M98 13C90 13 86 6 79 6s-9 7-4 9 7-3 3-5"/><path d="M98 13H18"/><path d="M60 13c-6 0-8 5-14 5"/><circle cx="14" cy="13" r="1.6" fill="currentColor" stroke="none"/></g></svg>`;
const bxDust = n => `<div class="bx-dust">${[...Array(n)].map(() => `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;--z:${(Math.random() * 2.4 + 1.2).toFixed(1)}px;animation-delay:${(-Math.random() * 14).toFixed(1)}s,${(-Math.random() * 4).toFixed(1)}s;animation-duration:${(12 + Math.random() * 10).toFixed(1)}s,${(2.5 + Math.random() * 3).toFixed(1)}s"></i>`).join('')}</div>`;
const bxFrame = () => `<div class="bx-frame" aria-hidden="true"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i></div>`;
// khung viền: chỉ phủ dải mờ trên/dưới khi đã lướt (đầu trang không cần che)
addEventListener('scroll', e => { const f = document.querySelector('.bx-frame'); if (!f) return; const t = e.target && e.target.scrollTop !== undefined && e.target !== document ? e.target.scrollTop : scrollY; f.classList.toggle('sc', t > 30); }, { passive: true, capture: true });

/* ---------- dữ liệu dùng chung ---------- */
function bxInfo(d) {
  const host = HOSTS[d.host] ? d.host : 'joint', H = HOSTS[host], G = d.groom || {}, B = d.bride || {};
  const [first, second] = H.first === 'bride' ? [B, G] : [G, B];
  const evs = (d.events || []).filter(e => e && (e.title || e.date)), me = mainEvent(d), dp = me ? dateParts(me.date) : null;
  const fams = host === 'baohy' ? [] : (H.first === 'bride' ? [[B, 'Nhà gái'], [G, 'Nhà trai']] : [[G, 'Nhà trai'], [B, 'Nhà gái']]).filter(([p]) => p.father || p.mother);
  return { host, H, G, B, first, second, evs, me, dp, fams };
}
const bxPeriod = t => { const h = +(t || '0:0').split(':')[0]; return h < 11 ? 'Sáng' : h < 13 ? 'Trưa' : h < 18 ? 'Chiều' : 'Tối'; };
const bxTime = t => (t || '').split(':').map(x => x.padStart(2, '0')).join(' : ');
const bxMaps = e => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([e.place, e.address].filter(Boolean).join(', '));
const bxParty = e => /tiệc/i.test(e.title || '');
const bxGiven = p => { const n = (p.name || nick(p) || '').trim().split(/\s+/); return n.length > 1 ? n.slice(1).join(' ') : n[0] || ''; };
const bxSur = p => { const n = (p.name || '').trim().split(/\s+/); return n.length > 1 ? n[0] : ''; };
function bxCal(dt, heart) {
  const y = dt.getFullYear(), m = dt.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  let c = ''; for (let i = 0; i < first; i++) c += '<span></span>';
  for (let i = 1; i <= n; i++) c += `<span class="${i === dt.getDate() ? 'bxon' : ''}${(i + first) % 7 === 0 ? ' bxsu' : ''}">${i === dt.getDate() && heart ? `<svg class="bxhrt" viewBox="0 0 32 29"><path d="M16 28S2 19 2 9.5A7 7 0 0116 6a7 7 0 0114 3.5C30 19 16 28 16 28z"/></svg>` : ''}<b>${i}</b></span>`;
  return `<div class="bx-wk">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(w => `<i>${w}</i>`).join('')}</div><div class="bx-days">${c}</div>`;
}
const bxCD = cls => `<div class="bx-cd ${cls || ''}" id="bxcd">${['Ngày', 'Giờ', 'Phút', 'Giây'].map(l => `<div><b>--</b><small>${l}</small></div>`).join('')}</div>`;
function bxStartCD(me) {
  clearInterval(bxTimer); const el = document.getElementById('bxcd'); if (!el || !me) return;
  const dt = parseDate(me.date); if (!dt) return; const [hh, mi] = (me.time || '00:00').split(':').map(Number); dt.setHours(hh || 0, mi || 0);
  const tick = () => { let s = Math.max(0, Math.floor((dt - Date.now()) / 1000)); const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]; el.querySelectorAll('b').forEach((b, i) => b.textContent = String(v[i]).padStart(2, '0')); };
  tick(); bxTimer = setInterval(tick, 1000);
}
const bxMono = (a, b, cls) => `<div class="bx-mono ${cls || ''}"><span>${esc(a)}</span><i></i><span>${esc(b)}</span></div>`;

/* ---------- gắn chuyển động & mở thiệp ---------- */
/* ---------- nhạc nền cho 3 mẫu dựng riêng (file MP3 / thư viện Drive / YouTube) ---------- */
function bxMusic(d) {
  const none = { play() {} };
  if (!d.music || PREVIEW || THUMB || DEMO_MODE) return none;
  const yt = ytId(d.music), from = toSec(d.musicFrom), to = toSec(d.musicTo) > from ? toSec(d.musicTo) : 0;
  const mb = document.createElement('button'); mb.className = 'music bx-music'; mb.setAttribute('aria-label', 'Bật/tắt nhạc'); mb.innerHTML = ICON.music; document.body.appendChild(mb);
  let on = false; const setOn = v => { on = v; mb.classList.toggle('on', v); if (v) mb.classList.remove('pulse'); };
  if (!yt) {
    const a = document.createElement('audio'); a.src = directAudio(d.music); a.preload = 'auto'; a.setAttribute('playsinline', ''); document.body.appendChild(a);
    a.addEventListener('loadedmetadata', () => { if (a.currentTime < from) a.currentTime = from; }, { once: true });
    a.addEventListener('timeupdate', () => { if (to && a.currentTime >= to) a.currentTime = from; });
    a.addEventListener('ended', () => { a.currentTime = from; a.play(); });
    a.addEventListener('playing', () => setOn(true)); a.addEventListener('pause', () => setOn(false));
    const play = () => { if (a.readyState >= 1 && (a.currentTime < from || (to && a.currentTime >= to))) a.currentTime = from; a.play().catch(() => mb.classList.add('pulse')); };
    mb.onclick = () => on ? a.pause() : play();
    return { play };
  }
  // YouTube
  const IOS_INAPP = /iPhone|iPad|iPod/.test(navigator.userAgent) && /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|Messenger|MicroMessenger|TikTok|musical_ly/i.test(navigator.userAgent);
  const box = document.createElement('div'); box.id = 'ytwrap'; box.innerHTML = '<div id="bxyt"></div>'; document.body.appendChild(box);
  let p = null, ready = false, want = false, userStop = false;
  const make = () => {
    if (p) return;
    p = new YT.Player('bxyt', { width: 200, height: 200, videoId: yt, playerVars: { start: from, ...(to ? { end: to } : {}), controls: 0, playsinline: 1, rel: 0, ...(location.protocol.startsWith('http') ? { origin: location.origin } : {}) },
      events: { onReady: () => { ready = true; if (want) { p.seekTo(from, true); p.playVideo(); } },
        onStateChange: e => { if (e.data === 1) setOn(true); if (e.data === 2) { setOn(false); if (!userStop && want) setTimeout(() => { try { p.playVideo(); } catch (x) {} }, 400); } if (e.data === 0) { p.seekTo(from, true); p.playVideo(); } },
        onError: () => mb.classList.add('pulse') } });
  };
  const load = () => { if (window.YT && YT.Player) return make(); const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); make(); };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) { const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc); } };
  const tip = () => { mb.classList.add('pulse'); if (typeof toast === 'function') toast('🎵 Bấm ••• ở góc trên → "Mở bằng trình duyệt" để nghe nhạc', 6000); };
  if (!IOS_INAPP && location.protocol !== 'file:') load();
  const play = () => { if (IOS_INAPP) return tip(); want = true; userStop = false; if (ready) p.playVideo(); else load(); setTimeout(() => { if (!on) mb.classList.add('pulse'); }, 3500); };
  mb.onclick = () => { if (on) { userStop = true; want = false; p && p.pauseVideo(); } else play(); };
  return { play };
}
function bxWire(d, me, opts) {
  const M = bxMusic(d); opts = opts || {}; const _o = opts.onOpen; opts.onOpen = () => { M.play(); _o && _o(); };
  wrapNames();
  setupAnims(d);
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top).forEach((e, i) => {
    e.target.style.setProperty('--d', Math.min(i, 6) * 130 + 'ms'); if (document.body.classList.contains('pvq')) e.target.classList.add('seen'); e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
  bxStartCD(me);
  const scroll = () => bxAutoScroll(opts && opts.scroller);
  if (typeof swapBxIntro === 'function' && swapBxIntro(d, () => { if (opts.onOpen) opts.onOpen(); }, () => { if (DEMO_MODE) setTimeout(scroll, 600); })) return;
  const intro = document.getElementById('bxIntro');
  if (intro) {
    document.body.classList.add('locked');
    const open = () => { if (intro.classList.contains('open')) return; intro.classList.add('open'); if (typeof flyLater === 'function') flyLater(intro); document.body.classList.remove('locked'); setTimeout(() => intro.remove(), +(intro.dataset.hold || 1600)); if (opts && opts.onOpen) opts.onOpen(); if (DEMO_MODE) setTimeout(() => bxAutoScroll(opts && opts.scroller), Math.max(3000, +(intro.dataset.hold || 0))); };
    intro.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', open));
    if (DEMO_MODE) setTimeout(open, +(intro.dataset.demo || 3500));
  } else if (DEMO_MODE) setTimeout(() => bxAutoScroll(opts && opts.scroller), 3000);
}
function bxAutoScroll(sel) {
  const box = sel ? document.querySelector(sel) : null; let last = performance.now(), stop = false;
  const halt = () => { stop = true; }; ['touchstart', 'wheel', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, halt, { passive: true, once: true, capture: true }));
  const step = now => { if (stop) return; const dy = (now - last) * .08; last = now; if (box) box.scrollBy({ top: dy, behavior: 'instant' }); else scrollBy({ top: dy, behavior: 'instant' });
    const done = box ? box.scrollTop + box.clientHeight >= box.scrollHeight - 2 : innerHeight + scrollY >= document.body.scrollHeight - 2; if (!done) requestAnimationFrame(step); };
  requestAnimationFrame(t => { last = t; step(t); });
}
const bxPearls = list => list.map(([x, y, s, w]) => `<i class="pearl${w ? ' w' : ''}" style="left:${x};top:${y};--s:${s}px;animation-delay:${(-Math.random() * 6).toFixed(1)}s"></i>`).join('');
const bxSprigs = (col, list) => list.map(([x, y, w, r, f]) => `<div class="bx-sprig" style="left:${x};top:${y};width:${w}px;transform:rotate(${r}deg)${f ? ' scaleX(-1)' : ''}">${sprigSVG(col)}</div>`).join('');

/* =====================================================================
   1) SONG HỶ NGỌC TRAI
   ===================================================================== */
function bxHyNgoc(d, T, C) {
  const I = bxInfo(d), { G, B, first, second, evs, me, dp, fams, H } = I;
  const w = [C.accent, C.deco, C.paper].find(c => bxLum(c) < .42) || bxMix(C.accent, '#000000', .55);
  const S = document.body.style;
  S.setProperty('--w', w); S.setProperty('--wh', bxMix(w, '#ffffff', .14)); S.setProperty('--wd', bxMix(w, '#000000', .3)); S.setProperty('--w-rgb', bxRGB(w));
  S.setProperty('--cr', '#FFFEEA'); S.setProperty('--cr-s', 'rgba(255,254,234,.78)'); S.setProperty('--ln', 'rgba(255,254,234,.32)');
  loadFonts(['Cormorant Garamond', 'Playfair Display', 'Great Vibes']);
  const cr = '#FFFEEA', N1 = esc(nick(first)), N2 = esc(nick(second)), dd = dp ? `${dp.dd} . ${dp.mm} . ${dp.yy}` : '';
  const evCard = (e, i) => {
    const p = dateParts(e.date), party = bxParty(e);
    const wd = p ? p.wd.split(' ') : [];
    return `<div class="glw rv">${bxPearls(i % 2 ? [['86%', '4%', 74, 1], ['-7%', '70%', 40, 0]] : [['-8%', '52%', 58, 0], ['84%', '86%', 46, 1]])}<div class="gl a-ev">
      <span class="pill">Sự kiện ${String(i + 1).padStart(2, '0')}</span><h3 class="scr">${esc(e.title)}</h3>
      ${party ? `<p class="cap sm">Trân trọng kính mời quý khách</p><p class="soft">Đến dự buổi tiệc chung vui<br>cùng hai gia đình chúng tôi</p>` : `<p class="soft">${e.place ? 'Hôn lễ được cử hành tại ' + esc(e.place.toLowerCase()) : 'Hôn lễ được cử hành'}</p>`}
      ${p ? `<div class="a-dt"><div><small>${esc(wd[0] || '')}</small><b>${esc(wd.slice(1).join(' ') || '')}</b></div><strong>${p.dd}</strong><div><small>Tháng ${p.mm}</small><b>${p.yy}</b></div></div>` : ''}
      ${e.time ? `<p class="a-tm">${bxTime(e.time)}<small>${bxPeriod(e.time)}</small></p>` : ''}
      ${p ? `<p class="lun">Nhằm ${lunarText(e.date).replace(/^\(?(Tức|Ngày)\s*ngày|^\(?Tức|^Ngày/i, 'ngày').replace(/\)$/, '')}</p>` : ''}
      ${e.welcome ? `<p class="soft sm2">Đón khách ${esc(e.welcome)} · ${party ? 'Khai tiệc' : 'Làm lễ'} ${esc(e.time || '')}</p>` : ''}
      <div class="dash"></div>${pinSVG(cr)}<p class="cap pl">${esc(e.place || '')}</p><p class="soft">${esc(e.address || '')}</p>
      <div class="btns"><a class="bo" target="_blank" rel="noopener" href="${bxMaps(e)}">${navSVG}Chỉ đường</a>${p ? `<a class="bf" target="_blank" rel="noopener" href="${gcalLink(e, d)}">${calSVG}Thêm vào lịch</a>` : ''}</div></div></div>`;
  };
  const famCol = ([p, lab]) => `<div class="a-fc">${houseSVG(cr)}<p class="cap sm">${lab}</p>${p.father ? `<p class="pn"><i>Ông</i> ${esc(p.father.toUpperCase())}</p>` : ''}${p.mother ? `<p class="pn"><i>Bà</i> ${esc(p.mother.toUpperCase())}</p>` : ''}${p.address ? `<p class="soft sm2">${esc(p.address)}</p>` : ''}</div>`;
  const mapEv = evs.find(e => e.map) || evs[evs.length - 1] || me;
  const cover = directImage((d.photos || {}).cover || '');
  const tl = evs.slice(0, 4);
  const intro = PREVIEW && !THUMB ? '' : `<div class="bx-intro a-in" id="bxIntro"><div class="a-frame"></div>
    <p class="cap a-top">${GUEST ? 'Thân gửi ' + esc(GUEST) : 'Thiệp mừng cưới'}</p><div class="a-ring"></div>
    <button class="a-orb" data-open aria-label="Mở thiệp">${hySVG('i', '', 9)}</button>
    <p class="cap a-tap">Chạm vào chữ Hỷ để mở thiệp</p><i class="a-tl"></i>
    <p class="scr a-nm">${N1} &amp; ${N2}</p><p class="cap a-dd">${dd}</p></div>`;
  $('#app').innerHTML = `${intro}${bxFrame()}<main class="bxa">${bxDust(46)}
    <section class="a-s1">${bxPearls([['80%', '10%', 92, 1], ['-4%', '44%', 46, 0], ['90%', '93%', 24, 0]])}
      ${bxMono(ini(first), ini(second), 'rv')}<h2 class="scr big rv">Hai Gia Đình</h2><div class="hdiv rv">${flourishSVG()}</div>
      ${fams.length ? `<div class="glw rv">${bxPearls([['-7%', '62%', 48, 0], ['86%', '-12%', 64, 1]])}<div class="gl a-fam${fams.length === 1 ? ' one' : ''}">${fams.map(famCol).join('<span class="a-vl">♥</span>')}</div></div>` : ''}
      <p class="cap a-ann rv">Trân trọng báo tin<br>${esc(H.ceremony)} của con chúng tôi</p>
      <p class="scr a-name rv">${esc(first.name || nick(first))}</p>${first.rank ? `<p class="cap sm rv">${esc(first.rank)}</p>` : ''}
      <p class="scr a-amp rv">&amp;</p><p class="scr a-name rv">${esc(second.name || nick(second))}</p>${second.rank ? `<p class="cap sm rv">${esc(second.rank)}</p>` : ''}</section>
    <section class="a-s2">${bxPearls([['84%', '14%', 70, 1], ['-5%', '62%', 44, 0]])}<h2 class="scr big rv">Hạnh Phúc Bên Nhau</h2><div class="hdiv sm rv">${flourishSVG()}</div><p class="cap rv">Our wedding</p>
      <div class="a-arch rv"><div class="in">${cover ? `<img src="${esc(cover)}" alt="">` : `<div class="ph">${esc(ini(first))} &amp; ${esc(ini(second))}</div>`}</div></div><p class="cap rv">${dd}</p></section>
    ${tl.length ? `<section class="a-s3"><h2 class="scr big rv">Ngày Chung Đôi</h2><div class="hdiv sm rv">${flourishSVG()}</div><p class="cap rv">Lịch trình ngày cưới</p>
      <div class="a-tl rv">${tl.map(e => `<div><i></i><b>${esc(e.time || '')}</b><small>${esc(e.title || '')}</small></div>`).join('')}</div>
      ${evs.map(evCard).join('')}</section>` : ''}
    ${me && dp ? `<section class="a-s4"><h2 class="scr big rv">Save the Date</h2><div class="hdiv sm rv">${flourishSVG()}</div><p class="cap rv">Hẹn gặp quý khách</p>
      <div class="glw rv">${bxPearls([['84%', '-8%', 70, 1], ['-7%', '76%', 46, 0]])}<div class="gl a-cal"><p class="a-mh"><span class="cap">Tháng ${dp.mm}</span><b>${dp.yy}</b></p>${bxCal(dp.d, true)}</div></div>
      ${bxCD('a-cdw rv')}<p class="soft it rv">cho đến ngày hạnh phúc của chúng tôi</p></section>` : ''}
    ${mapEv ? `<section class="a-s5"><h2 class="scr big rv">Đường Đến Tiệc</h2><div class="hdiv sm rv">${flourishSVG()}</div><p class="cap rv">Sơ đồ địa điểm tổ chức</p>
      <div class="glw rv">${bxPearls([['86%', '0%', 60, 0], ['-10%', '58%', 84, 1]])}<div class="gl a-map"><div class="mp">${!THUMB && !DEMO_MODE && (mapEv.place || mapEv.address) ? `<iframe loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent([mapEv.place, mapEv.address].filter(Boolean).join(', '))}&z=15&output=embed" title="Bản đồ"></iframe>` : mapSVG(mapEv.place, 'rgba(255,254,234,.3)', cr, cr, 'none')}</div>
      ${pinSVG(cr)}<p class="cap pl">${esc(mapEv.place || '')}</p><p class="soft">${esc(mapEv.address || '')}</p><div class="btns"><a class="bf" target="_blank" rel="noopener" href="${bxMaps(mapEv)}">${navSVG}Mở Google Maps</a></div></div></div></section>` : ''}
    <section class="a-s6"><div class="hdiv rv">${flourishSVG()}</div>${bxMono(ini(first), ini(second), 'rv')}<p class="cap rv">Trân trọng kính mời</p><div class="hdiv sm rv">${flourishSVG()}</div>
      <p class="scr a-guest rv">${GUEST ? esc(GUEST) : 'Quý khách'}</p>${d.invite ? `<p class="soft it rv">${nl(d.invite)}</p>` : ''}
      <p class="scr a-end rv">${N1} &amp; ${N2}</p><p class="cap rv">${dd}</p></section></main>`;
  bxWire(d, me);
}

/* =====================================================================
   2) MONOGRAM ĐỎ ĐEN
   ===================================================================== */
function bxMonoDo(d, T, C) {
  const I = bxInfo(d), { first, second, evs, me, dp, fams, H } = I;
  const w = [C.accent, C.deco, C.paper].find(c => bxLum(c) < .42) || bxMix(C.accent, '#000000', .55);
  const S = document.body.style;
  S.setProperty('--w', w); S.setProperty('--wh', bxMix(w, '#ffffff', .1)); S.setProperty('--wd', bxMix(w, '#000000', .35));
  S.setProperty('--k', bxMix(w, '#0e0e0f', .93)); S.setProperty('--k2', bxMix(w, '#18181a', .9));
  S.setProperty('--cr', '#f4e6c8'); S.setProperty('--cr-s', 'rgba(244,230,200,.72)'); S.setProperty('--ln', 'rgba(244,230,200,.28)');
  loadFonts(['Cormorant Garamond']);
  const N1 = esc(nick(first)), N2 = esc(nick(second)), wd = dp ? `${dp.wd} · ${dp.dd} . ${dp.mm} . ${dp.yy}` : '';
  const dots = n => [...Array(n)].map(() => `<i class="sp" style="left:${(Math.random() * 92 + 4).toFixed(1)}%;top:${(Math.random() * 90 + 5).toFixed(1)}%;animation-delay:${(-Math.random() * 4).toFixed(1)}s"></i>`).join('');
  const evCard = e => {
    const p = dateParts(e.date), party = bxParty(e);
    return `<div class="gk b-ev rv">${dots(7)}<h3 class="scr">${esc(e.title)}</h3><i class="gl-line"></i>
      ${party ? `<p class="cap sm">Tại</p>${e.place ? `<p class="scr b-pl">${esc(e.place.replace(/[–—]/g, '-'))}</p>` : ''}` : `<p class="cap sm">${e.place ? 'Được cử hành tại ' + esc(e.place) : 'Được cử hành'}</p>`}
      ${e.time ? `<p class="scr b-tm">${bxTime(e.time)}</p>` : ''}${p ? `<p class="b-dl">${p.wd} · ${p.dd} . ${p.mm} . ${p.yy}</p><p class="soft">(${lunarText(e.date).replace(/^\(?(Tức ngày|Ngày)/, 'Nhằm ngày').replace(/\)$/, '')})</p>` : ''}
      ${e.welcome ? `<p class="soft">Đón khách ${esc(e.welcome)}</p>` : ''}${e.address ? `<p class="b-ad">${esc(e.address)}</p>` : ''}</div>`;
  };
  const mapEv = evs.find(e => e.map) || evs[evs.length - 1] || me;
  const intro = PREVIEW ? '' : `<div class="bx-intro b-in" id="bxIntro"><div class="b-orb" data-open>${dots(8)}${hySVG('b', '#fff', 0)}</div>
    <button class="b-go" data-open>${GUEST ? 'Thân gửi ' + esc(GUEST) + ' – mở thiệp' : 'Hãy mở thiệp ra nhé!'}</button></div>`;
  $('#app').innerHTML = `${intro}${bxFrame()}<main class="bxb">${bxDust(40)}
    <section class="b-hero">
      ${bxMono(ini(first), ini(second), 'rv')}<p class="cap rv">Trân trọng báo tin</p><p class="scr b-cer rv">${esc(H.ceremony)}</p><p class="soft it rv">của con chúng tôi</p><i class="gl-line rv"></i>
      <p class="scr b-nm rv">${N1}</p><p class="b-amp rv">&amp;</p><p class="scr b-nm rv">${N2}</p><p class="cap rv">${wd}</p></section>
    ${fams.length ? `<section><p class="cap rv">Thay mặt hai gia đình</p><div class="hdiv sm rv">${flourishSVG()}</div><p class="scr b-h rv">Trân trọng báo tin</p>
      ${fams.map(([p, lab]) => `<div class="gk b-fam rv">${dots(6)}<p class="cap sm">${lab}</p><i class="gl-line"></i>${p.father ? `<p class="b-pn">Ông ${esc(p.father.toUpperCase())}</p>` : ''}${p.mother ? `<p class="b-pn">Bà ${esc(p.mother.toUpperCase())}</p>` : ''}${p.address ? `<i class="gl-line"></i><p class="soft">${esc(p.address)}</p>` : ''}</div>`).join('')}</section>` : ''}
    ${evs.length ? `<section><p class="cap rv">Chương trình hôn lễ</p><div class="hdiv sm rv">${flourishSVG()}</div>${evs.map(evCard).join('')}</section>` : ''}
    ${me && dp ? `<section><p class="cap rv">Lưu ngày trọng đại</p><div class="hdiv sm rv">${flourishSVG()}</div><div class="gk b-cal rv">${dots(6)}<p class="scr b-mh">Tháng ${dp.mm} · ${dp.yy}</p><i class="gl-line"></i>${bxCal(dp.d)}</div>
      <p class="soft it rv" style="margin-top:22px">Còn lại</p>${bxCD('b-cdw rv')}</section>` : ''}
    ${mapEv ? `<section><p class="cap rv">Sơ đồ</p><div class="hdiv sm rv">${flourishSVG()}</div><p class="scr b-h rv">Địa điểm tiệc cưới</p><div class="gk b-map rv">${dots(5)}
      <div class="mp">${mapSVG(mapEv.place, 'rgba(244,230,200,.28)', '#f4e6c8', '#f4e6c8', '#141416')}</div>
      <p class="b-ad2">${esc([mapEv.place, mapEv.address].filter(Boolean).join(', '))}</p><a class="b-btn" target="_blank" rel="noopener" href="${bxMaps(mapEv)}">Chỉ đường trên Google Maps</a></div></section>` : ''}
    <section class="b-end"><p class="cap rv">Trân trọng kính mời</p><p class="scr b-h rv">${GUEST ? esc(GUEST) : 'Quý khách'}</p>
      <p class="soft rv">${d.invite ? nl(d.invite) : 'đến dự buổi tiệc chung vui cùng hai gia đình chúng tôi'}</p><i class="gl-line rv"></i>
      <p class="soft it rv">Sự hiện diện của Quý khách<br>là niềm vinh hạnh cho hai gia đình chúng tôi</p><p class="scr b-h rv">Rất hân hạnh được đón tiếp!</p>${bxMono(ini(first), ini(second), 'sm rv')}</section></main>`;
  bxWire(d, me);
}

/* =====================================================================
   3) PHONG BÌ THIÊN THANH (lật từng trang)
   ===================================================================== */
function bxPhongBi(d, T, C) {
  const I = bxInfo(d), { first, second, evs, me, dp, fams, H } = I;
  let acc = C.accent; if (bxLum(acc) > .72) acc = C.deco; if (bxLum(acc) > .72 || bxLum(acc) < .12) acc = '#3f8fc4';
  const S = document.body.style;
  S.setProperty('--acc', acc); S.setProperty('--ink', bxMix(acc, '#0b1f33', .55)); S.setProperty('--soft', bxMix(acc, '#8a9aa8', .45));
  S.setProperty('--bg', bxMix(acc, '#ffffff', .95)); S.setProperty('--acc-rgb', bxRGB(acc));
  const hue = h => { const [r, g, b] = bxHex(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (x * 60 + 360) % 360; };
  S.setProperty('--fl-hue', Math.round(hue(acc) - 199) + 'deg');
  loadFonts(['Cormorant Garamond', 'Be Vietnam Pro']);
  const g1 = bxGiven(first), g2 = bxGiven(second), short = p => (nick(p).trim().split(/\s+/).pop() || '');
  const dd = dp ? `${dp.dd} . ${dp.mm} . ${dp.yy}` : '';
  const ranks = [first.rank, second.rank].filter(Boolean).join(' & ');
  const evPage = e => {
    const p = dateParts(e.date), party = bxParty(e);
    return `<section class="pg"><p class="cap rv">${party ? 'Tiệc cưới được tổ chức tại' : esc(e.title || 'Hôn lễ') + (e.place ? ' được cử hành tại' : '')}</p><i class="ln rv"></i>
      ${p ? `<p class="cap c-dow rv">${p.wd}</p><div class="c-dmy rv"><span>${p.dd}</span><i></i><span>${p.mm}</span><i></i><span>${p.yy}</span></div>` : ''}
      ${e.time ? `<p class="c-tm rv">Vào lúc<b>${(e.time || '').replace(':', ' giờ ')}</b></p>` : ''}${p ? `<p class="soft rv">${lunarText(e.date).replace(/^\(?(Tức ngày|Ngày)/, 'Nhằm ngày').replace(/\)$/, '').replace(/ năm /, '<br>năm ')}</p>` : ''}
      <div class="ccard rv" style="margin-top:24px"><p class="cap sm">Địa điểm</p><p class="c-pl">${esc(e.place || '')}</p><p class="soft">${esc(e.address || '')}</p>
      ${e.welcome || e.time ? `<i class="ln"></i><p class="c-wk">${e.welcome ? `Đón khách ${esc(e.welcome)} &nbsp;•&nbsp; ` : ''}${party ? 'Khai tiệc' : 'Làm lễ'} ${esc(e.time || '')}</p>` : ''}</div></section>`;
  };
  const mapEv = evs.find(e => e.map) || evs[evs.length - 1] || me;
  const pages = [
    `<section class="pg"><p class="cap rv">${d.host === 'baohy' ? 'Trân trọng báo hỷ' : 'Trân trọng báo tin'}</p><i class="ln rv"></i><p class="c-t rv">${esc(H.ceremony.toUpperCase())}</p><p class="soft rv" style="margin-bottom:22px">của hai con chúng tôi</p>
      ${bxSur(first) ? `<p class="cap c-sur rv">${esc(bxSur(first).toUpperCase())}</p>` : ''}<p class="scr c-big rv">${esc(g1)}</p><p class="scr c-amp rv">&amp;</p>
      ${bxSur(second) ? `<p class="cap c-sur rv">${esc(bxSur(second).toUpperCase())}</p>` : ''}<p class="scr c-big rv">${esc(g2)}</p>${ranks ? `<p class="soft rv">${esc(ranks)}</p>` : ''}<div class="c-hint rv">Vuốt lên<b></b></div></section>`,
    fams.length ? `<section class="pg"><p class="cap rv">Gia đình hai họ</p><i class="ln rv"></i>${fams.map(([p, lab]) => `<div class="ccard c-fam rv"><p class="cap acc">${lab}</p>${p.father ? `<p class="c-pn">Ông ${esc(p.father.toUpperCase())}</p>` : ''}${p.mother ? `<p class="c-pn">Bà ${esc(p.mother.toUpperCase())}</p>` : ''}${p.address ? `<p class="soft sm2">${esc(p.address)}</p>` : ''}</div>`).join('')}</section>` : '',
    ...evs.map(evPage),
    `<section class="pg"><p class="cap rv">Trân trọng kính mời</p><p class="scr c-hs rv">${GUEST ? esc(GUEST) : 'Quý khách'}</p><p class="soft rv c-lg">${d.invite ? nl(d.invite) : 'Đến dự buổi tiệc chung vui<br>cùng hai gia đình chúng tôi'}</p><i class="ln rv"></i><p class="c-q rv">Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi</p></section>`,
    me && dp ? `<section class="pg"><p class="cap rv">Save the date</p><i class="ln rv"></i><div class="ccard c-cal rv"><p class="c-mh">Tháng ${+dp.mm}<small>${dp.yy}</small></p><p class="cap sm">Còn lại đến ngày vui</p>${bxCD('c-cdw')}${bxCal(dp.d, true)}
      <p class="c-note"><b>${dp.wd}, ${dp.dd}.${dp.mm}.${dp.yy}</b>${me.time ? ' • ' + esc(me.time) : ''}<br>${lunarText(me.date).replace(/^\(?(Tức ngày|Ngày)/, 'Nhằm ngày').replace(/\)$/, '')}</p></div>
      ${mapEv ? `<div class="ccard c-map rv"><div class="mp">${mapSVG(mapEv.place, '#ffffff', acc, bxMix(acc, '#0b1f33', .55), bxMix(acc, '#ffffff', .82))}</div><div><p class="c-pl sm">${esc(mapEv.place || '')}</p><p class="soft sm2">${esc(mapEv.address || '')}</p><a class="c-btn" target="_blank" rel="noopener" href="${bxMaps(mapEv)}">Chỉ đường</a></div></div>` : ''}</section>` : '',
    `<section class="pg"><p class="scr c-hs rv">Kính mời!</p><i class="ln rv"></i><p class="scr c-fin rv"><b>${esc(g1)}</b> <span>&amp;</span> <b>${esc(g2)}</b></p><p class="soft rv">${dd}</p></section>`,
  ].filter(Boolean);
  const intro = PREVIEW && !THUMB ? '' : `<div class="bx-intro c-cover" id="bxIntro" data-hold="5000"><div class="c-blobs"><i></i><i></i><i></i></div>
    <div class="c-ct"><p class="cap">${GUEST ? 'Thân gửi ' + esc(GUEST) : 'Thiệp mời cưới'}</p><p class="scr c-hd">${esc(short(first))} <span>&amp;</span> ${esc(short(second))}</p></div>
    <div class="c-env" data-open><div class="eb"></div><div class="lt" data-fly="1530"><span>Save the date</span><em>${dd}</em></div><div class="ef"></div><div class="fp"></div><div class="sl">♥</div></div>
    <button class="c-go" data-open>Mở thiệp ra nào</button></div>`;
  $('#app').innerHTML = `${intro}<div class="bxc"><div class="c-blobs fx"><i></i><i></i><i></i></div>
    <div class="c-orbs"><i></i><i></i><i></i><i></i></div>
    <div class="c-fl a"><img src="assets/hoa-mon.webp" alt=""></div><div class="c-fl b"><img src="assets/hoa-mon.webp" alt=""></div>
    <div class="c-dots" id="cDots">${pages.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
    <main class="c-pages" id="cPages">${pages.join('')}</main></div>`;
  const box = document.getElementById('cPages'), dts = [...document.querySelectorAll('#cDots i')];
  box.addEventListener('scroll', () => { const k = Math.round(box.scrollTop / box.clientHeight); dts.forEach((x, i) => x.classList.toggle('on', i === k)); }, { passive: true });
  bxWire(d, me, { scroller: '#cPages' });
}

function renderBespoke(d, T, C) {
  document.body.classList.add('bx', 'bx-' + T.hero.slice(2));
  if (typeof renderMx === 'function' && renderMx(d, T, C)) return;
  if (T.hero === 'x-hyngoc') return bxHyNgoc(d, T, C);
  if (T.hero === 'x-monodo') return bxMonoDo(d, T, C);
  if (T.hero === 'x-phongbi') return bxPhongBi(d, T, C);
}
