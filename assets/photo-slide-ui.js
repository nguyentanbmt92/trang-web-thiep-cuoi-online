/* ===== Mục "Slide cưới" – tải ảnh, viết lời, chọn phong cách / hiệu ứng / nhạc ===== */
(function () {
  const $ = id => document.getElementById(id), cv = $('psCanvas'); if (!cv || !window.WPhoto) return;
  const { PSlide, STYLES, TRS, TFX } = window.WPhoto, P = new PSlide(cv), KEY = 'tn_pslide';
  let O = {}; try { O = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  let photos = []; // { url, cap, local }
  const st = () => (typeof state === 'object' && state) || {};
  const nk = p => (p && (p.nick || (p.name || '').trim().split(/\s+/).slice(-2).join(' '))) || '';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(O)); } catch (e) {} };
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // chọn kiểu
  const chips = (box, list, key, def) => {
    box.innerHTML = Object.entries(list).map(([k, v]) => `<button type="button" data-v="${k}">${typeof v === 'string' ? v : v.name}${v.isNew ? '<span class="sl-new">Mới</span>' : ''}</button>`).join('');
    const mark = () => box.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === (O[key] || def)));
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; O[key] = b.dataset.v; mark(); apply(true); }; mark();
  };
  chips($('psStyle'), STYLES, 'style', 'cinema'); chips($('psTr'), TRS, 'tr', 'auto'); chips($('psFx'), TFX, 'fx', 'fade');
  fontSelect($('psFont'), ['vscript', 'vhand', 'script', 'hand', 'vserif', 'serif', 'display', 'sans'], [['', 'Theo phong cách']], { title: 'Tên & tiêu đề', kind: 'cursive', fallback: () => STYLES[O.style || 'cinema'].script, sample: () => `${$('psN1').value || 'Minh Khang'} & ${$('psN2').value || 'Thảo Vy'}` });
  fontSelect($('psSerif'), ['serif', 'vserif', 'sans', 'display', 'vscript', 'vhand', 'script', 'hand'], [['', 'Theo phong cách']], { title: 'Chữ phụ', fallback: () => STYLES[O.style || 'cinema'].font, sample: () => `${$('psTitle').value || 'Save the date'} · ${$('psDate').value || '27 . 12 . 2026'}` });
  const F = { psN1: 'n1', psN2: 'n2', psTitle: 'title', psDate: 'date', psEnd: 'end', psFont: 'script', psSerif: 'serif', psPer: 'per', psFmt: 'fmt' };
  const defDate = () => { const ev = (st().events || []).find(e => e && e.date); if (!ev) return ''; const [y, m, d] = ev.date.split('-'); return `${d} . ${m} . ${y}`; };
  const def = { n1: nk(st().groom) || 'Minh Khang', n2: nk(st().bride) || 'Thảo Vy', title: 'Save the date', date: defDate(), end: 'Thank you', script: '', serif: '', per: '', fmt: 'ngang' };
  for (const id in F) { const k = F[id]; if (O[k] === undefined) O[k] = def[k]; $(id).value = O[k]; $(id).addEventListener('input', () => { O[k] = $(id).value; apply(id === 'psFmt' || id === 'psFont' || id === 'psSerif' || id === 'psPer'); }); }
  const M = WMusic($('psMu'), O.mu, s => { O.mu = s; save(); });

  // ---------- danh sách ảnh ----------
  const list = $('psList');
  const addT = '<label class="ps-addt"><input type="file" accept="image/*" multiple hidden data-add><b>＋</b><span>Thêm ảnh</span><small>Chọn được nhiều ảnh</small></label>';
  function draw() {
    list.innerHTML = photos.length ? photos.map((p, i) => `<div class="ps-it" draggable="true" data-i="${i}"><div class="ps-th"><img src="${esc(p.url)}" alt=""><span class="ps-no">${i + 1}</span>
      <div class="ps-tools"><button type="button" data-mv="-1" title="Lên trước">‹</button><button type="button" data-mv="1" title="Ra sau">›</button><button type="button" data-del title="Xoá ảnh">✕</button></div></div>
      <input data-ttl maxlength="60" placeholder="Tiêu đề ảnh (VD: Ngày đầu gặp gỡ)" value="${esc(p.ttl)}"><textarea data-cap rows="3" maxlength="220" placeholder="Lời / câu chuyện cho ảnh này…">${esc(p.cap)}</textarea></div>`).join('') + addT : '<p class="ps-empty">Chưa có ảnh nào – bấm “Thêm ảnh” hoặc “Dùng ảnh trong album thiệp”.</p>' + addT;
  }
  list.addEventListener('click', e => { const it = e.target.closest('.ps-it'); if (!it) return; const i = +it.dataset.i;
    if (e.target.closest('[data-del]')) { const [r] = photos.splice(i, 1); if (r.local) URL.revokeObjectURL(r.url); draw(); apply(true); }
    const mv = e.target.closest('[data-mv]'); if (mv) { const j = i + +mv.dataset.mv; if (j < 0 || j >= photos.length) return; [photos[i], photos[j]] = [photos[j], photos[i]]; draw(); apply(false); } });
  list.addEventListener('input', e => { const f = e.target.matches('[data-cap]') ? 'cap' : e.target.matches('[data-ttl]') ? 'ttl' : ''; if (!f) return; photos[+e.target.closest('.ps-it').dataset.i][f] = e.target.value; clearTimeout(list._t); list._t = setTimeout(() => apply(false), 350); });
  let dragI = -1;
  list.addEventListener('dragstart', e => { const it = e.target.closest('.ps-it'); if (it) { dragI = +it.dataset.i; it.classList.add('drag'); } });
  list.addEventListener('dragover', e => { if (dragI >= 0) e.preventDefault(); });
  list.addEventListener('drop', e => { const it = e.target.closest('.ps-it'); if (!it || dragI < 0) return; e.preventDefault(); const j = +it.dataset.i; const [m] = photos.splice(dragI, 1); photos.splice(j, 0, m); dragI = -1; draw(); apply(false); });
  list.addEventListener('dragend', () => { dragI = -1; list.querySelectorAll('.drag').forEach(x => x.classList.remove('drag')); });
  const addFiles = fl => { [...fl].filter(f => f.type.startsWith('image/')).forEach(f => photos.push({ url: URL.createObjectURL(f), cap: '', local: 1 })); draw(); apply(true); };
  list.addEventListener('change', e => { if (e.target.matches('[data-add]')) { addFiles(e.target.files); e.target.value = ''; } });
  $('psFiles').onchange = e => { [...e.target.files].filter(f => f.type.startsWith('image/')).forEach(f => photos.push({ url: URL.createObjectURL(f), cap: '', local: 1 })); e.target.value = ''; draw(); apply(true); };
  $('psFromAlbum').onclick = () => { const ph = st().photos || {}, dI = typeof directImage === 'function' ? directImage : u => u;
    const L = [ph.cover, ...(ph.gallery || [])].filter(Boolean).map(dI).filter(u => !photos.some(p => p.url === u));
    if (!L.length) { alert('Album thiệp chưa có ảnh. Hãy thêm ảnh ở mục "Ảnh cưới" hoặc tải ảnh từ máy.'); return; }
    L.forEach(u => photos.push({ url: u, cap: '' })); draw(); apply(true); };
  $('psClear').onclick = () => { photos.forEach(p => p.local && URL.revokeObjectURL(p.url)); photos = []; draw(); apply(true); };

  // ---------- câu chuyện tình yêu ----------
  const SAMPLE_STO = [
    { date: 'Mùa thu 2019', title: 'Lần đầu gặp gỡ', text: 'Một buổi chiều mưa, hai đứa trú chung dưới mái hiên nhỏ. Chẳng ai ngờ cơn mưa ấy lại mở đầu cho cả một chặng đường dài.' },
    { date: 'Tháng 2 . 2021', title: 'Ngày tỏ tình', text: 'Anh run run nói câu “mình yêu nhau nhé”. Em gật đầu, và từ đó mỗi ngày đều có nhau.' },
    { date: 'Tháng 6 . 2026', title: 'Lời cầu hôn', text: 'Giữa những người thân yêu nhất, anh quỳ xuống và hỏi em có muốn cùng anh đi hết quãng đời còn lại.' },
  ];
  if (!Array.isArray(O.story)) { const fs = (st().story || []).filter(x => x && (x.title || x.text)); O.story = fs.length ? fs.map(x => ({ date: x.date || '', title: x.title || '', text: x.text || '' })) : SAMPLE_STO.map(x => ({ ...x })); }
  const sbox = $('psStory');
  function drawSto() {
    sbox.innerHTML = O.story.length ? O.story.map((s, i) => `<div class="ps-si" data-i="${i}"><div class="ps-sh"><b>Đoạn ${i + 1}</b><span><button type="button" data-smv="-1" title="Lên trên">↑</button><button type="button" data-smv="1" title="Xuống dưới">↓</button><button type="button" data-sdel title="Xoá đoạn">✕</button></span></div>
      <div class="grid2"><label>Thời gian<input data-f="date" placeholder="VD: Mùa thu 2019" value="${esc(s.date)}"></label><label>Tiêu đề<input data-f="title" placeholder="VD: Lần đầu gặp gỡ" value="${esc(s.title)}"></label></div>
      <label>Nội dung<textarea data-f="text" rows="3" placeholder="Kể lại kỷ niệm của hai bạn…">${esc(s.text)}</textarea></label></div>`).join('') : '<p class="ps-empty">Chưa có đoạn nào – slide chỉ chạy ảnh. Bấm “Thêm đoạn câu chuyện” để kể chuyện của hai bạn.</p>';
  }
  sbox.addEventListener('input', e => { const f = e.target.dataset.f, it = e.target.closest('.ps-si'); if (!f || !it) return; O.story[+it.dataset.i][f] = e.target.value; clearTimeout(sbox._t); sbox._t = setTimeout(() => apply(false), 350); });
  sbox.addEventListener('click', e => { const it = e.target.closest('.ps-si'); if (!it) return; const i = +it.dataset.i;
    if (e.target.closest('[data-sdel]')) { O.story.splice(i, 1); drawSto(); apply(true); return; }
    const mv = e.target.closest('[data-smv]'); if (mv) { const j = i + +mv.dataset.smv; if (j < 0 || j >= O.story.length) return; [O.story[i], O.story[j]] = [O.story[j], O.story[i]]; drawSto(); apply(false); } });
  $('psStoAdd').onclick = () => { O.story.push({ date: '', title: '', text: '' }); drawSto(); apply(true); const l = sbox.querySelector('.ps-si:last-child [data-f="title"]'); if (l) l.focus(); };
  $('psStoImp').onclick = () => { const fs = (st().story || []).filter(x => x && (x.title || x.text)); if (!fs.length) { alert('Thiệp cưới chưa có mục "Câu chuyện tình yêu". Bạn có thể viết trực tiếp ở đây.'); return; }
    if (O.story.some(x => x.title || x.text) && !confirm('Thay các đoạn đang viết bằng câu chuyện trong thiệp cưới?')) return;
    O.story = fs.map(x => ({ date: x.date || '', title: x.title || '', text: x.text || '' })); drawSto(); apply(true); };
  drawSto();

  // ---------- màu sắc ----------
  const PALS = [['', 'Theo mẫu', '', ''], ['nga', 'Ngà vàng', '#f6f0e4', '#b8924a'], ['den', 'Đen vàng', '#0e0c0a', '#d4af6a'], ['ruou', 'Đỏ rượu vang', '#4a0f1c', '#e0bd7a'],
    ['navy', 'Xanh hoàng gia', '#0f1d3a', '#d9c08a'], ['hong', 'Hồng phấn', '#f7e7e6', '#c46d7e'], ['sage', 'Xanh sage', '#e5eadf', '#6f8a63'], ['bac', 'Trắng bạc', '#f3f4f6', '#8e98a8'],
    ['nau', 'Nâu cà phê', '#2c211b', '#c9a27a'], ['tim', 'Tím khói', '#ece6f0', '#8a6f9e']];
  const pal = $('psPal');
  pal.innerHTML = PALS.map(([k, n, b, a]) => `<button type="button" data-p="${k}" title="${n}">${k ? `<i style="background:${b}"><b style="background:${a}"></b></i>` : '<i class="auto">Aa</i>'}<span>${n}</span></button>`).join('') + '<button type="button" data-p="tu"><i class="tu"></i><span>Tự chọn</span></button>';
  const palMark = () => { pal.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.p === (O.pal || ''))); $('psBgc').value = O.bgc || '#f6f0e4'; $('psAcc').value = O.acc || '#b8924a'; };
  pal.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.p, P2 = PALS.find(x => x[0] === k);
    O.pal = k; if (P2 && k) { O.bgc = P2[2]; O.acc = P2[3]; } if (k === 'tu') { O.bgc = O.bgc || '#f6f0e4'; O.acc = O.acc || '#b8924a'; } palMark(); apply(false); };
  ['psBgc', 'psAcc'].forEach(id => $(id).addEventListener('input', () => { O.pal = 'tu'; O.bgc = $('psBgc').value; O.acc = $('psAcc').value; palMark(); apply(false); }));
  palMark();

  // ---------- áp dụng ----------
  const loadF = () => { const S = STYLES[O.style || 'cinema'], f = [O.script || S.script, O.serif || S.font, 'Be Vietnam Pro'];
    try { if (typeof loadFonts === 'function') loadFonts(f); } catch (e) {}
    return document.fonts ? Promise.all(f.map(x => document.fonts.load(`60px '${x}'`))).catch(() => {}) : Promise.resolve(); };
  function apply(restart) {
    ['psFont', 'psSerif', 'slFont', 'slSerif'].forEach(i => { const e = document.getElementById(i); if (e && e._show) e._show(); });
    save();
    P.set({ serif: O.serif, bgc: O.pal ? O.bgc : '', accent: O.pal ? O.acc : '', story: (O.story || []).filter(x => x.title || x.text), photos: photos.map(p => ({ url: p.url, cap: p.cap, ttl: p.ttl })), style: O.style || 'cinema', tr: O.tr || 'auto', fx: O.fx || 'fade', n1: O.n1, n2: O.n2, title: O.title, date: O.date, end: O.end, script: O.script, per: O.per, fmt: O.fmt });
    $('psStage').classList.toggle('dung', O.fmt === 'dung');
    if (restart) { P.restart(); loadF().then(() => P.restart()); }
  }
  // dùng sẵn ảnh album thiệp nếu có, để khách thấy ngay
  const ph0 = st().photos || {}; if ((ph0.gallery || []).length) $('psFromAlbum').click(); else { draw(); apply(true); }
  const sec = $('secPhoto');
  P.start(() => !sec.hidden && !document.hidden);
  document.addEventListener('click', e => { if (e.target.closest('[data-go="secPhoto"],[data-tab="secPhoto"]')) setTimeout(() => P.restart(), 50); });
  $('psPlay').onclick = () => P.restart();

  if (window.miniStage) miniStage($('psStage'), $('secPhoto'));
  // ---------- toàn màn hình ----------
  const stage = $('psStage');
  const exitFake = () => { stage.classList.remove('fake'); $('psExit').hidden = true; document.body.style.overflow = ''; M.stop(); };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !stage.classList.contains('fake') && !rec) M.stop(); });
  $('psFull').onclick = () => {
    P.restart(); if (M.has()) M.play(stage); const fs = stage.requestFullscreen || stage.webkitRequestFullscreen;
    const fake = () => { stage.classList.add('fake'); $('psExit').hidden = false; document.body.style.overflow = 'hidden'; };
    if (fs) fs.call(stage).catch(fake); else fake();
  };
  $('psExit').onclick = exitFake;
  addEventListener('keydown', e => { if (e.key === 'Escape') exitFake(); });

  // ---------- tải video ----------
  let rec = null;
  $('psRec').onclick = async () => {
    if (rec) { rec.stop(); return; }
    if (!photos.length) { alert('Hãy thêm ảnh trước khi tải video nhé.'); return; }
    if (!cv.captureStream || !window.MediaRecorder) { alert('Trình duyệt này chưa hỗ trợ tải video. Vui lòng dùng Chrome hoặc Edge trên máy tính.'); return; }
    const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
    let stream; try { stream = cv.captureStream(30); } catch (e) { alert('Không quay được vì có ảnh lấy từ trang web khác chặn. Hãy tải ảnh trực tiếp từ máy.'); return; }
    let audio = null, actx = null;
    if (M.src()) { try { M.stop(); audio = M.makeAudio(); actx = new (window.AudioContext || window.webkitAudioContext)();
      const src = actx.createMediaElementSource(audio), dst = actx.createMediaStreamDestination(); src.connect(dst); src.connect(actx.destination); dst.stream.getAudioTracks().forEach(t => stream.addTrack(t)); } catch (e) { audio = null; } }
    const chunks = []; try { rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 12e6 }); } catch (e) { alert('Không tạo được video trên trình duyệt này.'); return; }
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const dur = P.total() * 1000, t0 = performance.now(), btn = $('psRec');
    btn.textContent = '■ Dừng & lưu'; $('psProg').hidden = false; P.rec = true;
    const note = M.yt() && !M.src() ? ' (nhạc YouTube không ghép được vào video)' : '';
    const tick = setInterval(() => { const p = Math.min(1, (performance.now() - t0) / dur); $('psBar').style.width = p * 100 + '%'; $('psTxt').textContent = `Đang quay video… ${Math.round(p * 100)}% – giữ nguyên tab này nhé${note}`; if (p >= 1 && rec && rec.state === 'recording') rec.stop(); }, 200);
    rec.onstop = () => {
      clearInterval(tick); P.rec = false; stream.getTracks().forEach(t => t.stop()); if (audio) audio.pause(); if (actx) actx.close();
      const type = (rec.mimeType || mime || 'video/webm').split(';')[0], ext = type.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `slide-cuoi-${(O.n1 || '').replace(/\s+/g, '')}-${(O.n2 || '').replace(/\s+/g, '')}.${ext}`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      rec = null; btn.textContent = '⬇ Tải video'; $('psTxt').textContent = `Đã lưu video (.${ext})`; $('psBar').style.width = '100%';
    };
    P.restart(); rec.start(500); if (audio) { try { await actx.resume(); await audio.play(); } catch (e) {} }
  };
})();
