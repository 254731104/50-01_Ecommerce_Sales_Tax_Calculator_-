/* TaxCalc shared runtime: theme, analytics, icons, sharing, brand tokens. */
(function () {
  'use strict';
  var KEY = 'taxcalc-theme';

  function readTheme() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function systemDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', !!dark);
    document.body.classList.toggle('dark', !!dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelectorAll('[id*="dark" i], [id*="theme" i], #darkModeToggle, #darkBtn').forEach(function (b) {
      if (!b || b.dataset.themeBound) return;
      b.dataset.themeBound = '1';
      b.innerHTML = dark ? '\u2600\uFE0F' : '\uD83C\uDF19';
      b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }
  var stored = readTheme();
  applyTheme(stored ? stored === 'dark' : systemDark());

  window.toggleDark = function () {
    var dark = !document.documentElement.classList.contains('dark');
    try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch (e) {}
    applyTheme(dark);
  };
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[id*="dark" i], [id*="theme" i]');
    if (t && !t.dataset.themeClick) { t.dataset.themeClick = '1'; ev.preventDefault(); window.toggleDark(); }
  });
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!readTheme()) applyTheme(e.matches);
    });
  }

  /* Brand token: Calm Blue #4A90D9 across every page. */
  var style = document.createElement('style');
  style.textContent = ':root{--tc-brand:#4A90D9;--tc-brand-dark:#2f6fb0}' +
    '.text-indigo-600,.text-indigo-400,.text-brand-600,.text-brand-400,.text-blue-600,' +
    '.hover\\:text-indigo-500:hover,.hover\\:text-indigo-600:hover{color:#4A90D9!important}' +
    '.bg-indigo-600,.bg-brand-600,.bg-blue-600,.bg-indigo-500,.bg-brand-500{background-color:#4A90D9!important}' +
    '.bg-indigo-50,.bg-brand-50{background-color:#eaf3fb!important}' +
    '.dark .bg-indigo-900\\/40,.dark .bg-brand-900\\/40{background-color:rgba(74,144,217,.18)!important}' +
    '.hero-grad{background:linear-gradient(135deg,#4A90D9 0%,#2f6fb0 100%)!important}' +
    'html,body{max-width:100%;overflow-x:hidden}' +
    '.grid>*,.flex>*{min-width:0}' +
    'input,select,textarea,img{max-width:100%}' +
    '.lg\\:hidden::-webkit-scrollbar{display:none}' +
    'a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #4A90D9;outline-offset:2px}';
  document.head.appendChild(style);

  /* GA4 — loaded once, only in browser contexts. */
  if (!window.__tcGaLoaded) {
    window.__tcGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-QMYH6CFRKN', { anonymize_ip: true });
    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-QMYH6CFRKN';
    document.head.appendChild(ga);
  }

  function initIcons() {
    if (window.lucide && window.lucide.createIcons) {
      try { window.lucide.createIcons(); } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initIcons);
  else initIcons();

  /* Sharing: bind every share block, drop duplicates. */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return Promise.resolve();
  }
  function initShare() {
    var blocks = Array.prototype.slice.call(document.querySelectorAll('#share-block'));
    blocks.slice(1).forEach(function (b) { b.style.display = 'none'; });
    blocks.forEach(function (block) {
      var u = encodeURIComponent(location.href), t = encodeURIComponent(document.title);
      var tw = block.querySelector('#sb-tw'), fb = block.querySelector('#sb-fb'),
          dc = block.querySelector('#sb-dc'), cp = block.querySelector('#sb-cp');
      if (tw) tw.href = 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t;
      if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + u;
      if (dc) dc.href = 'https://discord.com/channels/@me?text=' + t + '%20' + u;
      if (cp && !cp.dataset.bound) {
        cp.dataset.bound = '1';
        cp.addEventListener('click', function () {
          copyText(location.href).then(function () {
            var old = cp.textContent; cp.textContent = 'Copied!';
            setTimeout(function () { cp.textContent = old; }, 1600);
          });
        });
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShare);
  else initShare();
})();
