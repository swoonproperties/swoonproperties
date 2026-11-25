// ---------- Language switcher: English / 简体中文 / 繁體中文 ----------
// Pages are written in English. When Chinese is chosen, visible text is
// swapped using the dictionaries in js/i18n-zh.js (built from
// i18n/zh-hans.json). Text with no translation stays in English.
(function () {
  var LANGS = [
    { code: 'en', label: 'EN', name: 'English' },
    { code: 'zh-Hans', label: '简', name: '简体中文' },
    { code: 'zh-Hant', label: '繁', name: '繁體中文' }
  ];
  var KEY = 'swoonLang';
  var ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];
  var orig = new WeakMap();   // text node -> original English
  var mine = new WeakMap();   // text node -> value we last wrote
  var lang = 'en';
  var titleOrig = null;

  function pick() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q && LANGS.some(function (l) { return l.code === q; })) return q;
    try { var s = localStorage.getItem(KEY); if (s) return s; } catch (e) {}
    return 'en';
  }

  function T(text) {
    if (lang === 'en' || !text) return null;
    var d = (window.I18N || {})[lang] || {};
    if (Object.prototype.hasOwnProperty.call(d, text)) return d[text];
    var m;
    if ((m = text.match(/^(\d+) yrs$/))) return m[1] + ' ' + (d['yrs'] || 'yrs');
    if ((m = text.match(/^[Pp]hoto (\d+)$/))) return (d['Photo'] || 'Photo') + ' ' + m[1];
    // "Part — Part" or "Part · Part": translate each part
    var seps = [' — ', ' · '];
    for (var i = 0; i < seps.length; i++) {
      if (text.indexOf(seps[i]) > -1) {
        var parts = text.split(seps[i]), hit = false;
        var out = parts.map(function (p) { var t = T(p); if (t) { hit = true; return t; } return p; });
        if (hit) return out.join(seps[i]);
      }
    }
    return null;
  }

  function skip(el) { return !el || el.closest('script,style,svg,[data-i18n-skip]'); }

  function doText(node) {
    if (skip(node.parentElement)) return;
    var cur = node.nodeValue;
    if (mine.has(node) && mine.get(node) !== cur) { orig.delete(node); mine.delete(node); } // changed by page code
    var src = orig.has(node) ? orig.get(node) : cur;
    var key = src.trim();
    if (!key) return;
    var tr = T(key);
    var val = tr ? src.replace(key, tr) : src;
    if (tr && !orig.has(node)) orig.set(node, src);
    if (val !== cur) { node.nodeValue = val; mine.set(node, val); }
    else if (orig.has(node)) mine.set(node, val);
  }

  function doEl(el) {
    if (skip(el)) return;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var store = 'data-i18n-' + a;
      if (!el.hasAttribute(store)) el.setAttribute(store, el.getAttribute(a));
      var src = el.getAttribute(store);
      el.setAttribute(a, T(src.trim()) || src);
    });
    // keep English option values so form emails stay in English
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', el.textContent.trim());
    if (el.hasAttribute('data-lang-only')) el.hidden = lang.indexOf(el.getAttribute('data-lang-only')) !== 0;
  }

  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }

  function doTitle() {
    if (titleOrig === null || (document.title !== titleOrig && document.title !== (T(titleOrig) || titleOrig))) titleOrig = document.title;
    var t = T(titleOrig) || titleOrig;
    if (document.title !== t) document.title = t;
  }

  function apply() {
    document.documentElement.lang = lang === 'en' ? 'en' : lang;
    walk(document.body);
    doTitle();
    var cur = LANGS.filter(function (l) { return l.code === lang; })[0] || LANGS[0];
    document.querySelectorAll('.lang-current').forEach(function (el) { el.textContent = cur.name; });
    document.querySelectorAll('.lang-btn').forEach(function (b) { b.setAttribute('aria-label', 'Language: ' + cur.name); });
    document.querySelectorAll('.lang-menu button').forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on);
    });
  }

  function setLang(code) {
    lang = code;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    var u = new URL(location.href);
    if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
    apply();
  }

  var GLOBE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.8 3.9 6 3.9 9.5S14.6 18.7 12 21.5M12 2.5C9.4 5.3 8.1 8.5 8.1 12s1.3 6.7 3.9 9.5M4.3 6.8h15.4M4.3 17.2h15.4"/></svg>';
  var CHEV = '<svg class="lang-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function switcher(extra) {
    var box = document.createElement('div');
    box.className = 'lang-switch ' + extra;
    box.setAttribute('data-i18n-skip', '');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = GLOBE + '<span class="lang-current"></span>' + CHEV;
    var list = document.createElement('ul');
    list.className = 'lang-menu';
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    LANGS.forEach(function (l) {
      var li = document.createElement('li');
      var opt = document.createElement('button');
      opt.type = 'button';
      opt.dataset.lang = l.code;
      opt.setAttribute('role', 'option');
      opt.setAttribute('lang', l.code);
      opt.textContent = l.name;
      opt.addEventListener('click', function () { close(); setLang(l.code); btn.focus(); });
      li.appendChild(opt);
      list.appendChild(li);
    });
    function open() { list.hidden = false; btn.setAttribute('aria-expanded', 'true'); box.classList.add('is-open'); }
    function close() { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); box.classList.remove('is-open'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); list.hidden ? open() : close(); });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    box.appendChild(btn);
    box.appendChild(list);
    return box;
  }

  function init() {
    var cta = document.querySelector('.nav-cta');
    if (cta) cta.insertBefore(switcher('in-header'), cta.firstChild);
    var nav = document.querySelector('nav.links');
    if (nav) nav.appendChild(switcher('in-menu'));
    lang = pick();
    apply();
    new MutationObserver(function (list) {
      if (lang === 'en') return;
      list.forEach(function (m) {
        if (m.type === 'characterData') doText(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    var t = document.querySelector('title');
    if (t) new MutationObserver(function () { if (lang !== 'en') doTitle(); }).observe(t, { childList: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
