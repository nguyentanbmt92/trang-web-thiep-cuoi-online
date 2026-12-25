/* =====================================================================
   HÌNH VẼ CẮT GIẤY CHO MẪU "ĐÌNH LÀNG XƯA"
   Tranh vẽ gốc của In Ấn Tấn Nguyễn – cô dâu chú rể áo dài, mái đình,
   cửa sổ gỗ, đôn đỏ, đèn lồng, bàn tiệc, làng quê… Màu theo bảng màu khách chọn.
   c = { r: đỏ chính, r2: đỏ đậm, rl: hồng nhạt, cr: kem }
   ===================================================================== */
const DA = (() => {
  const SK = '#f2d7c5', SK2 = '#e3bba4', HR = '#2a1c18', WH = '#fbf7f0', WH2 = '#ece3d6';
  let uid = 0;
  const id = p => p + (++uid);
  const grad = (gid, a, b, vertical) => `<linearGradient id="${gid}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const hy = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${HY_PATH}" fill-rule="evenodd" fill="${col}"/></g>`;

  // bóng đổ giữa các lớp giấy + dải màu ngang mô phỏng giấy uốn cong
  const paper = f => `<filter id="${f}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx=".7" dy="1.2" stdDeviation=".9" flood-color="#3a0d0d" flood-opacity=".38"/></filter>`;
  const hgrad = (gid, a, m, b) => `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${m}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const GOLD = '#e4c27c';
  // tay áo có khuỷu: vai → khuỷu → cổ tay, viền tay áo, bàn tay có ngón cái
  const hand = (x, y, ang, k = 1) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${k})"><path d="M-3.3 -.5 Q-3.9 5.6 -1.8 8.6 Q.4 10.2 2.5 8.4 Q4 6 3.3 -.5Z" fill="${SK}"/><path d="M-3.1 1.2 Q-5.6 3.2 -4.4 5.6 Q-3 5.4 -2.2 3.6" fill="${SK}"/><path d="M-1.6 6.4 q1.8 .9 3.6 0" stroke="${SK2}" stroke-width=".6" fill="none"/></g>`;
  const arm = (sh, el, wr, fill, cuff, w = 11) => { const ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 180 / Math.PI - 90, cx = el[0] + (wr[0] - el[0]) * .86, cy = el[1] + (wr[1] - el[1]) * .86;
    return `<path d="M${sh[0]} ${sh[1]} Q${el[0]} ${el[1] - 4} ${el[0]} ${el[1]}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="M${el[0]} ${el[1]} L${wr[0]} ${wr[1]}" stroke="${fill}" stroke-width="${w * .82}" stroke-linecap="round" fill="none"/>
      ${hand(wr[0] + (wr[0] - el[0]) * .06, wr[1] + (wr[1] - el[1]) * .06, ang, .95)}<path d="M${cx} ${cy} L${wr[0]} ${wr[1]}" stroke="${cuff}" stroke-width="${w * .86}" fill="none"/>`; };

  // mặt nghiêng 3/4 nét thanh (quay sang phải)
  const face = (cx, cy, girl) => `<path d="M${cx - 9} ${cy - 2} C${cx - 9.5} ${cy - 14} ${cx + 9} ${cy - 15} ${cx + 9.6} ${cy - 2} C${cx + 10} ${cy + 4} ${cx + 8.6} ${cy + 9} ${cx + 4.6} ${cy + 12.4} C${cx + 2} ${cy + 14.4} ${cx - 3} ${cy + 14} ${cx - 6} ${cy + 10} C${cx - 8.4} ${cy + 7} ${cx - 9} ${cy + 3} ${cx - 9} ${cy - 2}Z" fill="${SK}"/>
    <path d="M${cx - 8.6} ${cy + 2} C${cx - 8} ${cy + 8} ${cx - 5} ${cy + 12} ${cx - 1} ${cy + 13.4} C${cx - 5} ${cy + 10} ${cx - 7} ${cy + 6} ${cx - 8.6} ${cy + 2}Z" fill="${SK2}" opacity=".55"/>
    <ellipse cx="${cx - 1}" cy="${cy + 1.4}" rx="1.25" ry="1.6" fill="${HR}"/><ellipse cx="${cx + 5.8}" cy="${cy + 1.4}" rx="1.1" ry="1.5" fill="${HR}"/>
    <circle cx="${cx - .6}" cy="${cy + .8}" r=".45" fill="#fff"/><circle cx="${cx + 6.2}" cy="${cy + .8}" r=".4" fill="#fff"/>
    ${girl ? `<path d="M${cx - 2.5} ${cy + .3} q1.5 -1.1 3 0 M${cx + 4.5} ${cy + .3} q1.3 -1 2.6 0" stroke="${HR}" stroke-width=".7" fill="none" stroke-linecap="round"/>` : ''}
    <path d="M${cx - 3} ${cy - 2.6} q2 -.8 4 -.2 M${cx + 4} ${cy - 2.8} q1.6 -.6 3.2 .1" stroke="${HR}" stroke-width=".5" fill="none" opacity=".7"/>
    <path d="M${cx + 3.4} ${cy + 4.4} q.9 1 -.4 1.6" stroke="${SK2}" stroke-width=".6" fill="none"/>
     <path d="M${cx + .4} ${cy + 8.2} q2.2 ${girl ? 1.8 : 1.4} 4.4 0" stroke="${girl ? '#b9474d' : '#a85b50'}" stroke-width="${girl ? 1.1 : .8}" fill="none" stroke-linecap="round"/>
    <ellipse cx="${cx - 3.8}" cy="${cy + 5.4}" rx="2.4" ry="1.5" fill="#ee9c94" opacity="${girl ? .42 : .25}"/><ellipse cx="${cx + 7}" cy="${cy + 5.4}" rx="1.6" ry="1.3" fill="#ee9c94" opacity="${girl ? .4 : .22}"/>`;
  // tay mảnh: vai → khuỷu → cổ tay; bàn tay nhỏ thon
  const limb = (sh, el, wr, fill, cuff, w) => { const ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 180 / Math.PI - 90, k = .82, cx = el[0] + (wr[0] - el[0]) * k, cy = el[1] + (wr[1] - el[1]) * k;
    return `<path d="M${sh[0]} ${sh[1]} L${el[0]} ${el[1]}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="M${el[0]} ${el[1]} L${wr[0]} ${wr[1]}" stroke="${fill}" stroke-width="${w * .86}" stroke-linecap="round" fill="none"/>
      <g transform="translate(${wr[0]} ${wr[1]}) rotate(${ang})"><path d="M-2.3 -1 C-2.8 3 -2 6.6 -.2 8.4 C.9 9 2 8 2.3 6 C2.6 3.6 2.4 1 2.2 -1Z" fill="${SK}"/><path d="M-2.2 .8 C-3.8 2 -3.8 3.8 -2.8 4.6" stroke="${SK}" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>
      ${cuff ? `<path d="M${cx} ${cy} L${wr[0]} ${wr[1]}" stroke="${cuff}" stroke-width="${w * .9}" fill="none"/>` : ''}`; };

  /* ---------- CHÚ RỂ: dáng thon, áo dài đỏ viền vàng dài quá gối, khăn đóng ----------
     pose: 'stand' | 'walk' | 'reach' | 'hold' ; flip: quay mặt sang trái */
  function groom(c, o = {}) {
    const g = id('gr'), r = c.r, r2 = c.r2, hi = bxMix(r, '#ffffff', .25), lo = bxMix(r2, '#000000', .25);
    const walk = o.pose === 'walk', reach = o.pose === 'reach' || o.pose === 'hold', F = `filter="url(#${g}p)"`;
    const shoe = (x, y) => `<path d="M${x - 5} ${y} q0 -3.4 4 -3.4 h5 q5 .6 6.4 3.4 q-.4 1.6 -3 1.6 h-10.6 q-1.8 0 -1.8 -1.6z" fill="#1c1613"/>`;
    const legs = walk
      ? `<g class="lg-a"><path d="M43 216 L40.5 284 L47.5 284 L52 216Z" fill="url(#${g}t)"/>${shoe(44, 288)}</g><g class="lg-b"><path d="M51 216 L57 283 L64 282 L60 216Z" fill="${WH2}"/>${shoe(60, 287)}</g>`
      : `<path d="M42 216 L42.5 284 L49 284 L50.5 216Z" fill="url(#${g}t)"/><path d="M51 216 L52.5 284 L59 284 L59.5 216Z" fill="${WH2}"/>${shoe(46, 288)}${shoe(56, 288)}`;
    const back = `<g ${F}>${limb([37, 62], [33, 100], [35, 136], `url(#${g}s)`, GOLD, 8.5)}</g>`;
    const front = reach ? `<g ${F}>${limb([64, 62], [76, 92], [92, 108], `url(#${g}s)`, GOLD, 8.5)}</g>` : `<g ${F}>${limb([64, 62], [69, 100], [67, 136], `url(#${g}s)`, GOLD, 8.5)}</g>`;
    return `<svg viewBox="14 0 ${reach ? 90 : 72} 296" class="da-fig da-groom ${o.cls || ''}"${o.flip ? ' style="transform:scaleX(-1)"' : ''} overflow="visible">
      <defs>${paper(g + 'p')}${hgrad(g, hi, r, lo)}${hgrad(g + 's', bxMix(r, '#ffffff', .1), r2, lo)}${hgrad(g + 't', '#ffffff', WH, '#dcd1c3')}${hgrad(g + 'h', hi, r, r2)}
        <linearGradient id="${g}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>
      <ellipse cx="51" cy="290" rx="22" ry="3.2" fill="#5a1a1a" opacity=".16"/>
      <g transform="translate(51 0) scale(1.16 1) translate(-51 0)">${legs}${back}
      <g ${F}><path d="M38 58 Q51 51 64 58 L66 100 L71 218 Q51 224 31 218 L36 100Z" fill="url(#${g})"/>
        <path d="M36 112 L31 218 Q51 224 71 218 L66 112 Q51 117 36 112Z" fill="url(#${g}f)"/>
        <path d="M40 118 L36 220 M47 120 L46 222 M58 120 L60 222" stroke="${lo}" stroke-width="1" opacity=".35" fill="none"/>
        <path d="M43 118 L40 221" stroke="${hi}" stroke-width="1" opacity=".5"/>
        <path d="M52 55 Q60 58 64 66 L63 69 Q59 61 52 59Z" fill="${GOLD}"/>${[0, 1, 2, 3].map(i => `<circle cx="64.4" cy="${76 + i * 11}" r="1" fill="${GOLD}"/>`).join('')}
        <path d="M31 218 Q51 224 71 218" stroke="${GOLD}" stroke-width="1.3" fill="none"/></g>
      ${front}</g>
      <g transform="translate(51 46) scale(1.2) translate(-51 -46)"><path d="M47.5 40h8v14q-4 2.4-8 0z" fill="${SK2}"/>
      <g ${F}><path d="M45 50 Q51.5 56 58 50 L58.4 56 Q51.5 60 44.6 56Z" fill="${r2}"/><path d="M45 50 Q51.5 56 58 50" stroke="${GOLD}" stroke-width="1" fill="none"/></g>
      <g ${F}>${face(52, 30, 0)}<path d="M43.2 27 q-1.2 6 1.4 9" stroke="${HR}" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="43.4" cy="31" rx="1.6" ry="2.6" fill="${SK2}"/></g>
      <g ${F}><path d="M41.6 24.6 C40.6 11 63.6 11 62.8 24.6 C57 22.4 47 22.4 41.6 24.6Z" fill="url(#${g}h)"/></g>
      ${[0, 1, 2].map(i => `<path d="M${42 + i * .9} ${23.6 - i * 3.3} C49 ${21 - i * 3.3} 56 ${21 - i * 3.3} ${62.4 - i * .9} ${23.6 - i * 3.3}" stroke="${i % 2 ? hi : r2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M41.8 24.4 C47 22.2 57 22.2 62.6 24.4" stroke="${GOLD}" stroke-width=".8" fill="none"/></g>
    </svg>`;
  }

  /* ---------- CÔ DÂU: dáng thon, áo dài kem dài chấm gót, voan dài, ôm hoa ----------
     pose: 'stand' | 'walk' | 'reach' | 'hold' */
  function bride(c, o = {}) {
    const g = id('br'), walk = o.pose === 'walk', reach = o.pose === 'reach' || o.pose === 'hold', F = `filter="url(#${g}p)"`;
    const A2 = '#e8ddcb', A3 = '#d2c2a8', R1 = c.r, R2 = bxMix(c.r, '#ffffff', .35), R3 = bxMix(c.r, '#ffffff', .62);
    const rose = (x, y, rr, col) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${col}"/><path d="M${x - rr * .45} ${y} a${rr * .45} ${rr * .45} 0 1 1 ${rr * .55} ${rr * .35}" stroke="${bxMix(col, '#000000', .3)}" stroke-width=".55" fill="none"/>`;
    const veil = walk
      ? `<path class="veil" d="M44 16 Q18 50 -22 130 Q-34 170 -28 200 Q-6 160 14 132 Q32 104 42 72Z" fill="url(#${g}v)"/><path class="veil" d="M44 16 Q24 60 2 140 Q-4 186 6 214 Q18 170 26 136 Q36 100 42 72Z" fill="url(#${g}v)" opacity=".75"/>`
      : `<path d="M43 14 Q26 70 24 160 Q22 230 28 284 L44 284 Q36 180 42 70Z" fill="url(#${g}v)"/><path d="M45 14 Q66 70 72 160 Q76 230 70 284 L58 284 Q62 180 54 68Z" fill="url(#${g}v)" opacity=".7"/>`;
    const shoe = (x) => `<path d="M${x - 4} 288 q0 -3 3.6 -3 h4 q4.6 .6 5.6 3 q-.3 1.4 -2.6 1.4 h-8.8 q-1.8 0 -1.8 -1.4z" fill="${c.r2}"/>`;
    const legs = walk ? `<g class="lg-a"><path d="M44 262 L43 284 L49 284 L50 262Z" fill="${WH2}"/>${shoe(46)}</g><g class="lg-b"><path d="M51 262 L55 283 L61 283 L57 262Z" fill="${WH2}"/>${shoe(58)}</g>`
      : `<path d="M44 266 L44 285 L49.5 285 L49.5 266ZM51.5 266 L52 285 L57.5 285 L57.5 266Z" fill="${WH2}"/>${shoe(47)}${shoe(55)}`;
    const hold = !reach;
    const back = hold ? `<g ${F}>${limb([40, 62], [36, 96], [47, 110], `url(#${g}s)`, '', 6.8)}</g>` : `<g ${F}>${limb([40, 62], [28, 88], [12, 104], `url(#${g}s)`, '', 6.8)}</g>`;
    const front = hold ? `<g ${F}>${limb([61, 62], [65, 96], [55, 110], `url(#${g}s)`, '', 6.8)}</g>` : `<g ${F}>${limb([61, 62], [64, 98], [61, 130], `url(#${g}s)`, '', 6.8)}</g>`;
    const bouquet = hold ? `<path d="M49 116 L48 140 M51 116 L51.5 142 M53 116 L54.5 139" stroke="#5d7a4f" stroke-width="1.1"/><path d="M42 112 q-5 -3 -4 -8 q5 1 7 6zM60 112 q5 -3 4 -8 q-5 1 -7 6z" fill="#7d9a6a"/>
      <g ${F}>${rose(46.5, 110, 4.2, R1)}${rose(55.5, 109.6, 4.2, R2)}${rose(51, 105.4, 4, R1)}${rose(51, 113.4, 3.8, R3)}${rose(43.5, 105.6, 2.8, R3)}${rose(58.6, 105, 2.8, R2)}</g>` : '';
    return `<svg viewBox="${reach ? 0 : 15} 0 ${reach ? 90 : 72} 296" class="da-fig da-bride ${o.cls || ''}"${o.flip ? ' style="transform:scaleX(-1)"' : ''} overflow="visible">
      <defs>${paper(g + 'p')}${hgrad(g, '#ffffff', WH, A3)}${hgrad(g + 's', '#fffdf8', A2, A3)}
        <linearGradient id="${g}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".6" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>
        <linearGradient id="${g}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a40" stop-opacity="0"/><stop offset="1" stop-color="#8a6a40" stop-opacity=".16"/></linearGradient></defs>
      <ellipse cx="51" cy="290" rx="22" ry="3.2" fill="#5a1a1a" opacity=".14"/>
      ${veil}<g transform="translate(51 0) scale(1.16 1) translate(-51 0)">${legs}${back}
      <g ${F}><path d="M40 60 Q51 54 62 60 L63 92 Q57 103 59 114 L74 266 Q51 271 28 266 L43 114 Q45 103 39 92Z" fill="url(#${g})"/>
        <path d="M43 114 L28 266 Q51 271 74 266 L59 114 Q51 117 43 114Z" fill="url(#${g}f)"/>
        <path d="M45 120 Q38 190 33 264 M57 120 Q64 190 69 264" stroke="${A3}" stroke-width="1" opacity=".6" fill="none"/></g>
      <g ${F}><path d="M46 116 Q51 118 56 116 L64 267 Q51 270 38 267Z" fill="url(#${g}s)"/>
        ${[[51, 150], [48, 178], [54, 204], [49, 232]].map(([x, y]) => `<g opacity=".85">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${(x + Math.cos(a * Math.PI / 180) * 2).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * 2).toFixed(1)}" rx="1.5" ry="1" fill="${R2}" transform="rotate(${a} ${(x + Math.cos(a * Math.PI / 180) * 2).toFixed(1)} ${(y + Math.sin(a * Math.PI / 180) * 2).toFixed(1)})"/>`).join('')}<circle cx="${x}" cy="${y}" r=".8" fill="${GOLD}"/></g>`).join('')}
        <path d="M47.5 118 L39 266 M54.5 118 L63 266" stroke="${GOLD}" stroke-width=".7" opacity=".7"/></g>
      <path d="M52 57 Q58 61 61.5 70" stroke="${GOLD}" stroke-width=".8" fill="none"/>
      ${front}${bouquet}</g>
      <g transform="translate(51 46) scale(1.2) translate(-51 -46)"><path d="M47.6 40h7v13q-3.5 2-7 0z" fill="${SK2}"/>
      <g ${F}><path d="M46 49 Q51 53.5 56 49 L56.4 57 Q51 60 45.6 57Z" fill="${A2}"/><path d="M46 49 Q51 53.5 56 49" stroke="${GOLD}" stroke-width=".8" fill="none"/></g>
      <g ${F}>${face(51.5, 29, 1)}</g>
      <g ${F}><path d="M42.6 30 C40 15 50 11.6 54 11.8 C60 12 63 17 61.4 26 C59 20 55 18.6 51 19 C47 19.6 44 23 42.6 30Z" fill="${HR}"/>
        <path d="M46 16 Q52 13 58 16" stroke="#5a443c" stroke-width=".8" fill="none"/></g>
      <g ${F}><ellipse cx="43.5" cy="17.5" rx="6.4" ry="5.6" fill="${HR}"/><path d="M39.5 15.6 q4 -3 8 0" stroke="#5a443c" stroke-width=".8" fill="none"/></g>
      ${rose(47.5, 13.4, 2.2, R1)}${rose(43.2, 12.6, 1.7, R3)}</g>
    </svg>`;
  }

  /* ---------- góc mái đình cong: ngói ống, đầu đao, xà gỗ – nhiều lớp giấy ---------- */
  function roof(c, o = {}) {
    // o.h: chiều cao khung (đơn vị viewBox, rộng 240) để cột chạm đất; o.post === false: chỉ có mái
    const g = id('rf'), F = `filter="url(#${g}p)"`, H = o.post === false ? 104 : Math.max(150, o.h || 150), dk = bxMix(c.r2, '#000000', .2);
    const post = x => `<rect x="${x}" y="100" width="14" height="${H - 112}" fill="url(#${g}c)"/>
      <path d="M${x - 5} 100 h24 l-3 6 h-18z" fill="${c.r2}"/><rect x="${x - 2}" y="106" width="18" height="4" fill="${bxMix(c.r, '#ffffff', .18)}"/>
      <rect x="${x - 6}" y="${H - 12}" width="26" height="5" rx="1" fill="#e9dcc8"/><path d="M${x - 8} ${H - 7} h30 l2 7 h-34z" fill="#d8c7ae"/>`;
    const frieze = (x0, x1) => { const n = Math.max(1, Math.round((x1 - x0) / 13)), w = (x1 - x0) / n;
      return `<rect x="${x0}" y="110" width="${x1 - x0}" height="16" fill="#fffaf1"/><path d="M${x0} 110 h${x1 - x0} M${x0} 126 h${x1 - x0}" stroke="${c.r2}" stroke-width="2.4"/>
      ${[...Array(n)].map((_, k) => `<path d="M${x0 + k * w + 2} 113 h${w - 4} v10 h-${w - 4}z M${x0 + k * w + w / 2} 113 v10 M${x0 + k * w + 2} 118 h${w - 4}" fill="none" stroke="${c.r}" stroke-width="1.1"/>`).join('')}`; };
    const rail = (x0, x1) => { const y = H - 46; return `<path d="M${x0} ${y} h${x1 - x0} M${x0} ${y + 30} h${x1 - x0}" stroke="${c.r2}" stroke-width="3.4"/>
      ${[...Array(Math.floor((x1 - x0) / 9))].map((_, k) => `<rect x="${x0 + 4 + k * 9}" y="${y + 3}" width="3.2" height="25" rx="1.4" fill="${c.r}"/>`).join('')}`; };
    return `<svg viewBox="0 0 240 ${H}" class="da-roof ${o.cls || ''}"${o.flip ? ' style="transform:scaleX(-1)"' : ''} overflow="visible">
      <defs>${paper(g + 'p')}<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf1"/><stop offset="1" stop-color="#e6d4bb"/></linearGradient>
        <linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bxMix(c.r, '#ffffff', .15)}"/><stop offset="1" stop-color="${c.r2}"/></linearGradient>
        <linearGradient id="${g}t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9c3a5"/><stop offset=".5" stop-color="#fffaf2"/><stop offset="1" stop-color="#cdb594"/></linearGradient>
        <linearGradient id="${g}c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.r2}"/><stop offset=".45" stop-color="${bxMix(c.r, '#ffffff', .15)}"/><stop offset="1" stop-color="${c.r2}"/></linearGradient></defs>
      ${o.post === false ? '' : `<g ${F}>${H > 220 ? rail(36, 122) : ''}${frieze(0, 22)}${frieze(36, 122)}${post(22)}${post(122)}</g>`}
      <g ${F}><path d="M0 66 L150 66 Q186 64 214 32 Q222 22 232 24 Q226 28 222 36 Q206 74 162 88 L0 88Z" fill="url(#${g}b)"/></g>
      <g ${F}><path d="M0 40 L156 40 Q190 38 220 10 Q226 4 232 8 Q228 14 224 18 Q200 58 156 68 L0 68Z" fill="url(#${g})"/></g>
      ${[...Array(14)].map((_, i) => `<rect x="${i * 11.4 + 1}" y="42" width="7.6" height="25" rx="3.8" fill="url(#${g}t)"/><circle cx="${i * 11.4 + 4.8}" cy="66" r="3.4" fill="${c.r}" opacity=".9"/>`).join('')}
      ${[...Array(5)].map((_, i) => `<path d="M${162 + i * 11} ${40 - i * 5.6} l${3 + i} ${24 - i * 3}" stroke="#d9c3a5" stroke-width="6" stroke-linecap="round"/>`).join('')}
      <g ${F}><path d="M0 34 h158 Q192 32 220 6 l6 5 Q196 42 158 44 H0Z" fill="url(#${g}c)"/></g>
      <g ${F}><path d="M216 10 q6 -16 20 -12 q-8 3 -8 10 q6 -4 10 0 q-8 2 -10 8z" fill="${c.r}"/></g>
      <g ${F}><path d="M0 88 h172 v7 H0z" fill="${c.r2}"/><path d="M0 95 h160 v5 H0z" fill="${dk}"/>${[30, 70, 110, 150].map(x => `<circle cx="${x}" cy="91.5" r="1.6" fill="${GOLD}"/>`).join('')}</g>
    </svg>`;
  }
  /* ---------- cửa sổ gỗ chạm hoa văn ---------- */
  function lattice(c, o = {}) {
    const col = o.col || c.r;
    return `<svg viewBox="0 0 80 110" class="da-lat ${o.cls || ''}" fill="none" stroke="${col}" stroke-width="2.4">
      <rect x="3" y="3" width="74" height="104" fill="${WH}" stroke-width="5"/>
      <rect x="14" y="14" width="52" height="82"/><path d="M14 55h52M40 14v82"/>
      <path d="M22 22h12v12H22zM46 22h12v12H46zM22 76h12v12H22zM46 76h12v12H46z"/>
      <path d="M28 40v8h8M52 40v8h-8M28 70v-8h8M52 70v-8h-8"/>
      <rect x="32" y="47" width="16" height="16" stroke-width="2"/>
    </svg>`;
  }

  /* ---------- đôn đỏ (hình trống, có khối) ---------- */
  const stool = c => { const g = id('st'); return `<svg viewBox="0 0 70 64" class="da-stool" overflow="visible"><defs>${paper(g + 'p')}${hgrad(g, bxMix(c.r, '#ffffff', .2), c.r, c.r2)}</defs>
    <ellipse cx="35" cy="60" rx="30" ry="4" fill="#5a1a1a" opacity=".18"/>
    <g filter="url(#${g}p)"><path d="M8 18 Q4 38 12 58 H58 Q66 38 62 18Z" fill="url(#${g})"/><path d="M12 58 Q35 63 58 58" stroke="${c.r2}" stroke-width="2" fill="none"/>
      <path d="M14 30 Q35 36 56 30 M13 46 Q35 52 57 46" stroke="${GOLD}" stroke-width="1.2" fill="none"/>${[20, 35, 50].map(x => `<circle cx="${x}" cy="${x === 35 ? 41 : 39}" r="3" fill="none" stroke="${GOLD}" stroke-width="1"/>`).join('')}</g>
    <g filter="url(#${g}p)"><ellipse cx="35" cy="17" rx="28" ry="8" fill="${bxMix(c.r, '#ffffff', .12)}"/><ellipse cx="35" cy="16" rx="22" ry="5.2" fill="none" stroke="${bxMix(c.r, '#ffffff', .4)}" stroke-width="1"/></g></svg>`; };

  /* ---------- bệ sân khấu (mặt trên + mặt trước có khối) ---------- */
  const stage = c => { const g = id('sg'); return `<svg viewBox="0 0 320 56" class="da-stage" preserveAspectRatio="none" overflow="visible"><defs>${paper(g + 'p')}
    <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffcf6"/><stop offset="1" stop-color="#f1e6d6"/></linearGradient><linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eadccb"/><stop offset="1" stop-color="#d8c6ae"/></linearGradient></defs>
    <g filter="url(#${g}p)"><path d="M22 0 H298 L320 24 H0Z" fill="url(#${g})"/><path d="M0 24 H320 V52 H0Z" fill="url(#${g}b)"/></g>
    <path d="M38 7 H282 L292 18 H28Z" fill="none" stroke="${c.rl}" stroke-width="1.2"/><path d="M40 31h240v14H40z" fill="none" stroke="${c.rl}" stroke-width="1.2"/>
    <path d="M44 38 h6 v-4 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v4" stroke="${c.rl}" fill="none"/></svg>`; };

  /* ---------- đèn lồng chữ Hỷ ---------- */
  const lantern = c => `<svg viewBox="0 0 60 120" class="da-lan"><path d="M30 0v18" stroke="${c.r2}" stroke-width="1.5"/><rect x="21" y="16" width="18" height="6" rx="1.5" fill="${c.r2}"/>
    <path d="M30 20 C4 22 2 74 30 78 C58 74 56 22 30 20Z" fill="${c.r}"/><path d="M30 20 C18 24 18 74 30 78 C42 74 42 24 30 20Z" fill="${bxMix(c.r, '#ffffff', .1)}"/>
    ${hy(17, 37, .26, '#f6dba0')}<rect x="21" y="76" width="18" height="6" rx="1.5" fill="${c.r2}"/><path d="M24 82v30M28 82v34M32 82v34M36 82v30" stroke="${c.r}" stroke-width="1.4"/></svg>`;

  /* ---------- cửa gỗ + bậc thềm ---------- */
  const door = c => `<svg viewBox="0 0 70 150" class="da-door"><rect x="0" y="0" width="70" height="150" fill="${c.r2}"/><rect x="8" y="10" width="54" height="140" fill="${c.r}"/>
    <path d="M35 10v140" stroke="${c.r2}" stroke-width="1.5"/><rect x="14" y="20" width="16" height="40" fill="none" stroke="${c.r2}"/><rect x="40" y="20" width="16" height="40" fill="none" stroke="${c.r2}"/>
    <circle cx="30" cy="90" r="2.4" fill="#e9c77d"/><circle cx="40" cy="90" r="2.4" fill="#e9c77d"/></svg>`;
  const stairs = (c, w = 400) => `<svg viewBox="0 0 ${w} 90" class="da-stairs" preserveAspectRatio="none"><path d="M0 70 H${w * .25} V52 H${w * .38} V34 H${w * .5} V16 H${w} V26 H${w * .52} V44 H${w * .4} V62 H${w * .27} V80 H0Z" fill="${c.r}"/>
    <path d="M0 80 H${w * .27} V90 H0Z" fill="${c.r2}"/></svg>`;

  /* ---------- làng quê: đình, thuỷ đình, cầu, cau ---------- */
  function village(c) {
    const R = c.r, D = c.r2, L = '#fffaf2', S = '#eadfce', M = bxMix(c.r, '#ffffff', .55), g = id('vl'), F = `filter="url(#${g}p)"`;
    // cây cau: thân có đốt, tán lá cong
    const cau = (x, h, k = 1) => { const t = 124 - h;
      return `<g transform="translate(${x} 0)" ${F}><path d="M-1.4 124 Q${2 * k} ${124 - h / 2} 0 ${t} h2.6 Q${2 * k + 2.4} ${124 - h / 2} 1.4 124Z" fill="${D}"/>
      ${[...Array(Math.floor(h / 7))].map((_, n) => `<path d="M-1 ${124 - n * 7 - 4} h3" stroke="${M}" stroke-width=".8"/>`).join('')}
      ${[-150, -118, -86, -60, -30, -4, 22].map((a, n) => { const r = a * Math.PI / 180, L1 = 17 + (n % 2) * 3, ex = Math.cos(r) * L1, ey = Math.sin(r) * L1 * .62 + 6;
        return `<path d="M1 ${t} Q${ex * .5 + 1} ${t + ey * .3 - 7} ${ex + 1} ${t + ey} Q${ex * .45 + 1} ${t + ey * .45 - 1} 1 ${t + 2}Z" fill="${n % 2 ? R : bxMix(R, '#000000', .12)}"/>`; }).join('')}
      <circle cx="1" cy="${t + 3}" r="2.2" fill="${D}"/></g>`; };
    // cây đa: tán tròn nhiều lớp
    const da = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" ${F}><path d="M-4 40 Q-2 22 -6 12 L4 12 Q2 24 5 40Z" fill="${D}"/><path d="M-2 22 q-8 -4 -12 -2 M1 20 q8 -5 13 -3" stroke="${D}" stroke-width="2" fill="none"/>
      <circle cx="-14" cy="0" r="14" fill="${bxMix(R, '#000000', .1)}"/><circle cx="14" cy="-2" r="15" fill="${bxMix(R, '#000000', .1)}"/><circle cx="0" cy="-12" r="17" fill="${R}"/>
      <circle cx="-8" cy="-6" r="10" fill="${bxMix(R, '#ffffff', .1)}"/><circle cx="9" cy="-14" r="8" fill="${bxMix(R, '#ffffff', .16)}"/>
      ${[[-16, 4], [-4, -2], [12, 4], [4, -20], [-10, -16], [18, -8]].map(([a, b]) => `<path d="M${a} ${b} q3 -3 6 0" stroke="${M}" stroke-width="1" fill="none"/>`).join('')}</g>`;
    // nhà mái cong có đầu đao
    const house = (x, w, h, rh) => { const y = 124 - h;
      return `<g transform="translate(${x} 0)" ${F}><rect x="2" y="${y + 3}" width="${w - 4}" height="${h - 3}" fill="${L}"/>
      <path d="M-8 ${y + 4} Q-12 ${y - 2} -14 ${y - 6} Q-6 ${y - 2} 0 ${y - rh} H${w} Q${w + 6} ${y - 2} ${w + 14} ${y - 6} Q${w + 12} ${y - 2} ${w + 8} ${y + 4} Q${w / 2} ${y - 1} -8 ${y + 4}Z" fill="${R}"/>
      <path d="M2 ${y - rh + 3} H${w - 2}" stroke="${D}" stroke-width="2.2"/>${[...Array(Math.floor(w / 6))].map((_, n) => `<path d="M${5 + n * 6} ${y - rh + 5} v${rh - 4}" stroke="${D}" stroke-width=".7" opacity=".55"/>`).join('')}
      <rect x="${w / 2 - 6}" y="${y + 10}" width="12" height="${h - 10}" fill="${D}"/><path d="M${w / 2} ${y + 10} v${h - 10}" stroke="${M}" stroke-width=".6"/>
      ${[8, w - 18].map(xx => `<rect x="${xx}" y="${y + 11}" width="10" height="9" fill="${S}" stroke="${D}" stroke-width=".8"/><path d="M${xx + 5} ${y + 11} v9 M${xx} ${y + 15.5} h10" stroke="${D}" stroke-width=".6"/>`).join('')}
      <rect x="-3" y="121" width="${w + 6}" height="4" fill="${S}"/></g>`; };
    const tier = (y, w, h) => `<path d="M${-w / 2 - 8} ${y + 2} Q${-w / 2 - 12} ${y - 4} ${-w / 2 - 14} ${y - 9} Q${-w / 2 - 4} ${y - 5} ${-w / 2 + 2} ${y - h} H${w / 2 - 2} Q${w / 2 + 4} ${y - 5} ${w / 2 + 14} ${y - 9} Q${w / 2 + 12} ${y - 4} ${w / 2 + 8} ${y + 2} Q0 ${y - 3} ${-w / 2 - 8} ${y + 2}Z" fill="${R}"/><path d="M${-w / 2 + 3} ${y - h + 2.4} H${w / 2 - 3}" stroke="${D}" stroke-width="2"/>`;
    return `<svg viewBox="0 0 400 150" class="da-vil"><defs>${paper(g + 'p')}</defs>
      <path d="M0 112 Q60 92 120 106 T250 100 T400 106 V124 H0Z" fill="${bxMix(c.r, '#ffffff', .86)}"/>
      ${da(34, 84, 1)}${cau(78, 70, 1)}${cau(92, 54, -1)}
      ${house(104, 56, 30, 16)}
      <g transform="translate(200 0)" ${F}><rect x="-24" y="84" width="48" height="40" fill="${L}"/>
        ${[-20, -8, 4, 16].map(xx => `<rect x="${xx}" y="86" width="4.4" height="38" fill="${R}"/>`).join('')}<rect x="-24" y="86" width="48" height="3" fill="${D}"/>
        ${tier(88, 56, 14)}${tier(68, 40, 12)}<rect x="-14" y="66" width="28" height="7" fill="${L}"/>${[-11, -5, 1, 7].map(xx => `<rect x="${xx}" y="67" width="4" height="5" fill="none" stroke="${D}" stroke-width=".7"/>`).join('')}
        <path d="M-8 54 Q0 50 8 54" stroke="${D}" stroke-width="2" fill="none"/><circle cy="49" r="3.4" fill="${R}"/><circle cy="49" r="1.4" fill="${GOLD}"/>
        <rect x="-30" y="121" width="60" height="4" fill="${S}"/><path d="M-34 125 h68 l3 3 h-74z" fill="${S}"/></g>
      ${house(262, 62, 32, 17)}${cau(340, 76, 1)}${cau(354, 60, -1)}${da(380, 88, .9)}
      <path d="M0 124 H400 V150 H0Z" fill="${L}"/>
      <path d="M140 133 Q200 125 260 133 Q200 141 140 133Z" fill="${M}" opacity=".55"/>
      ${[[168, 133], [186, 131], [222, 132], [238, 135]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="1.8" fill="${R}" opacity=".8"/>`).join('')}<path d="M204 131 q2 -6 4 0 q-2 2 -4 0z" fill="${R}"/>
      <path d="M0 140 C80 136 120 148 200 144 S330 136 400 140 V150 H0Z" fill="${R}"/><path d="M0 138 C80 134 120 146 200 142 S330 134 400 138" stroke="${GOLD}" stroke-width="1" fill="none" opacity=".7"/></svg>`;
  }
  /* ---------- bàn tiệc tròn + bình phong ---------- */
  const table = c => `<svg viewBox="0 0 300 200" class="da-table">
    <g fill="none" stroke="${c.rl}" stroke-width="1.6"><rect x="20" y="10" width="260" height="96" fill="#fffaf2"/><path d="M20 30h260M20 86h260"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${36 + i * 62}" y="40" width="44" height="36"/><path d="M${44 + i * 62} 48h28v20h-28zM${58 + i * 62} 40v8M${58 + i * 62} 68v8"/>`).join('')}<path d="M20 10 v130 M280 10 v130"/></g>
    <ellipse cx="150" cy="120" rx="96" ry="22" fill="${bxMix(c.r, '#ffffff', .12)}"/>
    <path d="M54 120 Q50 160 66 184 Q110 196 150 194 Q190 196 234 184 Q250 160 246 120 Q200 144 150 142 Q100 144 54 120Z" fill="${c.r}"/>
    <path d="M90 140 Q94 166 90 190 M150 143 V194 M210 140 Q206 166 210 190" stroke="${c.r2}" stroke-width="2" opacity=".5" fill="none"/>
    ${[[106, 116], [150, 110], [194, 116], [128, 126], [172, 126]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="4.5" fill="#fff"/><ellipse cx="${x}" cy="${y}" rx="8" ry="2.6" fill="none" stroke="${c.rl}"/>`).join('')}</svg>`;

  /* ---------- tay trong tay ---------- */
  const hands = c => `<svg viewBox="0 0 320 170" class="da-hands">
    <path d="M-10 168 L-10 120 Q60 112 130 100 L144 128 Q70 150 -10 168Z" fill="#fbf7f0"/><path d="M-10 120 Q60 112 130 100" stroke="#e3d6c3" stroke-width="2" fill="none"/>
    <path d="M120 98 l8 -4 16 32 -8 3z" fill="${c.rl}"/>
    <path d="M128 100 Q150 92 172 96 Q186 98 190 104 Q184 108 170 106 L164 110 Q176 116 172 122 Q160 126 140 126Z" fill="${SK}"/>
    <path d="M330 10 L330 70 Q260 84 196 100 L184 70 Q256 40 330 10Z" fill="${c.r}"/><path d="M196 100 L184 70 L176 74 L188 104Z" fill="${c.r2}"/>
    <path d="M184 72 l4 10 m-1 -9 l4 10" stroke="#f4d9a0" stroke-width="1.2"/>
    <path d="M186 102 Q166 104 150 112 Q142 118 148 122 Q160 120 172 114 Q168 124 176 124 Q192 118 194 102Z" fill="${SK2}"/>
    <path d="M152 114 q6 -2 12 -2 M156 120 q6 -3 12 -5" stroke="#cf9c84" stroke-width="1" fill="none"/></svg>`;

  /* ---------- áo dài treo (trang phục) ---------- */
  const gowns = c => `<svg viewBox="0 0 220 190" class="da-gowns">
    <g transform="translate(10 6)"><path d="M50 0 q8 0 8 8" stroke="#888" fill="none" stroke-width="1.5"/><path d="M28 22 Q50 12 72 22 L80 80 L84 178 Q50 186 16 178 L20 80Z" fill="#fbf8f2" stroke="#e7ddd0"/>
      <path d="M28 22 Q16 40 8 96 L18 98 Q24 56 34 40Z M72 22 Q84 40 92 96 L82 98 Q76 56 66 40Z" fill="#f3ede2"/><path d="M44 14 Q50 20 56 14 V22 Q50 25 44 22Z" fill="#efe6d8"/></g>
    <g transform="translate(110 6)"><path d="M50 0 q8 0 8 8" stroke="#888" fill="none" stroke-width="1.5"/><path d="M32 22 Q50 14 68 22 L70 56 Q64 66 66 76 L84 178 Q50 186 16 178 L34 76 Q36 66 30 56Z" fill="${c.r}"/>
      <path d="M32 22 Q22 40 16 96 L25 98 Q30 60 38 42Z M68 22 Q78 40 84 96 L75 98 Q70 60 62 42Z" fill="${c.r2}"/><path d="M52 22 Q62 30 66 40" stroke="${bxMix(c.r, '#ffffff', .4)}" fill="none"/>
      <path d="M44 14 Q50 20 56 14 V22 Q50 25 44 22Z" fill="${c.r2}"/></g></svg>`;

  /* ---------- khung cổng có mái (lời chúc) ---------- */
  const gate = c => `<svg viewBox="0 0 300 300" class="da-gate">
    <path d="M10 70 Q60 66 80 40 H220 Q240 66 290 70 L280 82 H20Z" fill="${c.r}"/><path d="M20 40 Q70 36 90 14 H210 Q230 36 280 40 L270 50 H30Z" fill="#fffaf2" stroke="${c.rl}"/>
    ${[...Array(15)].map((_, i) => `<path d="M${48 + i * 14} 20 V46" stroke="${c.rl}" stroke-width="4" stroke-linecap="round"/>`).join('')}
    <path d="M10 70 q-6 -10 2 -16 M290 70 q6 -10 -2 -16" stroke="${c.r}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="26" y="82" width="248" height="210" fill="${c.r}"/><rect x="40" y="96" width="220" height="182" fill="#fffaf2"/>
    <path d="M26 82 h248 M40 96 h220" stroke="${c.r2}" stroke-width="2"/>
    ${[[30, 100], [30, 200], [262, 100], [262, 200]].map(([x, y]) => `<path d="M${x} ${y} h8 v8 h-4 v-4 M${x} ${y + 40} h8 v-8" stroke="#f3d6a0" fill="none" stroke-width="1.6"/>`).join('')}
    <rect x="16" y="290" width="268" height="10" fill="${c.r2}"/></svg>`;

  /* ---------- phong bì mừng cưới ---------- */
  const envelope = (c, red) => `<svg viewBox="0 0 120 160" class="da-env"><rect width="120" height="160" rx="4" fill="${red ? c.r : '#f8f3ea'}"/>
    <path d="M0 0 L120 0 L120 30 L0 74Z" fill="${red ? c.r2 : '#ede3d4'}" opacity=".7"/>${hy(36, 78, .48, red ? c.r2 : c.r)}</svg>`;

  return { groom, bride, roof, lattice, stool, stage, lantern, door, stairs, village, table, hands, gowns, gate, envelope, hy };
})();
