/* =====================================================================
   7 MẪU HIỆN ĐẠI DỰNG RIÊNG (nhóm "Hiện đại")
   x-rung   : Rừng Thông Tạp Chí      x-hong : Phong Bì Hồng Sáp     x-tem  : Tiệm Ảnh Kỷ Niệm
   x-cat    : Cát Tường Hỷ Sự          x-sao  : Ngân Hà Hẹn Ước       x-love : Tạp Chí LOVE
   x-dinh   : Đình Làng Xưa
   Thiết kế gốc của In Ấn Tấn Nguyễn. Mọi màu lấy từ bảng màu khách chọn.
   ===================================================================== */

/* ---------- tiện ích ---------- */
const mxP = d => { const P = d.photos || {}; const g = (P.gallery || []).filter(Boolean).map(directImage);
  return { cover: directImage(P.cover || '') || g[0] || '', groom: directImage(P.groom || '') || g[1] || '', bride: directImage(P.bride || '') || g[2] || '', gal: g }; };
const mxImg = (u, alt, cls) => u ? `<img src="${esc(u)}" alt="${esc(alt || '')}" loading="lazy"${cls ? ` class="${cls}"` : ''}>` : `<div class="mx-ph"><span>Ảnh cưới</span></div>`;
const mxDD = p => p ? `${p.dd}.${p.mm}.${p.yy}` : '';
const mxLun = s => lunarText(s).replace(/^\(?(Tức ngày|Ngày)/, 'Nhằm ngày').replace(/\)$/, '');
const mxRand = (a, b) => a + Math.random() * (b - a);
const mxDark = (C, f) => [C.accent, C.deco, C.paper].find(c => bxLum(c) < .42) || bxMix(C.accent, '#000000', f || .5);
const mxLight = (C, def) => [C.accent, C.deco, C.deco2].find(c => bxLum(c) > .6) || def;
const mxSet = vars => { const S = document.body.style; for (const k in vars) S.setProperty(k, vars[k]); };

