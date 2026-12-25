/* =====================================================================
   MÀN HÌNH SAO RƠI – nền tối, sao rơi, chữ vàng sang trọng (chiếu LED / TV)
   Vẽ bằng canvas → xem toàn màn hình (chiếu TV/LED) hoặc tải về thành video.
   ===================================================================== */
(function () {
  const BGS = window.WSBG.BGS;
  const FRAMES = { khong: 'Tối giản (không khung)', chu: 'Chữ lồng (chữ cái đầu)', vong: 'Vòng tròn', hoa: 'Khung hoa văn' };
  const FX = {
    fade: 'Hiện dần toả sáng', write: 'Viết tay', letter: 'Rơi từng chữ', zoom: 'Phóng to lấy nét', rise: 'Trồi lên', type: 'Đánh máy', shine: 'Ánh vàng lướt',
  };
  const GOLDS = {
    vang: ['#fff6d8', '#f2d48a', '#c9a24c', '#fbe7b0', '#9c7a30'],
    hongvang: ['#fff1ea', '#f4c7b2', '#c98d74', '#f8dccd', '#8f5b48'],
    bac: ['#ffffff', '#e4e8ef', '#aab3c0', '#f4f6fa', '#6f7887'],
    trang: ['#ffffff', '#ffffff', '#eef1f8', '#ffffff', '#d7dce8'],
  };
  const SCRIPT_FONTS = ['Andrade Pro Script', 'Edwardian Pro', 'Mercury Script', 'Monte Carlo Pro', 'Champion Script Pro', 'Aphrodite Pro', 'Bellissima', 'Signatie', 'Better Signature', 'Photograph Signature', 'Great Vibes'];

  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);
  const clamp = t => Math.max(0, Math.min(1, t));

  function Slide(canvas) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.o = {}; this.t0 = performance.now(); this.parts = []; this.photo = null; this.running = false;
  }
  Slide.prototype.set = function (o) {
    const prevBg = this.o.bg, prevFmt = this.o.fmt, prevPhoto = this.o.photoUrl;
    this.o = Object.assign({}, o);
    const W = o.fmt === 'dung' ? 1080 : 1920, H = o.fmt === 'dung' ? 1920 : 1080;
    if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    if (prevBg !== o.bg || prevFmt !== o.fmt) this.seed();
    if (o.photoUrl !== prevPhoto) { this.photo = null; if (o.photoUrl) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => this.photo = im; im.src = o.photoUrl; } }
  };
  Slide.prototype.restart = function () { this.t0 = performance.now(); };
  Slide.prototype.seed = function () {
    const W = this.c.width, H = this.c.height, B = BGS[this.o.bg] || BGS.saobang; this.parts = []; this.lt = 0;
    try { B.seed(this.parts, W, H); } catch (e) { console.warn(e); }
  };
  // ---------- nền ----------
  Slide.prototype.drawBg = function (t) {
    const x = this.x, W = this.c.width, H = this.c.height, B = BGS[this.o.bg] || BGS.saobang;
    const dt = Math.max(0, Math.min(.05, t - (this.lt || 0))); this.lt = t;
    x.save(); B.draw(x, this.parts, t, dt, W, H); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0;
  };
  Slide.prototype.sparkle = function (cx, cy, r, rot, col) {
    const x = this.x; x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = r * 1.6; x.beginPath();
    for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.moveTo(0, 0); x.quadraticCurveTo(r * .18, -r * .18, 0, -r); x.quadraticCurveTo(-r * .18, -r * .18, 0, 0); } x.fill(); x.restore();
  };
  // ---------- chữ ----------
  Slide.prototype.gold = function (y0, y1) {
    const G = GOLDS[this.o.tone] || GOLDS.vang, g = this.x.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, G[0]); g.addColorStop(.35, G[1]); g.addColorStop(.62, G[2]); g.addColorStop(.85, G[3]); g.addColorStop(1, G[4]); return g;
  };
  Slide.prototype.lines = function (K) {
    K = K || 1;
    const o = this.o, x = this.x, W = this.c.width, H = this.c.height, v = o.fmt === 'dung', U = v ? W / 1080 : H / 1080;
    const sc = o.script || 'Great Vibes', se = o.serif ? `'${o.serif}', 'Cormorant Garamond', serif` : "'Cormorant Garamond', 'Trajan Pro', serif";
    const ph = this.photo && o.usePhoto, ring = !ph && (o.frame || 'vong') === 'vong', stack = v || ring;
    const R = v ? W * .43 : H * .435;
    const maxW = ring ? R * 1.5 : W * (v ? (o.frame === 'hoa' ? .68 : .8) : (o.frame === 'hoa' ? .6 : .7));
    // đo kích thước thật của chữ (kể cả nét bay của chữ viết tay) để không chồng lên nhau
    const meas = (txt, font, sz, sp) => { x.font = font(sz); if ('letterSpacing' in x) x.letterSpacing = sp ? sz * sp + 'px' : '0px'; const m = x.measureText(txt);
      return { w: Math.max(m.width, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0)), a: m.actualBoundingBoxAscent || sz * .75, d: m.actualBoundingBoxDescent || sz * .25 }; };
    const fit = (txt, font, sz, sp) => { const w = meas(txt, font, sz, sp).w; return w > maxW ? sz * maxW / w : sz; };
    const items = [], add = (s, font, sz, sp, pad, script) => { sz = s ? fit(s, font, sz, sp) : sz; const m = meas(s || 'A', font, sz, sp);
      items.push({ s, font: font(sz), sz, sp, h: m.a, gap: m.d + pad * U * K, script }); };
    const fT = z => `500 ${z}px ${se}`, fN = z => `${z}px '${sc}', cursive`, fD = z => `400 ${z}px ${se}`, fB = z => `italic 400 ${z}px ${se}`;
    let nm = 118 * U * (o.size || 1) * K; if (!v && ph) nm *= .8; if (ring && !v) nm *= .82;
    if (o.frame === 'chu' && !ph) { const ini = n => ((n || '').trim().split(/\s+/).pop() || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'D').charAt(0).toUpperCase(); const z = 190 * U * K; items.push({ mono: ini(o.n1) + ini(o.n2), h: z * .78, gap: 40 * U * K, sz: z }); }
    if (o.top) add(o.top.toUpperCase(), fT, 30 * U * K, .3, 34, 0);
    if (stack) { const z = Math.min(fit(o.n1, fN, nm, 0), fit(o.n2, fN, nm, 0)); add(o.n1, fN, z, 0, 10, 1); add('&', fN, z * .46, 0, 12, 1); add(o.n2, fN, z, 0, 26, 1); }
    else { const t2 = `${o.n1}  &  ${o.n2}`, z = fit(t2, fN, nm, 0); add(t2, fN, z, 0, 30, 1); }
    items.push({ rule: 1, h: 4 * U, gap: 34 * U * K });
    if (o.date) add(o.date, fD, 50 * U * K, .14, 22, 0);
    if (o.bottom) add(o.bottom, fB, 34 * U * K, .04, 0, 0);
    const last = items[items.length - 1]; const total = items.reduce((a, i) => a + i.h + i.gap, 0);
    const top = ph ? (v ? H * .27 + W * .3 + 90 * U : H * .3 + H * .16 + 80 * U) : H * .06, bottom = ph ? H * .92 : H * .94;
    const room = ring ? R * 1.6 : (bottom - top) * .92;
    if (total > room && K > .5) return this.lines(K * room / total * .98);
    let y = ring ? H / 2 - total / 2 : Math.max(top, top + (bottom - top - total) / 2);
    if (ring && !ph) { const cyR = H / 2; y = cyR - total / 2; }
    return items.map(i => { y += i.h; const r = { ...i, y: i.rule ? y - i.h / 2 : y }; y += i.gap; return r; });
  };
  Slide.prototype.text = function (ln, k, t, idx) {
    const x = this.x, W = this.c.width, fx = this.o.fx || 'fade';
    if (k <= 0) return;
    if (ln.rule) { const w = Math.min(W * (this.o.fmt === 'dung' ? .34 : .2), (this.o.fmt === 'dung' ? W : this.c.height) * .3) * ease(k); x.strokeStyle = this.gold(ln.y - 2, ln.y + 2); x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - w, ln.y); x.lineTo(W / 2 + w, ln.y); x.stroke();
      this.sparkle(W / 2, ln.y, 16, t * .4, 'rgba(255,240,200,' + ease(k) + ')'); return; }
    if (ln.mono) { // chữ lồng: 2 chữ cái đầu đan chéo nhau
      const e = ease(k), z = ln.sz, a = ln.mono.charAt(0), b = ln.mono.charAt(1) || ''; x.save(); x.globalAlpha = e; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      x.fillStyle = this.gold(ln.y - z * .8, ln.y); x.shadowColor = 'rgba(255,255,255,.45)'; x.shadowBlur = 18;
      // 2 chữ cùng font, đo khung chữ thật rồi co về cùng chiều cao, cùng tâm dọc → cân đối
      const fam = `'${this.o.script || 'Great Vibes'}', cursive`, T = z * .62, cy = ln.y - z * .4;
      x.textAlign = 'left';
      // đo nét chữ thật (quét điểm ảnh) – khung chữ thảo do trình duyệt báo thường rộng hơn nét
      const ink = (ch, f) => { const k = `${ch}|${f}|${fam}`, C = this._ink || (this._ink = {}); if (C[k]) return C[k];
        const c = document.createElement('canvas'), S = Math.ceil(f * 2.4); c.width = c.height = S; const g = c.getContext('2d'); g.font = `${f}px ${fam}`; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.fillText(ch, f * .7, f * 1.5);
        const d = g.getImageData(0, 0, S, S).data; let l = S, r = -1, t = S, b = -1;
        for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) if (d[(yy * S + xx) * 4 + 3] > 40) { if (xx < l) l = xx; if (xx > r) r = xx; if (yy < t) t = yy; if (yy > b) b = yy; }
        if (r < 0) { l = f * .7; r = f * 1.3; t = f * .8; b = f * 1.5; }
        return (C[k] = { l: l - f * .7, r: r - f * .7, t: t - f * 1.5, b: b - f * 1.5 }); };
      const fit = ch => { const m = ink(ch, z), f = z * T / ((m.b - m.t) || z * .7), q = ink(ch, Math.round(f)); x.font = `${Math.round(f)}px ${fam}`;
        return { ch, f: Math.round(f), w: q.r - q.l, l: -q.l, dy: -(q.t + q.b) / 2 }; };
      const A = fit(a), B = b ? fit(b) : null, amp = z * .24, ov = -z * .3;
      const tot = A.w + (B ? B.w - ov : 0); let px = W / 2 - tot / 2;
      const put = (G, xx) => { x.font = `${G.f}px ${fam}`; x.textAlign = 'left'; x.fillText(G.ch, xx + G.l, cy + G.dy); };
      put(A, px);
      if (B) { const jx = px + A.w - ov / 2; put(B, px + A.w - ov); x.font = `italic 400 ${amp}px 'Cormorant Garamond', serif`; x.textAlign = 'center'; x.fillText("&", jx, cy + amp * .3); }
      x.shadowBlur = 0; x.strokeStyle = this.gold(ln.y - z, ln.y); x.lineWidth = 1.4; x.beginPath(); x.moveTo(W / 2 - z * .55 * e, ln.y + z * .12); x.lineTo(W / 2 + z * .55 * e, ln.y + z * .12); x.stroke(); x.restore(); return; }
    x.font = ln.font; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    if ('letterSpacing' in x) x.letterSpacing = ln.sp ? (ln.sz * ln.sp) + 'px' : '0px';
    const tw = x.measureText(ln.s).width, gy0 = ln.y - ln.sz * .9, gy1 = ln.y + ln.sz * .2;
    const draw = (s, xx, yy) => { x.fillStyle = this.gold(gy0, gy1); x.shadowColor = (this.o.tone === 'trang' || this.o.tone === 'bac') ? 'rgba(220,230,255,.6)' : 'rgba(255,214,140,.55)'; x.shadowBlur = ln.sz * .25; x.fillText(s, xx, yy); x.shadowBlur = 0; };
    x.save();
    if (fx === 'fade' || fx === 'shine') { x.globalAlpha = ease(k); draw(ln.s, W / 2, ln.y); }
    else if (fx === 'rise') { x.globalAlpha = ease(k); draw(ln.s, W / 2, ln.y + (1 - ease(k)) * ln.sz * .7); }
    else if (fx === 'zoom') { const s = 1 + (1 - ease(k)) * .35; x.globalAlpha = ease(k); if ('filter' in x) x.filter = `blur(${(1 - ease(k)) * 14}px)`; x.translate(W / 2, ln.y); x.scale(s, s); draw(ln.s, 0, 0); x.filter = 'none'; }
    else if (fx === 'write') { const p = ease(k * 1.05); x.beginPath(); x.rect(W / 2 - tw / 2 - 40, ln.y - ln.sz * 1.5, (tw + 80) * p, ln.sz * 2.4); x.clip(); draw(ln.s, W / 2, ln.y);
      if (p < 1) { x.restore(); x.save(); this.sparkle(W / 2 - tw / 2 - 40 + (tw + 80) * p, ln.y - ln.sz * .3, ln.sz * .16, t * 3, 'rgba(255,244,210,.95)'); } }
    else if (fx === 'letter' || fx === 'type') {
      const ch = [...ln.s], n = ch.length, widths = ch.map(c => x.measureText(c).width), sum = widths.reduce((a, b) => a + b, 0);
      let cx = W / 2 - (('letterSpacing' in x) ? tw : sum) / 2, sp = ('letterSpacing' in x) ? (tw - sum) / Math.max(1, n) : 0;
      x.textAlign = 'left';
      ch.forEach((c, i) => { const kk = clamp(k * (n * .35 + 1) - i * .35); if (fx === 'type') { if (kk > 0) { x.globalAlpha = 1; draw(c, cx, ln.y); } }
        else if (kk > 0) { x.globalAlpha = ease(kk); draw(c, cx, ln.y - (1 - ease(kk)) * ln.sz * .9); } cx += widths[i] + sp; });
    }
    x.restore();
    // ánh vàng lướt qua chữ
    if ((fx === 'shine' || ln.script) && k >= 1) {
      const per = 4.5, p = ((t + idx * .7) % per) / per; if (p < .35) {
        const px = W / 2 - tw / 2 - 200 + (tw + 400) * (p / .35);
        x.save(); x.font = ln.font; x.textAlign = 'center'; if ('letterSpacing' in x) x.letterSpacing = ln.sp ? (ln.sz * ln.sp) + 'px' : '0px';
        const g = x.createLinearGradient(px - 120, 0, px + 120, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillText(ln.s, W / 2, ln.y); x.restore();
      }
    }
  };
  // hoa văn góc (nét cong vàng)
  Slide.prototype.corner = function (cx, cy, sx, sy, s, k) {
    const x = this.x; x.save(); x.translate(cx, cy); x.scale(sx * s, sy * s); x.globalAlpha = k; x.strokeStyle = this.gold(0, 200); x.lineWidth = 2 / s; x.lineCap = 'round'; x.beginPath();
    x.moveTo(0, 150); x.bezierCurveTo(0, 60, 20, 20, 70, 8); x.bezierCurveTo(110, 0, 140, 10, 170, 0);
    x.moveTo(0, 150); x.bezierCurveTo(10, 120, 30, 110, 46, 118); x.bezierCurveTo(60, 126, 54, 146, 40, 142);
    x.moveTo(70, 8); x.bezierCurveTo(60, 30, 66, 50, 86, 52); x.bezierCurveTo(104, 54, 106, 34, 92, 32);
    x.moveTo(20, 60); x.bezierCurveTo(40, 64, 50, 52, 46, 40); x.moveTo(110, 4); x.bezierCurveTo(118, 20, 134, 22, 140, 12);
    x.stroke(); x.fillStyle = this.gold(0, 200); [[0, 150, 4], [170, 0, 4], [40, 142, 3], [92, 32, 3]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 6.283); x.fill(); }); x.restore();
  };
  // khung trang trí quanh tên
  Slide.prototype.medal = function (cy, k, t, L) {
    const x = this.x, W = this.c.width, H = this.c.height, v = this.o.fmt === 'dung', f = this.o.frame || 'vong'; if (f === 'khong' || f === 'chu' || k <= 0) return;
    const R = v ? W * .43 : H * .435, e = ease(k);
    x.save(); x.globalAlpha = e * .9; x.strokeStyle = this.gold(cy - R, cy + R);
    if (f === 'vong') {
      x.lineWidth = 2.2; x.shadowColor = 'rgba(255,214,140,.6)'; x.shadowBlur = 24; x.beginPath(); x.arc(W / 2, cy, R, -Math.PI / 2, -Math.PI / 2 + 6.283 * e); x.stroke(); x.shadowBlur = 0;
      x.lineWidth = 1; x.beginPath(); x.arc(W / 2, cy, R - 16, 0, 6.283); x.stroke();
      x.setLineDash([2, 14]); x.lineWidth = 3; x.lineDashOffset = -t * 20; x.beginPath(); x.arc(W / 2, cy, R + 18, 0, 6.283); x.stroke(); x.setLineDash([]);
      for (let i = 0; i < 8; i++) { const a = t * .15 + i * 6.283 / 8; this.sparkle(W / 2 + Math.cos(a) * (R + 18), cy + Math.sin(a) * (R + 18), i % 2 ? 9 : 15, t + i, 'rgba(255,236,190,.95)'); }
    } else {
      let bw = 0; (L || []).forEach(ln => { if (!ln.s) return; x.font = ln.font; if ('letterSpacing' in x) x.letterSpacing = ln.sp ? ln.sz * ln.sp + 'px' : '0px'; const m = x.measureText(ln.s); bw = Math.max(bw, m.width, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0)); });
      if ('letterSpacing' in x) x.letterSpacing = '0px';
      const U = Math.min(W, H) / 1080, bh = L && L.length ? L[L.length - 1].y - (L[0].y - L[0].h) : H * .5;
      const w = Math.min(W * .92, bw + 180 * U), h = Math.min(H * .9, bh + 170 * U), l = W / 2 - w / 2, tp = cy - h / 2, c = 40;
      x.lineWidth = 2; x.beginPath(); x.moveTo(l + c, tp); x.lineTo(l + w - c, tp); x.quadraticCurveTo(l + w, tp, l + w, tp + c); x.lineTo(l + w, tp + h - c); x.quadraticCurveTo(l + w, tp + h, l + w - c, tp + h);
      x.lineTo(l + c, tp + h); x.quadraticCurveTo(l, tp + h, l, tp + h - c); x.lineTo(l, tp + c); x.quadraticCurveTo(l, tp, l + c, tp); x.stroke();
      x.lineWidth = 1; x.strokeRect(l + 14, tp + 14, w - 28, h - 28);
      [[l, tp, 1, 1], [l + w, tp, -1, 1], [l, tp + h, 1, -1], [l + w, tp + h, -1, -1]].forEach(([a, b, sx, sy]) => this.corner(a + sx * 6, b + sy * 6, sx, sy, (v ? W : H) / 1600, e));
      this.sparkle(W / 2, tp, 20, t * .5, 'rgba(255,240,200,.95)'); this.sparkle(W / 2, tp + h, 20, -t * .5, 'rgba(255,240,200,.95)');
    }
    x.restore();
  };
  Slide.prototype.drawPhoto = function (k) {
    const im = this.photo; if (!im || !this.o.usePhoto) return; const x = this.x, W = this.c.width, H = this.c.height, v = this.o.fmt === 'dung';
    const R = v ? W * .3 : H * .16, cx = W / 2, cy = v ? H * .27 : H * .3;
    x.save(); x.globalAlpha = ease(k);
    x.strokeStyle = this.gold(cy - R, cy + R); x.lineWidth = 6; x.shadowColor = 'rgba(255,214,140,.6)'; x.shadowBlur = 40; x.beginPath(); x.arc(cx, cy, R + 8, 0, 6.283); x.stroke(); x.shadowBlur = 0;
    x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
    const s = Math.max(2 * R / im.width, 2 * R / im.height) * (1.08 - .08 * ease(k)); x.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s); x.restore();
  };
  Slide.prototype.frame = function (now) {
    const t = (now - this.t0) / 1000, L = this.lines(), x = this.x, W = this.c.width, H = this.c.height;
    this.drawBg(t);
    // khung viền mảnh (chỉ nền cổ điển)
    const BB = BGS[this.o.bg] || {}; if (BB.border) { x.save(); x.globalAlpha = clamp(t / 2) * .7; x.strokeStyle = this.gold(0, H); x.lineWidth = 2; const m = Math.min(W, H) * .045; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.lineWidth = 1; x.strokeRect(m + 12, m + 12, W - 2 * m - 24, H - 2 * m - 24); x.restore();
    const cs = Math.min(W, H) / 1100, ck = clamp((t - .3) / 1.8); const m2 = Math.min(W, H) * .045 + 20;
    [[m2, m2, 1, 1], [W - m2, m2, -1, 1], [m2, H - m2, 1, -1], [W - m2, H - m2, -1, -1]].forEach(([a, b, sx, sy]) => this.corner(a, b, sx, sy, cs, ck)); }
    if (!(this.photo && this.o.usePhoto) && L.length) this.medal((L[0].y - L[0].h + L[L.length - 1].y + (L[L.length - 1].gap || 0)) / 2, clamp((t - .6) / 2.4), t, L);
    this.drawPhoto(clamp((t - .4) / 1.6));
    const start = 1, gap = this.o.fx === 'letter' || this.o.fx === 'type' || this.o.fx === 'write' ? 1.5 : 1.1, dur = this.o.fx === 'type' ? 2.2 : 1.6;
    L.forEach((ln, i) => this.text(ln, clamp((t - start - i * gap) / dur), t, i));
    // vệt tối viền ngoài cho chiều sâu
    const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  };
  Slide.prototype.start = function (visible) {
    this.visible = visible || (() => true); if (this.running) return; this.running = true;
    const mob = matchMedia('(max-width:1040px)').matches;
    const loop = now => { if (!this.running) return; requestAnimationFrame(loop); if (mob && !this.rec && now - (this._lf || 0) < 30) return; this._lf = now; if (this.visible()) try { this.frame(now); } catch (e) { console.warn(e); } };
    requestAnimationFrame(loop);
  };
  window.WSlide = { Slide, BGS, FX, GOLDS, SCRIPT_FONTS, FRAMES, ease, clamp, rnd };
})();
