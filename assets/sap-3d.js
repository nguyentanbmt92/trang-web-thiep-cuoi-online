/* Con dấu sáp 3D (vẽ bằng ánh sáng SVG – mép sạch, chữ cái đầu dập nổi, đổi màu được) */
// con dấu sáp 3D: bản đồ độ cao (xám) -> chiếu sáng SVG
function waxSeal(txt, c, id) {
  id = id || ('w' + Math.random().toString(36).slice(2, 7));
  const P = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r = 90 + 4.5 * Math.sin(3 * a + .6) + 2.6 * Math.sin(7 * a + 1.3) + 1.6 * Math.sin(13 * a + 2.1) + 1.1 * Math.sin(23 * a);
    P.push((100 + r * Math.cos(a)).toFixed(1) + ',' + (100 + r * Math.sin(a)).toFixed(1)); }
  const blob = `M${P.join('L')}Z`;
  const dots = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2; return `<circle cx="${(100 + 58 * Math.cos(a)).toFixed(1)}" cy="${(100 + 58 * Math.sin(a)).toFixed(1)}" r="1.6"/>`; }).join('');
  return `<svg class="wax3d" viewBox="0 0 200 200" aria-hidden="true"><defs>
  <filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="nz"/><feColorMatrix in="nz" type="luminanceToAlpha" result="nza"/><feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="hm1"/><feComposite in="nza" in2="hm1" operator="arithmetic" k1="0" k2=".06" k3="1" k4="-.02" result="hm0"/>
    <feGaussianBlur in="hm0" stdDeviation="1.6" result="hm"/>
    <feDiffuseLighting in="hm" surfaceScale="8" diffuseConstant="1.2" lighting-color="#fff" result="df"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
    <feSpecularLighting in="hm" surfaceScale="8" specularConstant="1.25" specularExponent="30" lighting-color="#fff" result="sp"><feDistantLight azimuth="235" elevation="40"/></feSpecularLighting>
    <feFlood flood-color="${c}" result="col"/>
    <feBlend in="col" in2="df" mode="multiply" result="lit"/>
    <feComposite in="sp" in2="lit" operator="arithmetic" k1="0" k2=".55" k3="1" k4="0" result="shine"/>
    <feComposite in="shine" in2="SourceAlpha" operator="in"/>
  </filter><radialGradient id="${id}g"><stop offset=".70" stop-color="#a8a8a8"/><stop offset=".86" stop-color="#7c7c7c"/><stop offset="1" stop-color="#262626"/></radialGradient></defs>
  <g filter="url(#${id})">
    <path d="${blob}" fill="url(#${id}g)"/>
    <circle cx="100" cy="100" r="70" fill="none" stroke="#d0d0d0" stroke-width="10"/>
    <circle cx="100" cy="100" r="65" fill="#4a4a4a"/>
    <g fill="#9a9a9a">${dots}</g>
    <circle cx="100" cy="100" r="50" fill="none" stroke="#8a8a8a" stroke-width="1.6"/>
    <text x="100" y="100" dy=".35em" text-anchor="middle" font-family="'Cormorant Garamond','Playfair Display',Georgia,serif" font-size="46" font-weight="600" fill="#cfcfcf" letter-spacing="1">${txt}</text>
  </g></svg>`;
}

const WAX_GOLD = '#b8893c', WAX_RED = '#9b1b24';
function upgradeWax(root) {
  (root || document).querySelectorAll('.wax:not([data-w])').forEach(el => {
    el.dataset.w = 1; let t = el.textContent.replace(/[\s&]+/g, '').trim(); if (!t) t = '♥';
    const fs = t.length > 2 ? 34 : t.length === 1 ? 60 : 46;
    el.innerHTML = waxSeal(t, el.classList.contains('r') ? WAX_RED : WAX_GOLD).replace('font-size="46"', `font-size="${fs}"`);
  });
}
(() => { let q; const go = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => upgradeWax()); };
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true }); document.addEventListener('DOMContentLoaded', go); })();
