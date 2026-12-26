/* home background layer + build gate (bg v4) */
(function () {
  var BUILD = '2026-12-27-1';
  var IMG = window.HBGI || 'home-bg.png';
  var css = [
    'html.hbg{background:#0F1512!important}',
    'html.hbg::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:#0F1512 url("' + IMG + '") center center/cover no-repeat}',
    'html.hbg body{background:transparent!important}',
    'html.hbg header{background:#0f1512d9!important}',
    'html.hbg main{background:transparent!important}',
    '#drawer.dw{background:#0b1225 url("' + IMG + '") center center/cover no-repeat!important}'
  ].join('\n');
  function inject() {
    if (document.getElementById('hbgcss')) return;
    var st = document.createElement('style');
    st.id = 'hbgcss'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }
  function stt() {
    try { if (typeof S !== 'undefined' && S) return S; } catch (e) {}
    return window.S || {};
  }
  function want() {
    try {
      var St = stt();
      var P = (St.path && typeof St.path === 'object') ? St.path : {};
      return St.tab === 'path' && !P.homeFull;
    } catch (e) { return false; }
  }
  function sync() {
    try {
      var on = !!want();
      document.body.classList.toggle('hbg', on);
      document.documentElement.classList.toggle('hbg', on);
    } catch (e) {}
  }
  inject();
  var _r = window.render;
  if (typeof _r === 'function') {
    window.render = function () {
      var out = _r.apply(this, arguments);
      inject(); sync();
      return out;
    };
  }
  var _v = window.vPath;
  if (typeof _v === 'function') {
    window.vPath = function () {
      sync();
      var out = _v.apply(this, arguments);
      sync();
      return out;
    };
  }
  function boot() {
    try {
      if (typeof S === 'undefined' || !S) return;
      var seen = null;
      try { seen = sessionStorage.getItem('hb_build'); } catch (e) {}
      if (seen !== BUILD) {
        S.path = (S.path && typeof S.path === 'object') ? S.path : {};
        S.path.homeFull = false;
        S.tab = 'path';
        try { save(); } catch (e) {}
        try { sessionStorage.setItem('hb_build', BUILD); } catch (e) {}
        try { render(); } catch (e) {}
        try { window.scrollTo(0, 0); } catch (e) {}
      }
    } catch (e) {}
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);
  window.addEventListener('pageshow', function () { setTimeout(boot, 0); });
  setTimeout(sync, 0);
  setTimeout(sync, 600);
})();
