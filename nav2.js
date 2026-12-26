'use strict';
// درج الأقسام: بيستبدل الشريط السفلي من غير ما نلمس app.js
(function () {
  window.nav = function () {
    const T = (typeof TABS !== 'undefined' ? TABS : []);
    const cur = (T.filter(t => t[0] === S.tab)[0] || T[0] || [0, 'النهاردة'])[1];
    const mb = document.getElementById('hdrMenu');
    if (mb) mb.innerHTML = '<span class="mico">\u2630</span> <span class="hcur">' + cur + '</span>';
    const dr = document.getElementById('drawer');
    if (dr) dr.innerHTML = '<div class="dwh">الأقسام (' + T.length + ')</div>' +
      T.map(([k, n]) => '<button class="dwi' + (S.tab === k ? ' on' : '') + '" data-pnav="' + k + '">' + n + '</button>').join('');
    const tb = document.getElementById('tabs'); if (tb) tb.innerHTML = '';
    document.body.classList.toggle('dwopen', !!ui.drawer);
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest('#hdrMenu')) { ui.drawer = !ui.drawer; render(); return; }
    if (e.target.closest('#scrim')) { ui.drawer = false; render(); return; }
    const it = e.target.closest('[data-pnav]');
    if (it) { S.tab = it.dataset.pnav; ui.drawer = false; ui.msg = ''; save(); render(); window.scrollTo(0, 0); }
  }, true);
})();