/* ---------- hình vẽ dùng chung ---------- */
const mxSVG = {
  // quạt giấy xoè
  fan: c => `<svg viewBox="0 0 120 64" fill="none"><g stroke="${c}" stroke-width="1.1">${[...Array(13)].map((_, i) => { const a = (-90 + (i - 6) * 13) * Math.PI / 180; return `<path d="M60 60L${(60 + Math.cos(a) * 56).toFixed(1)} ${(60 + Math.sin(a) * 56).toFixed(1)}"/>`; }).join('')}
    <path d="M6.7 45A56 56 0 01113.3 45" stroke-width="1.6"/><path d="M28 52A34 34 0 0192 52"/></g><circle cx="60" cy="60" r="3.5" fill="${c}"/></svg>`,
  // đèn lồng
  lantern: (c, g) => `<svg viewBox="0 0 40 92" fill="none"><path d="M20 0v14" stroke="${g}" stroke-width="1.2"/><rect x="13" y="13" width="14" height="5" rx="1.5" fill="${g}"/>
    <ellipse cx="20" cy="38" rx="17" ry="21" fill="${c}"/><path d="M20 17c-8 6-8 36 0 42M20 17c8 6 8 36 0 42M7 30h26M7 46h26" stroke="${g}" stroke-opacity=".55" stroke-width=".9"/>
    <rect x="13" y="58" width="14" height="5" rx="1.5" fill="${g}"/><path d="M15 63v24M18 63v27M22 63v27M25 63v24" stroke="${g}" stroke-width="1"/></svg>`,
  // mây cuộn
  cloud: c => `<svg viewBox="0 0 140 44" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><path d="M4 40h132"/><path d="M14 40a14 14 0 0128-6 16 16 0 0130-6 13 13 0 0124 2 11 11 0 0124 10"/><path d="M40 40a8 8 0 0116 0M78 40a9 9 0 0118 0"/><path d="M34 26a6 6 0 1110 4"/><path d="M88 22a5 5 0 119 3"/></svg>`,
  // vòng tròn mặt trăng
  moon: () => `<svg viewBox="0 0 100 100"><defs><radialGradient id="mxmoon" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fffbe9"/><stop offset=".6" stop-color="#e9dfc2"/><stop offset="1" stop-color="#b9ab86"/></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#mxmoon)"/>${[[34, 38, 7], [62, 30, 4], [58, 62, 9], [30, 66, 4.5], [72, 50, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a99a73" opacity=".35"/>`).join('')}</svg>`,
  // mái đình cong (nét vẽ)
  roof: c => `<svg viewBox="0 0 320 120" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10 70C40 66 64 52 82 34Q160 22 238 34C256 52 280 66 310 70"/><path d="M4 62c4 2 6 6 6 8M316 62c-4 2-6 6-6 8"/><path d="M82 34C78 26 74 22 66 20M238 34c4-8 8-12 16-14"/>
    <path d="M40 70h240v8H40z"/><path d="M60 78v38M100 78v38M220 78v38M260 78v38"/><path d="M118 78h84v38h-84z"/><path d="M160 78v38"/><path d="M128 88h24v18h-24zM168 88h24v18h-24z"/>
    <path d="M96 40h128M110 30l-6 10M210 30l6 10"/><path d="M152 18h16v-10h-16z"/><circle cx="160" cy="13" r="3"/>
    ${[...Array(12)].map((_, i) => `<path d="M${92 + i * 12} 44v20"/>`).join('')}</svg>`,
  // cổng tam quan
  gate: c => `<svg viewBox="0 0 200 150" fill="none" stroke="${c}" stroke-width="1.5" stroke-linejoin="round">
    <path d="M20 52C40 48 52 40 60 30h80c8 10 20 18 40 22"/><path d="M60 30Q100 20 140 30"/><path d="M40 52h120v8H40z"/>
    <path d="M56 60v86M144 60v86M70 146V80a30 30 0 0160 0v66"/><path d="M80 146V84a20 20 0 0140 0v62"/><path d="M10 146h180"/>
    <path d="M30 60v86M170 60v86M24 146v-6h12v6M164 146v-6h12v6"/><path d="M92 40h16v-8H92z"/></svg>`,
  // hoa văn chữ nhật lồng (khung cửa sổ gỗ)
  lattice: c => `<svg viewBox="0 0 60 60" fill="none" stroke="${c}" stroke-width="1.2"><rect x="2" y="2" width="56" height="56"/><rect x="10" y="10" width="40" height="40"/><path d="M10 30h40M30 10v40M18 18h24v24H18z"/></svg>`,
  // hộp thư
  mbBack: c => `<svg class="mb-b" viewBox="0 0 240 240"><ellipse cx="120" cy="233" rx="62" ry="6" fill="rgba(0,0,0,.13)"/><rect x="110" y="186" width="20" height="47" rx="2" fill="#6e5038"/><rect x="110" y="186" width="6" height="47" fill="#86634a"/>
    <path d="M40 190V116a80 76 0 0 1 160 0v74z" fill="${c}"/><path d="M48 116a72 68 0 0 1 72-68" fill="none" stroke="${bxMix(c, '#ffffff', .35)}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
    <rect x="34" y="186" width="172" height="8" rx="3" fill="${bxMix(c, '#000000', .3)}"/><path d="M56 182V118a64 62 0 0 1 128 0v64z" fill="${bxMix(c, '#000000', .62)}"/></svg>`,
  mbDoor: c => `<svg class="mb-d" viewBox="0 0 240 240"><path d="M52 186V118a68 66 0 0 1 136 0v68z" fill="${bxMix(c, '#ffffff', .1)}" stroke="${bxMix(c, '#000000', .3)}" stroke-width="2"/>
    <path d="M64 176V120a56 54 0 0 1 112 0v56z" fill="none" stroke="${bxMix(c, '#ffffff', .25)}" stroke-width="1.5" opacity=".7"/><rect x="106" y="70" width="28" height="9" rx="4.5" fill="#d8c79a"/><rect x="106" y="70" width="28" height="3" rx="1.5" fill="#efe3bd"/></svg>`,
  mbFlag: f => `<svg class="mb-fl" viewBox="0 0 240 240"><g class="mb-flg"><rect x="204" y="96" width="6" height="74" rx="3" fill="#5a4636"/><path d="M210 96h26v20h-26z" fill="${f}"/><path d="M210 96h26v5h-26z" fill="${bxMix(f, '#ffffff', .25)}"/></g><circle cx="207" cy="166" r="4" fill="#3d3128"/></svg>`,
  mailbox: (c, f) => `<svg viewBox="0 0 220 200" fill="none"><path d="M24 70a50 50 0 01100 0v90H24z" fill="${c}"/><path d="M74 20h96a50 50 0 0150 50v90H124V70a50 50 0 00-50-50z" fill="${bxMix(c, '#000000', .25)}"/>
    <path d="M24 160h196v12H24z" fill="${bxMix(c, '#000000', .4)}"/><rect x="40" y="96" width="70" height="8" rx="4" fill="${bxMix(c, '#000000', .5)}"/>
    <path d="M200 40v60" stroke="${f}" stroke-width="4"/><path d="M200 40h-22v16h22" fill="${f}"/><rect x="112" y="172" width="20" height="28" fill="#3a3a3a"/></svg>`,
  sprocket: () => `<i></i>`.repeat(12),
  star4: c => `<svg viewBox="0 0 20 20"><path d="M10 0C11 7 13 9 20 10 13 11 11 13 10 20 9 13 7 11 0 10 7 9 9 7 10 0Z" fill="${c}"/></svg>`,
  wax: (c, t) => typeof waxSeal === 'function' ? waxSeal(String(t).replace(/\s+/g, ''), c) : '',
};
const mxDiv = cls => `<div class="mx-div ${cls || ''}"><i></i>${mxSVG.star4('currentColor')}<i></i></div>`;

/* ---------- các phần nội dung dùng chung (mỗi mẫu trang trí lại bằng CSS riêng) ---------- */
function mxSections(d, I, S) {
  const { first, second, evs, me, dp, fams, H } = I, P = mxP(d), out = {};
  const gift = d.gift || {}, gsides = ['groom', 'bride'].filter(k => gift[k] && gift[k].acc);
  const sched = (d.schedule || []).filter(s => s.time || s.label), dress = d.dress || {}, colors = (dress.colors || []).filter(Boolean);
  const h = (k, t, extra) => S.head(k, t, extra);
  // 1. lời mời + gia đình
  const fam = ([p, lab]) => `<div class="mx-fam rv"><p class="mx-k">${lab}</p>${p.father ? `<p class="mx-pn">Ông ${esc(p.father)}</p>` : ''}${p.mother ? `<p class="mx-pn">Bà ${esc(p.mother)}</p>` : ''}${p.address ? `<p class="mx-sm">${esc(p.address)}</p>` : ''}</div>`;
  out.inv = `<section class="mx-sec mx-inv">${h('Trân trọng kính mời', GUEST ? esc(GUEST) : 'Quý khách')}
    <p class="mx-p rv">${d.invite ? nl(d.invite) : 'Đến chung vui cùng gia đình chúng tôi trong ngày trọng đại này.'}</p>
    ${fams.length ? `<div class="mx-fams${fams.length === 1 ? ' one' : ''}">${fams.map(fam).join('')}</div>` : ''}
    <p class="mx-k rv mx-ann">${d.host === 'baohy' ? 'Trân trọng báo tin vui' : 'Trân trọng báo tin ' + esc(H.ceremony) + ' của con chúng tôi'}</p>
    <div class="mx-couple">
      <div class="rv">${S.portrait ? `<div class="mx-por">${mxImg(first === I.G ? P.groom : P.bride, nick(first))}</div>` : ''}<p class="mx-role">${first === I.G ? 'Chú rể' : 'Cô dâu'}</p><p class="mx-nm scr">${esc(first.name || nick(first))}</p>${first.rank ? `<p class="mx-sm">${esc(first.rank)}</p>` : ''}</div>
      <p class="mx-amp scr rv">&amp;</p>
      <div class="rv">${S.portrait ? `<div class="mx-por">${mxImg(second === I.G ? P.groom : P.bride, nick(second))}</div>` : ''}<p class="mx-role">${second === I.G ? 'Chú rể' : 'Cô dâu'}</p><p class="mx-nm scr">${esc(second.name || nick(second))}</p>${second.rank ? `<p class="mx-sm">${esc(second.rank)}</p>` : ''}</div>
    </div></section>`;
  // 2. lễ & tiệc
  const ev = (e, i) => { const p = dateParts(e.date), party = bxParty(e);
    return `<div class="mx-ev rv">${S.evTop ? S.evTop(e, i) : ''}<p class="mx-k">${party ? 'Tiệc cưới' : 'Nghi lễ'}</p><h3 class="mx-evt">${esc(e.title || '')}</h3>
      <div class="mx-when">${e.time ? `<b class="mx-tm">${esc(e.time)}</b>` : ''}${p ? `<div class="mx-dl"><span>${p.wd}</span><strong>${p.dd}<i>/</i>${p.mm}<i>/</i>${p.yy}</strong></div>` : ''}</div>
      ${p ? `<p class="mx-sm mx-lun">(${mxLun(e.date)})</p>` : ''}${e.welcome ? `<p class="mx-sm">Đón khách ${esc(e.welcome)}${e.time ? ' · ' + (party ? 'Khai tiệc ' : 'Làm lễ ') + esc(e.time) : ''}</p>` : ''}
      ${e.place ? `<p class="mx-pl">${esc(e.place)}</p>` : ''}${e.address ? `<p class="mx-sm">${esc(e.address)}</p>` : ''}
      <div class="mx-btns">${e.place || e.address ? `<a class="mx-b" target="_blank" rel="noopener" href="${bxMaps(e)}">${navSVG} Chỉ đường</a>` : ''}${p ? `<a class="mx-b ghost" target="_blank" rel="noopener" href="${gcalLink(e, d)}">${calSVG} Thêm vào lịch</a>` : ''}</div></div>`; };
  out.ev = evs.length ? `<section class="mx-sec mx-evs">${h('Thời gian & địa điểm', 'Lễ cưới')}${evs.map(ev).join('')}</section>` : '';
  // 3. lịch + đếm ngược
  out.cal = me && dp ? `<section class="mx-sec mx-date">${h('Save the date', 'Ngày chung đôi')}
    <div class="mx-calw rv"><p class="mx-mh"><span>Tháng ${+dp.mm}</span><b>${dp.yy}</b></p>${bxCal(dp.d, true)}</div>
    <p class="mx-k rv" style="margin-top:26px">Còn lại</p>${bxCD('mx-cd rv')}</section>` : '';
  // 4. lịch trình
  out.sched = sched.length ? `<section class="mx-sec mx-sch">${h('Lịch trình', 'Ngày vui của chúng mình')}
    <div class="mx-tl">${sched.map(s => `<div class="rv"><b>${esc(s.time)}</b><i></i><span>${esc(s.label)}</span></div>`).join('')}</div></section>` : '';
  // 5. chuyện tình
  out.story = (d.story || []).length ? `<section class="mx-sec mx-sto">${h('Chuyện của chúng mình', 'Hành trình yêu')}
    <div class="mx-st">${d.story.map(s => `<div class="rv"><b>${esc(s.date)}</b><h4>${esc(s.title)}</h4><p>${nl(s.text)}</p></div>`).join('')}</div></section>` : '';
  // 6. album
  out.album = P.gal.length && !d.noAlbum ? `<section class="mx-sec mx-alb">${h('Album', 'Khoảnh khắc của chúng mình')}
    <div class="mx-gal ${S.gal || ''}">${P.gal.map((u, i) => `<button type="button" class="mx-gi rv" data-lb="${i}">${mxImg(u, 'Ảnh cưới ' + (i + 1))}</button>`).join('')}</div>
    <p class="mx-sm rv">Chạm vào ảnh để xem lớn</p></section>` : '';
  // 7. trang phục
  out.dress = colors.length ? `<section class="mx-sec mx-dre">${h('Dress code', 'Trang phục dự tiệc')}${dress.note ? `<p class="mx-p rv">${nl(dress.note)}</p>` : ''}
    <div class="mx-dots rv">${colors.map(c => `<i style="background:${esc(c)}"></i>`).join('')}</div></section>` : '';
  // 8. bản đồ
  const mapEv = evs.find(e => e.map) || evs[evs.length - 1] || me;
  out.map = mapEv && (mapEv.place || mapEv.address) ? `<section class="mx-sec mx-map">${h('Bản đồ', 'Đường đến tiệc cưới')}
    <div class="mx-mapw rv">${!THUMB && !DEMO_MODE && !PREVIEW ? `<iframe loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent([mapEv.place, mapEv.address].filter(Boolean).join(', '))}&z=15&output=embed" title="Bản đồ"></iframe>` : mapSVG(mapEv.place, 'rgba(127,127,127,.28)', 'currentColor', 'currentColor', 'none')}</div>
    <p class="mx-pl rv">${esc(mapEv.place || '')}</p><p class="mx-sm rv">${esc(mapEv.address || '')}</p><div class="mx-btns rv"><a class="mx-b" target="_blank" rel="noopener" href="${bxMaps(mapEv)}">${navSVG} Mở Google Maps</a></div></section>` : '';
  // 9. xác nhận tham dự
  const rsvp = d.rsvp || {};
  out.rsvp = rsvp.show ? `<section class="mx-sec mx-rsvp">${h('RSVP', 'Xác nhận tham dự')}<p class="mx-p rv">Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi.</p>
    <form class="mx-form rv" id="mxForm">${typeof RSVP_HP == 'string' ? RSVP_HP : ''}<label>Tên của bạn<input name="name" required value="${esc(GUEST)}" placeholder="Ví dụ: Nguyễn Văn A"></label>
      <p class="mx-lb">Bạn sẽ đến chứ?</p><div class="mx-chips" data-g="att"><button type="button" class="on">Chắc chắn sẽ đến</button><button type="button">Rất tiếc, mình bận</button></div>
      <p class="mx-lb">Bạn là khách của</p><div class="mx-chips" data-g="side"><button type="button" class="on">Nhà trai</button><button type="button">Nhà gái</button></div>
      <p class="mx-lb">Số người đi cùng (tính cả bạn)</p><div class="mx-chips" data-g="cnt"><button type="button" class="on">1</button><button type="button">2</button><button type="button">3</button><button type="button">4+</button></div>
      <label>Lời nhắn tới cô dâu chú rể<textarea name="wish" placeholder="Chúc hai bạn trăm năm hạnh phúc…"></textarea></label>
      <button class="mx-b mx-send">${ICON.send} Gửi xác nhận</button></form></section>` : '';
  // 10. quà mừng
  out.gift = gift.show && gsides.length ? `<section class="mx-sec mx-gift">${h('Hộp mừng cưới', 'Gửi chút yêu thương')}<p class="mx-p rv">Nếu không thể đến chung vui, bạn có thể gửi lời chúc qua mã QR mừng cưới.</p>
    <button type="button" class="mx-giftbtn rv" id="mxGift">${S.giftArt ? S.giftArt() : '<span class="mx-box"></span>'}<span class="mx-b">Mở hộp mừng cưới</span></button></section>
    <div class="mx-modal" id="mxGm"><div class="mx-sheet"><button type="button" class="mx-x" data-x>×</button><p class="mx-k">Hộp mừng cưới</p><p class="mx-p">Cảm ơn tấm lòng của bạn rất nhiều!</p>
    ${gsides.map(k => { const g = gift[k], who = k === 'groom' ? 'chú rể' : 'cô dâu';
      const src = `https://img.vietqr.io/image/${encodeURIComponent(g.bank)}-${encodeURIComponent(g.acc)}-qr_only.png?accountName=${encodeURIComponent(g.name || '')}&addInfo=${encodeURIComponent('Mung cuoi ' + nick(I.G) + ' ' + nick(I.B))}`;
      return `<div class="mx-qr"><p class="mx-k">Mừng cưới ${who}</p><img src="${src}" alt="QR" loading="lazy"><b>${esc(bankName(g.bank))}</b><p class="mx-acc">${esc(g.acc)}</p><p class="mx-sm">${esc((g.name || '').toUpperCase())}</p>
        <button type="button" class="mx-b ghost" data-copy="${esc(g.acc)}">Sao chép số tài khoản</button></div>`; }).join('')}</div></div>` : '';
  out.P = P;
  return out;
}

/* ---------- gắn tương tác: album phóng to, form, quà ---------- */
function mxWire(d, me, opts) {
  const P = mxP(d);
  // album phóng to có nút trước/sau
  if (P.gal.length && !document.getElementById('mxLb')) {
    const lb = document.createElement('div'); lb.className = 'mx-lb'; lb.id = 'mxLb';
    lb.innerHTML = `<button type="button" class="mx-x" data-x>×</button><img alt=""><div class="mx-lbn"><button type="button" data-d="-1">←</button><span></span><button type="button" data-d="1">→</button></div>`;
    document.body.appendChild(lb); let k = 0;
    const show = i => { k = (i + P.gal.length) % P.gal.length; lb.querySelector('img').src = P.gal[k]; lb.querySelector('span').textContent = `${k + 1} / ${P.gal.length}`; lb.classList.add('show'); };
    document.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => show(+b.dataset.lb));
    lb.querySelectorAll('[data-d]').forEach(b => b.onclick = e => { e.stopPropagation(); show(k + +b.dataset.d); });
    lb.onclick = e => { if (e.target === lb || e.target.hasAttribute('data-x')) lb.classList.remove('show'); };
    let sx = 0; lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(k + (dx < 0 ? 1 : -1)); });
  }
  document.querySelectorAll('.mx-chips').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { g.querySelector('.on')?.classList.remove('on'); b.classList.add('on'); }));
  const f = document.getElementById('mxForm');
  if (f) f.onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(f), r = d.rsvp || {}, v = g => f.querySelector(`[data-g="${g}"] .on`)?.textContent || '';
    const msg = `💌 Xác nhận dự cưới ${nick(d.groom)} & ${nick(d.bride)}\n• Tên: ${fd.get('name')}\n• Tham dự: ${v('att')}\n• Khách của: ${v('side')}\n• Số người: ${v('cnt')}\n• Lời chúc: ${fd.get('wish') || '—'}`;
    const att = f.querySelector('[data-g="att"]'), yes = !!att && att.querySelector('button') === att.querySelector('.on');
    await rsvpSubmit(d, f, { name: fd.get('name'), yes, attend: v('att'), side: v('side'), cnt: v('cnt'), wish: fd.get('wish') }, msg);
  };
  const gm = document.getElementById('mxGm'), gb = document.getElementById('mxGift');
  if (gm && gb) {
    gb.onclick = () => { gb.classList.add('opened'); setTimeout(() => gm.classList.add('show'), 450); };
    gm.onclick = e => { if (e.target === gm || e.target.hasAttribute('data-x')) { gm.classList.remove('show'); gb.classList.remove('opened'); } };
    gm.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { await copy(b.dataset.copy); toast('Đã sao chép số tài khoản'); });
  }
  bxWire(d, me, opts);
}
const mxToast = () => `<div class="toast" id="toast"></div>`;
// hạt rơi (cánh hoa / sao / kim tuyến)
const mxFall = (n, cls) => `<div class="mx-fall ${cls}" aria-hidden="true">${[...Array(n)].map(() => `<i style="left:${mxRand(0, 100).toFixed(1)}%;--s:${mxRand(.55, 1.25).toFixed(2)};--x:${mxRand(-60, 60).toFixed(0)}px;--r:${mxRand(-200, 260).toFixed(0)}deg;animation-duration:${mxRand(9, 17).toFixed(1)}s;animation-delay:${(-mxRand(0, 17)).toFixed(1)}s"></i>`).join('')}</div>`;
const mxStars = n => `<div class="mx-stars" aria-hidden="true">${[...Array(n)].map(() => `<i style="left:${mxRand(0, 100).toFixed(1)}%;top:${mxRand(0, 100).toFixed(1)}%;--z:${mxRand(1, 2.8).toFixed(1)}px;animation-delay:${(-mxRand(0, 5)).toFixed(1)}s;animation-duration:${mxRand(2.5, 6).toFixed(1)}s"></i>`).join('')}</div>`;
// khung dựng chung
// màu tự chọn (color-mix) → đổi sang mã màu thật để tính toán sáng/tối
function mxNorm(C) {
  const hex = c => /^#[0-9a-f]{6}$/i.test(c || '');
  if (hex(C.accent) && hex(C.paper) && hex(C.deco) && hex(C.deco2)) return C;
  const a = hex(C.accent) ? C.accent : '#800020';
  return C.dark ? { ...C, paper: bxMix(a, '#000000', .78), ink: '#fbf3e4', accent: bxMix(a, '#ffffff', .45), deco: a, deco2: bxMix(a, '#ffffff', .6), leaf: '#3f7d4e' }
    : { ...C, paper: bxMix(a, '#ffffff', .95), ink: bxMix(a, '#000000', .78), accent: a, deco: a, deco2: bxMix(a, '#ffffff', .65), leaf: '#3f7d4e' };
}
function mxRender(d, T, C, S) {
  C = mxNorm(C);
  ['--bg', '--card', '--line', '--muted'].forEach(k => document.body.style.removeProperty(k)); // để màu riêng của mẫu không bị màu chung đè
  const I = bxInfo(d); S.init && S.init(C, I);
  const X = mxSections(d, I, S);
  const order = S.order || ['inv', 'ev', 'cal', 'sched', 'story', 'album', 'dress', 'map', 'rsvp', 'gift'];
  const intro = PREVIEW && !THUMB ? '' : S.intro(d, I, X.P);
  const inner = S.full ? S.full(d, I, X) : `${S.hero(d, I, X.P)}${order.map((k, i) => (S.between && X[k] ? S.between(k, i) : '') + (X[k] || '')).join('')}${S.end(d, I, X.P)}`;
  $('#app').innerHTML = `${intro}${S.bg ? S.bg() : ''}<main class="mx ${S.main || ''}">${inner}</main>${mxToast()}`;
  document.title = `Thiệp cưới ${nick(I.G)} & ${nick(I.B)}`;
  mxWire(d, I.me, S.wire);
  S.after && S.after(d, I);
}

/* =====================================================================
   1) RỪNG THÔNG TẠP CHÍ – xanh rừng, ảnh lớn, chữ ký Save the date
   ===================================================================== */
const SK_RUNG = {
  main: 'mr', portrait: 1, gal: 'g-mosaic',
  init(C) { const g = mxDark(C, .55);
    mxSet({ '--g': g, '--g2': bxMix(g, '#000000', .25), '--gl': bxMix(g, '#ffffff', .82), '--cr': '#f5f2ea', '--ink2': bxMix(g, '#1b1b1b', .5) }); loadFonts(['Cormorant Garamond']); },
  head: (k, t) => `<div class="mx-h rv"><p class="mx-k">${k}</p><h2 class="scr">${t}</h2></div>`,
  intro: (d, I, P) => `<div class="bx-intro mr-in" id="bxIntro" data-open><div class="mr-cv">${mxImg(P.cover, '')}</div><div class="mr-bar"></div>
    <div class="mr-ic"><p class="mx-k">${GUEST ? 'Thân gửi ' + esc(GUEST) : 'Wedding invitation'}</p><p class="scr mr-sv">Save the date</p>
    <p class="mr-nm"><span>${esc(nick(I.first))}</span> <span>&amp; ${esc(nick(I.second))}</span></p><p class="mx-k">${mxDD(I.dp)}</p><button type="button" class="mr-go" data-open>Mở thiệp</button></div></div>`,
  hero: (d, I, P) => `<section class="mr-hero"><div class="mr-ph rv">${mxImg(P.cover, '')}<p class="scr mr-sv">Save the date</p></div>
    <p class="mx-k rv">When two hearts beat as one</p><p class="mr-names rv">${esc((I.first.name || nick(I.first)).toUpperCase())}</p><p class="scr mr-and rv">and</p><p class="mr-names rv">${esc((I.second.name || nick(I.second)).toUpperCase())}</p>
    ${I.dp ? `<div class="mr-dt rv"><span>${I.me.time ? esc(I.me.time.replace(':', ' GIỜ ')) : ''}</span><b>${I.dp.dd}<i></i>${I.dp.mm}</b><span>${I.dp.wd.toUpperCase()}</span></div><p class="mx-k rv">${I.dp.yy}</p>` : ''}</section>`,
  between: (k, i) => i % 3 === 2 ? `<div class="mr-leaf" aria-hidden="true"></div>` : '',
  end: (d, I, P) => `<section class="mx-sec mr-end"><div class="mr-ph sm rv">${mxImg(P.gal[3] || P.cover, '')}</div><p class="scr mr-sv2 rv">Thank you</p>
    <p class="mx-p rv">${d.closing ? nl(d.closing) : 'Sự hiện diện của bạn là niềm hạnh phúc của chúng mình.'}</p><p class="mr-nm rv">${esc(nick(I.first))} &amp; ${esc(nick(I.second))}</p><p class="mx-k rv">${mxDD(I.dp)}</p></section>`,
};

/* =====================================================================
   2) PHONG BÌ HỒNG SÁP – phong bì hồng mở ra, cánh hoa rơi, khung vỏ sò
   ===================================================================== */
const SK_HONG = {
  main: 'mh', gal: 'g-two',
  init(C) { const p = bxLum(C.accent) > .62 ? bxMix(C.accent, '#000000', .25) : C.accent;
    mxSet({ '--p': p, '--pl': bxMix(p, '#ffffff', .78), '--pd': bxMix(p, '#000000', .35), '--sage': bxMix(C.leaf || '#7a8c5a', '#efeadf', .55), '--cr': '#f6f1e8' }); loadFonts(['Cormorant Garamond']); },
  head: (k, t) => `<div class="mx-h rv"><p class="mx-k">${k}</p><h2>${t}</h2></div>`,
  bg: () => mxFall(26, 'petal'),
  intro: (d, I) => `<div class="bx-intro mh-in" id="bxIntro" data-hold="5000">${mxFall(18, 'petal')}<p class="mx-k mh-to">${GUEST ? 'Thân gửi ' + esc(GUEST) : 'Bạn có một lá thư'}</p>
    <div class="mh-env" data-open><div class="mh-back"></div><div class="mh-card" data-fly="1530"><p class="mx-k">${esc(I.H.ceremony)}</p><p class="scr">${esc(nick(I.first))}<br><small>&amp;</small><br>${esc(nick(I.second))}</p></div>
    <div class="mh-front"></div><div class="mh-flap"></div><div class="mh-seal">${mxSVG.wax('#c9a86a', ini(I.first) + ini(I.second))}</div></div>
    <button type="button" class="mh-go" data-open>Chạm để mở thư</button></div>`,
  hero: (d, I, P) => `<section class="mh-hero"><div class="mh-frame rv">${mxImg(P.cover, '')}</div><p class="mx-k rv">Ngày chung đôi</p>
    <p class="scr mh-nms rv"><b>${esc(nick(I.first))}</b> <span>&amp;</span> <b>${esc(nick(I.second))}</b></p><p class="mh-dd rv">${mxDD(I.dp)}</p>${I.dp ? `<p class="mx-sm it rv">${I.dp.wd}, ${mxLun(I.me.date).replace('Nhằm ngày', 'tức ngày')}</p>` : ''}</section>`,
  evTop: () => `<span class="mh-cn"></span>`,
  giftArt: () => `<span class="mh-gbox">${mxSVG.wax('#c9a86a', '♥')}</span>`,
  // tên dài: thu nhỏ chữ cho vừa khung, không bị cắt
  after() { const fit = () => document.querySelectorAll('.mh-nms').forEach(el => { el.style.fontSize = ''; let f = parseFloat(getComputedStyle(el).fontSize), n = 0;
    const over = () => [...el.querySelectorAll('b')].some(b => b.getBoundingClientRect().width > el.clientWidth + 1);
    while (over() && f > 22 && n++ < 30) { f -= 1.5; el.style.fontSize = f + 'px'; } }); fit(); if (document.fonts) document.fonts.ready.then(fit); setTimeout(fit, 1500); },
  end: (d, I, P) => `<section class="mx-sec mh-end"><div class="mh-seal2 rv">${mxSVG.wax('#c9a86a', ini(I.first) + ini(I.second))}</div><p class="mx-k rv">Trân trọng cảm ơn</p>
    <p class="scr mh-nms rv"><b>${esc(nick(I.first))}</b> <span>&amp;</span> <b>${esc(nick(I.second))}</b></p><p class="mx-p rv">${d.closing ? nl(d.closing) : 'Rất hân hạnh được đón tiếp!'}</p></section>`,
};

/* =====================================================================
   3) TIỆM ẢNH KỶ NIỆM – nền sọc đỏ rượu, ảnh in ra từ khe máy, tem răng cưa
   ===================================================================== */
const SK_TEM = {
  main: 'mt', gal: 'g-film',
  init(C) { const r = mxDark(C);
    mxSet({ '--r': r, '--r2': bxMix(r, '#000000', .25), '--rl': bxMix(r, '#ffffff', .2), '--cr': '#f3ead8', '--cr2': '#e9dcc2' }); loadFonts(['Cormorant Garamond', 'Playfair Display']); },
  head: (k, t) => `<div class="mx-h rv"><p class="mx-k">— ${k} —</p><h2>${t}</h2></div>`,
  intro: (d, I, P) => `<div class="bx-intro mt-in" id="bxIntro" data-demo="6200"><p class="mx-k">— Save the date —</p><p class="scr mt-ini">${esc(ini(I.first))} &amp; ${esc(ini(I.second))}</p>
    <div class="mt-slot"><i></i><div class="mt-feed"><div class="mt-print"><div class="mt-pi">${mxImg(P.cover, '')}</div><small>${mxDD(I.dp).replace(/\./g, ' · ')}</small></div></div></div>
    <p class="mt-nm">${esc(nick(I.first))}<br><span>&amp;</span><br>${esc(nick(I.second))}</p><button type="button" class="mt-go" data-open>📷 Nhận ảnh in &amp; mở thiệp</button></div>`,
  hero: (d, I, P) => `<section class="mt-hero"><p class="mx-k rv">— Cô dâu &amp; chú rể —</p><h2 class="rv">Hai đứa tụi mình</h2><div class="mt-rope"></div>
    <div class="mt-pins">${[[I.first, I.first === I.G ? P.groom : P.bride], [I.second, I.second === I.G ? P.groom : P.bride]].map(([p, u], i) => `<figure class="mt-pol rv" style="--rt:${i ? 4 : -4}deg"><i class="mt-clip"></i>${mxImg(u, nick(p))}<figcaption class="scr">${i ? 'cô dâu' : 'chú rể'}</figcaption></figure>`).join('')}</div>
    <p class="mt-nm2 rv">${esc(nick(I.first))} <span>&amp;</span> ${esc(nick(I.second))}</p>${I.dp ? `<div class="mt-stamp rv"><b>${I.dp.dd}</b><span>${I.dp.mm} · ${I.dp.yy}</span></div>` : ''}</section>`,
  evTop: (e, i) => `<span class="mt-no">No.${String(i + 1).padStart(2, '0')}</span>`,
  end: (d, I, P) => `<section class="mx-sec mt-end"><p class="mx-k rv">— Lời cảm ơn —</p><h2 class="rv">Cảm ơn bạn đã ghé tiệm</h2><figure class="mt-pol big rv" style="--rt:-2deg"><i class="mt-clip"></i>${mxImg(P.gal[0] || P.cover, '')}
    <figcaption class="scr">${esc(nick(I.first))} &amp; ${esc(nick(I.second))}</figcaption></figure><p class="mx-p rv">${d.closing ? nl(d.closing) : 'Tấm ảnh này tụi mình giữ riêng cho bạn.'}</p></section>`,
};

/* =====================================================================
   4) CÁT TƯỜNG HỶ SỰ – đỏ son, cửa son mở, vòm ảnh, quạt, đèn lồng, mây
   ===================================================================== */
const SK_CAT = {
  main: 'mc', gal: 'g-arch', portrait: 1,
  init(C) { const r = mxDark(C, .45);
    mxSet({ '--r': r, '--r2': bxMix(r, '#000000', .28), '--rl': bxMix(r, '#ffffff', .12), '--gd': mxLight(C, '#f2cf7d'), '--cr': '#fff4e2' }); loadFonts(['Cormorant Garamond', 'Playfair Display']); this.c = r; },
  head: (k, t) => `<div class="mx-h rv"><p class="mx-k">${k}</p><h2>${t}</h2><div class="mc-cl">${mxSVG.cloud('#f2cf7d')}</div></div>`,
  bg: () => `<div class="mc-lan l">${mxSVG.lantern('#e0322f', '#f2cf7d')}</div><div class="mc-lan r">${mxSVG.lantern('#e0322f', '#f2cf7d')}</div>`,
  intro: (d, I) => `<div class="bx-intro mc-in" id="bxIntro" data-hold="4800"><p class="mx-k mc-to">${GUEST ? 'Thân gửi ' + esc(GUEST) : 'Thiệp hỷ'}</p><div class="mc-card" data-open data-fly="1850"><div class="mc-inr"><p class="mx-k">Trân trọng kính mời</p><p class="mc-g">${GUEST ? esc(GUEST) : 'Quý khách'}</p><p class="mc-s">Đến dự buổi tiệc chung vui cùng gia đình chúng tôi</p><p class="scr"><span>${esc(nick(I.first))}</span><small>&amp;</small><span>${esc(nick(I.second))}</span></p></div><div class="mc-fl l"><div class="fc"><span class="mc-md">${hySVG('mcl', '', 4)}</span></div><div class="bk"></div></div><div class="mc-fl r"><div class="fc"><span class="mc-md">${hySVG('mcr', '', 4)}</span></div><div class="bk"></div></div></div><button type="button" class="mc-go" data-open>Mở thiệp</button></div>`,
  hero: (d, I, P) => `<section class="mc-hero"><div class="mc-cloud a">${mxSVG.cloud('#f2cf7d')}</div><div class="mc-cloud b">${mxSVG.cloud('#f2cf7d')}</div>
    <div class="mc-arch rv">${mxImg(P.cover, '')}</div><div class="mc-dia rv">${hySVG('mc2', '#f2cf7d', 0)}</div>
    <p class="scr mc-nm rv">${esc(nick(I.first))}</p><p class="scr mc-nm rv">${esc(nick(I.second))}</p>
    ${I.dp ? `<div class="mc-dt rv"><span>${I.dp.wd}</span><b>${I.dp.dd}.${I.dp.mm}</b><span>${I.dp.yy}</span></div>` : ''}
    <div class="mc-fans rv">${[0, 1, 2].map(() => `<i>${mxSVG.fan('#f2cf7d')}</i>`).join('')}</div></section>`,
  evTop: () => `<div class="mc-evhy">${hySVG('mce' + Math.random().toString(36).slice(2, 6), '#fff4e2', 0)}</div>`,
  giftArt: () => `<span class="mc-env">${hySVG('mcg', '#f2cf7d', 0)}</span>`,
  end: (d, I, P) => `<section class="mx-sec mc-end"><div class="mc-arch sm rv">${mxImg(P.gal[1] || P.cover, '')}</div><div class="mc-dia rv">${hySVG('mc3', '#f2cf7d', 0)}</div>
    <h2 class="mc-ty rv">Cảm ơn</h2><p class="mx-p rv">${d.closing ? nl(d.closing) : 'Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi.'}</p><p class="scr mc-nm sm rv">${esc(nick(I.first))} &amp; ${esc(nick(I.second))}</p></section>`,
};

/* =====================================================================
   5) NGÂN HÀ HẸN ƯỚC – đêm sao xanh thẳm, chòm sao trái tim, trăng
   ===================================================================== */
const HEART_PTS = [[50, 92], [22, 66], [8, 40], [16, 18], [36, 12], [50, 28], [64, 12], [84, 18], [92, 40], [78, 66]];
const heartConst = (cls, draw) => `<svg class="ms-heart ${cls || ''}" viewBox="0 0 100 100" fill="none">
  <path d="M${HEART_PTS.map(p => p.join(' ')).join('L')}Z" stroke="currentColor" stroke-width=".7" stroke-opacity=".75" pathLength="1" ${draw ? 'class="dr"' : ''}/>
  ${HEART_PTS.map(([x, y], i) => `<g class="ms-pt" style="--i:${i}"><circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".12"/><circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 1.9}" fill="#fff"/></g>`).join('')}</svg>`;
const SK_SAO = {
  main: 'ms', gal: 'g-mosaic', portrait: 1,
  init(C) { const n = [C.paper, C.accent, C.deco].find(c => bxLum(c) < .3) || bxMix(C.accent, '#050814', .82);
    mxSet({ '--n': n, '--n2': bxMix(n, '#000000', .45), '--nl': bxMix(n, '#ffffff', .12), '--gd': bxLum(C.accent) > .45 ? C.accent : '#e3c47d', '--cr': '#f3ecdc' }); loadFonts(['Cormorant Garamond']); },
  head: (k, t) => `<div class="mx-h rv"><p class="mx-k">${k}</p><h2>${t}</h2>${mxDiv()}</div>`,
  bg: () => `<div class="ms-sky">${mxStars(90)}<i class="ms-shoot"></i><i class="ms-shoot b"></i></div>`,
  intro: (d, I) => `<div class="bx-intro ms-in" id="bxIntro">${mxStars(70)}${heartConst('big', 1)}<p class="mx-k">${GUEST ? 'Thân gửi ' + esc(GUEST) : 'Giữa ngàn vì sao'}</p>
    <p class="ms-int">${esc(nick(I.first))} &amp; ${esc(nick(I.second))}</p><button type="button" class="ms-go" data-open>✦ Chạm vào bầu trời</button></div>`,
  hero: (d, I, P) => `<section class="ms-hero"><p class="mx-k rv">Chúng mình cưới rồi</p><div class="ms-moon rv"><div class="ms-mph">${P.cover ? mxImg(P.cover, '') : mxSVG.moon()}</div></div>
    <p class="ms-names rv">${esc(nick(I.first))}<span>&amp;</span>${esc(nick(I.second))}</p><p class="mx-k rv">${mxDD(I.dp)}</p>${mxDiv('rv')}
    <p class="ms-q rv">${d.quote ? nl(d.quote) : 'Giữa hàng tỉ vì sao trên bầu trời, chúng mình đã tìm thấy nhau.'}</p></section>`,
  // chỉ cho mở thiệp khi trái tim đã vẽ xong
  after() { const it = document.getElementById('bxIntro'); if (!it) return; const go = it.querySelector('.ms-go'); go.disabled = true;
    setTimeout(() => { it.classList.add('ready'); go.disabled = false; }, THUMB ? 0 : 5600); },
  order: ['inv', 'story', 'ev', 'cal', 'sched', 'album', 'dress', 'map', 'rsvp', 'gift'],
  giftArt: () => `<span class="ms-lamp"><i></i></span>`,
  end: (d, I) => `<section class="mx-sec ms-end">${heartConst('rv')}<p class="mx-k rv">Cảm ơn</p><p class="ms-names rv">${esc(nick(I.first))}<span>&amp;</span>${esc(nick(I.second))}</p>
    <p class="mx-p rv">${d.closing ? nl(d.closing) : 'Cảm ơn bạn đã là một vì sao trong đêm vui của chúng mình.'}</p></section>`,
};

/* =====================================================================
   6) TẠP CHÍ LOVE – bìa tạp chí, đánh số chuyên mục, hộp thư mở đầu
   ===================================================================== */
const SK_LOVE = {
  main: 'ml', gal: 'g-mag',
  init(C) { const a = bxLum(C.accent) < .55 ? C.accent : bxMix(C.accent, '#000000', .4);
    mxSet({ '--a': a, '--pk': bxMix(C.paper, '#e9c9bd', bxLum(C.paper) > .8 ? .55 : .2), '--tan': bxMix(a, '#d9bf9a', .7), '--ink': bxMix(a, '#2a1f1b', .7) }); loadFonts(['Cormorant Garamond', 'Playfair Display']); this.n = 0; },
  head(k, t) { this.n = (this.n || 0) + 1; const no = `<p class="ml-no">${String(this.n + 1).padStart(2, '0')} / ${esc(k.toUpperCase())}</p>`;
    // tên khách mời: viết trọn một dòng chữ thảo, không tách đôi
    if (/kính mời/i.test(k)) return `<div class="mx-h rv">${no}<h2 class="ml-gst"><em class="scr">${t}</em></h2></div>`;
    const w = t.split(' ');
    if (w.length < 3) return `<div class="mx-h rv">${no}<h2>${t}</h2></div>`;
    const c = /^ngày chung đôi$/i.test(t.trim()) ? 1 : Math.ceil(w.length / 2), a = w.slice(0, c).join(' '), b = w.slice(c).join(' ');
    return `<div class="mx-h rv">${no}<h2>${a} <em class="ml-ac">${b}</em></h2></div>`; },
  intro: (d, I) => `<div class="bx-intro ml-in" id="bxIntro" data-hold="5200"><div class="ml-mb" data-open>${mxSVG.mbBack('#3f5c43')}<div class="ml-letter" data-fly="1680"><p class="mx-k">Thiệp mời</p><p class="scr">${esc(nick(I.first))}<br><small>&amp;</small> ${esc(nick(I.second))}</p></div>${mxSVG.mbDoor('#3f5c43')}${mxSVG.mbFlag('#b8443b')}</div>
    <p class="ml-it">Một lá thư dành riêng cho</p><p class="scr ml-to">${GUEST ? esc(GUEST) : 'Quý khách'}</p><button type="button" class="ml-go" data-open>Nhận thư</button></div>`,
  hero: (d, I, P) => `<section class="ml-hero"><h1 class="ml-mast rv">LOVE</h1><div class="ml-sub rv"><span>The wedding issue</span><span>Special edition</span></div>
    <div class="ml-cover rv">${mxImg(P.cover, '')}<p class="ml-cl">${I.dp ? `${I.dp.dd}.${I.dp.mm}<br>${I.dp.yy}` : ''}</p></div>
    <p class="scr ml-nms rv">${esc(nick(I.first))}<br><span>&amp;</span> ${esc(nick(I.second))}</p><p class="ml-read rv">Đọc tiếp →</p></section>`,
  evTop: (e) => { const p = dateParts(e.date); return p ? `<span class="ml-evd">${p.dd}.${p.mm}<small>${p.yy}</small></span>` : ''; },
  end: (d, I, P) => `<section class="mx-sec ml-end"><div class="mx-h rv"><p class="ml-no">— / THANK YOU</p><h2>Cảm ơn</h2></div><div class="ml-cover sm rv">${mxImg(P.gal[2] || P.cover, '')}</div>
    <p class="mx-p rv">${d.closing ? nl(d.closing) : 'Ngày vui của hai gia đình sẽ thêm trọn vẹn khi có sự hiện diện của bạn.'}</p><p class="scr ml-sig rv">${esc(nick(I.first))} &amp; ${esc(nick(I.second))}</p></section>`,
};

/* =====================================================================
   7) ĐÌNH LÀNG XƯA – thiệp lật từng trang, tranh cắt giấy cô dâu chú rể áo dài,
      mái đình, đôn đỏ, đèn lồng chữ Hỷ, làng quê, bàn tiệc, tay trong tay
   ===================================================================== */
let MD_PAGE = 0;
const SK_DINH = {
  main: 'md', gal: 'g-strip',
  init(C) { const r = mxDark(C, .45);
    this.c = { r, r2: bxMix(r, '#000000', .32), rl: bxMix(r, '#ffffff', .68), cr: bxMix('#f8f1e6', r, .035) };
    // áo cô dâu chú rể (tranh vẽ) đổi màu theo màu chính; màu mặc định #800020 giữ nguyên tranh gốc
    const hsl = h => { const [R, G, B] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(R, G, B), m = Math.min(R, G, B), l = (M + m) / 2, dd = M - m;
      let hh = 0; if (dd) hh = M === R ? ((G - B) / dd) % 6 : M === G ? (B - R) / dd + 2 : (R - G) / dd + 4; return [(hh * 60 + 360) % 360, dd ? dd / (1 - Math.abs(2 * l - 1)) : 0, l]; };
    const [h1, s1, l1] = hsl(r), [h0, s0, l0] = hsl('#800020'); let dh = h1 - h0; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
    const dpf = Math.abs(dh) < 4 && Math.abs(l1 - l0) < .04 && s1 > .8 ? 'none' : `hue-rotate(${dh.toFixed(0)}deg) saturate(${Math.max(.15, Math.min(1.3, s1 / s0)).toFixed(2)}) brightness(${Math.max(.55, Math.min(1.8, .4 + .6 * l1 / l0)).toFixed(2)})`;
    mxSet({ '--r': r, '--r2': this.c.r2, '--rl': this.c.rl, '--cr': this.c.cr, '--cr2': bxMix('#efe4d1', r, .05), '--dpf': dpf }); loadFonts(['Cormorant Garamond']); },
  head: (k, t) => `<div class="mx-h rv"><h2>${t}</h2><p class="mx-k">${k}</p></div>`,
  intro: (d, I) => { const c = SK_DINH.c; if (THUMB) return '';
    return `<div class="bx-intro md-in" id="bxIntro"><div class="md-card"><div class="md-hy">${hySVG('md', '', 5)}</div><div class="md-inroof">${DA.roof(c, { post: false })}</div></div>
    <p class="mx-k">${GUEST ? 'Thân gửi ' + esc(GUEST) : 'Thiệp cưới'}</p><p class="md-inm">${esc(nick(I.first))} · ${esc(nick(I.second))}</p><button type="button" class="md-go" data-open>Xem thiệp</button></div>`; },
  full(d, I, X) {
    const c = this.c, P = X.P, f = I.first, s = I.second, nF = esc(nick(f)), nS = esc(nick(s));
    const fig = (html, cls, st) => `<div class="md-f ${cls}" style="${st}">${html}</div>`;
    const DP = { b: { hd: [52.86, 24.04], l1: [38.01, 89.48], l2: [73.51, 89.48] }, g: { hd: [48.4, 18.49], l1: [32.35, 89.29], l2: [63.54, 89.29] } };
    const pson = t => { const m = DP[t], o = v => `transform-origin:${v[0]}% ${v[1]}%`, src = k => `assets/dinh/${t}-${k}.webp`;
      return `<div class="dp ${t}"><div class="dpw" style="${o([50, 100])}"><img class="l1" src="${src('l1')}" style="${o(m.l1)}" alt=""><img class="l2" src="${src('l2')}" style="${o(m.l2)}" alt=""><div class="dpb" style="${o([50, 92])}"><img class="bd" src="${src('bd')}" alt=""><img class="rd" src="${src('rd')}" alt=""><img class="hd" src="${src('hd')}" style="${o(m.hd)}" alt=""></div></div></div>`; };
    // cô dâu (b) / chú rể (g) theo tranh vẽ của khách, tách lớp đầu–thân–chân để bước đi như mẫu cũ
    const pp = (t, cls, st) => `<div class="md-f dp1 ${t} ${cls}" style="${st}">${pson(t)}</div>`;
    // đi bộ lên cầu thang: tạo keyframes theo bậc (edges = mép bậc theo % ngang, bots = độ cao từng bậc)
    const KF = [];
    const climb = (t, w, x0, x1, edges, bots, delay, dur) => {
      const name = 'mdC' + (KF.length + 1) + Math.random().toString(36).slice(2, 6), pts = [[x0, bots[0]]]; let lv = 0;
      edges.forEach((e, i) => { const L = e - w / 2 - 1; if (L < x1 && lv === i) { pts.push([L, bots[i]], [L + 3.2, bots[i + 1]]); lv = i + 1; } });
      pts.push([x1, bots[lv]]); const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], (pts[i][1] - pts[i - 1][1]) * 1.6) + 1);
      const T = d[d.length - 1]; KF.push(`@keyframes ${name}{${pts.map((p, i) => `${(d[i] / T * 100).toFixed(2)}%{left:${p[0].toFixed(2)}%;bottom:${p[1].toFixed(2)}%}`).join('')}}`);
      return `<div class="md-f dp1 ${t} climb" style="left:${x1}%;bottom:${bots[lv]}%;width:${w}%;--cl:${name};--cd:${dur}s;--cdl:${delay}s;--cn:${Math.round(dur / .65)}">${pson(t)}</div>`;
    };
    const G = I.G, isG = p => p === G;
    const pages = [];
    const pg = (name, html, cls) => pages.push({ name, html: `<section class="md-pg ${cls || ''}" data-name="${esc(name)}"><div class="md-pin">${html}</div></section>` });
    // 1. bìa
    pg('Bìa thiệp', `<p class="mx-k rv">Thiệp cưới</p><h1 class="md-nm rv">${nF}<br>${nS}</h1>
      <div class="md-scene md-cover">${fig(DA.stage(c), 'up', 'left:2%;bottom:0;width:96%')}${fig(DA.roof(c, { h: 283 }), 'sl-l', 'left:-4%;top:0;width:62%')}${fig(DA.lattice(c), 'sl-l d1', 'left:6%;top:33%;width:17%')}
        ${fig(DA.stool(c), 'up d2', 'left:12%;bottom:9%;width:15%')}${fig(DA.stool(c), 'up d2', 'right:8%;bottom:9%;width:15%')}
        ${pp('g', 'walk wr', 'left:52.0%;bottom:10%;width:20.0%')}${pp('b', 'walk wl', 'left:31.9%;bottom:10%;width:17.2%')}</div>
      <div class="md-band"><p class="mx-k">Trân trọng kính mời</p><p class="scr md-g">${GUEST ? esc(GUEST) : 'Quý khách'}</p></div>`, 'pg-cover');
    // 2. ảnh cưới
    pg('Ảnh cưới', `<p class="mx-k rv md-tl">Save the date</p><div class="md-frame rv">${mxImg(P.cover, '')}</div>
      <p class="md-nm2 rv">${nF}<br><span>${nS}</span></p>${fig(DA.roof(c, { h: 200 }), 'sl-l', 'left:-8%;bottom:0;width:44%')}`);
    // 3. lời mời
    pg('Lời mời', `<p class="mx-k rv">Trân trọng kính mời</p><p class="scr md-g rv">${GUEST ? esc(GUEST) : 'Quý khách'}</p><p class="mx-p rv">${d.invite ? nl(d.invite) : 'Đến chung vui cùng gia đình trong ngày trọng đại này.'}</p>
      <div class="md-scene md-inv">${fig(DA.roof(c, { flip: 1, h: 250 }), 'sl-r', 'right:-6%;top:0;width:66%')}${fig(DA.lantern(c), 'swing', 'left:46%;top:24%;width:10%')}
        ${fig(DA.door(c), 'up d1', 'right:5%;bottom:24.6%;width:14%')}${fig(DA.stairs(c), 'sl-l d1', 'left:0;bottom:0;width:100%;height:30%')}
        ${climb('g', 15.4, -8, 60.5, [25, 38, 50], [6.7, 12.7, 18.7, 24.67], .4, 4.6)}${climb('b', 12.6, -24, 48.5, [25, 38, 50], [6.7, 12.7, 18.7, 24.67], 1.1, 4.6)}</div>`);
    // 4. hai bên gia đình
    if (I.fams.length) { const fm = ([p, lab]) => `<div class="md-fam rv"><p class="mx-k">${lab}</p>${p.father ? `<p>Ông ${esc(p.father)}</p>` : ''}${p.mother ? `<p>Bà ${esc(p.mother)}</p>` : ''}${p.address ? `<p class="mx-sm it">${esc(p.address)}</p>` : ''}</div>`;
      pg('Hai bên gia đình', `<h2 class="md-h rv">Hai bên gia đình</h2>${fm(I.fams[0])}<div class="md-vil">${fig(DA.village(c), 'up d1', 'left:0;right:0;bottom:0')}</div>${I.fams[1] ? fm(I.fams[1]).replace('md-fam', 'md-fam r') : ''}
        <p class="mx-k rv md-ann">${d.host === 'baohy' ? 'Trân trọng báo tin vui' : 'Trân trọng báo tin ' + esc(I.H.ceremony) + ' của con chúng tôi'}</p><p class="md-cp rv"><span class="scr">${esc(f.name || nick(f))}</span><small>&amp;</small><span class="scr">${esc(s.name || nick(s))}</span></p>`); }
    // 5. thời gian & địa điểm (mỗi lễ một thẻ)
    if (I.evs.length) {
      const tabs = I.evs.length > 1 ? `<div class="md-tabs rv">${I.evs.map((e, i) => `<button type="button" class="${i ? '' : 'on'}" data-tab="${i}">${esc(e.title || 'Lễ cưới')}</button>`).join('')}</div>` : '';
      const pane = (e, i) => { const p = dateParts(e.date), party = bxParty(e);
        return `<div class="md-pane${i ? '' : ' on'}" data-pane="${i}"><p class="md-evt">${esc(e.title || 'Lễ cưới')}</p>
          ${p ? `<div class="md-big"><b>${party && e.time ? esc(e.time) : p.dd}</b><span>${p.wd}<br>${p.dd}.${p.mm}.${p.yy}${!party && e.time ? '<br>' + esc(e.time) : ''}</span></div><p class="mx-sm it">${mxLun(e.date)}</p>` : ''}
          ${e.welcome ? `<p class="mx-sm">Đón khách ${esc(e.welcome)}${e.time ? ' · ' + (party ? 'Khai tiệc ' : 'Làm lễ ') + esc(e.time) : ''}</p>` : ''}
          <div class="md-scene md-evs">${party ? fig(DA.table(c), 'up', 'left:8%;right:8%;bottom:0') : fig(DA.stairs(c), 'sl-l', 'left:0;bottom:0;width:100%;height:26%') + climb('g', 17, -8, 66, [25, 38, 50], [5.8, 11, 16.2, 21.4], .4, 4.6) + climb('b', 14.4, -24, 53.5, [25, 38, 50], [5.8, 11, 16.2, 21.4], 1.1, 4.6) + fig(DA.roof(c, { flip: 1, h: 370 }), 'sl-r', 'right:-10%;top:0;width:40%')}</div>
          ${e.place ? `<p class="md-pl">${esc(e.place)}</p>` : ''}${e.address ? `<p class="mx-sm">${esc(e.address)}</p>` : ''}
          <p class="md-links">${e.place || e.address ? `<a target="_blank" rel="noopener" href="${bxMaps(e)}">Xem đường đi →</a>` : ''}${p ? `<a target="_blank" rel="noopener" href="${gcalLink(e, d)}">Lưu vào lịch →</a>` : ''}</p></div>`; };
      pg('Thời gian & địa điểm', `<h2 class="md-h rv">Thời gian &amp; địa điểm</h2>${tabs}<div class="rv">${I.evs.map(pane).join('')}</div>`);
    }
    // 6. lịch + đếm ngược
    if (I.me && I.dp) pg('Ngày chung đôi', `<p class="mx-k rv">Save the date</p><h2 class="md-h rv">Ngày chung đôi</h2><div class="md-cal rv"><p class="mx-mh"><span>Tháng ${+I.dp.mm}</span><b>${I.dp.yy}</b></p>${bxCal(I.dp.d, true)}</div>
      <p class="mx-k rv" style="margin-top:18px">Còn lại</p>${bxCD('mx-cd rv')}`);
    // 7. lịch trình
    const sched = (d.schedule || []).filter(x => x.time || x.label);
    if (sched.length) pg('Lịch trình', `<h2 class="md-h rv">Lịch trình ngày vui</h2><div class="md-sch">${sched.map(x => `<div class="rv"><b>${esc(x.time)}</b><span>${esc(x.label)}</span></div>`).join('')}</div>
      <div class="md-hands">${fig(DA.hands(c), 'hands', 'left:0;right:0;bottom:0')}</div>`);
    // 8. album
    if (P.gal.length && !d.noAlbum) pg('Album ảnh', `<h2 class="md-h rv">Album ảnh</h2><button type="button" class="md-frame md-main rv" data-lb="0">${mxImg(P.gal[0], 'Ảnh cưới')}</button>
      <div class="md-thumbs rv">${P.gal.map((u, i) => `<button type="button" class="${i ? '' : 'on'}" data-th="${i}">${mxImg(u, '')}</button>`).join('')}</div>
      <p class="md-ctr rv"><button type="button" data-step="-1">←</button><span>1 / ${P.gal.length}</span><button type="button" data-step="1">→</button></p><button type="button" class="md-btn rv" data-lb="0">Xem thêm ảnh</button>`);
    // 9. trang phục
    const colors = ((d.dress || {}).colors || []).filter(Boolean);
    if (colors.length) pg('Trang phục', `<h2 class="md-h rv">Trang phục dự tiệc</h2><p class="mx-p it rv">${d.dress.note ? nl(d.dress.note) : 'Một vài sắc màu gợi ý để chúng ta có những bộ ảnh thật đẹp.'}</p>
      <div class="md-hysm rv">${hySVG('mdd', 'var(--r)', 0)}</div><p class="mx-k rv">Gợi ý sắc màu</p><div class="md-sw rv">${colors.map(x => `<i style="background:${esc(x)}"></i>`).join('')}</div>
      <div class="md-gown">${fig(DA.gowns(c), 'up d1', 'left:0;right:0;bottom:0')}</div>`);
    // 10. chuyện tình (khung cổng đình)
    const st = (d.story || []).filter(x => x.title || x.text);
    if (st.length || d.quote) { const items = st.length ? st : [{ date: '', title: '', text: d.quote }];
      pg('Chuyện tình', `<h2 class="md-h rv">Chuyện của<br>chúng mình</h2><div class="md-gate rv">${DA.gate(c)}<div class="md-gtx">${items.map((x, i) => `<div class="md-st${i ? '' : ' on'}"><p class="md-q">“</p>${x.date ? `<p class="mx-k">${esc(x.date)}</p>` : ''}${x.title ? `<p class="md-stt">${esc(x.title)}</p>` : ''}<p class="mx-sm it">${nl(x.text || '')}</p></div>`).join('')}</div></div>
        ${items.length > 1 ? `<p class="md-ctr md-stc rv"><button type="button" data-ss="-1">←</button>${items.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}<button type="button" data-ss="1">→</button></p>` : ''}`);
    }
    // 11. xác nhận tham dự
    const fm = (X.rsvp || '').match(/<form[\s\S]*<\/form>/);
    if (fm) pg('Xác nhận tham dự', `<h2 class="md-h rv">Xác nhận tham dự</h2><p class="mx-p it rv">Bạn sẽ tham dự lễ cưới chứ?</p>${fm[0]}
      <div class="md-guests">${pp('g', 'up d1 gst', 'left:3.6%;bottom:0%;width:13.0%')}${pp('b', 'up d2 gst', 'left:16.7%;bottom:0%;width:11.2%')}${pp('g', 'up d2', 'left:54.8%;bottom:0%;width:13.0%')}${pp('b', 'up d3', 'left:70.6%;bottom:0%;width:11.2%')}</div>`, 'pg-rsvp');
    // 12. quà mừng
    const gm = (X.gift || '').match(/<div class="mx-modal"[\s\S]*$/);
    if (gm) pg('Quà mừng', `<h2 class="md-h rv">Quà mừng cưới</h2><p class="mx-p it rv">Thông tin nhận quà mừng của hai gia đình.</p>
      <button type="button" class="md-envs rv" id="mxGift"><span class="a">${DA.envelope(c, 1)}</span><span class="b">${DA.envelope(c)}</span></button><p class="md-btn rv" style="pointer-events:none">Chạm phong bì để mở</p>`);
    // 13. cảm ơn
    pg('Lời cảm ơn', `<h2 class="md-h md-thx rv">Lời cảm ơn</h2><p class="mx-p rv">${d.closing ? nl(d.closing) : 'Cảm ơn bạn đã dành thời gian và tình cảm cho hai chúng mình.'}</p><p class="mx-p it rv">Hẹn gặp bạn trong ngày vui!</p>
      <div class="md-scene md-end">${pp('g', 'up d1', 'left:39.3%;bottom:5%;width:26.7%')}${pp('b', 'up', 'left:25%;bottom:5%;width:23%')}${fig(DA.lattice(c), 'sl-r d2', 'left:66%;bottom:13%;width:9.5%')}</div>
      <p class="scr md-sig rv">${nF} · ${nS}</p><button type="button" class="md-top" data-go="0">Về đầu thiệp ↑</button>`);
    return `<style>${KF.join('')}</style><div class="md-pager" id="mdPager">${pages.map(x => x.html).join('')}</div>
      <nav class="md-nav"><button type="button" data-go="-1"></button><span></span><button type="button" data-go="1"></button></nav>${gm ? gm[0] : ''}`;
  },
  after() {
    const pager = document.getElementById('mdPager'); if (!pager) return;
    const pgs = [...pager.querySelectorAll('.md-pg')], nav = document.querySelector('.md-nav'), [bp, , bn] = nav.children, ctr = nav.children[1];
    let cur = -1, lock = 0;
    const show = (i, dir) => {
      i = Math.max(0, Math.min(pgs.length - 1, i)); if (i === cur) return;
      const old = pgs[cur]; if (old) { old.classList.remove('on'); old.classList.add('off'); old.style.setProperty('--dy', (dir || 1) * -40 + 'px'); setTimeout(() => old.classList.remove('off'), 900); }
      const p = pgs[i]; p.style.setProperty('--dy', (dir || 1) * 40 + 'px'); p.scrollTop = 0;
      const rvs = p.querySelectorAll('.rv'); p.classList.add('rst');
      rvs.forEach((el, k) => { el.classList.remove('in'); el.style.setProperty('--d', Math.min(k, 8) * 110 + 250 + 'ms'); });
      void p.offsetHeight; p.classList.remove('rst'); p.classList.add('on');
      requestAnimationFrame(() => requestAnimationFrame(() => rvs.forEach(el => el.classList.add('in'))));
      cur = MD_PAGE = i;
      bp.textContent = i ? '← ' + pgs[i - 1].dataset.name : ''; bn.textContent = i < pgs.length - 1 ? pgs[i + 1].dataset.name + ' →' : '';
      ctr.textContent = `${i + 1} / ${pgs.length}`; nav.classList.toggle('dark', i === 0);
    };
    const go = dir => { if (lock) return; lock = 1; setTimeout(() => lock = 0, 850); show(cur + dir, dir); };
    show(Math.min(MD_PAGE, pgs.length - 1), 1);
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const v = +b.dataset.go; if (b.classList.contains('md-top')) { show(0, -1); } else go(v); });
    const atEdge = (p, dir) => dir > 0 ? p.scrollTop + p.clientHeight >= p.scrollHeight - 4 : p.scrollTop <= 2;
    pager.addEventListener('wheel', e => { const dir = e.deltaY > 0 ? 1 : -1; if (Math.abs(e.deltaY) < 8 || !atEdge(pgs[cur], dir)) return; e.preventDefault(); go(dir); }, { passive: false });
    let sy = 0, sx = 0, edge = [1, 1];
    pager.addEventListener('touchstart', e => { sy = e.touches[0].clientY; sx = e.touches[0].clientX; edge = [atEdge(pgs[cur], -1), atEdge(pgs[cur], 1)]; }, { passive: true });
    pager.addEventListener('touchend', e => { const dy = sy - e.changedTouches[0].clientY, dx = sx - e.changedTouches[0].clientX; if (Math.abs(dy) < 60 || Math.abs(dx) > Math.abs(dy)) return; const dir = dy > 0 ? 1 : -1; if (edge[dir > 0 ? 1 : 0] && atEdge(pgs[cur], dir)) go(dir); }, { passive: true });
    addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea')) return; if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key)) go(1); if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) go(-1); });
    // tên đôi uyên ương: to nhất có thể, tên dài thì tự thu nhỏ cho vừa 1 dòng
    const fitCp = () => document.querySelectorAll('.md-cp .scr').forEach(el => { el.style.fontSize = ''; const W = el.parentElement.clientWidth - 4; let fs = parseFloat(getComputedStyle(el).fontSize), k = 0; while (el.scrollWidth > W && fs > 22 && k++ < 30) { fs *= .95; el.style.fontSize = fs + 'px'; } });
    fitCp(); document.fonts && document.fonts.ready.then(fitCp); addEventListener('resize', fitCp);
    // thẻ lễ
    document.querySelectorAll('.md-tabs button').forEach(b => b.onclick = () => { const p = b.closest('.md-pg');
      p.querySelectorAll('.md-tabs .on,.md-pane.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); p.querySelector(`[data-pane="${b.dataset.tab}"]`).classList.add('on'); });
    // album
    const main = document.querySelector('.md-main');
    if (main) { const ths = [...document.querySelectorAll('[data-th]')], img = main.querySelector('img'), lab = main.closest('.md-pg').querySelector('.md-ctr span'); let k = 0;
      const set = i => { k = (i + ths.length) % ths.length; if (img) { img.style.opacity = 0; setTimeout(() => { img.src = ths[k].querySelector('img').src; img.style.opacity = 1; }, 220); }
        ths.forEach((t, j) => t.classList.toggle('on', j === k)); ths[k].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); main.dataset.lb = k; main.closest('.md-pg').querySelector('.md-btn').dataset.lb = k; lab.textContent = `${k + 1} / ${ths.length}`; };
      ths.forEach((t, j) => t.onclick = () => set(j)); main.closest('.md-pg').querySelectorAll('[data-step]').forEach(b => b.onclick = () => set(k + +b.dataset.step));
    }
    // chuyện tình
    const sts = [...document.querySelectorAll('.md-st')], dots = [...document.querySelectorAll('.md-stc i')]; let sk = 0;
    document.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { sts[sk].classList.remove('on'); dots[sk] && dots[sk].classList.remove('on'); sk = (sk + +b.dataset.ss + sts.length) % sts.length; sts[sk].classList.add('on'); dots[sk] && dots[sk].classList.add('on'); });
    if (DEMO_MODE) { let t = setInterval(() => { if (cur >= pgs.length - 1) return clearInterval(t); if (!document.getElementById('bxIntro')) show(cur + 1, 1); }, 5000); }
  },
};

const MX_SKINS = { 'x-rung': SK_RUNG, 'x-hong': SK_HONG, 'x-tem': SK_TEM, 'x-cat': SK_CAT, 'x-sao': SK_SAO, 'x-love': SK_LOVE, 'x-dinh': SK_DINH };
function renderMx(d, T, C) { const S = MX_SKINS[T.hero]; if (!S) return false; mxRender(d, T, C, S); return true; }

// tên bố mẹ: mỗi người một dòng, tên dài thì tự thu nhỏ chữ cho vừa ô (không ngắt "Văn Hùng" xuống dòng)
function mxFitPn() {
  const SEL = '.mx-pn,.fam .pr,.a-fc .pn,.b-pn,.c-pn,.md-fam p:not(.mx-k):not(.mx-sm)';
  const fit = () => { const L = [...document.querySelectorAll(SEL)].filter(p => p.offsetParent); let min = 1e9;
    L.forEach(p => { p.style.fontSize = ''; p.style.whiteSpace = 'nowrap'; p.style.overflow = 'hidden'; p.style.maxWidth = '100%'; let fs = parseFloat(getComputedStyle(p).fontSize), n = 0;
      while (p.scrollWidth > p.clientWidth + 1 && fs > 10 && n++ < 24) { fs *= .95; p.style.fontSize = fs + 'px'; } min = Math.min(min, fs); });
    L.forEach(p => { p.style.fontSize = min + 'px'; }); return { L, min }; };
  let r = fit(); if (!r.L.length) return;
  // chữ phải thu nhỏ quá (< 14px) → xếp nhà trai / nhà gái thành 2 hàng trên dưới cho tên đủ to
  if (r.min < 14) { const boxes = new Set(r.L.map(p => p.closest('.fam,.mx-fam,.md-fam,.c-fam,.b-fam,.a-fc')).filter(Boolean).map(f => f.parentElement));
    if ([...boxes].some(b => !b.classList.contains('fam-1col'))) { boxes.forEach(b => b.classList.add('fam-1col')); fit(); } } }
function mxFitH() { // tiêu đề mẫu LOVE luôn nằm 1 dòng: thu nhỏ chữ cho vừa
  document.querySelectorAll('.ml .mx-h h2').forEach(h => { if (!h.offsetParent) return; h.style.fontSize = ''; h.style.whiteSpace = 'nowrap'; let fs = parseFloat(getComputedStyle(h).fontSize), n = 0;
    while (h.scrollWidth > h.clientWidth + 1 && fs > 16 && n++ < 30) { fs *= .95; h.style.fontSize = fs + 'px'; } }); }
(() => { let t; const go = () => { clearTimeout(t); t = setTimeout(() => { mxFitPn(); mxFitH(); }, 120); };
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', go); if (document.fonts) document.fonts.ready.then(go); })();
