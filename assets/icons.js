/* Bộ biểu tượng riêng của trang tạo thiệp – nét 1.8, hai lớp (nền nhạt + nét đậm), dùng currentColor.
   Dùng: IC('ten') trả về chuỗi <svg>; hoặc trong HTML đặt <i data-ic="ten"></i> sẽ tự được thay. */
(function () {
  var F = 'fill="currentColor" fill-opacity=".16" stroke="none"';
  var P = {
    /* bên mời */
    bride: '<path ' + F + ' d="M9 3h6l-1 4.5 4.5 12.5h-13L10 7.5z"/><path d="M9 3h6l-1 4.5 4.5 12.5h-13L10 7.5z"/><path d="M10 7.5h4"/><path d="M12 7.5v3"/>',
    groom: '<path ' + F + ' d="M12 12 4.5 7.5v9zM12 12l7.5-4.5v9z"/><path d="M12 12 4.5 7.5v9zM12 12l7.5-4.5v9z"/><circle cx="12" cy="12" r="2" fill="currentColor" fill-opacity=".35"/>',
    joint: '<circle ' + F + ' cx="9" cy="14.5" r="5.5"/><circle cx="9" cy="14.5" r="5.5"/><circle cx="15" cy="14.5" r="5.5"/><path d="m15 3.5 1.6 2.2L15 8l-1.6-2.3z" fill="currentColor" fill-opacity=".35"/>',
    baohy: '<path ' + F + ' d="m4 20 4.2-11.5 7.3 7.3z"/><path d="m4 20 4.2-11.5 7.3 7.3z"/><path d="M14 3.5v2.5M19 9h2.5M17.2 6.8l1.8-1.8M12.5 8.5c1-1.2 1-2.8 0-4M15.5 11.5c1.2-1 2.8-1 4 0"/>',
    /* kiểu mở thiệp */
    sparkle: '<path ' + F + ' d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="m18.5 15.5.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/>',
    cinema: '<rect ' + F + ' x="3" y="4.5" width="18" height="15" rx="2.5"/><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7.5 4.5v15M16.5 4.5v15M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21"/>',
    envelope: '<rect ' + F + ' x="3" y="5.5" width="18" height="13" rx="2.5"/><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/>',
    curtain: '<path ' + F + ' d="M4 4h16v16h-3.5C17 14 15 8.5 12 4 9 8.5 7 14 7.5 20H4z"/><path d="M3 4h18M4.5 4v16h3c-.5-6 1.5-11.5 4.5-16M19.5 4v16h-3c.5-6-1.5-11.5-4.5-16"/>',
    doors: '<rect ' + F + ' x="4.5" y="3" width="15" height="18" rx="1.5"/><rect x="4.5" y="3" width="15" height="18" rx="1.5"/><path d="M12 3v18M10 12.5h.01M14 12.5h.01"/>',
    card: '<path ' + F + ' d="M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v14"/>',
    seal: '<path ' + F + ' d="M12 3.5c2 0 2.6 1.3 4.2 1.9 1.6.6 3 .2 3.6 1.8.6 1.6-.4 2.6-.4 4.3s1 2.7.4 4.3c-.6 1.6-2 1.2-3.6 1.8-1.6.6-2.2 1.9-4.2 1.9s-2.6-1.3-4.2-1.9c-1.6-.6-3-.2-3.6-1.8-.6-1.6.4-2.6.4-4.3s-1-2.7-.4-4.3c.6-1.6 2-1.2 3.6-1.8C9.4 4.8 10 3.5 12 3.5z"/><path d="M12 3.5c2 0 2.6 1.3 4.2 1.9 1.6.6 3 .2 3.6 1.8.6 1.6-.4 2.6-.4 4.3s1 2.7.4 4.3c-.6 1.6-2 1.2-3.6 1.8-1.6.6-2.2 1.9-4.2 1.9s-2.6-1.3-4.2-1.9c-1.6-.6-3-.2-3.6-1.8-.6-1.6.4-2.6.4-4.3s-1-2.7-.4-4.3c.6-1.6 2-1.2 3.6-1.8C9.4 4.8 10 3.5 12 3.5z"/><circle cx="12" cy="12" r="3.6"/>',
    film: '<path ' + F + ' d="M3 9.5h18V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 9.5h18V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 9.5 4.4 4.6l15.4-.1L21 9.5M8.6 4.5 7 9.5M13.6 4.5 12 9.5M18.6 4.5 17 9.5"/>',
    panels: '<rect ' + F + ' x="9.5" y="4" width="5" height="16" rx="1.2"/><rect x="3" y="4" width="5" height="16" rx="1.2"/><rect x="9.5" y="4" width="5" height="16" rx="1.2"/><rect x="16" y="4" width="5" height="16" rx="1.2"/>',
    /* tiêu đề, thẻ */
    flame: '<path ' + F + ' d="M12 3c.8 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2.2 1.1-3.4 2.2-4.4.1 1.8 1 2.9 2.1 3.2-.4-2.9-.6-5.4.2-8.3z"/><path d="M12 3c.8 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2.2 1.1-3.4 2.2-4.4.1 1.8 1 2.9 2.1 3.2-.4-2.9-.6-5.4.2-8.3z"/>',
    coffee: '<path ' + F + ' d="M4.5 9.5h11V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M4.5 9.5h11V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM15.5 11h1.3a2.6 2.6 0 0 1 0 5.2h-1.6M8 3.5c-.8 1 .8 2-.1 3M11.5 3.5c-.8 1 .8 2-.1 3"/>',
    palette: '<path ' + F + ' d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.1.1-2.3 1.3-2.3H17a3.5 3.5 0 0 0 3.5-3.5c0-5.1-3.8-9.3-8.5-9.3z"/><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.1.1-2.3 1.3-2.3H17a3.5 3.5 0 0 0 3.5-3.5c0-5.1-3.8-9.3-8.5-9.3z"/><circle cx="7.8" cy="11" r="1" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1" fill="currentColor"/><circle cx="15" cy="8" r="1" fill="currentColor"/>',
    mailheart: '<rect ' + F + ' x="3" y="5.5" width="18" height="13" rx="2.5"/><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M12 15.5s-3-1.8-3-3.6a1.5 1.5 0 0 1 3-.4 1.5 1.5 0 0 1 3 .4c0 1.8-3 3.6-3 3.6z" fill="currentColor" fill-opacity=".35"/>',
    pin: '<path ' + F + ' d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    key: '<circle ' + F + ' cx="8" cy="15.5" r="4.5"/><circle cx="8" cy="15.5" r="4.5"/><path d="m11.3 12.3 8.7-8.8M16.5 7l2.3 2.3M14.3 9.2l2 2"/>',
    check: '<circle ' + F + ' cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16.2 9.5"/>',
    scissors: '<circle cx="6.5" cy="6.5" r="2.8"/><circle cx="6.5" cy="17.5" r="2.8"/><path d="M8.7 8.3 20 18.5M8.7 15.7 20 5.5"/>',
    book: '<path ' + F + ' d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5v-15A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5 1.5 1.5 0 0 0 6.5 21H19v-3M9 7.5h6"/>',
    library: '<rect ' + F + ' x="4" y="4" width="4" height="16" rx="1"/><rect x="4" y="4" width="4" height="16" rx="1"/><rect x="10" y="4" width="4" height="16" rx="1"/><path d="m15.6 5.3 3.4-.9 3 14.6-3.4.9z"/>',
    music: '<path d="M9 18.5V6.2l10-2.2v11.8"/><circle ' + F + ' cx="6.5" cy="18.5" r="2.6"/><circle cx="6.5" cy="18.5" r="2.6"/><circle cx="16.5" cy="15.8" r="2.6"/>',
    play: '<path ' + F + ' d="M8 5.5v13l10.5-6.5z"/><path d="M8 5.5v13l10.5-6.5z"/>',
    printer: '<path d="M7 8V3.5h10V8"/><rect ' + F + ' x="3.5" y="8" width="17" height="8.5" rx="2"/><rect x="3.5" y="8" width="17" height="8.5" rx="2"/><path d="M7 14h10v6.5H7z"/>'
  };
  function IC(n, cls) {
    var b = P[n]; if (!b) return '';
    return '<svg class="tic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + b + '</svg>';
  }
  function fill(root) {
    (root || document).querySelectorAll('i[data-ic]').forEach(function (el) {
      var s = IC(el.getAttribute('data-ic'), el.className); if (s) el.outerHTML = s;
    });
  }
  window.IC = IC; window.ICfill = fill;
  fill();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { fill(); });
})();
