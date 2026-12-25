/* ===== Chọn nhạc dùng chung cho "Màn hình sao rơi" và "Slide cưới" =====
   3 cách: thư viện nhạc có sẵn · link YouTube · tải file nhạc từ máy */
(function () {
  const LIBM = () => (window.THU_VIEN_NHAC || []).flatMap(c => (c.baiHat || []).map(b => ({ ten: b.ten, url: 'assets/nhac/thu-vien/' + b.file, cd: c.chuDe })));
  const ytOf = u => { const m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/); return m && m[1]; };
  // các mục đang phát → khi bên này phát thì bên kia dừng
  const ALL = [];
  function WMusic(box, saved, onChange) {
    const S = Object.assign({ mode: 'lib', lib: '', yt: '', from: 0, to: 0 }, saved || {}), lib = LIBM();
    let fileUrl = '', fileName = '', audio = null, ytFrame = null, ytP = null, ytT = 0, dur = 0;
    box.classList.add('mu');
    box.innerHTML = `<div class="mu-tabs"><button type="button" data-m="lib">🎵 Thư viện nhạc</button><button type="button" data-m="yt">▶ Link YouTube</button><button type="button" data-m="file">⬆ Tải nhạc từ máy</button></div>
      <div class="mu-p" data-p="lib"><select><option value="">Không dùng nhạc</option>${lib.map((b, i) => `<option value="${i}">${b.cd} – ${b.ten}</option>`).join('')}</select></div>
      <div class="mu-p" data-p="yt"><input type="url" placeholder="Dán link bài hát YouTube, ví dụ https://youtu.be/…"><p class="hint">✓ Nghe được khi bấm <b>Nghe thử</b> và khi <b>Chiếu toàn màn hình</b> (cần có mạng).<br>✗ Riêng nút <b>Tải video</b>: video tải về sẽ không có tiếng YouTube (YouTube không cho ghi lại). Muốn video tải về có nhạc, hãy chọn <b>Thư viện nhạc</b> hoặc <b>Tải nhạc từ máy</b>.</p></div>
      <div class="mu-p" data-p="file"><label class="mu-file"><input type="file" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg"><span>Chọn file nhạc (MP3, M4A…)</span></label><p class="hint">File chỉ dùng trên máy của bạn, không gửi lên mạng. Tải lại trang thì cần chọn lại file.</p></div>
      <div class="mu-cut"><div class="mu-ch"><b>✂ Cắt nhạc</b><span class="mu-len"></span></div>
        <div class="mu-rg"><i class="mu-sel"></i><input type="range" class="mu-a" min="0" max="300" step="1" value="0" aria-label="Bắt đầu"><input type="range" class="mu-b" min="0" max="300" step="1" value="300" aria-label="Kết thúc"></div>
        <div class="mu-tm"><label>Từ <input class="mu-fa" inputmode="numeric" value="0:00"></label><label>đến <input class="mu-fb" inputmode="numeric" placeholder="hết bài"></label><button type="button" class="btn plain sm mu-rs">Cả bài</button></div>
        <p class="hint">Kéo 2 nút để chọn đoạn nhạc thích, hoặc gõ phút:giây (ví dụ 1:05). Đoạn đã chọn sẽ phát lặp lại.</p></div>
      <div class="mu-row"><button type="button" class="btn plain sm mu-try">▶ Nghe thử đoạn đã cắt</button><span class="mu-st"></span></div>`;
    const q = s => box.querySelector(s), sel = q('select'), yin = q('input[type=url]'), fin = q('input[type=file]'), st = q('.mu-st'), tryB = q('.mu-try');
    const fmt = t => { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
    const parse = v => { v = String(v || '').trim(); if (!v) return 0; const p = v.split(/[:.,\s]+/).map(Number); if (p.some(isNaN)) return null; return p.length > 1 ? p[0] * 60 + p[1] : p[0]; };
    const ra = q('.mu-a'), rb = q('.mu-b'), fa = q('.mu-fa'), fb = q('.mu-fb'), sl = q('.mu-sel'), lenEl = q('.mu-len');
    const cut = () => { const mx = +rb.max || 300, a = +S.from || 0, b = +S.to || 0; ra.value = a; rb.value = b || mx; fa.value = fmt(a); fb.value = b ? fmt(b) : '';
      sl.style.left = (a / mx * 100) + '%'; sl.style.right = (100 - (b || mx) / mx * 100) + '%';
      lenEl.textContent = (dur ? `Bài dài ${fmt(dur)} · ` : '') + `Đoạn chọn: ${fmt(a)} → ${b ? fmt(b) : (dur ? fmt(dur) : 'hết bài')}` + (b || dur ? ` (${fmt((b || dur) - a)})` : ''); };
    const setDur = d => { if (!d || !isFinite(d)) return; dur = d; ra.max = rb.max = Math.ceil(d); if (+S.to > d) S.to = 0; if (+S.from >= d) S.from = 0; cut(); };
    const trimmed = () => { onChange && onChange(S); cut(); if (api.playing()) { if (audio) audio.currentTime = +S.from || 0; if (ytP && ytP.seekTo) ytP.seekTo(+S.from || 0, true); } };
    ra.oninput = () => { let a = +ra.value, b = +rb.value; if (a > b - 1) a = b - 1; S.from = Math.max(0, a); trimmed(); };
    rb.oninput = () => { let a = +ra.value, b = +rb.value; if (b < a + 1) b = a + 1; S.to = b >= +rb.max ? 0 : b; trimmed(); };
    fa.onchange = () => { const v = parse(fa.value); if (v !== null) S.from = Math.max(0, Math.min(v, (+S.to || dur || 1e5) - 1)); trimmed(); };
    fb.onchange = () => { const v = parse(fb.value); if (v !== null) S.to = v > (+S.from || 0) ? (dur && v >= dur ? 0 : v) : 0; trimmed(); };
    q('.mu-rs').onclick = () => { S.from = 0; S.to = 0; trimmed(); };
    // đo độ dài bài (thư viện / file) để kéo thanh cắt cho chuẩn
    const probe = () => { dur = 0; ra.max = rb.max = 300; cut(); const u = api.src(); if (!u) return; const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => setDur(a.duration); a.src = u; };
    // phát lặp trong đoạn đã cắt
    const loopCut = el => { const A = () => +S.from || 0, B = () => +S.to || 0; el.loop = false;
      el.addEventListener('loadedmetadata', () => { setDur(el.duration); el.currentTime = A(); }, { once: true });
      el.addEventListener('timeupdate', () => { if (B() && el.currentTime >= B()) el.currentTime = A(); });
      el.addEventListener('ended', () => { el.currentTime = A(); el.play().catch(() => {}); }); return el; };
    // YouTube: dùng YouTube Player để tua tới đoạn cắt và phát lặp
    const ytApi = () => new Promise(r => { if (window.YT && YT.Player) return r(); const pv = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { pv && pv(); r(); };
      if (!document.getElementById('ytapi')) { const sc = document.createElement('script'); sc.id = 'ytapi'; sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc); } });
    const show = () => { box.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === S.mode)); box.querySelectorAll('.mu-p').forEach(p => p.hidden = p.dataset.p !== S.mode);
      st.textContent = S.mode === 'file' ? (fileName ? '✓ ' + fileName : 'Chưa chọn file') : S.mode === 'yt' ? (S.yt ? (ytOf(S.yt) ? '✓ Link hợp lệ' : '⚠️ Link chưa đúng') : '') : (lib[+S.lib] && S.lib !== '' ? '✓ ' + lib[+S.lib].ten : ''); };
    const changed = () => { show(); onChange && onChange(S); };
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { api.stop(); S.mode = b.dataset.m; S.from = 0; S.to = 0; changed(); probe(); });
    sel.value = S.lib; yin.value = S.yt;
    sel.onchange = () => { api.stop(); S.lib = sel.value; S.from = 0; S.to = 0; changed(); probe(); };
    yin.oninput = () => { const o = ytOf(S.yt); S.yt = yin.value.trim(); if (ytOf(S.yt) !== o) { api.stop(); S.from = 0; S.to = 0; dur = 0; ra.max = rb.max = 600; cut(); } changed(); };
    fin.onchange = () => { const f = fin.files[0]; if (!f) return; api.stop(); if (fileUrl) URL.revokeObjectURL(fileUrl); fileUrl = URL.createObjectURL(f); fileName = f.name; q('.mu-file span').textContent = f.name; S.from = 0; S.to = 0; changed(); probe(); };
    const api = {
      state: S,
      // nguồn nhạc ghép được vào video (thư viện hoặc file)
      src() { return S.mode === 'file' ? fileUrl : S.mode === 'lib' && S.lib !== '' && lib[+S.lib] ? nhacNhe(lib[+S.lib].url) : ''; },
      yt() { return S.mode === 'yt' ? ytOf(S.yt) : null; },
      has() { return !!(api.src() || api.yt()); },
      // phát (khi chiếu toàn màn hình / nghe thử)
      cut() { return { from: +S.from || 0, to: +S.to || 0 }; },
      // thẻ audio đã gắn sẵn đoạn cắt (dùng khi ghép nhạc vào video)
      makeAudio() { const u = api.src(); if (!u) return null; const a = loopCut(new Audio()); a.crossOrigin = 'anonymous'; a.src = u; return a; },
      // phát (khi chiếu toàn màn hình / nghe thử)
      play(host) {
        api.stop(); ALL.forEach(m => m !== api && m.stop());
        const y = api.yt();
        if (y) { ytFrame = document.createElement('div'); ytFrame.className = 'mu-yt'; const hold = document.createElement('div'); ytFrame.appendChild(hold); (host || document.body).appendChild(ytFrame); tryB.textContent = '■ Dừng';
          const me = ytFrame; ytApi().then(() => { if (ytFrame !== me) return;
            ytP = new YT.Player(hold, { width: 2, height: 2, videoId: y, playerVars: { autoplay: 1, controls: 0, playsinline: 1, start: Math.floor(+S.from || 0) },
              events: { onReady: e => { setDur(e.target.getDuration()); e.target.seekTo(+S.from || 0, true); e.target.playVideo(); },
                onStateChange: e => { if (e.data === 0) { e.target.seekTo(+S.from || 0, true); e.target.playVideo(); } } } });
            clearInterval(ytT); ytT = setInterval(() => { try { const B = +S.to || 0; if (B && ytP.getCurrentTime() >= B) ytP.seekTo(+S.from || 0, true); } catch (e) {} }, 250); });
          return; }
        const u = api.src(); if (!u) return;
        audio = loopCut(new Audio()); audio.src = u; audio.play().catch(() => {}); tryB.textContent = '■ Dừng';
      },
      stop() { if (audio) { audio.pause(); audio = null; } clearInterval(ytT); if (ytP && ytP.destroy) try { ytP.destroy(); } catch (e) {} ytP = null; if (ytFrame) { ytFrame.remove(); ytFrame = null; } tryB.textContent = '▶ Nghe thử đoạn đã cắt'; },
      playing() { return !!(audio || ytFrame); },
    };
    tryB.onclick = () => { if (api.playing()) api.stop(); else if (api.has()) api.play(); else st.textContent = 'Hãy chọn nhạc trước nhé'; };
    ALL.push(api); show(); cut(); probe();
    return api;
  }
  window.WMusic = WMusic;
  // Điện thoại: cuộn qua màn chiếu → màn chiếu thu nhỏ nổi ở góc dưới, vừa chỉnh vừa xem
  window.miniStage = function (stage, sec) {
    const mq = matchMedia('(max-width:1040px)'), slot = document.createElement('div'); slot.className = 'sl-slot';
    stage.parentNode.insertBefore(slot, stage); slot.appendChild(stage);
    const bar = document.createElement('div'); bar.className = 'sl-mbar'; bar.innerHTML = '<button type="button" data-up>↑ Về màn chiếu</button><button type="button" data-x aria-label="Ẩn">✕</button>'; stage.appendChild(bar);
    let off = false, on = false;
    // khung mục có hiệu ứng mờ nền → đưa màn chiếu ra ngoài <body> thì mới nổi đúng góc màn hình (canvas vẫn chạy tiếp)
    const set = v => { if (v === on) return; if (v) { slot.style.height = stage.offsetHeight + 'px'; document.body.appendChild(stage); stage.classList.add('mini'); } else { stage.classList.remove('mini'); slot.appendChild(stage); slot.style.height = ''; } on = v; };
    const chk = () => { const r = slot.getBoundingClientRect(), past = r.bottom < 70; if (!past) off = false;
      set(mq.matches && !sec.hidden && past && !off && !stage.classList.contains('fake') && !document.fullscreenElement); };
    addEventListener('scroll', chk, { passive: true }); addEventListener('resize', chk); mq.addEventListener && mq.addEventListener('change', chk);
    new MutationObserver(chk).observe(sec, { attributes: true, attributeFilter: ['hidden'] });
    bar.onclick = e => { e.stopPropagation(); if (e.target.closest('[data-x]')) { off = true; set(false); return; } set(false); slot.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    stage.addEventListener('click', () => { if (on) { set(false); slot.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
    return chk;
  };
  // ô chọn font: toàn bộ font của web, chia nhóm (chữ ký → viết tay → có chân → hiện đại → trang trí)
  window.fontSelect = function (sel, first, extra, opt) {
    const G = (typeof FONTS === 'object' && FONTS) || {}, order = first || Object.keys(G);
    const keys = [...order, ...Object.keys(G).filter(k => !order.includes(k))];
    sel.innerHTML = (extra || []).map(([v, t]) => `<option value="${v}">${t}</option>`).join('') + keys.filter(k => G[k]).map(k => `<optgroup label="${G[k].name}">${G[k].list.map(f => `<option>${f}</option>`).join('')}</optgroup>`).join('');
    // nút xem trước: bấm mở cửa sổ chọn font có chữ mẫu (như mục Font chữ của thiệp)
    if (typeof window.openFontPicker !== 'function' || !opt) return;
    sel.hidden = true; let b = sel.nextElementSibling; if (!b || !b.classList.contains('fbtn')) { b = document.createElement('button'); b.type = 'button'; b.className = 'fbtn sl-fb'; sel.after(b); }
    const def = extra && extra[0] && extra[0][0] === '' ? extra[0][1] : '';
    const show = () => { const f = sel.value || opt.fallback() || ''; try { if (f && typeof loadFonts === 'function') loadFonts([f]); } catch (e) {}
      b.innerHTML = `<span style="font-family:${f ? `'${f}', ${opt.kind || 'serif'}` : 'inherit'}">${(opt.sample() || f).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span><em>${sel.value || def || f} · Đổi font ›</em>`; };
    b.onclick = () => window.openFontPicker({ title: opt.title, cats: keys, cur: sel.value, def, sample: opt.sample(), pick: f => { sel.value = f; sel.dispatchEvent(new Event('input', { bubbles: true })); show(); } });
    sel.addEventListener('input', show); sel._show = show; setTimeout(show, 0);
  };
})();
