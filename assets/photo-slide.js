/* =====================================================================
   SLIDE CƯỚI – trình chiếu ảnh cưới theo các phong cách đang thịnh hành
   (điện ảnh, polaroid, cuộn phim, lấp lánh vàng, tối giản Hàn Quốc,
    nhịp nhanh TikTok, ánh sáng mơ màng). Vẽ bằng canvas → chiếu / tải video.
   ===================================================================== */
(function () {
  const STYLES = {
    cinema: { name: '🎬 Điện ảnh', tr: 'fade', per: 4.5, font: 'Cormorant Garamond', script: 'Andrade Pro Script' },
    polaroid: { name: '📸 Polaroid kỷ niệm', tr: 'drop', per: 4, font: 'Cormorant Garamond', script: 'Photograph Signature' },
    film: { name: '🎞 Cuộn phim', tr: 'slide', per: 3.5, font: 'Be Vietnam Pro', script: 'Great Vibes' },
    glam: { name: '✨ Lấp lánh vàng', tr: 'zoom', per: 4.5, font: 'Cormorant Garamond', script: 'Edwardian Pro' },
    han: { name: '🤍 Tối giản Hàn Quốc', tr: 'fade', per: 4, font: 'Cormorant Garamond', script: 'Monte Carlo Pro' },
    beat: { name: '⚡ Nhịp nhanh TikTok', tr: 'flash', per: 2.2, font: 'Be Vietnam Pro', script: 'Better Signature' },
    dream: { name: '🌅 Ánh sáng mơ màng', tr: 'leak', per: 4.5, font: 'Cormorant Garamond', script: 'Mercury Script' },
    // ----- chữ một bên, ảnh một bên -----
    ngavang: { name: '🤍 Ngà & Vàng', tr: 'wipe', per: 5, font: 'Cormorant Garamond', script: 'Edwardian Pro', isNew: 1 },
    demvang: { name: '🖤 Đêm vàng sang trọng', tr: 'fade', per: 5, font: 'Cormorant Garamond', script: 'Andrade Pro Script', isNew: 1 },
    tapchi: { name: '📰 Tạp chí thời trang', tr: 'slide', per: 4.5, font: 'Playfair Display', script: 'Monte Carlo Pro', isNew: 1 },
    nhung: { name: '🍷 Nhung đỏ', tr: 'blur', per: 5, font: 'Cormorant Garamond', script: 'Great Vibes', isNew: 1 },
    khungdoi: { name: '🖼 Khung đôi', tr: 'fade', per: 4.5, font: 'Cormorant Garamond', script: 'Photograph Signature', isNew: 1 },
  };
  // giao diện từng mẫu "chữ một bên – ảnh một bên"
  const LUX = {
    ngavang: { bg: ['#f9f5ee', '#ece2d0'], ink: '#3b2f25', mut: '#a07f4c', gold: 0, shape: 'rect', fx: 'paper' },
    demvang: { bg: ['#1a1611', '#050404'], ink: '#f3e6c8', mut: '#d8b66a', gold: 1, shape: 'arch', fx: 'dust' },
    tapchi: { bg: ['#f2eee8', '#e5dfd5'], ink: '#151515', mut: '#8a8176', gold: 0, shape: 'bleed', fx: 'mag' },
    nhung: { bg: ['#5e1324', '#22050d'], ink: '#fbead6', mut: '#e3c27f', gold: 1, shape: 'oval', fx: 'petal' },
    khungdoi: { bg: ['#ebe8de', '#d9d5c6'], ink: '#2e3a30', mut: '#7c8669', gold: 0, shape: 'duo', fx: 'paper' },
  };
  const TRS = { auto: 'Theo phong cách', fade: 'Hoà tan', zoom: 'Phóng to', slide: 'Trượt ngang', flash: 'Loé sáng', blur: 'Mờ nhoè', leak: 'Ánh sáng loé', wipe: 'Quét chéo', drop: 'Thả ảnh' };
  const TFX = { fade: 'Hiện dần', rise: 'Trồi lên', write: 'Viết tay', letter: 'Từng chữ', type: 'Đánh máy', zoom: 'Phóng to lấy nét', slidein: 'Lướt vào' };
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3), cl = t => Math.max(0, Math.min(1, t)), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  // màu: trộn / độ sáng
  const hx = h => { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h || '0', 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lum = h => { const [r, g, b] = hx(h); return (.299 * r + .587 * g + .114 * b) / 255; };

  function PSlide(cv) { this.c = cv; this.x = cv.getContext('2d'); this.o = { photos: [] }; this.ims = []; this.t0 = performance.now(); this.A = document.createElement('canvas'); this.B = document.createElement('canvas'); this.noise = null; this.spark = []; }
  PSlide.prototype.set = function (o) {
    const W = o.fmt === 'dung' ? 1080 : 1920, H = o.fmt === 'dung' ? 1920 : 1080;
    if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; this.spark = []; }
    if (this.A.width !== W || this.A.height !== H) { this.A.width = this.B.width = W; this.A.height = this.B.height = H; }
    const old = this.o.photos || []; this.o = Object.assign({}, o);
    this.ims = (o.photos || []).map((p, i) => { const prev = old[i] && old[i].url === p.url && this.ims[i]; if (prev) return prev;
      const im = new Image(); im.crossOrigin = 'anonymous'; im.src = p.url; return im; });
    if (!this.spark.length) for (let i = 0; i < 90; i++) this.spark.push({ x: rnd(0, W), y: rnd(-H, H), v: rnd(40, 130), r: rnd(3, 10), ph: rnd(0, 6.3) });
  };
  PSlide.prototype.restart = function () { this.t0 = performance.now(); };
  PSlide.prototype.S = function () { return STYLES[this.o.style] || STYLES.cinema; };
  PSlide.prototype.per = function () { return +this.o.per || this.S().per; };
  // danh sách cảnh: mở đầu (tên) → từng ảnh → kết
  // câu chuyện (mỗi đoạn một cảnh chữ) được xen đều giữa các ảnh
  PSlide.prototype.scenes = function () { const n = this.ims.length, sto = (this.o.story || []).filter(s => s && (s.title || s.text)), m = sto.length, L = [{ k: 'open' }];
    const at = j => Math.floor(j * n / Math.max(1, m)); let j = 0;
    for (let i = 0; i < n; i++) { while (j < m && at(j) === i) { L.push({ k: 'sto', s: sto[j], j, bg: i }); j++; } L.push({ k: 'ph', i }); }
    while (j < m) { L.push({ k: 'sto', s: sto[j], j, bg: Math.max(0, n - 1) }); j++; }
    L.push({ k: 'end' }); return L; };
  PSlide.prototype.dur = function (sc) { const D = this.per(); if (sc.k !== 'sto') return D; const c = ((sc.s.title || '') + (sc.s.text || '')).length; return Math.max(D, Math.min(16, 3.5 + c / 15)); };
  PSlide.prototype.total = function () { return this.scenes().reduce((a, sc) => a + this.dur(sc), 0); };
  PSlide.prototype.ok = im => im && im.complete && im.naturalWidth > 0;

  // ---------- vẽ ảnh ----------
  PSlide.prototype.cover = function (x, im, cx, cy, w, h, z, px, py) {
    if (!this.ok(im)) { x.fillStyle = '#2a2a2a'; x.fillRect(cx - w / 2, cy - h / 2, w, h); return; }
    const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (z || 1), iw = im.naturalWidth * s, ih = im.naturalHeight * s;
    x.save(); x.beginPath(); x.rect(cx - w / 2, cy - h / 2, w, h); x.clip(); x.drawImage(im, cx - iw / 2 + (px || 0) * (iw - w) / 2, cy - ih / 2 + (py || 0) * (ih - h) / 2, iw, ih); x.restore();
  };
  PSlide.prototype.blurBg = function (x, im, dark) { const W = this.c.width, H = this.c.height; x.save(); if ('filter' in x) x.filter = 'blur(40px) saturate(1.1)'; this.cover(x, im, W / 2, H / 2, W * 1.15, H * 1.15, 1); x.restore(); x.fillStyle = `rgba(0,0,0,${dark})`; x.fillRect(0, 0, W, H); };
  PSlide.prototype.grain = function (x, a) {
    const W = this.c.width, H = this.c.height;
    if (!this.noise) { const n = document.createElement('canvas'); n.width = n.height = 256; const g = n.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); this.noise = n; }
    x.save(); x.globalAlpha = a; x.globalCompositeOperation = 'overlay'; x.fillStyle = x.createPattern(this.noise, 'repeat'); x.translate(rnd(-100, 0), rnd(-100, 0)); x.fillRect(0, 0, W + 100, H + 100); x.restore();
  };
  PSlide.prototype.vig = function (x, a) { const W = this.c.width, H = this.c.height, g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  PSlide.prototype.sparkle = function (x, cx, cy, r, rot, col) { x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = r * 1.6; x.beginPath();
    for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.moveTo(0, 0); x.quadraticCurveTo(r * .18, -r * .18, 0, -r); x.quadraticCurveTo(-r * .18, -r * .18, 0, 0); } x.fill(); x.restore(); };
  PSlide.prototype.gold = function (x, y0, y1) { const g = x.createLinearGradient(0, y0, 0, y1), a = this.o.accent;
    if (a) { g.addColorStop(0, mix(a, '#ffffff', .7)); g.addColorStop(.4, mix(a, '#ffffff', .3)); g.addColorStop(.7, a); g.addColorStop(1, mix(a, '#ffffff', .55)); return g; }
    g.addColorStop(0, '#fff6d8'); g.addColorStop(.4, '#f2d48a'); g.addColorStop(.7, '#c9a24c'); g.addColorStop(1, '#fbe7b0'); return g; };
  // nền phẳng theo màu khách chọn (nếu có)
  PSlide.prototype.flat = function (x, def0, def1) { const W = this.c.width, H = this.c.height, b = this.o.bgc, g = x.createLinearGradient(0, 0, W * .4, H);
    g.addColorStop(0, b || def0); g.addColorStop(1, b ? mix(b, lum(b) > .5 ? '#a89880' : '#000000', .18) : def1); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  PSlide.prototype.inkOn = function (def) { const b = this.o.bgc; return b ? (lum(b) > .5 ? mix(b, '#1a1410', .85) : mix(b, '#fff8ee', .9)) : def; };

  // ---------- chữ có hiệu ứng ----------
  // chữ dài: tự xuống dòng (tối đa 4 dòng), dòng ở nửa dưới thì xếp ngược lên để không tràn khỏi khung
  PSlide.prototype.text = function (x, s, o) {
    if (!s || o.k <= 0) return; s = String(s).replace(/\s+$/,''); const W = this.c.width, H = this.c.height, max = o.max || W * .86;
    const f = z => `${o.w || 400} ${o.it ? 'italic ' : ''}${z}px ${o.font}`;
    x.save(); let sz = o.sz, L; const sp = q => { if ('letterSpacing' in x) x.letterSpacing = (o.sp || 0) * q + 'px'; };
    for (let n = 0; n < 10; n++) { x.font = f(sz); sp(sz); L = this.bal(this.wrap(x, s, max)); if (L.length <= (o.lines || 4) && L.every(l => x.measureText(l).width <= max * 1.02) && (!o.room || L.length * sz * (o.lh || 1.3) <= o.room)) break; if (sz < o.sz * .5) break; sz *= .9; }
    x.restore(); L = L.filter(Boolean); if (L.length <= 1) return this.text1(x, (L[0] || s), o);
    const lh = sz * (o.lh || 1.3), an = o.anchor || (o.y > H * .55 ? 'bottom' : 'top'), y0 = an === 'bottom' ? o.y - (L.length - 1) * lh : an === 'mid' ? o.y - (L.length - 1) * lh / 2 : o.y;
    L.forEach((l, i) => this.text1(x, l, Object.assign({}, o, { sz, y: y0 + i * lh, k: o.k - i * .15, max: max * 1.05 })));
  };
  // tiêu đề + lời của ảnh: xếp thành 1 khối, tự thu nhỏ cho vừa vùng chữ, canh theo anchor
  // đo khối tiêu đề + lời cho vừa vùng chữ
  PSlide.prototype.fitBlock = function (x, ttl, cap, o) {
    const W = this.c.width, H = this.c.height, S = this.S(), max = o.max || W * .86, tf = o.tfont || `'${this.o.script || S.script}', cursive`, tw = o.tw || 400;
    let ts = o.tsz || o.sz * 1.7, cs = o.sz, TL = [], CL = [], hh = 0; const room = o.room || H * .42;
    for (let n = 0; n < 16; n++) {
      x.save(); if ('letterSpacing' in x) x.letterSpacing = '0px'; x.font = `${tw} ${ts}px ${tf}`; TL = ttl ? this.bal(this.wrap(x, ttl, max)) : []; x.font = `${o.w || 400} ${o.it ? 'italic ' : ''}${cs}px ${o.font}`; if ('letterSpacing' in x) x.letterSpacing = (o.sp || 0) * cs + 'px'; CL = cap ? this.bal(this.wrap(x, cap, max)) : []; x.restore();
      hh = TL.length * ts * 1.12 + (TL.length && CL.length ? ts * .3 : 0) + CL.length * cs * 1.4;
      if (TL.length <= 2 && CL.length <= (o.lines || 4) && hh <= room) break; ts *= .9; cs *= .93;
    }
    return { TL, CL, ts, cs, hh, tf, tw, max };
  };
  // tiêu đề + lời của ảnh: xếp thành 1 khối, tự thu nhỏ cho vừa vùng chữ, canh theo anchor
  PSlide.prototype.block = function (x, ttl, cap, o) {
    ttl = String(ttl || '').trim(); cap = String(cap || '').trim(); if (!ttl && !o.fit) return this.text(x, cap, o); if (o.k <= 0) return;
    const H = this.c.height, F = o.fit || this.fitBlock(x, ttl, cap, o), { TL, CL, ts, cs, hh, tf, tw, max } = F, an = o.anchor || (o.y > H * .55 ? 'bottom' : 'top');
    const top = an === 'bottom' ? o.y - hh : an === 'mid' ? o.y - hh / 2 : an === 'box' ? o.y : o.y - ts * .85;
    let y = top + ts * .88, kk = o.k;
    TL.forEach(l => { this.text1(x, l, Object.assign({}, o, { sz: ts, y, font: tf, it: 0, w: tw, sp: o.tsp || 0, k: kk, max: max * 1.05, col: o.tcol || o.col, gold: o.tgold != null ? o.tgold : o.gold })); y += ts * 1.12; kk -= .15; });
    if (CL.length) { y += (TL.length ? ts * .3 : 0) - ts * .88 + cs * 1.05; CL.forEach(l => { this.text1(x, l, Object.assign({}, o, { sz: cs, y, k: kk - .2, max: max * 1.05 })); y += cs * 1.4; kk -= .15; }); }
  };
  // ảnh + chữ xếp chồng, cả khối nằm chính giữa màn hình, chữ không chạm ảnh
  PSlide.prototype.stack = function (x, im, ttl, cap, o) {
    const W = this.c.width, H = this.c.height, v = H > W, U = Math.min(W, H) / 1080;
    ttl = String(ttl || '').trim(); cap = String(cap || '').trim();
    const maxW = W * (v ? .84 : .62), F = this.fitBlock(x, ttl, cap, Object.assign({}, o, { max: maxW, room: H * (v ? .28 : .3) }));
    const gap = (v ? 56 : 44) * U, mg = (v ? 110 : 60) * U, ar = this.ok(im) ? Math.min(1.6, Math.max(.62, im.naturalWidth / im.naturalHeight)) : 1;
    let ph = H - mg * 2 - gap - F.hh, pw = ph * ar; const mw = W * (v ? .86 : .8); if (pw > mw) { pw = mw; ph = pw / ar; }
    const top = (H - (ph + gap + F.hh)) / 2, cy = top + ph / 2;
    if (o.frame) o.frame(W / 2, cy, pw, ph);
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 50 * U; x.shadowOffsetY = 14 * U; x.fillStyle = o.mat || '#000';
    const pad = o.pad || 0; x.fillRect(W / 2 - pw / 2 - pad, cy - ph / 2 - pad, pw + pad * 2, ph + pad * 2); x.restore();
    this.cover(x, im, W / 2, cy, pw, ph, o.z || 1.04, o.px || 0, 0);
    this.block(x, ttl, cap, Object.assign({}, o, { fit: F, anchor: 'box', y: top + ph + gap + (pad || 0) * .6 }));
  };
  PSlide.prototype.text1 = function (x, s, o) {
    if (!s) return; const k = o.k, fx = this.o.fx || 'fade'; if (k <= 0) return;
    const W = this.c.width; let sz = o.sz; x.save(); x.font = `${o.w || 400} ${o.it ? 'italic ' : ''}${sz}px ${o.font}`; if ('letterSpacing' in x) x.letterSpacing = (o.sp || 0) * sz + 'px';
    let tw = x.measureText(s).width; const max = o.max || W * .86; if (tw > max) { sz *= max / tw; x.font = `${o.w || 400} ${o.it ? 'italic ' : ''}${sz}px ${o.font}`; if ('letterSpacing' in x) x.letterSpacing = (o.sp || 0) * sz + 'px'; tw = x.measureText(s).width; }
    x.textAlign = o.al || 'center'; x.textBaseline = 'alphabetic';
    const fill = o.gold ? this.gold(x, o.y - sz, o.y + sz * .2) : o.col || '#fff';
    const draw = (t, xx, yy) => { x.fillStyle = fill; if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = sz * .3; } else if (o.shadow !== false) { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = sz * .18; } x.fillText(t, xx, yy); x.shadowBlur = 0; };
    const X0 = o.x != null ? o.x : W / 2, e = ease(k);
    if (fx === 'fade') { x.globalAlpha = e; draw(s, X0, o.y); }
    else if (fx === 'rise') { x.globalAlpha = e; draw(s, X0, o.y + (1 - e) * sz * .8); }
    else if (fx === 'slidein') { x.globalAlpha = e; draw(s, X0 - (1 - e) * W * .12, o.y); }
    else if (fx === 'zoom') { x.globalAlpha = e; if ('filter' in x) x.filter = `blur(${(1 - e) * 12}px)`; x.translate(X0, o.y); x.scale(1 + (1 - e) * .3, 1 + (1 - e) * .3); draw(s, 0, 0); }
    else if (fx === 'write') { const p = cl(k * 1.05), left = x.textAlign === 'left' ? X0 : X0 - tw / 2; x.beginPath(); x.rect(left - 30, o.y - sz * 1.4, (tw + 60) * p, sz * 2.2); x.clip(); draw(s, X0, o.y); }
    else { const ch = [...s], n = ch.length; x.textAlign = 'left'; let cx = (x.textAlign, o.al === 'left' ? X0 : X0 - tw / 2); const sp = ('letterSpacing' in x) ? (o.sp || 0) * sz : 0;
      ch.forEach((c, i) => { const kk = cl(k * (n * .3 + 1) - i * .3); if (fx === 'type') { if (kk > 0) { x.globalAlpha = 1; draw(c, cx, o.y); } } else if (kk > 0) { x.globalAlpha = ease(kk); draw(c, cx, o.y - (1 - ease(kk)) * sz * .7); } cx += x.measureText(c).width + sp; }); }
    x.restore();
  };

  // ---------- cảnh câu chuyện ----------
  PSlide.prototype.wrap = function (x, s, max) { const out = []; String(s || '').split(/\n/).forEach(par => { const w = par.split(/\s+/).filter(Boolean); let ln = '';
    // chữ quá dài không có dấu cách → cắt theo ký tự cho vừa khung
    const brk = t => { const r = []; let c = ''; for (const ch of [...t]) { if (c && x.measureText(c + ch).width > max) { r.push(c); c = ch; } else c += ch; } r.push(c); return r; };
    w.flatMap(t => x.measureText(t).width > max ? brk(t) : [t]).forEach(t => { const tt = ln ? ln + ' ' + t : t; if (x.measureText(tt).width > max && ln) { out.push(ln); ln = t; } else ln = tt; }); out.push(ln); }); return out; };
  // tránh 1 chữ lẻ rớt xuống dòng cuối
  PSlide.prototype.bal = function (L) { if (L.length > 1) { const a = L[L.length - 2].split(' '), b = L[L.length - 1].split(' '); if (b.length === 1 && a.length > 2) { b.unshift(a.pop()); L[L.length - 2] = a.join(' '); L[L.length - 1] = b.join(' '); } } return L; };
  PSlide.prototype.story = function (x, sc, u, D) {
    const W = this.c.width, H = this.c.height, v = H > W, U = Math.min(W, H) / 1080, st = this.o.style || 'cinema', S = this.S(), s = sc.s;
    const sf = `'${this.o.serif || S.font}', serif`, scr = `'${this.o.script || S.script}', cursive`, im = this.ims[sc.bg], light = st === 'polaroid' || st === 'han';
    const ink = light ? this.inkOn('#3a2a20') : '#fff', mut = this.o.accent || (light ? '#8a6f5a' : '#f2d48a');
    if (light) { this.flat(x, st === 'han' ? '#f7f5f0' : '#efe7da', st === 'han' ? '#f7f5f0' : '#efe7da'); if (this.ok(im)) { x.save(); x.globalAlpha = .12; if ('filter' in x) x.filter = 'blur(18px) grayscale(.4)'; this.cover(x, im, W / 2, H / 2, W * 1.1, H * 1.1, 1); x.restore(); } this.grain(x, .05); }
    else { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); this.blurBg(x, im, st === 'beat' ? .62 : .58); if (st !== 'beat') this.grain(x, .06); this.vig(x, .5); }
    const tk = (u - .4) / 1.2, maxW = v ? W * .8 : W * .58, cx = W / 2;
    // đoạn văn: tự co chữ cho vừa khung
    let sz = (v ? 50 : 44) * U, lines; const font = z => `italic 400 ${z}px ${sf}`, room = H * (v ? .46 : .42);
    for (let n = 0; n < 12; n++) { x.font = font(sz); lines = this.bal(this.wrap(x, s.text, maxW)); if (lines.length * sz * 1.5 <= room) break; sz *= .9; }
    const lh = sz * 1.5, tsz = (v ? 96 : 90) * U, top = H / 2 - (tsz * 1.1 + (s.date ? 60 * U : 0) + 68 * U + lines.length * lh) / 2;
    let y = top;
    if (s.date) { y += 30 * U; this.text(x, String(s.date).toUpperCase(), { k: tk, y, sz: 30 * U, font: sf, col: mut, gold: !light, sp: .35, shadow: !light, max: maxW }); y += 30 * U; }
    y += tsz * .95; this.text(x, s.title || '', { k: tk - .25, y, sz: tsz, font: scr, col: ink, gold: !light && st === 'glam', shadow: !light, glow: light ? null : 'rgba(255,214,150,.35)', max: maxW });
    y += 58 * U; const rw = Math.min(maxW * .3, 180 * U) * ease(tk - .4); if (rw > 0) { x.save(); x.strokeStyle = mut; x.globalAlpha = .8; x.lineWidth = 2 * U; x.beginPath(); x.moveTo(cx - rw, y); x.lineTo(cx + rw, y); x.stroke(); x.restore(); }
    y += 10 * U;
    lines.forEach((ln, i) => { y += lh; this.text(x, ln, { k: tk - .6 - i * .28, y, sz, font: sf, it: 1, col: ink, shadow: !light, max: maxW * 1.02 }); });
  };

  // ---------- mẫu chữ một bên – ảnh một bên ----------
  PSlide.prototype.lux = function (x, sc, u, idx) {
    const W = this.c.width, H = this.c.height, v = H > W, U = Math.min(W, H) / 1080, st = this.o.style, th = Object.assign({}, LUX[st]), S = this.S(), D = this.dur(sc), n = this.ims.length;
    if (this.o.bgc) { const b = this.o.bgc, dk = lum(b) < .5; th.bg = [b, mix(b, dk ? '#000000' : '#a89880', .2)]; th.ink = this.inkOn(th.ink); th.gold = dk ? 1 : 0; }
    if (this.o.accent) th.mut = this.o.accent;
    const t = (performance.now() - this.t0) / 1000, sf = `'${this.o.serif || S.font}', serif`, scr = `'${this.o.script || S.script}', cursive`;
    const ii = sc.k === 'ph' ? sc.i : sc.k === 'sto' ? sc.bg : sc.k === 'open' ? 0 : Math.max(0, n - 1), im = this.ims[ii];
    // nền
    const g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (th.gold) { const rg = x.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.max(W, H) * .7); rg.addColorStop(0, 'rgba(255,215,150,.10)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H); }
    // vị trí ảnh / chữ – đổi bên luân phiên
    const side = idx % 2 ? -1 : 1, sh = th.shape; let pcx, pcy, pw, ph, tcx, tcy, tw, th2;
    if (!v) {
      if (sh === 'bleed') { pw = W * .52; ph = H; pcx = side > 0 ? W - pw / 2 : pw / 2; pcy = H / 2; tcx = side > 0 ? (W - pw) / 2 : pw + (W - pw) / 2; tw = (W - pw) * .74; }
      else { pw = sh === 'oval' ? H * .6 : sh === 'arch' ? H * .58 : sh === 'duo' ? H * .62 : W * .4; ph = sh === 'oval' ? H * .8 : sh === 'arch' ? H * .82 : sh === 'duo' ? H * .74 : H * .76; pcx = W / 2 + side * W * .22; pcy = H / 2; tcx = W / 2 - side * W * .2; tw = W * .36; }
      tcy = H / 2; th2 = H * .8;
    } else {
      if (sh === 'bleed') { pw = W; ph = H * .58; pcx = W / 2; pcy = ph / 2; tcy = ph + (H - ph) / 2; }
      else { pw = sh === 'oval' ? W * .66 : sh === 'arch' ? W * .64 : W * .74; ph = sh === 'oval' ? H * .46 : sh === 'arch' ? H * .48 : H * .46; pcx = W / 2; pcy = H * .32; tcy = H * .77; }
      tcx = W / 2; tw = W * .84; th2 = H * .36;
    }
    const r = ease(u / 1.4), kb = 1.04 + .08 * (u / D);
    // hiệu ứng nền
    if (th.fx === 'paper' || th.fx === 'mag') this.grain(x, .035);
    if (th.fx === 'mag') { // số lớn chữ viền + chữ dọc
      const nn = sc.k === 'ph' ? String(sc.i + 1).padStart(2, '0') : sc.k === 'sto' ? '' : sc.k === 'open' ? '' : '';
      x.save(); x.globalAlpha = .06 * r; x.strokeStyle = th.ink; x.lineWidth = 1.5 * U; x.font = `700 ${(v ? 300 : 420) * U}px '${this.o.serif || S.font}', serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(nn, tcx, tcy - (v ? 20 : 40) * U); x.restore();
      if (!v) { x.save(); x.translate(side > 0 ? 54 * U : W - 54 * U, H / 2); x.rotate(-Math.PI / 2); x.font = `500 ${20 * U}px ${sf}`; x.fillStyle = th.mut; x.textAlign = 'center'; if ('letterSpacing' in x) x.letterSpacing = 10 * U + 'px'; x.fillText('THE WEDDING ISSUE  ·  ' + (this.o.date || ''), 0, 0); x.restore(); }
    }
    // ảnh
    const gs = (y0, y1) => this.gold(x, y0, y1);
    if (sh === 'rect') {
      const off = 22 * U; x.save(); x.globalAlpha = r; x.strokeStyle = gs(pcy - ph / 2, pcy + ph / 2); x.lineWidth = 2 * U; x.strokeRect(pcx - pw / 2 + side * off, pcy - ph / 2 + off, pw, ph); x.restore();
      x.save(); x.shadowColor = 'rgba(60,40,20,.25)'; x.shadowBlur = 40 * U; x.shadowOffsetY = 14 * U; x.fillStyle = '#fff'; const rw = pw * r, x0 = side > 0 ? pcx + pw / 2 - rw : pcx - pw / 2; x.fillRect(x0, pcy - ph / 2, rw, ph); x.restore();
      x.save(); x.beginPath(); x.rect(x0, pcy - ph / 2, rw, ph); x.clip(); this.cover(x, im, pcx, pcy, pw, ph, kb, side * (u / D - .5) * .5, 0); x.restore();
    } else if (sh === 'bleed') {
      const rw = (v ? ph : pw) * r; x.save(); x.beginPath(); if (v) x.rect(0, 0, W, rw); else x.rect(side > 0 ? W - rw : 0, 0, rw, H); x.clip(); this.cover(x, im, pcx, pcy, pw, ph, kb, 0, -.1 + .2 * (u / D)); x.restore();
      x.save(); x.fillStyle = th.ink; if (v) x.fillRect(W * .08, ph + 26 * U, W * .84 * r, 2 * U); else x.fillRect(side > 0 ? W - pw - 3 * U : pw, H * .5 - H * .3 * r, 3 * U, H * .6 * r); x.restore();
    } else if (sh === 'arch') {
      const arch = (c, w, h) => { const rr = w / 2; x.beginPath(); x.moveTo(pcx - w / 2, pcy + h / 2); x.lineTo(pcx - w / 2, pcy - h / 2 + rr); x.arc(pcx, pcy - h / 2 + rr, rr, Math.PI, 0); x.lineTo(pcx + w / 2, pcy + h / 2); x.closePath(); };
      x.save(); x.globalAlpha = r; x.strokeStyle = gs(pcy - ph / 2, pcy + ph / 2); x.lineWidth = 2.5 * U; arch(0, pw + 34 * U, ph + 34 * U); x.stroke(); x.lineWidth = 1 * U; arch(0, pw + 56 * U, ph + 56 * U); x.stroke(); x.restore();
      x.save(); arch(0, pw, ph); x.clip(); x.beginPath(); x.rect(pcx - pw, pcy + ph / 2 - ph * r, pw * 2, ph * r); x.clip(); this.cover(x, im, pcx, pcy, pw, ph, kb); x.restore();
    } else if (sh === 'oval') {
      const z = .9 + .1 * r; x.save(); x.globalAlpha = r; x.strokeStyle = gs(pcy - ph / 2, pcy + ph / 2);
      x.lineWidth = 3 * U; x.beginPath(); x.ellipse(pcx, pcy, (pw / 2 + 22 * U) * z, (ph / 2 + 22 * U) * z, 0, 0, 7); x.stroke(); x.lineWidth = 1 * U; x.beginPath(); x.ellipse(pcx, pcy, (pw / 2 + 36 * U) * z, (ph / 2 + 36 * U) * z, 0, 0, 7); x.stroke();
      x.beginPath(); x.ellipse(pcx, pcy, pw / 2 * z, ph / 2 * z, 0, 0, 7); x.clip(); this.cover(x, im, pcx, pcy, pw, ph, kb); x.restore();
    } else { // duo: ảnh trước nằm nghiêng phía sau, ảnh hiện tại trượt lên
      const card = (img, cx, cy, w, h, rot, a) => { x.save(); x.globalAlpha = a; x.translate(cx, cy); x.rotate(rot); x.shadowColor = 'rgba(40,40,30,.3)'; x.shadowBlur = 36 * U; x.shadowOffsetY = 12 * U; x.fillStyle = '#fdfcf8';
        const b = 16 * U; x.fillRect(-w / 2 - b, -h / 2 - b, w + b * 2, h + b * 2); x.shadowColor = 'transparent'; this.cover(x, img, 0, 0, w, h, 1.03); x.restore(); };
      const prev = this.ims[(ii + n - 1) % Math.max(1, n)];
      card(prev, pcx - side * pw * .2, pcy - ph * .06, pw * .7, ph * .7, -side * .08, .95);
      card(im, pcx + side * pw * .08, pcy + ph * .06 + (1 - r) * H * .3, pw * .78, ph * .82, side * .035, r);
    }
    // hạt trang trí
    if (th.fx === 'dust') { x.save(); x.globalCompositeOperation = 'lighter'; this.spark.forEach((p, k) => { const yy = ((p.y - t * p.v * .35) % H + H) % H, xx = (p.x + Math.sin(t * .6 + p.ph) * 30) % W, a = .25 + .5 * Math.abs(Math.sin(t * 1.5 + p.ph));
      x.fillStyle = `rgba(255,214,140,${a * .5})`; x.beginPath(); x.arc(xx, yy, p.r * .5 * U, 0, 7); x.fill(); if (k % 9 === 0) this.sparkle(x, xx, yy, p.r * 1.6 * U, t + p.ph, `rgba(255,232,170,${a})`); }); x.restore(); }
    if (th.fx === 'petal') { x.save(); this.spark.slice(0, 26).forEach(p => { const yy = ((p.y + t * p.v * .5) % (H + 60) + H + 60) % (H + 60) - 30, xx = p.x + Math.sin(t * .8 + p.ph) * 60 * U;
      x.save(); x.translate(xx, yy); x.rotate(t * .7 + p.ph); x.fillStyle = `rgba(242,${150 + (p.r * 6 | 0)},${150 + (p.r * 4 | 0)},.55)`; x.beginPath(); x.ellipse(0, 0, p.r * 2.2 * U, p.r * 1.2 * U, 0, 0, 7); x.fill(); x.restore(); }); x.restore(); }
    // chữ
    const tk = (u - .5) / 1.3, I = [], n1 = this.o.n1 || '', n2 = this.o.n2 || '', K = v ? 1.05 : 1;
    const T = (s, sz, font, o) => { if (s) I.push(Object.assign({ s, sz: sz * U * K, font, lh: sz * U * K * 1.3 }, o || {})); }, R = () => I.push({ rule: 1, lh: 46 * U });
    const lab = { sz: 24, sp: .42, col: th.mut, lh: 24 * U * K * 2.2 };
    if (sc.k === 'open' || sc.k === 'end') {
      if (sc.k === 'open') T((this.o.title || 'Save the date').toUpperCase(), lab.sz, sf, lab); else T((this.o.end || 'Thank you'), 96, scr, { col: th.ink, gold: th.gold, lh: 96 * U * K * 1.25 });
      if (sc.k === 'open') { T(n1, 112, scr, { col: th.ink, gold: th.gold, lh: 112 * U * K * 1.05 }); T('&', 56, scr, { col: th.mut, lh: 56 * U * K * 1.1 }); T(n2, 112, scr, { col: th.ink, gold: th.gold, lh: 112 * U * K * 1.15 }); }
      else T(`${n1} & ${n2}`.toUpperCase(), 26, sf, { col: th.ink, sp: .3 });
      R(); T(this.o.date || '', 32, sf, { col: th.ink, sp: .3 });
    } else if (sc.k === 'ph') {
      const cap = (this.o.photos[sc.i] || {}).cap || '', ttl = (this.o.photos[sc.i] || {}).ttl || '';
      T(`KỶ NIỆM ${String(sc.i + 1).padStart(2, '0')}`, lab.sz, sf, lab);
      if (ttl) { let tz = 96, tl2; for (let q = 0; q < 8; q++) { x.font = `${tz * U * K}px ${scr}`; tl2 = this.bal(this.wrap(x, ttl, tw * .92)); if (tl2.length <= 2 && tl2.length * tz <= 200) break; tz *= .9; } tl2.forEach(l => T(l, tz, scr, { col: th.ink, gold: th.gold, lh: tz * U * K * 1.15 })); }
      if (cap && ttl) { let cz = 36, cl2; for (let q = 0; q < 8; q++) { x.font = `italic ${cz * U * K}px ${sf}`; cl2 = this.bal(this.wrap(x, cap, tw * .9)); if (cl2.length * cz * 1.5 <= 240) break; cz *= .92; } cl2.forEach(l => T(l, cz, sf, { col: th.ink, it: 1, lh: cz * U * K * 1.5 })); }
      else if (cap) { let cz = 80, cl2; for (let q = 0; q < 8; q++) { x.font = `${cz * U * K}px ${scr}`; cl2 = this.bal(this.wrap(x, cap, tw * .92)); if (cl2.length * cz <= 300) break; cz *= .9; } cl2.forEach(l => T(l, cz, scr, { col: th.ink, gold: th.gold, lh: cz * U * K * 1.2 })); }
      else { T(n1, 96, scr, { col: th.ink, gold: th.gold, lh: 96 * U * K * 1.1 }); T('& ' + n2, 96, scr, { col: th.ink, gold: th.gold, lh: 96 * U * K * 1.2 }); }
      R(); T(cap ? `${n1} & ${n2}`.toUpperCase() : (this.o.date || ''), 22, sf, { col: th.mut, sp: .3 });
    } else {
      const s2 = sc.s; T(String(s2.date || '').toUpperCase(), lab.sz, sf, lab); T(s2.title || '', 84, scr, { col: th.ink, gold: th.gold, lh: 84 * U * K * 1.25 }); R();
      let sz = 38 * K, L; for (let q = 0; q < 12; q++) { x.font = `italic 400 ${sz * U}px ${sf}`; L = this.bal(this.wrap(x, s2.text, tw)); const hh = I.reduce((a, b) => a + b.lh, 0) + L.length * sz * U * 1.55; if (hh <= th2) break; sz *= .9; }
      L.forEach(l => I.push({ s: l, sz: sz * U, font: sf, it: 1, col: th.ink, lh: sz * U * 1.55 }));
    }
    // đo chiều cao nét thật của từng dòng (chữ thảo có nét bay cao) → không dòng nào đè nhau
    I.forEach(it => { if (it.rule) return; x.font = `${it.it ? 'italic ' : ''}400 ${it.sz}px ${it.font}`; const m = x.measureText(it.s), sc2 = Math.min(1, tw / (m.width || 1)), a = (m.actualBoundingBoxAscent || it.sz * .8) * sc2, d = (m.actualBoundingBoxDescent || it.sz * .2) * sc2, ink = a + d, gap = 10 * U;
      if (ink + gap > it.lh) it.lh = ink + gap; it.bl = (it.lh - ink) / 2 + a; });
    let y = tcy - I.reduce((a, b) => a + b.lh, 0) / 2;
    I.forEach((it, i) => { const k = tk - i * .16;
      if (it.rule) { const rw = Math.min(tw * .22, 120 * U) * ease(k); if (rw > 0) { x.save(); x.strokeStyle = th.mut; x.lineWidth = 1.5 * U; x.beginPath(); x.moveTo(tcx - rw, y + it.lh / 2); x.lineTo(tcx + rw, y + it.lh / 2); x.stroke();
        x.fillStyle = th.mut; x.translate(tcx, y + it.lh / 2); x.rotate(Math.PI / 4); x.globalAlpha = ease(k); x.fillRect(-4 * U, -4 * U, 8 * U, 8 * U); x.restore(); } y += it.lh; return; }
      this.text(x, it.s, { k, y: y + it.bl, x: tcx, sz: it.sz, font: it.font, it: it.it, sp: it.sp, col: it.col, gold: it.gold, shadow: false, glow: it.gold ? 'rgba(255,210,140,.25)' : null, max: tw }); y += it.lh; });
  };

  // ---------- từng cảnh theo phong cách ----------
  PSlide.prototype.scene = function (x, sc, u, idx) {
    if (LUX[this.o.style]) return this.lux(x, sc, u, idx);
    if (sc.k === 'sto') return this.story(x, sc, u, this.dur(sc));
    const W = this.c.width, H = this.c.height, v = H > W, U = Math.min(W, H) / 1080, st = this.o.style || 'cinema', S = this.S(), D = this.per();
    const im = sc.k === 'ph' ? this.ims[sc.i] : this.ims[sc.k === 'open' ? 0 : this.ims.length - 1];
    const cap = sc.k === 'ph' ? ((this.o.photos[sc.i] || {}).cap || '') : '', ttl = sc.k === 'ph' ? ((this.o.photos[sc.i] || {}).ttl || '') : '';
    const kb = 1.04 + .1 * (u / D), dir = idx % 2 ? 1 : -1, tk = (u - .5) / 1.4;
    const n1 = this.o.n1 || '', n2 = this.o.n2 || '', nm = `${n1} & ${n2}`;
    const title = sc.k === 'open' ? (this.o.title || 'Save the date') : sc.k === 'end' ? (this.o.end || 'Thank you') : '';
    const sf = `'${this.o.serif || S.font}', serif`, scr = `'${this.o.script || S.script}', cursive`;
    // ----- ĐIỆN ẢNH
    if (st === 'cinema') {
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      if (sc.k === 'ph' && (ttl || cap)) { this.blurBg(x, im, .72); this.grain(x, .06); this.vig(x, .6); this.stack(x, im, ttl, cap, { k: tk, z: kb, px: dir * (u / D - .5) * .8, sz: 42 * U, tsz: 84 * U, font: sf, it: 1, sp: .04, col: '#f4efe6' }); return; }
      this.cover(x, im, W / 2, H / 2, W, H, kb, dir * (u / D - .5) * .8, 0);
      if (sc.k !== 'ph') { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, W, H); }
      this.grain(x, .08); this.vig(x, .55);
      const bar = H * (v ? .1 : .11); x.fillStyle = '#000'; x.fillRect(0, 0, W, bar); x.fillRect(0, H - bar, W, bar);
      if (sc.k === 'ph') this.block(x, ttl, cap, { k: tk, y: H - bar - 50 * U, sz: 46 * U, font: sf, it: 1, sp: .06, anchor: 'bottom', room: H * .45 });
      else { this.text(x, title.toUpperCase(), { k: tk, y: H * .4, sz: 34 * U, font: sf, sp: .45 }); this.text(x, nm, { k: tk - .4, y: H * .55, sz: 130 * U, font: scr, shadow: true });
        this.text(x, this.o.date || '', { k: tk - .8, y: H * .65, sz: 40 * U, font: sf, sp: .3 }); }
      return;
    }
    // ----- POLAROID
    if (st === 'polaroid') {
      this.flat(x, '#efe7da', '#e3d6c3'); this.grain(x, .06);
      const pw = v ? W * .74 : H * .66, ph = pw * 1.2, cy = H * (v ? .46 : .5);
      const card = (img, rot, dx, dy, a, txt, drop) => { x.save(); x.globalAlpha = a; x.translate(W / 2 + dx, cy + dy - drop * H * .7); x.rotate(rot + drop * .3);
        x.shadowColor = 'rgba(60,40,20,.35)'; x.shadowBlur = 40 * U; x.shadowOffsetY = 16 * U; x.fillStyle = '#fdfbf6'; x.fillRect(-pw / 2, -ph / 2, pw, ph); x.shadowColor = 'transparent';
        this.cover(x, img, 0, -ph / 2 + pw * .08 + pw * .84 / 2, pw * .84, pw * .84, 1.02);
        if (txt) { x.translate(0, ph / 2 - pw * .1); this.block(x, txt[0], txt[1], { k: 1, y: -pw * .04, x: 0, sz: txt[0] ? 34 * U : 64 * U, tsz: 72 * U, font: txt[0] ? sf : scr, it: txt[0] ? 1 : 0, col: '#3a2a20', shadow: false, max: pw * .88, anchor: 'mid', lh: 1.15, room: pw * .21 }); } x.restore(); };
      // các ảnh trước nằm chồng phía dưới
      if (sc.k === 'ph') for (let j = Math.max(0, sc.i - 2); j < sc.i; j++) card(this.ims[j], (j % 2 ? 1 : -1) * .07, (j % 2 ? 1 : -1) * 30 * U, 10 * U, 1, '', 0);
      const d = 1 - ease(u / .9);
      if (sc.k === 'ph') card(im, dir * .035, 0, 0, 1, (ttl || cap) ? [ttl, cap] : '', d);
      else { card(im, -.04, 0, 0, 1, '', d); x.fillStyle = this.o.bgc ? this.o.bgc + 'b8' : 'rgba(239,231,218,.72)'; x.fillRect(0, 0, W, H);
        this.text(x, title.toUpperCase(), { k: tk, y: H * .38, sz: 32 * U, font: sf, col: this.o.accent || '#6b5444', sp: .4, shadow: false }); this.text(x, n1, { k: tk - .3, y: H * .5, sz: 120 * U, font: scr, col: this.inkOn('#3a2a20'), shadow: false });
        this.text(x, '& ' + n2, { k: tk - .6, y: H * .62, sz: 120 * U, font: scr, col: this.inkOn('#3a2a20'), shadow: false }); this.text(x, this.o.date || '', { k: tk - .9, y: H * .72, sz: 38 * U, font: sf, col: '#6b5444', sp: .25, shadow: false }); }
      return;
    }
    // ----- CUỘN PHIM
    if (st === 'film') {
      this.flat(x, '#121010', '#121010');
      const fh = v ? W * .78 : H * .56, fw = fh * (v ? .82 : 1.42), cy = v ? H / 2 - 60 * U : H * .43, gap = 40 * U;
      x.fillStyle = '#050404'; x.fillRect(0, cy - fh / 2 - 70 * U, W, fh + 140 * U);
      const off = (u / D) * (fw + gap) * .35;
      for (let k = 0; k < 36; k++) { const hx = ((k * 70 * U - off * 1.6) % (W + 70 * U) + W + 70 * U) % (W + 70 * U) - 35 * U; x.fillStyle = '#efe6d4'; [cy - fh / 2 - 46 * U, cy + fh / 2 + 22 * U].forEach(hy => { x.beginPath(); x.roundRect ? x.roundRect(hx, hy, 34 * U, 24 * U, 5 * U) : x.rect(hx, hy, 34 * U, 24 * U); x.fill(); }); }
      const all = this.ims.length ? this.ims : [im], ci = sc.k === 'ph' ? sc.i : sc.k === 'open' ? 0 : all.length - 1;
      for (let j = -2; j <= 2; j++) { const img = all[(ci + j + all.length * 3) % all.length], cx = W / 2 + j * (fw + gap) - off; this.cover(x, img, cx, cy, fw, fh, 1.02); if (j) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(cx - fw / 2, cy - fh / 2, fw, fh); } }
      x.fillStyle = this.o.accent || '#e7a74a'; x.font = `${22 * U}px monospace`; x.textAlign = 'left'; x.fillText(`KODAK 400  ${String(ci + 1).padStart(2, '0')}A`, 40 * U, cy - fh / 2 - 54 * U);
      this.grain(x, .1);
      const ty = cy + fh / 2 + (v ? 170 : 130) * U;
      if (sc.k === 'ph') this.block(x, ttl, cap, { k: tk, y: ty - (v ? 40 : ttl ? 0 : 60) * U, sz: 40 * U, font: sf, col: '#f3ead8', sp: .08, anchor: 'top', lines: v ? 5 : 2, room: v ? H * .3 : H * .2, tsz: v ? 80 * U : 60 * U });
      else { this.text(x, nm, { k: tk, y: ty, sz: 86 * U, font: scr, col: '#f3ead8' }); this.text(x, (title + (this.o.date ? '  ·  ' + this.o.date : '')).toUpperCase(), { k: tk - .5, y: cy - fh / 2 - 100 * U, sz: 28 * U, font: sf, col: this.o.accent || '#e7a74a', sp: .3 }); }
      return;
    }
    // ----- LẤP LÁNH VÀNG
    if (st === 'glam') {
      this.blurBg(x, im, .55);
      const fw = v ? W * .78 : H * .66, fh = fw * 1.25, cy = H * (v ? .44 : .47), fc = !v && sc.k === 'ph' && (ttl || cap) ? W * .655 : W / 2;
      x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60 * U; x.fillStyle = '#000'; x.fillRect(fc - fw / 2, cy - fh / 2, fw, fh); x.restore();
      this.cover(x, im, fc, cy, fw, fh, kb);
      x.strokeStyle = this.gold(x, cy - fh / 2, cy + fh / 2); x.lineWidth = 5 * U; x.strokeRect(fc - fw / 2 - 16 * U, cy - fh / 2 - 16 * U, fw + 32 * U, fh + 32 * U); x.lineWidth = 1.5 * U; x.strokeRect(fc - fw / 2 - 28 * U, cy - fh / 2 - 28 * U, fw + 56 * U, fh + 56 * U);
      const t = (performance.now() - this.t0) / 1000;
      this.spark.forEach(p => { const y = (p.y + t * p.v) % (H + 40) - 20; this.sparkle(x, p.x + Math.sin(t + p.ph) * 20, y, p.r * U * 1.4, t + p.ph, `rgba(255,226,150,${.4 + .6 * Math.abs(Math.sin(t * 2 + p.ph))})`); });
      if (!v) { if (sc.k !== 'ph') { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, W, H); } }
      const ty = cy + fh / 2 + (v ? 150 : 0) * U;
      if (v) { if (sc.k === 'ph') this.block(x, ttl, cap, { k: tk, y: ty - 30 * U, anchor: 'top', room: H - ty - 60 * U, sz: ttl ? 40 * U : 80 * U, tsz: 90 * U, font: ttl ? sf : scr, it: ttl ? 1 : 0, gold: 1, glow: 'rgba(255,214,140,.5)' }); else { this.text(x, nm, { k: tk, y: ty, sz: 100 * U, font: scr, gold: 1, glow: 'rgba(255,214,140,.5)' }); this.text(x, (this.o.date || title).toUpperCase(), { k: tk - .5, y: ty + 80 * U, sz: 34 * U, font: sf, gold: 1, sp: .3 }); } }
      else { const lx = W * .17; if (sc.k === 'ph') this.block(x, ttl, cap, { k: tk, y: H * .47, x: W * .263, anchor: 'mid', lines: 6, room: H * .8, sz: ttl ? 36 * U : 60 * U, tsz: 84 * U, max: W * .25, font: ttl ? sf : scr, it: ttl ? 1 : 0, gold: 1, glow: 'rgba(255,214,140,.5)' });
        else { this.text(x, title.toUpperCase(), { k: tk, y: H * .42, x: lx, sz: 30 * U, font: sf, gold: 1, sp: .35, max: W * .28 }); this.text(x, n1, { k: tk - .3, y: H * .54, x: lx, sz: 96 * U, font: scr, gold: 1, max: W * .3, glow: 'rgba(255,214,140,.5)' });
          this.text(x, '& ' + n2, { k: tk - .5, y: H * .54, x: W - lx, sz: 96 * U, font: scr, gold: 1, max: W * .3, glow: 'rgba(255,214,140,.5)' }); this.text(x, this.o.date || '', { k: tk - .8, y: H * .42, x: W - lx, sz: 34 * U, font: sf, gold: 1, sp: .2, max: W * .28 }); } }
      return;
    }
    // ----- TỐI GIẢN HÀN QUỐC
    if (st === 'han') {
      this.flat(x, '#f7f5f0', '#f7f5f0');
      const ink = this.inkOn('#2f2b26'), mut = this.o.accent || '#8b847a', NM = sc.k !== 'ph', N1 = n1.replace(/ /g, '\u2002'), N2 = n2.replace(/ /g, '\u2002');
      // tên cô dâu chú rể: 3 dòng (tên – & – tên), cùng cỡ chữ, to và cân đối
      const nmx = v ? W * .82 : W * .32; let nz = (v ? 150 : 130) * U;
      if (NM) { x.save(); for (let q = 0; q < 20; q++) { x.font = `400 ${nz}px ${scr}`; if (Math.max(x.measureText(N1).width, x.measureText(N2).width) <= nmx) break; nz *= .94; } x.restore(); }
      const head = title ? 24 * U * 1.6 + 34 * U : 0, dt = this.o.date ? 40 * U + 26 * U : 0, NH = head + nz * 1.0 + nz * .7 + nz * 1.05 + dt;
      let fh = v ? H * .62 : H * .72, cy = v ? H * .42 : H / 2;
      if (v && NM) { const gp = 90 * U; fh = Math.min(fh, H - NH - gp - 260 * U); cy = (H - (fh + gp + NH)) / 2 + fh / 2 + 40 * U; }
      const fw = fh * .8, fx2 = v ? W / 2 : W * .33;
      x.save(); x.shadowColor = 'rgba(0,0,0,.12)'; x.shadowBlur = 30 * U; x.fillStyle = '#fff'; x.fillRect(fx2 - fw / 2, cy - fh / 2, fw, fh); x.restore();
      this.cover(x, im, fx2, cy, fw, fh, kb * .98 + .02);
      const tx = v ? W / 2 : W * .67, al = 'center';
      x.fillStyle = mut; x.font = `${22 * U}px ${sf}`; x.textAlign = 'left'; if ('letterSpacing' in x) x.letterSpacing = 6 * U + 'px'; x.fillText(this.o.date || '', 50 * U, 70 * U); x.textAlign = 'right';
      x.fillText(`${String((sc.k === 'ph' ? sc.i + 1 : sc.k === 'open' ? 0 : this.ims.length + 1)).padStart(2, '0')} / ${String(this.ims.length + 1).padStart(2, '0')}`, W - 50 * U, 70 * U); if ('letterSpacing' in x) x.letterSpacing = '0px';
      const ty = v ? cy + fh / 2 + 130 * U : H * .5;
      if (sc.k === 'ph') this.block(x, ttl, cap, { k: tk, y: ty, x: tx, al, anchor: v ? 'top' : 'mid', room: v ? H * .28 : H * .7, tsz: 92 * U, tcol: ink, sz: (v ? 44 : 40) * U, font: sf, it: 1, col: ink, shadow: false, max: v ? W * .84 : W * .3 });
      else {
        const o0 = { x: tx, al, shadow: false, max: nmx * 1.04 };
        let y = v ? cy + fh / 2 + 90 * U : H / 2 - NH / 2;
        if (title) { y += 24 * U * 1.2; this.text1(x, title.toUpperCase(), Object.assign({}, o0, { k: tk, y, sz: 24 * U, font: sf, col: mut, sp: .5 })); y += 24 * U * .4 + 34 * U; }
        y += nz * .82; this.text1(x, N1, Object.assign({}, o0, { k: tk - .3, y, sz: nz, font: scr, col: ink }));
        y += nz * .7; this.text1(x, '&', Object.assign({}, o0, { k: tk - .45, y: y - nz * .02, sz: nz * .62, font: scr, col: mut }));
        y += nz * 1.05; this.text1(x, N2, Object.assign({}, o0, { k: tk - .6, y, sz: nz, font: scr, col: ink }));
        if (this.o.date) { y += nz * .18 + 40 * U + 22 * U; this.text1(x, this.o.date, Object.assign({}, o0, { k: tk - .8, y, sz: 26 * U, font: sf, col: mut, sp: .3 })); }
      }
      return;
    }
    // ----- NHỊP NHANH
    if (st === 'beat') {
      const punch = 1 + .18 * Math.pow(1 - cl(u / .45), 3) + .03 * (u / D), shake = u < .25 ? (Math.random() - .5) * 18 * U : 0;
      if (sc.k === 'ph' && (ttl || cap)) { this.blurBg(x, im, .6); x.save(); x.translate(shake, shake * .6); this.stack(x, im, ttl.toUpperCase(), cap, { k: ease(cl((u - .1) / .3)) * 1.6, z: punch, mat: '#fff', pad: 10 * U, sz: 38 * U, tsz: (v ? 96 : 84) * U, tfont: "'Be Vietnam Pro', sans-serif", tw: 900, font: "'Be Vietnam Pro', sans-serif", col: '#fff' }); x.restore(); if (u < .12) { x.fillStyle = `rgba(255,255,255,${1 - u / .12})`; x.fillRect(0, 0, W, H); } return; }
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.save(); x.translate(shake, shake * .6); this.cover(x, im, W / 2, H / 2, W, H, punch); x.restore();
      if (sc.k !== 'ph') { x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, 0, W, H); }
      this.vig(x, .5);
      if (u < .12) { x.fillStyle = `rgba(255,255,255,${1 - u / .12})`; x.fillRect(0, 0, W, H); }
      const big = `900 ${(v ? 110 : 120) * U}px 'Be Vietnam Pro', sans-serif`;
      if (sc.k === 'ph' && ttl && cap) this.text(x, cap, { k: (u - .5) / .5, y: H * .93, sz: 40 * U, font: sf, it: 1, anchor: 'bottom', lines: 3 });
      if (sc.k === 'ph' && (ttl || cap)) { x.save(); const k = ease(cl((u - .15) / .35)); x.globalAlpha = k; x.font = big; x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 20;
        const s = (ttl || cap).toUpperCase(), b0 = (v ? 110 : 120) * U; let fz = b0, L; for (let q = 0; q < 12; q++) { x.font = `900 ${fz}px 'Be Vietnam Pro', sans-serif`; L = this.bal(this.wrap(x, s, W * .88)); if (L.length <= 4 && L.length * fz * 1.15 <= H * .45) break; fz *= .88; } const lh = fz * 1.15; x.translate(W / 2 - (1 - k) * W * .3, (ttl && cap ? H * .74 : H * .86) - (L.length - 1) * lh); L.forEach((l, i) => x.fillText(l, 0, i * lh)); x.restore(); }
      else if (sc.k !== 'ph') { this.text(x, title.toUpperCase(), { k: tk * 2, y: H * .42, sz: 40 * U, font: "'Be Vietnam Pro', sans-serif", w: 700, sp: .4 }); this.text(x, nm, { k: tk * 2 - .4, y: H * .57, sz: 140 * U, font: scr }); this.text(x, this.o.date || '', { k: tk * 2 - .8, y: H * .67, sz: 40 * U, font: "'Be Vietnam Pro', sans-serif", w: 600, sp: .3 }); }
      return;
    }
    // ----- ÁNH SÁNG MƠ MÀNG
    if (sc.k === 'ph' && (ttl || cap)) { this.blurBg(x, im, .45); const t = (performance.now() - this.t0) / 1000, lx = W * (.2 + .6 * (.5 + .5 * Math.sin(t * .35))), g = x.createRadialGradient(lx, H * .1, 0, lx, H * .1, W * .7);
      g.addColorStop(0, 'rgba(255,170,90,.4)'); g.addColorStop(1, 'rgba(255,120,120,0)'); x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); this.vig(x, .35);
      this.stack(x, im, ttl, cap, { k: tk, z: kb, mat: 'rgba(255,255,255,.85)', pad: 8 * U, sz: 40 * U, tsz: 100 * U, font: sf, it: 1, col: '#fff', glow: 'rgba(255,200,150,.6)' }); return; }
    this.cover(x, im, W / 2, H / 2, W, H, kb, dir * (u / D - .5) * .6, -.2 + .4 * (u / D));
    x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = .35; if ('filter' in x) x.filter = 'blur(26px)'; this.cover(x, im, W / 2, H / 2, W, H, kb); x.restore();
    const t = (performance.now() - this.t0) / 1000, lx = W * (.2 + .6 * (.5 + .5 * Math.sin(t * .35))), g = x.createRadialGradient(lx, H * .1, 0, lx, H * .1, W * .7);
    g.addColorStop(0, 'rgba(255,170,90,.45)'); g.addColorStop(.5, 'rgba(255,120,120,.15)'); g.addColorStop(1, 'rgba(255,120,120,0)'); x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
    if (sc.k !== 'ph') { x.fillStyle = 'rgba(40,20,10,.35)'; x.fillRect(0, 0, W, H); }
    this.vig(x, .35);
    if (sc.k === 'ph') this.block(x, ttl, cap, { k: tk, y: H * .88, anchor: 'bottom', room: H * .4, sz: ttl ? 44 * U : 76 * U, tsz: 110 * U, font: ttl ? sf : scr, it: ttl ? 1 : 0, glow: 'rgba(255,200,150,.6)' });
    else { this.text(x, title, { k: tk, y: H * .4, sz: 44 * U, font: sf, it: 1, sp: .1 }); this.text(x, nm, { k: tk - .4, y: H * .55, sz: 140 * U, font: scr, glow: 'rgba(255,200,150,.6)' }); this.text(x, this.o.date || '', { k: tk - .8, y: H * .65, sz: 40 * U, font: sf, sp: .3 }); }
  };

  // ---------- chuyển cảnh ----------
  PSlide.prototype.frame = function (now) {
    const x = this.x, W = this.c.width, H = this.c.height, D = this.per(), L = this.scenes(), T = this.o.style === 'beat' ? .4 : Math.min(1.1, D * .35);
    let t = (now - this.t0) / 1000; const ds = L.map(sc => this.dur(sc)), tot = ds.reduce((p, q) => p + q, 0); if (!this.rec) t = t % tot; else t = Math.min(t, tot - .001);
    let i = 0, s0 = 0; while (i < L.length - 1 && t >= s0 + ds[i]) { s0 += ds[i]; i++; }
    const u = t - s0, a = this.A.getContext('2d'), b = this.B.getContext('2d'); const Di = ds[i];
    if (!this.ims.length) { x.fillStyle = '#111'; x.fillRect(0, 0, W, H); x.fillStyle = '#ccc'; x.font = `${40 * W / 1920}px sans-serif`; x.textAlign = 'center'; x.fillText('Hãy tải ảnh cưới lên để tạo slide', W / 2, H / 2); return; }
    let tr = this.o.tr && this.o.tr !== 'auto' ? this.o.tr : this.S().tr;
    if (u < Di - T || !L[i + 1]) { this.scene(x, L[i], u, i); return; }
    const p = (u - (Di - T)) / T, e = io(p);
    if (tr === 'drop') { this.scene(x, L[i + 1], 0, i + 1); if (this.o.style !== 'polaroid') tr = 'fade'; else { this.scene(x, L[i], u, i); x.globalAlpha = 1; return; } }
    this.scene(a, L[i], u, i); this.scene(b, L[i + 1], u - Di, i + 1);
    x.save(); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    if (tr === 'fade' || tr === 'leak') { x.drawImage(this.A, 0, 0); x.globalAlpha = e; x.drawImage(this.B, 0, 0); x.globalAlpha = 1;
      if (tr === 'leak') { const g = x.createLinearGradient(W * (e * 1.6 - .6), 0, W * (e * 1.6), H); g.addColorStop(0, 'rgba(255,160,80,0)'); g.addColorStop(.5, `rgba(255,190,120,${Math.sin(p * Math.PI) * .75})`); g.addColorStop(1, 'rgba(255,120,90,0)'); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H); } }
    else if (tr === 'zoom') { x.save(); x.translate(W / 2, H / 2); x.scale(1 + e * .25, 1 + e * .25); x.translate(-W / 2, -H / 2); x.drawImage(this.A, 0, 0); x.restore();
      x.globalAlpha = e; x.translate(W / 2, H / 2); x.scale(1.25 - e * .25, 1.25 - e * .25); x.translate(-W / 2, -H / 2); x.drawImage(this.B, 0, 0); }
    else if (tr === 'slide') { x.drawImage(this.A, -W * e, 0); x.drawImage(this.B, W * (1 - e), 0); }
    else if (tr === 'flash') { x.drawImage(p < .5 ? this.A : this.B, 0, 0); x.fillStyle = `rgba(255,255,255,${.92 * (1 - Math.abs(p * 2 - 1))})`; x.fillRect(0, 0, W, H); }
    else if (tr === 'blur') { if ('filter' in x) x.filter = `blur(${e * 24}px)`; x.drawImage(this.A, 0, 0); if ('filter' in x) x.filter = `blur(${(1 - e) * 24}px)`; x.globalAlpha = e; x.drawImage(this.B, 0, 0); }
    else if (tr === 'wipe') { x.drawImage(this.A, 0, 0); x.beginPath(); const d = (W + H) * e; x.moveTo(0, 0); x.lineTo(d, 0); x.lineTo(d - H, H); x.lineTo(0, H); x.closePath(); x.clip(); x.drawImage(this.B, 0, 0);
      x.strokeStyle = 'rgba(255,240,210,.9)'; x.lineWidth = 6; x.beginPath(); x.moveTo(d, 0); x.lineTo(d - H, H); x.stroke(); }
    else { x.drawImage(this.A, 0, 0); x.globalAlpha = e; x.drawImage(this.B, 0, 0); }
    x.restore();
  };
  PSlide.prototype.start = function (visible) { this.visible = visible || (() => true); if (this.running) return; this.running = true;
    const mob = matchMedia('(max-width:1040px)').matches;
    const loop = now => { if (!this.running) return; requestAnimationFrame(loop); if (mob && !this.rec && now - (this._lf || 0) < 30) return; this._lf = now; if (this.visible() || this.rec) try { this.frame(now); } catch (e) { console.warn(e); } }; requestAnimationFrame(loop); };
  window.WPhoto = { PSlide, STYLES, TRS, TFX };
})();
