/* ===== Mục "Màn hình sao rơi" trong trang tạo thiệp ===== */
(function () {
  const $ = id => document.getElementById(id), cv = $('slCanvas'); if (!cv || !window.WSlide) return;
  const { Slide, BGS, FX, SCRIPT_FONTS, FRAMES } = window.WSlide, S = new Slide(cv);
  const KEY = 'tn_slide';
  let O = {}; try { O = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const st = () => (typeof state === 'object' && state) || {};
  const nk = p => (p && (p.nick || (p.name || '').trim().split(/\s+/).slice(-2).join(' '))) || '';
  const defDate = () => { const ev = (st().events || []).find(e => e && e.date); if (!ev) return ''; const [y, m, d] = ev.date.split('-'); return `${d} . ${m} . ${y}`; };
  const defBottom = () => { const H = { bride: 'Lễ Vu Quy', groom: 'Lễ Tân Hôn', joint: 'Lễ Thành Hôn', baohy: 'Tiệc Báo Hỷ' }; return H[st().host] || 'Lễ Thành Hôn'; };
  const chips = (box, list, key, def) => {
    box.innerHTML = Object.entries(list).filter(([k, v]) => !(v && v.hide)).map(([k, v]) => `<button type="button" data-v="${k}">${typeof v === 'string' ? v : v.name}${v && v.isNew ? ' <b class="sl-new">Mới</b>' : ''}</button>`).join('');
    const mark = () => box.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === (O[key] || def)));
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; O[key] = b.dataset.v;
      // chọn nền → gợi ý màu chữ + khung hợp với nền đó (vẫn đổi lại được)
      if (key === 'bg') { const B = list[O.bg]; if (B.tone) { O.tone = B.tone; $('slTone').value = B.tone; } if (B.frame) { O.frame = B.frame; frameMark && frameMark(); } }
      mark(); apply(true); }; mark(); return mark;
  };
  let frameMark = null; chips($('slBg'), BGS, 'bg', 'nganbac'); chips($('slFx'), FX, 'fx', 'write'); frameMark = chips($('slFrame'), FRAMES, 'frame', 'khong');
  fontSelect($('slFont'), ['vscript', 'vhand', 'script', 'hand', 'vserif', 'serif', 'display', 'sans'], null, { title: 'Tên & tiêu đề', kind: 'cursive', fallback: () => 'Andrade Pro Script', sample: () => `${$('slN1').value || 'Minh Khang'} & ${$('slN2').value || 'Thảo Vy'}` });
  fontSelect($('slSerif'), ['serif', 'vserif', 'sans', 'display', 'vscript', 'vhand', 'script', 'hand'], [['', 'Theo mẫu (Cormorant)']], { title: 'Chữ phụ', fallback: () => 'Cormorant Garamond', sample: () => `${$('slTop').value || 'Save the date'} · ${$('slDate').value || '27 . 12 . 2026'}` });
  // nhạc: thư viện / YouTube / file từ máy (bản cũ lưu chỉ số bài trong thư viện)
  const M = WMusic($('slMu'), O.mu || (O.music ? { mode: 'lib', lib: O.music } : null), st2 => { O.mu = st2; try { localStorage.setItem(KEY, JSON.stringify(O)); } catch (e) {} });
  const F = { slTop: 'top', slBottom: 'bottom', slN1: 'n1', slN2: 'n2', slDate: 'date', slFont: 'script', slSerif: 'serif', slTone: 'tone', slFmt: 'fmt', slDur: 'dur', slSize: 'size' };
  const fill = () => {
    const g = st().groom, b = st().bride, def = { top: 'Save the date', n1: nk(g) || 'Minh Khang', n2: nk(b) || 'Thảo Vy', date: defDate(), bottom: defBottom(), script: 'Andrade Pro Script', serif: '', tone: O.bg ? 'vang' : 'trang', fmt: 'ngang', dur: '20', size: '100' };
    for (const id in F) { const k = F[id]; if (O[k] === undefined && def[k] !== undefined) O[k] = def[k]; if (O[k] !== undefined) $(id).value = O[k]; }
    $('slPhoto').checked = !!O.usePhoto;
  };
  fill();
  for (const id in F) $(id).addEventListener('input', () => { O[F[id]] = $(id).value; apply(id === 'slFmt' || id === 'slFont' || id === 'slSerif' || id === 'slTop'); });
  $('slPhoto').onchange = () => { O.usePhoto = $('slPhoto').checked; apply(true); };
  const loadF = f => { const g = O.serif || 'Cormorant Garamond'; try { if (typeof loadFonts === 'function') loadFonts([f, g]); } catch (e) {} return document.fonts ? Promise.all([document.fonts.load(`80px '${f}'`), document.fonts.load(`40px '${g}'`)]).catch(() => {}) : Promise.resolve(); };
  function apply(restart) {
    ['psFont', 'psSerif', 'slFont', 'slSerif'].forEach(i => { const e = document.getElementById(i); if (e && e._show) e._show(); });
    try { localStorage.setItem(KEY, JSON.stringify(O)); } catch (e) {}
    const cover = ((st().photos || {}).cover) || '';
    S.set({ bg: O.bg || 'nganbac', fx: O.fx || 'write', frame: O.frame || 'khong', top: O.top, bottom: O.bottom, n1: O.n1, n2: O.n2, date: O.date, script: O.script, serif: O.serif, tone: O.tone, fmt: O.fmt, size: (+O.size || 100) / 100,
      usePhoto: O.usePhoto, photoUrl: O.usePhoto && cover ? (typeof directImage === 'function' ? directImage(cover) : cover) : '' });
    $('slStage').classList.toggle('dung', O.fmt === 'dung');
    loadF(O.script || 'Andrade Pro Script').then(() => { if (restart) S.restart(); });
    if (restart) S.restart();
  }
  apply(true);
  const sec = $('secSlide');
  S.start(() => !sec.hidden && !document.hidden);
  // mở tab Slide → chạy lại hiệu ứng từ đầu
  document.addEventListener('click', e => { if (e.target.closest('[data-tab="secSlide"],[data-go="secSlide"],[data-step="secSlide"]')) setTimeout(() => S.restart(), 50); });
  $('slPlay').onclick = () => S.restart();
  if (window.miniStage) miniStage($('slStage'), $('secSlide'));
  // toàn màn hình (iPhone không hỗ trợ → phủ kín màn hình bằng CSS)
  const stage = $('slStage');
  const exitFake = () => { stage.classList.remove('fake'); $('slExit').hidden = true; document.body.style.overflow = ''; M.stop(); };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !stage.classList.contains('fake') && !rec) M.stop(); });
  $('slFull').onclick = () => {
    S.restart(); if (M.has()) M.play(stage); const fs = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (fs) fs.call(stage).catch(() => { stage.classList.add('fake'); $('slExit').hidden = false; document.body.style.overflow = 'hidden'; });
    else { stage.classList.add('fake'); $('slExit').hidden = false; document.body.style.overflow = 'hidden'; }
  };
  $('slExit').onclick = exitFake;
  addEventListener('keydown', e => { if (e.key === 'Escape') exitFake(); });
  // quay video
  let rec = null;
  $('slRec').onclick = async () => {
    if (rec) { rec.stop(); return; }
    if (!cv.captureStream || !window.MediaRecorder) { alert('Trình duyệt này chưa hỗ trợ tải video. Vui lòng dùng Chrome hoặc Edge trên máy tính.'); return; }
    const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
    const stream = cv.captureStream(30); let audio = null, actx = null;
    if (M.yt() && !M.src()) $('slTxt').textContent = 'Lưu ý: nhạc YouTube không ghép được vào video – video sẽ không có tiếng.';
    if (M.src()) {
      try { M.stop(); audio = M.makeAudio(); actx = new (window.AudioContext || window.webkitAudioContext)();
        const src = actx.createMediaElementSource(audio), dst = actx.createMediaStreamDestination(); src.connect(dst); src.connect(actx.destination); dst.stream.getAudioTracks().forEach(t => stream.addTrack(t)); } catch (e) { audio = null; }
    }
    const chunks = []; rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 12e6 });
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const dur = (+O.dur || 20) * 1000, t0 = performance.now(), btn = $('slRec');
    btn.textContent = '■ Dừng & lưu'; $('slProg').hidden = false;
    const tick = setInterval(() => { const p = Math.min(1, (performance.now() - t0) / dur); $('slBar').style.width = p * 100 + '%'; $('slTxt').textContent = `Đang quay video… ${Math.round(p * 100)}% – giữ nguyên tab này nhé`; if (p >= 1 && rec && rec.state === 'recording') rec.stop(); }, 200);
    rec.onstop = () => {
      clearInterval(tick); stream.getTracks().forEach(t => t.stop()); if (audio) audio.pause(); if (actx) actx.close();
      const type = (rec.mimeType || mime || 'video/webm').split(';')[0], ext = type.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `slide-cuoi-${(O.n1 || '').replace(/\s+/g, '')}-${(O.n2 || '').replace(/\s+/g, '')}.${ext}`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      rec = null; S.rec = false; btn.textContent = '⬇ Tải video'; $('slTxt').textContent = `Đã lưu video (.${ext})${ext === 'webm' ? ' – nếu máy không mở được, hãy mở bằng Chrome hoặc đổi sang MP4 tại cloudconvert.com' : ''}`; $('slBar').style.width = '100%';
    };
    S.rec = true; S.restart(); rec.start(500); if (audio) { try { await actx.resume(); await audio.play(); } catch (e) {} }
  };
})();
