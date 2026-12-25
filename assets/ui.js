/* ===== Giao diện bảng điều khiển: menu trái, thanh trên, ô tóm tắt (không đổi chức năng cũ) ===== */
(function () {
  const ICON = {
    tpl: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    info: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c2.4.1 4.3 1.6 5 4.8"/>',
    color: '<path d="M12 3a9 9 0 100 18c1.4 0 2-1 1.6-2.2-.5-1.3.4-2.8 1.9-2.8H18a3 3 0 003-3c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    photo: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    intro: '<path d="M3 8l9 6 9-6"/><rect x="3" y="5" width="18" height="14" rx="2"/>',
    anim: '<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    font: '<path d="M4 20l6-16h1l6 16M6.5 14h9"/><path d="M19 9v11"/>',
    msg: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    sched: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    story: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M12 9v12M3 13h18"/><path d="M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>',
    rsvp: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.5L16 9.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
    slide: '<rect x="2.5" y="5" width="19" height="13" rx="2"/><path d="M8 21h8M12 18v3"/><path d="M12 8l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/><path d="M10.5 9.5v5l4-2.5z"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  };
  const svg = k => `<svg viewBox="0 0 24 24">${ICON[k]}</svg>`;
  const MAP = [['Mẫu thiệp', 'tpl'], ['Thông tin cưới', 'info'], ['Màu sắc', 'color'], ['Ảnh cưới', 'photo'], ['Kiểu mở thiệp', 'intro'], ['Hiệu ứng chuyển động', 'anim'],
    ['Nhạc nền', 'music'], ['Font chữ', 'font'], ['Lời mời', 'msg'], ['Lịch trình tiệc', 'sched'], ['Chuyện tình yêu', 'story'], ['Hộp quà mừng', 'gift'], ['Xác nhận tham dự', 'rsvp'], ['Màn hình sao rơi', 'slide'], ['Slide cưới', 'film']];
  const SHORT = { 'Thông tin cưới': 'Thông tin & Lễ tiệc', 'Hiệu ứng chuyển động': 'Hiệu ứng', 'Lời mời': 'Lời mời', 'Lịch trình tiệc': 'Lịch trình', 'Chuyện tình yêu': 'Chuyện tình', 'Hộp quà mừng': 'Quà mừng', 'Xác nhận tham dự': 'Xác nhận (RSVP)', 'Màn hình sao rơi': 'Màn hình sao rơi', 'Slide cưới': 'Slide cưới' };
  const secs = [...document.querySelectorAll('#form > details')];
  const items = secs.map((d, i) => {
    const t = d.querySelector('summary').textContent.replace(/^\s*\d+\s*/, '').trim();
    const m = MAP.find(([k]) => t.startsWith(k)) || [t, 'tpl'];
    d.id = d.id || 'sec' + (i + 1);
    const n = d.querySelector('summary .n'); if (n) n.innerHTML = svg(m[1]);
    return { id: d.id, label: SHORT[m[0]] || m[0], icon: m[1] };
  });
  // menu trái
  const nav = document.createElement('aside'); nav.className = 'sidenav';
  nav.innerHTML = `<a class="brand" href="./"><img src="assets/logo.jpg" alt=""><span><b>IN ẤN TẤN NGUYỄN</b><i>Mỗi chiếc thiệp, là một câu chuyện</i></span></a>
    ${items.map((it, i) => `<button class="nav-i${i ? '' : ' on'}" data-go="${it.id}">${svg(it.icon)}<span>${it.label}</span>${it.id === secs[1]?.id ? '<span class="ct" id="navEv"></span>' : ''}</button>`).join('')}
    <div class="nav-cta"><span class="nc-ic">${IC('coffee')}</span><b>Ủng hộ Thiepcuoitan</b><p>Nếu thấy thích, có thể ủng hộ Thiepcuoitan ly cà phê để có động lực ra thêm nhiều mẫu nữa nhé! Xin cảm ơn các bạn.</p><img class="nc-qr" loading="lazy" decoding="async" src="assets/qr-ung-ho.png" alt="Mã QR ủng hộ - BIDV Nguyen Tan 8892091368"></div>`;
  document.body.prepend(nav);
  nav.querySelectorAll('[data-go]').forEach(b => b.onclick = () => showTab(b.dataset.go, true));

  // thanh trên: ô tìm mẫu + thẻ thương hiệu
  const hd = document.querySelector('header'), sp = hd.querySelector('.sp');
  const se = document.createElement('label'); se.className = 'top-search';
  se.innerHTML = `${svg('search')}<input id="topSearch" placeholder="Tìm mẫu thiệp: song hỷ, phong bì, hoa, vintage…" autocomplete="off">`;
  hd.insertBefore(se, sp);
  const chip = document.createElement('div'); chip.className = 'top-chip';
  chip.innerHTML = `<img src="assets/logo.jpg" alt=""><span><b>In Ấn Tấn Nguyễn</b><small>Thiệp cưới online</small></span>`;
  hd.insertBefore(chip, document.getElementById('publishBtn'));
  const ts = document.getElementById('topSearch');
  const doSearch = () => {
    const q = ts.value.trim().toLowerCase(); if (!q) return;
    document.getElementById('openGal').click();
    setTimeout(() => document.querySelectorAll('#galGrid .tpl').forEach(el => {
      const t = TEMPLATES.find(x => x.id === el.dataset.t);
      const hay = (t.name + ' ' + t.tags.join(' ') + ' ' + t.id).toLowerCase();
      el.style.display = hay.includes(q) || hay.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').includes(q.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')) ? '' : 'none';
    }), 50);
  };
  ts.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  // lời chào + 4 ô tóm tắt
  const form = document.getElementById('form');
  const wel = document.createElement('div');
  wel.innerHTML = `<div class="welcome"><small>Xin chào</small><h1>Tạo thiệp cưới online</h1><p>Điền thông tin bên dưới – thiệp cập nhật ngay trong khung xem trước khi bạn gõ.</p></div>
    <div class="hotslide" id="hotslide"><div class="hs-head"><b>${IC('flame')}Mẫu thiệp hot – bấm để dùng ngay</b><button type="button" class="btn ghost sm" id="hsAll">Xem tất cả mẫu</button></div><div class="hs-view"><button type="button" class="hs-arr l" data-hd="-1" aria-label="Lùi">‹</button><div class="hs-track" id="hsTrack"></div><button type="button" class="hs-arr r" data-hd="1" aria-label="Tới">›</button></div></div>`;
  form.prepend(...wel.children);
  // ===== hàng tab ngang: mỗi lần chỉ hiện 1 mục =====
  const tabs = document.createElement('div'); tabs.className = 'tabbar'; tabs.id = 'tabbar';
  tabs.innerHTML = items.map(it => `<button type="button" class="tab" data-tab="${it.id}">${svg(it.icon)}<span>${it.label}</span></button>`).join('');
  const tw = document.createElement('div'); tw.className = 'tabwrap';
  tw.innerHTML = '<button type="button" class="tabarr" data-dir="-1" aria-label="Tab trước">‹</button><button type="button" class="tabarr" data-dir="1" aria-label="Tab sau">›</button>';
  tw.insertBefore(tabs, tw.lastChild); secs[0].before(tw);
  const arrows = () => { const [l, r] = tw.querySelectorAll('.tabarr'); l.disabled = tabs.scrollLeft < 4; r.disabled = tabs.scrollLeft + tabs.clientWidth > tabs.scrollWidth - 4; };
  tw.querySelectorAll('.tabarr').forEach(b => b.onclick = () => tabs.scrollBy({ left: +b.dataset.dir * tabs.clientWidth * .7 }));
  tabs.addEventListener('scroll', arrows, { passive: true }); addEventListener('resize', arrows); setTimeout(arrows, 300);
  tabs.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => showTab(b.dataset.tab, true));
  secs.forEach((d, i) => {
    d.classList.add('tabsec');
    d.querySelector('summary').addEventListener('click', e => e.preventDefault()); // không cho thu gọn
    const f = document.createElement('div'); f.className = 'tabnav';
    f.innerHTML = `${i ? `<button type="button" class="btn plain" data-step="${secs[i - 1].id}">← ${items[i - 1].label}</button>` : '<span></span>'}
      ${i < secs.length - 1 ? `<button type="button" class="btn" data-step="${secs[i + 1].id}">${items[i + 1].label} →</button>` : `<button type="button" class="btn" data-pub>Tạo link thiệp</button>`}`;
    d.appendChild(f);
    f.querySelectorAll('[data-step]').forEach(b => b.onclick = () => showTab(b.dataset.step, true));
    const pb = f.querySelector('[data-pub]'); if (pb) pb.onclick = () => document.getElementById('publishBtn').click();
  });
  function showTab(id, user) {
    if (!document.getElementById(id)) id = secs[0].id;
    secs.forEach(d => { d.hidden = d.id !== id; if (d.id === id) d.open = true; });
    // Slide cưới / Màn hình sao rơi: ẩn khung xem thử thiệp, mở rộng chỗ cho các tuỳ chọn
    document.body.classList.toggle('wide-sec', id === 'secPhoto' || id === 'secSlide');
    document.querySelectorAll('.tab,.nav-i').forEach(x => x.classList.toggle('on', (x.dataset.tab || x.dataset.go) === id));
    const t = tabs.querySelector(`[data-tab="${id}"]`); if (t) tabs.scrollTo({ left: t.offsetLeft - tabs.clientWidth / 2 + t.offsetWidth / 2, behavior: user ? 'smooth' : 'auto' });
    const n = nav.querySelector(`[data-go="${id}"]`); if (n && innerWidth <= 1040) n.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    try { localStorage.setItem('tn_tab', id); } catch (e) {}
    if (user) {
      const ref = tw.offsetParent ? document.getElementById(id) : document.getElementById(id), off = tw.offsetParent ? 160 : 120;
      const top = ref.getBoundingClientRect().top + scrollY - off;
      if (!tw.offsetParent || scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
    }
  }
  window.showTab = showTab;
  let last = null; try { last = localStorage.getItem('tn_tab'); } catch (e) {}
  showTab(last || secs[0].id, false);
  // thẻ kính bao khung điện thoại
  const pc = document.querySelector('.preview-col');
  if (pc && !pc.querySelector('.preview-card')) {
    const card = document.createElement('div'); card.className = 'preview-card';
    while (pc.firstChild) card.appendChild(pc.firstChild);
    pc.appendChild(card);
    // nút "Xem thử như khách" đưa lên đầu thẻ (thay cho tiêu đề)
    const pa = card.querySelector('.preview-actions'); if (pa) { pa.classList.add('pa-top'); card.prepend(pa); const b = pa.querySelector('#openFull'); if (b) { b.className = 'btn'; b.innerHTML = '▶ Xem thử như khách <small>(có hiệu ứng mở thiệp)</small>'; } }
  }
  // cập nhật số liệu
  const $i = id => document.getElementById(id);
  window.updStats = function () {
    if (typeof state === 'undefined' || !state || !$i('stTpl')) return;
    const T = findTheme(state.theme); $i('stTpl').textContent = T.name; $i('stTpl2').textContent = T.photo ? 'Có ảnh · ' + T.tags.slice(0, 2).join(', ') : 'Không cần ảnh · ' + T.tags.slice(0, 2).join(', ');
    const evs = (state.events || []).filter(e => e.title || e.date), dates = evs.map(e => parseDate(e.date)).filter(Boolean).sort((a, b) => a - b), d = dates[dates.length - 1];
    if (d) { const days = Math.ceil((d - new Date().setHours(0, 0, 0, 0)) / 864e5); $i('stDate').textContent = `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; $i('stDate2').textContent = days > 0 ? `Còn ${days} ngày` : days === 0 ? 'Hôm nay!' : 'Đã qua'; }
    else { $i('stDate').textContent = 'Chưa chọn'; $i('stDate2').textContent = ''; }
    $i('stEv').textContent = evs.length; $i('stEv2').textContent = evs.map(e => e.title).filter(Boolean).slice(0, 2).join(' · ');
    const P = state.photos || {}, nph = ['cover', 'groom', 'bride'].filter(k => P[k]).length + (P.gallery || []).filter(Boolean).length;
    $i('stPh').textContent = nph; $i('stPh2').textContent = state.noAlbum ? 'Đang ẩn album' : (P.gallery || []).length ? (P.gallery || []).length + ' ảnh album' : 'Dán link ảnh ở mục 4';
    const ne = $i('navEv'); if (ne) ne.textContent = evs.length;
  };
  if (typeof changed === 'function') { const _c = changed; window.changed = changed = function () { _c.apply(this, arguments); try { updStats(); } catch (e) {} }; }
  updStats();
  // ===== dải trượt các mẫu hot / sang trọng =====
  const hot = TEMPLATES.filter(t => t.tags.includes('Hot')).concat(TEMPLATES.filter(t => !t.tags.includes('Hot') && t.tags.includes('Sang trọng')));
  const card = t => `<button type="button" class="hs-c" data-ht="${t.id}" title="${t.name}"><img loading="lazy" src="assets/thumbs/${t.id}.jpg?v=10" alt=""><span><b>${t.name}</b><small>${t.tags.slice(0, 2).join(' · ')}</small></span></button>`;
  const tr = $i('hsTrack'); tr.innerHTML = hot.map(card).join('');
  tr.style.setProperty('--n', hot.length);
  tr.querySelectorAll('[data-ht]').forEach(b => b.onclick = () => { setTheme(b.dataset.ht); toast('Đã chọn mẫu ' + findTheme(b.dataset.ht).name); });
  document.querySelectorAll('[data-hd]').forEach(b => b.onclick = () => tr.scrollBy({ left: +b.dataset.hd * tr.clientWidth * .8, behavior: 'smooth' }));
  const hsArr = () => { const [l, r] = document.querySelectorAll('.hs-arr'); l.disabled = tr.scrollLeft < 4; r.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 4; };
  tr.addEventListener('scroll', hsArr, { passive: true }); setTimeout(hsArr, 300); addEventListener('resize', hsArr);
  $i('hsAll').onclick = () => document.getElementById('openGal').click();
})();
