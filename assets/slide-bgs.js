/* =====================================================================
   NỀN "MÀN HÌNH SAO RƠI" – vẽ trực tiếp bằng canvas (không dùng video có sẵn)
   Mỗi nền: seed(W,H) tạo hạt; draw(x,t,dt,W,H) vẽ một khung hình.
   ===================================================================== */
(function () {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const TAU = Math.PI * 2;

  // ---------- sprite phát sáng (vẽ sẵn một lần, dùng drawImage cho nhanh) ----------
  const SPR = {};
  const glow = (rgb, hard) => {
    const k = rgb + (hard ? 'h' : ''); if (SPR[k]) return SPR[k];
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (hard) { r.addColorStop(0, `rgba(255,255,255,1)`); r.addColorStop(.18, `rgba(${rgb},1)`); r.addColorStop(.42, `rgba(${rgb},.35)`); r.addColorStop(1, `rgba(${rgb},0)`); }
    else { r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.5, `rgba(${rgb},.32)`); r.addColorStop(1, `rgba(${rgb},0)`); }
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return SPR[k] = c;
  };
  // đĩa bokeh có viền sáng (như ống kính máy ảnh)
  const disc = rgb => {
    const k = 'd' + rgb; if (SPR[k]) return SPR[k];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 62);
    r.addColorStop(0, `rgba(${rgb},.5)`); r.addColorStop(.78, `rgba(${rgb},.62)`); r.addColorStop(.9, `rgba(${rgb},.95)`); r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill(); return SPR[k] = c;
  };
  const dot = (x, s, px, py, r, a) => { x.globalAlpha = a; x.drawImage(s, px - r, py - r, r * 2, r * 2); };
  const sparkle = (x, cx, cy, r, rot, col, a) => {
    x.save(); x.globalAlpha = a; x.translate(cx, cy); x.rotate(rot); x.fillStyle = col; x.beginPath();
    for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.moveTo(0, 0); x.quadraticCurveTo(r * .16, -r * .16, 0, -r); x.quadraticCurveTo(-r * .16, -r * .16, 0, 0); }
    x.fill(); x.restore();
  };
  const star5 = (x, cx, cy, r, rot) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
  const bg = (x, W, H, stops, cx, cy) => {
    const g = x.createLinearGradient(0, 0, 0, H); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  };
  const radial = (x, cx, cy, r, col, a, sy) => {
    x.save(); x.translate(cx, cy); x.scale(1, sy || 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
  };
  // đám hạt hình đĩa dẹt (dải ngân hà, mặt sàn kim tuyến)
  const mkDisk = (P, n, cx, cy, rx, ry, rgb, big) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), d = Math.pow(Math.random(), .62); P.push({ k: 'dk', cx, cy, a, d, rx, ry, r: rnd(.5, big ? 3.2 : 2.1) * (1.25 - d * .5), ph: rnd(0, TAU), sp: rnd(1, 4), w: rnd(.02, .06) * (Math.random() < .5 ? 1 : -1), rgb }); } };
  const mkBand = (P, n, y, th, rgb, W) => { for (let i = 0; i < n; i++) P.push({ k: 'bd', x: rnd(0, W), y: y + gauss() * th, r: rnd(.5, 2.2), ph: rnd(0, TAU), sp: rnd(1, 4), vx: rnd(-6, 6), rgb }); };
  const drawPts = (x, P, t, W) => {
    for (const p of P) {
      if (p.k === 'dk') { const a = p.a + t * p.w, px = p.cx + Math.cos(a) * p.rx * p.d, py = p.cy + Math.sin(a) * p.ry * p.d; const al = (.35 + .65 * Math.abs(Math.sin(t * p.sp + p.ph))) * (1 - p.d * .45);
        if (p.r > 1.6) dot(x, glow(p.rgb, 1), px, py, p.r * 3, al); else { x.globalAlpha = al; x.fillStyle = `rgb(${p.rgb})`; x.fillRect(px, py, p.r, p.r); } }
      else if (p.k === 'bd') { const px = ((p.x + t * p.vx) % W + W) % W, al = .3 + .7 * Math.abs(Math.sin(t * p.sp + p.ph));
        if (p.r > 1.7) dot(x, glow(p.rgb, 1), px, p.y, p.r * 3, al); else { x.globalAlpha = al; x.fillStyle = `rgb(${p.rgb})`; x.fillRect(px, p.y, p.r, p.r); } }
    }
    x.globalAlpha = 1;
  };
  const twinkle = (x, P, t) => { for (const p of P) if (p.k === 'tw') { const al = p.a * (.3 + .7 * Math.abs(Math.sin(t * p.sp + p.ph))); if (p.r > 1.5) dot(x, glow(p.rgb, 1), p.x, p.y, p.r * 3, al); else { x.globalAlpha = al; x.fillStyle = `rgb(${p.rgb})`; x.fillRect(p.x, p.y, p.r, p.r); } } x.globalAlpha = 1; };
  const mkTw = (P, n, W, H, rgb, y0 = 0, y1 = 1, a = 1) => { for (let i = 0; i < n; i++) P.push({ k: 'tw', x: rnd(0, W), y: rnd(y0, y1) * H, r: rnd(.5, 2.4), ph: rnd(0, TAU), sp: rnd(.6, 2.6), a, rgb }); };
  // vệt sáng rơi thẳng (meteor dọc)
  const streaks = (x, P, t, H, rgb) => {
    for (const p of P) { if (p.k !== 'st') continue; const k = ((t + p.o) % p.per) / p.dur; if (k > 1) continue; const y = p.y0 + (p.y1 - p.y0) * k, L = p.L;
      const g = x.createLinearGradient(0, y - L, 0, y); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${.8 * (1 - k * .5)})`); x.fillStyle = g; x.fillRect(p.x - .8, y - L, 1.6, L);
      dot(x, glow(rgb, 1), p.x, y, 7, 1 - k * .4); }
    x.globalAlpha = 1;
  };
  const mkStreak = (P, n, W, H, y0, y1) => { for (let i = 0; i < n; i++) P.push({ k: 'st', x: rnd(.05, .95) * W, o: rnd(0, 8), per: rnd(3, 8), dur: rnd(1.2, 2.2), y0: y0 * H, y1: y1 * H, L: rnd(.06, .16) * H }); };

  const BGS = {
    // ===== mẫu mới (theo phong cách các video tham khảo) =====
    nganbac: { name: 'Ngân hà ánh bạc', tone: 'trang', frame: 'khong', isNew: 1,
      seed(P, W, H) { mkBand(P, Math.round(W * .55), H * .07, H * .028, '225,228,255', W); mkDisk(P, Math.round(W * 1.1), W / 2, H * .8, W * .5, H * .1, '220,226,255', 1); mkTw(P, 260, W, H, '235,238,255', .12, .7, .55); mkStreak(P, 14, W, H, .08, .78); P.ring = 0; },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#020206', '#05050c', '#07071a']); x.globalCompositeOperation = 'lighter';
        radial(x, W / 2, H * .8, W * .34, '150,160,255', .22, .22); radial(x, W / 2, H * .8, W * .12, '235,238,255', .55, .3); radial(x, W / 2, H * .07, W * .6, '160,170,255', .12, .08);
        twinkle(x, P, t); drawPts(x, P, t, W); streaks(x, P, t, H, '230,235,255');
        const k = (t % 7) / 3; if (k < 1) { x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#dfe4ff'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(W / 2, H * .8, W * .08 + W * .28 * k, H * .018 + H * .06 * k, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }
        x.globalCompositeOperation = 'source-over'; } },
    sankhau: { name: 'Sân khấu rèm vàng', tone: 'vang', frame: 'khong', isNew: 1,
      seed(P, W, H) { for (let i = 0; i < 70; i++) P.push({ k: 'bk', x: rnd(0, W), y: rnd(0, H * .78), r: rnd(10, 46) * W / 1920, v: rnd(4, 14), a: rnd(.18, .6), ph: rnd(0, TAU) });
        for (let i = 0; i < 160; i++) P.push({ k: 'sp', x: W / 2 + gauss() * W * .06, y: rnd(0, H), v: rnd(60, 160), r: rnd(1, 3.2), ph: rnd(0, TAU) }); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#2a1a0c', '#3b2512', '#1a0f06']);
        x.globalCompositeOperation = 'lighter';
        for (const p of P) if (p.k === 'bk') { const y = p.y + Math.sin(t * .3 + p.ph) * 14, xx = p.x + Math.cos(t * .2 + p.ph) * 10; dot(x, disc('255,214,150'), xx, y, p.r, p.a * (.6 + .4 * Math.sin(t + p.ph))); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
        // vòm cửa
        const n = 5, aw = W / (n + .6), ah = H * .62, by = H * .74; x.lineWidth = Math.max(3, W / 380);
        for (let i = 0; i < n; i++) { const cx = W / 2 + (i - (n - 1) / 2) * aw * 1.02, w = aw * .62; const g = x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, '#7a5020'); g.addColorStop(.5, '#f0c983'); g.addColorStop(1, '#7a5020');
          x.strokeStyle = g; x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx - w / 2, by - ah + w / 2); x.arc(cx, by - ah + w / 2, w / 2, Math.PI, 0); x.lineTo(cx + w / 2, by); x.stroke(); }
        // đèn chiếu giữa
        x.globalCompositeOperation = 'lighter'; const sg = x.createLinearGradient(0, 0, 0, H * .75); sg.addColorStop(0, 'rgba(255,240,205,.75)'); sg.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = sg;
        x.beginPath(); x.moveTo(W / 2 - W * .02, 0); x.lineTo(W / 2 + W * .02, 0); x.lineTo(W / 2 + W * .1, H * .75); x.lineTo(W / 2 - W * .1, H * .75); x.closePath(); x.fill();
        for (const p of P) if (p.k === 'sp') { const y = (p.y + t * p.v) % (H * .78); dot(x, glow('255,236,190', 1), p.x + Math.sin(t + p.ph) * 6, y, p.r * 3, .5 + .5 * Math.sin(t * 4 + p.ph)); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
        // bậc sân khấu + sàn phản chiếu
        for (let i = 0; i < 4; i++) { const y = H * (.74 + i * .035), w = W * (.36 + i * .06), g = x.createLinearGradient(0, y, 0, y + H * .035); g.addColorStop(0, '#fff3d6'); g.addColorStop(.25, '#d9b57a'); g.addColorStop(1, '#5a3a18');
          x.fillStyle = g; x.beginPath(); x.ellipse(W / 2, y + H * .017, w / 2, H * .022, 0, 0, TAU); x.fill(); }
        const fg = x.createLinearGradient(0, H * .86, 0, H); fg.addColorStop(0, 'rgba(255,220,160,.25)'); fg.addColorStop(1, 'rgba(40,24,10,.9)'); x.fillStyle = fg; x.fillRect(0, H * .86, W, H * .14);
        // dải lụa bay
        for (const s of [-1, 1]) { const ph = t * .6 + (s > 0 ? 1.3 : 0); x.save(); x.translate(W / 2, 0); x.scale(s, 1);
          const g = x.createLinearGradient(-W / 2, 0, -W * .08, 0); g.addColorStop(0, 'rgba(255,246,228,.9)'); g.addColorStop(1, 'rgba(255,240,215,.15)'); x.fillStyle = g; x.beginPath();
          const y0 = H * (.62 + .05 * Math.sin(ph)), y1 = H * (.42 + .06 * Math.sin(ph + 1)), th = H * .05;
          x.moveTo(-W / 2, y0); x.bezierCurveTo(-W * .36, y0 - H * .2, -W * .22, y1 + H * .12, -W * .07, y1); x.lineTo(-W * .07, y1 + th * .4); x.bezierCurveTo(-W * .22, y1 + H * .14 + th, -W * .36, y0 - H * .2 + th * 2, -W / 2, y0 + th * 1.6); x.closePath(); x.fill(); x.restore(); }
        // rèm mở ra 3 giây đầu
        const o = Math.min(1, Math.max(0, (t - .3) / 3.2)), e = 1 - Math.pow(1 - o, 3), cw = W / 2 * (1 - e * .82);
        for (const s of [0, 1]) { x.save(); if (s) { x.translate(W, 0); x.scale(-1, 1); }
          const g = x.createLinearGradient(0, 0, cw, 0), nf = 14; for (let i = 0; i <= nf; i++) g.addColorStop(i / nf, i % 2 ? '#a07a45' : '#e8c991');
          x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(cw, 0); x.quadraticCurveTo(cw * (1 - .1 * e) , H * .5, cw * (1 - .25 * e), H); x.lineTo(0, H); x.closePath(); x.fill();
          const sh = x.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(.3, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = sh; x.fill(); x.restore(); } } },
    chantroi: { name: 'Chân trời xanh', tone: 'trang', frame: 'khong', isNew: 1,
      seed(P, W, H) { for (let i = 0; i < W * .7; i++) { const y = Math.pow(Math.random(), 1.7) * H * .42; P.push({ k: 'tw', x: rnd(0, W), y, r: rnd(.6, 2.6), ph: rnd(0, TAU), sp: rnd(1, 3), a: 1 - y / (H * .5), rgb: '190,215,255' }); }
        for (let i = 0; i < 160; i++) P.push({ k: 'up', x: rnd(0, W), y: rnd(H * .55, H * .9), v: rnd(6, 26), r: rnd(1, 4.2), ph: rnd(0, TAU) });
        mkBand(P, Math.round(W * .45), H * .88, H * .02, '150,200,255', W); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#000107', '#020818', '#03122e']); x.globalCompositeOperation = 'lighter';
        radial(x, W / 2, H * .3, W * .5, '60,110,220', .12, .4); twinkle(x, P, t);
        for (const p of P) if (p.k === 'up') { const y = p.y - ((t * p.v) % (H * .45)), a = Math.max(0, 1 - (p.y - y) / (H * .45)) * (.5 + .5 * Math.sin(t * 2 + p.ph)); dot(x, glow('140,195,255', 1), p.x + Math.sin(t * .5 + p.ph) * 10, y, p.r * 3, a); }
        x.globalAlpha = 1;
        const R = W * 2.2, cy = H * .9 + R, pul = .85 + .15 * Math.sin(t * 1.2);
        x.save(); x.beginPath(); x.arc(W / 2, cy, R, 0, TAU); x.clip(); bg(x, W, H, ['#03102a', '#061a40', '#020a1c']); x.restore();
        x.lineWidth = H * .012; x.strokeStyle = `rgba(110,180,255,${.55 * pul})`; x.shadowColor = '#5fb0ff'; x.shadowBlur = H * .06; x.beginPath(); x.arc(W / 2, cy, R, -Math.PI * .75, -Math.PI * .25); x.stroke();
        x.lineWidth = H * .003; x.strokeStyle = 'rgba(230,245,255,.95)'; x.shadowBlur = H * .02; x.stroke(); x.shadowBlur = 0;
        radial(x, W / 2, H * .9, W * .45, '120,190,255', .35 * pul, .12); drawPts(x, P, t, W); x.globalCompositeOperation = 'source-over'; } },
    doixung: { name: 'Đối xứng xanh hoàng gia', tone: 'trang', frame: 'khong', isNew: 1,
      seed(P, W, H) { mkTw(P, 220, W, H, '200,225,255', 0, 1, .7); for (let i = 0; i < 90; i++) P.push({ k: 'fl', c: i % 6, s: rnd(0, 1), v: rnd(.04, .12), r: rnd(1.5, 4), gold: Math.random() < .3 }); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#041047', '#0a2a9a', '#071c6e']); x.globalCompositeOperation = 'lighter'; radial(x, W / 2, H * .45, W * .45, '70,140,255', .35, .6);
        const C = [ // các đường cong nửa trái (toạ độ 0..1), lật đối xứng sang phải
          [[0, .2], [.18, .05], [.28, .55], [.36, .98], 0], [[.02, .05], [.25, .02], [.2, .7], [.42, .96], 0], [[.1, 0], [.35, .15], [.25, .62], [.47, .9], 1],
          [[0, .55], [.14, .4], [.3, .78], [.5, .82], 0], [[.28, 1], [.34, .8], [.42, .72], [.5, .6], 1], [[.05, .95], [.2, .75], [.36, .95], [.5, .99], 0]];
        const pt = (c, s, m) => { const u = 1 - s, f = (a, b, cc, d) => u * u * u * a + 3 * u * u * s * b + 3 * u * s * s * cc + s * s * s * d; const xx = f(c[0][0], c[1][0], c[2][0], c[3][0]) * W, yy = f(c[0][1], c[1][1], c[2][1], c[3][1]) * H; return [m ? W - xx : xx, yy]; };
        if (!P.cv || P.cv.width !== W || P.cv.height !== H) { const cv = P.cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x0 = x; { const x = cv.getContext('2d');
        for (const m of [0, 1]) for (const c of C) { x.strokeStyle = c[4] ? 'rgba(255,214,140,.8)' : 'rgba(150,205,255,.7)'; x.lineWidth = c[4] ? 2.2 : 1.6; x.shadowColor = c[4] ? '#ffcf7a' : '#6fb8ff'; x.shadowBlur = 14; x.beginPath();
          for (let s = 0; s <= 1.001; s += .02) { const [a, b] = pt(c, s, m); s ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke();
          x.globalAlpha = .35; x.lineWidth = .8; x.shadowBlur = 0; x.setLineDash([2, 9]); x.beginPath(); for (let s = 0; s <= 1.001; s += .02) { const [a, b] = pt(c, s, m); s ? x.lineTo(a + (m ? -14 : 14), b) : x.moveTo(a + (m ? -14 : 14), b); } x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
        } }
        x.globalAlpha = 1; x.drawImage(P.cv, 0, 0);
        x.shadowBlur = 0; twinkle(x, P, t);
        for (const p of P) if (p.k === 'fl') { const s = (p.s + t * p.v) % 1; for (const m of [0, 1]) { const [a, b] = pt(C[p.c], s, m); dot(x, glow(p.gold ? '255,214,140' : '190,225,255', 1), a, b, p.r * 3, Math.sin(s * Math.PI)); } }
        x.globalAlpha = 1; radial(x, W / 2, H * .97, W * .4, '110,170,255', .45, .1); x.globalCompositeOperation = 'source-over'; } },
    muasao: { name: 'Mưa sao đỏ vàng', tone: 'vang', frame: 'khong', isNew: 1,
      seed(P, W, H) { for (let i = 0; i < 150; i++) P.push({ k: 'fs', x: rnd(0, W), y: rnd(-H, H), v: rnd(50, 170), r: rnd(3, 10) * W / 1920, rot: rnd(0, TAU), vr: rnd(-1, 1), hue: rnd(8, 52), tr: Math.floor(rnd(6, 22)) }); mkTw(P, 200, W, H, '255,200,120', 0, 1, .5); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#050100', '#120502', '#1d0a03']); x.globalCompositeOperation = 'lighter'; radial(x, W * .5, 0, W * .6, '255,90,30', .16, .3); twinkle(x, P, t);
        for (const p of P) if (p.k === 'fs') { const y = (p.y + t * p.v) % (H + 80) - 40, xx = p.x; const col = p.col || (p.col = `hsl(${p.hue | 0},100%,${(55 + p.hue / 3) | 0}%)`);
          x.fillStyle = col; for (let i = 1; i <= p.tr; i += 2) { x.globalAlpha = .55 * (1 - i / p.tr); x.fillRect(xx - .9, y - i * 9 * p.r / 6, 1.8, 1.8); }
          const al = .55 + .45 * Math.sin(t * 3 + p.rot); dot(x, glow(p.hue < 30 ? '255,110,60' : '255,200,90'), xx, y, p.r * 2.6, al * .6); x.globalAlpha = al; x.fillStyle = col; star5(x, xx, y, p.r, p.rot + t * p.vr); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    thacsao: { name: 'Thác sao ánh bạc', tone: 'trang', frame: 'khong', isNew: 1,
      seed(P, W, H) { mkDisk(P, Math.round(W * .55), W / 2, H * .13, W * .3, H * .07, '230,236,255', 1); mkDisk(P, Math.round(W * .9), W / 2, H * .8, W * .34, H * .11, '230,236,255', 1);
        for (let i = 0; i < 26; i++) P.push({ k: 'sh', x: W / 2 + gauss() * W * .2, w: rnd(2, 12) * W / 1920, ph: rnd(0, TAU), sp: rnd(.4, 1.4) }); mkStreak(P, 16, W, H, .14, .78); mkTw(P, 160, W, H, '220,228,255', 0, 1, .4); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#020208', '#04050f', '#020208']); x.globalCompositeOperation = 'lighter'; twinkle(x, P, t);
        for (const p of P) if (p.k === 'sh') { const a = .1 + .16 * (.5 + .5 * Math.sin(t * p.sp + p.ph)), g = x.createLinearGradient(0, H * .14, 0, H * .78); g.addColorStop(0, `rgba(200,210,255,${a})`); g.addColorStop(.6, `rgba(200,210,255,${a * .5})`); g.addColorStop(1, 'rgba(200,210,255,0)'); x.fillStyle = g; x.fillRect(p.x - p.w / 2, H * .14, p.w, H * .64); }
        radial(x, W / 2, H * .13, W * .16, '235,240,255', .45, .3); radial(x, W / 2, H * .8, W * .2, '235,240,255', .5, .3); drawPts(x, P, t, W); streaks(x, P, t, H, '225,232,255'); x.globalCompositeOperation = 'source-over'; } },
    vienlap: { name: 'Viền lấp lánh chữ lồng', tone: 'trang', frame: 'chu', isNew: 1,
      seed(P, W, H) { const m = Math.min(W, H) * .035; for (let i = 0; i < (W + H) * 1.4; i++) { const s = Math.random() * 2 * (W + H); let px, py; if (s < W) { px = s; py = Math.abs(gauss()) * m; } else if (s < 2 * W) { px = s - W; py = H - Math.abs(gauss()) * m; } else if (s < 2 * W + H) { px = Math.abs(gauss()) * m; py = s - 2 * W; } else { px = W - Math.abs(gauss()) * m; py = s - 2 * W - H; }
          P.push({ k: 'tw', x: px, y: py, r: rnd(.6, 2.8), ph: rnd(0, TAU), sp: rnd(1, 4), a: 1, rgb: '230,236,255' }); }
        mkDisk(P, Math.round(W * .8), W / 2, H * .82, W * .3, H * .07, '210,220,255', 0); mkTw(P, 300, W, H, '220,228,255', 0, 1, .35);
        for (let i = 0; i < 8; i++) P.push({ k: 'sh', x: rnd(.1, .9) * W, w: rnd(6, 26) * W / 1920, ph: rnd(0, TAU), sp: rnd(.3, 1) }); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#03040a', '#060818', '#04050c']); x.globalCompositeOperation = 'lighter';
        for (const p of P) if (p.k === 'sh') { const a = .05 + .07 * (.5 + .5 * Math.sin(t * p.sp + p.ph)), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(160,175,255,0)'); g.addColorStop(.5, `rgba(160,175,255,${a})`); g.addColorStop(1, 'rgba(160,175,255,0)'); x.fillStyle = g; x.fillRect(p.x - p.w / 2, 0, p.w, H); }
        radial(x, W / 2, H * .82, W * .26, '170,180,255', .3, .25); twinkle(x, P, t); drawPts(x, P, t, W);
        const k = (t % 5) / 5, dy = H * .1 + k * k * (H * .72); if (k < .82) dot(x, glow('235,240,255', 1), W / 2, dy, 10, .9); else { const r = (k - .82) / .18; x.globalAlpha = 1 - r; x.strokeStyle = '#e8ecff'; x.lineWidth = 2; for (const q of [1, .6]) { x.beginPath(); x.ellipse(W / 2, H * .82, W * .2 * r * q, H * .035 * r * q, 0, 0, TAU); x.stroke(); } x.globalAlpha = 1; }
        x.globalCompositeOperation = 'source-over'; } },

    // ===== các nền cũ làm lại cho hiện đại =====
    saobang: { name: 'Sao băng', tone: 'vang', frame: 'vong',
      seed(P, W, H) { mkTw(P, 520, W, H, '255,248,230'); for (let i = 0; i < 6; i++) P.push({ k: 'ms', o: rnd(0, 9), per: rnd(5, 9) }); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#03050f', '#081028', '#121a3a']); x.globalCompositeOperation = 'lighter'; radial(x, W / 2, H * 1.05, W * .7, '90,120,255', .22, .35); radial(x, W * .2, H * .2, W * .3, '140,90,255', .07, .7); twinkle(x, P, t);
        for (const p of P) if (p.k === 'ms') { const k = ((t + p.o) % p.per) / 1.3; if (k > 1) continue; if (!p.sx || k < .03) { p.sx = rnd(W * .35, W * 1.05); p.sy = rnd(-H * .05, H * .35); }
          const L = Math.max(W, H) * .32, dx = -Math.cos(.42), dy = Math.sin(.42), hx = p.sx + dx * L * 2.2 * k, hy = p.sy + dy * L * 2.2 * k, f = Math.sin(k * Math.PI);
          const g = x.createLinearGradient(hx, hy, hx - dx * L, hy - dy * L); g.addColorStop(0, `rgba(255,244,215,${f})`); g.addColorStop(1, 'rgba(255,244,215,0)'); x.strokeStyle = g; x.lineWidth = 2.2; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx - dx * L, hy - dy * L); x.stroke();
          dot(x, glow('255,240,200', 1), hx, hy, 16, f); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    kimtuyen: { name: 'Mưa kim tuyến', tone: 'vang', frame: 'hoa',
      seed(P, W, H) { for (let i = 0; i < 320; i++) { const z = Math.random(); P.push({ k: 'gl', x: rnd(0, W), y: rnd(-H, H), z, v: 30 + z * 130, r: (1.5 + z * 5.5) * W / 1920, rot: rnd(0, TAU), vr: rnd(1, 5), sw: rnd(8, 30), ph: rnd(0, TAU) }); }
        for (let i = 0; i < 24; i++) P.push({ k: 'bk', x: rnd(0, W), y: rnd(0, H), r: rnd(30, 90) * W / 1920, v: rnd(-12, -4), a: rnd(.08, .2), ph: rnd(0, TAU) }); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#070503', '#140d06', '#221608']); x.globalCompositeOperation = 'lighter'; radial(x, W / 2, H * .5, W * .5, '255,190,90', .12, .6);
        for (const p of P) if (p.k === 'bk') { const y = ((p.y + t * p.v) % H + H) % H; dot(x, disc('255,200,120'), p.x, y, p.r, p.a); }
        for (const p of P) if (p.k === 'gl') { const y = (p.y + t * p.v) % (H + 40) - 20, xx = p.x + Math.sin(t * .8 + p.ph) * p.sw, fl = Math.cos(t * p.vr + p.ph);
          x.globalAlpha = (.25 + .75 * Math.abs(fl)) * (.4 + p.z * .6); x.fillStyle = Math.abs(fl) > .85 ? '#fff6d8' : '#e8b860'; x.save(); x.translate(xx, y); x.rotate(p.rot); x.fillRect(-p.r, -p.r * Math.abs(fl), p.r * 2, p.r * 2 * Math.abs(fl) + .5); x.restore(); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    nganha: { name: 'Dải ngân hà tím', tone: 'bac', frame: 'vong',
      seed(P, W, H) { const D = Math.hypot(W, H); for (let i = 0; i < W * 1.3; i++) { const s = rnd(-.6, .6) * D, o = gauss() * H * .14 * (1 - Math.abs(s) / D); P.push({ k: 'mw', s, o, r: rnd(.5, 2.2), ph: rnd(0, TAU), sp: rnd(.5, 3), rgb: Math.random() < .3 ? '255,220,240' : '230,225,255' }); }
        mkTw(P, 300, W, H, '240,240,255', 0, 1, .6); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#03020a', '#0b0620', '#120a2c']); x.globalCompositeOperation = 'lighter'; twinkle(x, P, t);
        x.save(); x.translate(W / 2, H / 2); x.rotate(-.42 + t * .004);
        for (const [c, a, sy, ox] of [['150,90,255', .16, .16, 0], ['255,110,200', .08, .1, W * .15], ['90,140,255', .09, .12, -W * .2]]) radial(x, ox, 0, W * .6, c, a, sy);
        for (const p of P) if (p.k === 'mw') { const al = .3 + .7 * Math.abs(Math.sin(t * p.sp + p.ph)); if (p.r > 1.6) dot(x, glow(p.rgb, 1), p.s, p.o, p.r * 3, al); else { x.globalAlpha = al; x.fillStyle = `rgb(${p.rgb})`; x.fillRect(p.s, p.o, p.r, p.r); } }
        x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    bokeh: { name: 'Ánh nến bokeh', tone: 'hongvang', frame: 'hoa',
      seed(P, W, H) { for (let i = 0; i < 70; i++) { const z = Math.random(); P.push({ k: 'bk', x: rnd(0, W), y: rnd(0, H), z, r: (20 + z * 80) * W / 1920, v: rnd(-14, -4), a: .1 + (1 - z) * .3, ph: rnd(0, TAU), c: Math.random() < .3 ? '255,170,140' : '255,205,140' }); } mkTw(P, 120, W, H, '255,230,200', 0, 1, .4); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#0c0305', '#1e070c', '#2c0d10']); x.globalCompositeOperation = 'lighter'; radial(x, W / 2, H, W * .6, '255,150,80', .22, .45); twinkle(x, P, t);
        for (const p of P) if (p.k === 'bk') { const y = ((p.y + t * p.v) % (H + 200) + H + 200) % (H + 200) - 100; dot(x, disc(p.c), p.x + Math.sin(t * .3 + p.ph) * 14, y, p.r, p.a * (.7 + .3 * Math.sin(t + p.ph))); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    phaohoa: { name: 'Pháo hoa đêm', tone: 'vang', frame: 'khong',
      seed(P, W, H) { mkTw(P, 260, W, H, '255,245,230', 0, .8, .6); P.fw = []; P.next = .5; },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#02030a', '#060a1c', '#0d1430']); x.globalCompositeOperation = 'lighter'; twinkle(x, P, t);
        if (t < .05) { P.fw = []; P.next = .5; }
        if (t > P.next) { P.next = t + rnd(.7, 1.6); const hue = [40, 48, 330, 200, 30][Math.floor(rnd(0, 5))]; P.fw.push({ x: rnd(.15, .85) * W, y: H, ty: rnd(.12, .4) * H, vy: -H * .9, hue, st: 0, parts: [] }); }
        for (const f of P.fw) { if (f.st === 0) { f.y += f.vy * dt; dot(x, glow(`255,230,190`, 1), f.x, f.y, 6, 1); if (f.y <= f.ty) { f.st = 1; for (let i = 0; i < 90; i++) { const a = rnd(0, TAU), s = rnd(.3, 1) * H * .32; f.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(1.4, 2.4), a0: 1 }); } } }
          else for (const p of f.parts) { p.vx *= (1 - 1.6 * dt); p.vy = p.vy * (1 - 1.6 * dt) + H * .18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; if (p.l > 0) dot(x, glow(`hsl(${f.hue},100%,70%)` === '' ? '' : (f.hue > 300 ? '255,150,200' : f.hue > 150 ? '160,210,255' : '255,215,140'), 1), p.x, p.y, 4 + 3 * Math.random(), Math.min(1, p.l)); } }
        P.fw = P.fw.filter(f => f.st === 0 || f.parts.some(p => p.l > 0)); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    remsao: { name: 'Rèm đèn LED', tone: 'vang', frame: 'vong',
      seed(P, W, H) { const n = Math.round(W / 34); for (let i = 0; i < n; i++) P.push({ k: 'led', x: (i + .5) / n * W, L: rnd(.35, 1) * H, ph: rnd(0, TAU), v: rnd(.6, 1.4) }); mkStreak(P, 18, W, H, -.05, 1.05); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#050308', '#0e0814', '#170d1c']); x.globalCompositeOperation = 'lighter'; const gap = H / 54;
        for (const p of P) if (p.k === 'led') { x.globalAlpha = .12; x.fillStyle = '#ffe2a8'; x.fillRect(p.x - .5, 0, 1, p.L);
          for (let y = gap / 2; y < p.L; y += gap) { const w = .5 + .5 * Math.sin(y / H * 9 - t * 2.4 * p.v + p.ph), a = (.15 + .85 * w * w) * (1 - y / p.L * .6); dot(x, glow('255,226,160', 1), p.x, y, 4 + w * 4, a); } }
        streaks(x, P, t, H, '255,236,190'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    hoanggia: { name: 'Hoàng gia tia sáng', tone: 'vang', frame: 'hoa', border: 1,
      seed(P, W, H) { for (let i = 0; i < 46; i++) P.push({ k: 'bk', x: rnd(0, W), y: rnd(0, H), r: rnd(14, 60) * W / 1920, v: rnd(-14, -4), a: rnd(.06, .18), ph: rnd(0, TAU) }); for (let i = 0; i < 160; i++) P.push({ k: 'du', x: rnd(0, W), y: rnd(0, H), v: rnd(-20, -5), r: rnd(1, 2.6), ph: rnd(0, TAU) }); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#0a0603', '#1c1006', '#2a1808']); x.globalCompositeOperation = 'lighter'; const D = Math.max(W, H);
        x.save(); x.translate(W / 2, H * .5); x.rotate(t * .025); for (let i = 0; i < 24; i++) { x.rotate(TAU / 24); const g = x.createLinearGradient(0, 0, D * .8, 0); g.addColorStop(0, `rgba(255,214,140,${i % 2 ? .1 : .05})`); g.addColorStop(1, 'rgba(255,214,140,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(D * .8, -D * .04); x.lineTo(D * .8, D * .04); x.closePath(); x.fill(); } x.restore();
        radial(x, W / 2, H / 2, W * .3, '255,220,150', .25, 1);
        for (const p of P) { if (p.k === 'bk') { const y = ((p.y + t * p.v) % H + H) % H; dot(x, disc('255,205,130'), p.x, y, p.r, p.a); } else if (p.k === 'du') { const y = ((p.y + t * p.v) % H + H) % H; dot(x, glow('255,225,160', 1), p.x + Math.sin(t + p.ph) * 8, y, p.r * 3, .4 + .6 * Math.abs(Math.sin(t * 2 + p.ph))); } }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
    dohong: { name: 'Đỏ son hỷ sự', tone: 'vang', frame: 'vong', border: 1,
      seed(P, W, H) { for (let i = 0; i < 180; i++) P.push({ k: 'du', x: rnd(0, W), y: rnd(0, H), v: rnd(15, 60), r: rnd(1, 3), ph: rnd(0, TAU) }); mkStreak(P, 12, W, H, -.05, 1.05); },
      draw(x, P, t, dt, W, H) { bg(x, W, H, ['#1a0204', '#3a070d', '#22030a']); x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) { const y0 = H * (.25 + i * .25), a = .08 + .04 * Math.sin(t * .7 + i); x.strokeStyle = `rgba(255,190,120,${a})`; x.lineWidth = H * .08; x.beginPath(); x.moveTo(-W * .1, y0); x.bezierCurveTo(W * .3, y0 - H * .25 * Math.sin(t * .3 + i), W * .7, y0 + H * .25 * Math.cos(t * .25 + i), W * 1.1, y0); x.stroke(); }
        radial(x, W / 2, H / 2, W * .4, '255,170,110', .18, .8);
        for (const p of P) if (p.k === 'du') { const y = (p.y + t * p.v) % H; dot(x, glow('255,215,150', 1), p.x + Math.sin(t + p.ph) * 10, y, p.r * 3, .4 + .6 * Math.abs(Math.sin(t * 2 + p.ph))); }
        streaks(x, P, t, H, '255,225,170'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } },
  };
  BGS.saobac = Object.assign({}, BGS.thacsao, { hide: 1 }); // tên cũ đã lưu
  window.WSBG = { BGS, glow, sparkle };
})();
