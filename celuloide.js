/* Transición de celuloide entre la página principal y Prensa */
(function () {
  var KEY = 'celuloide', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, de = document.documentElement;
  var st = document.createElement('style');
  st.textContent = '.cel{position:fixed;inset:0;z-index:9999;background:#0d1022;pointer-events:none;display:flex;align-items:center;justify-content:center}' +
    '.cel::before,.cel::after{content:"";position:absolute;top:0;bottom:0;width:46px;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'46\' height=\'56\'%3E%3Crect x=\'14\' y=\'16\' width=\'18\' height=\'24\' rx=\'3\' fill=\'%23eee9df\' fill-opacity=\'.55\'/%3E%3C/svg%3E") repeat-y;border:0 solid rgba(238,233,223,.25)}' +
    '.cel::before{left:0;border-right-width:1px}.cel::after{right:0;border-left-width:1px}' +
    '.cel span{padding:.4rem 1rem;border:1px solid #d98a70;color:#d98a70;font:700 .9rem "Courier Prime","Courier New",monospace;letter-spacing:.14em}';
  de.appendChild(st);
  var el = document.createElement('div'); el.className = 'cel'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<span>00:00:00:00</span>';
  var tcEl = el.firstChild;
  function tc(ms) { var f = Math.floor(ms / 41.67); return [0, 0, f / 24 | 0, f % 24].map(function (n) { return String(n).padStart(2, '0'); }).join(':'); }
  function run(from, to, ms, done) {
    var t0 = performance.now();
    (function tick(n) { tcEl.textContent = tc(n - t0); if (n - t0 < ms) requestAnimationFrame(tick); })(t0);
    var a = el.animate([{ transform: 'translateX(' + from + ')' }, { transform: 'translateX(' + to + ')' }], { duration: ms, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    a.onfinish = done;
  }
  var dir = sessionStorage.getItem(KEY);
  if (dir) {
    sessionStorage.removeItem(KEY);
    if (!reduce) {
      el.style.transform = 'translateX(0)'; de.appendChild(el);
      var go = function () { setTimeout(function () { run('0', dir === 'f' ? '-100%' : '100%', 750, function () { el.remove(); }); }, 120); };
      document.addEventListener('DOMContentLoaded', go);
      setTimeout(function () { if (el.parentNode && !el.getAnimations().length) go(); }, 2500);
    }
  }
  addEventListener('pageshow', function (e) { if (e.persisted) el.remove(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var u = new URL(a.href, location.href);
    if (u.protocol !== location.protocol || u.origin !== location.origin || u.pathname === location.pathname || !/(\.html?|\/)$/.test(u.pathname)) return;
    e.preventDefault();
    if (reduce) { location.href = a.href; return; }
    var f = /menciones/.test(u.pathname);
    sessionStorage.setItem(KEY, f ? 'f' : 'b');
    de.appendChild(el);
    run(f ? '100%' : '-100%', '0', 650, function () { location.href = a.href; });
  }, true);
})();
