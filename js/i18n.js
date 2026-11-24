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
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
  }

  function setLang(code) {
    lang = code;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    var u = new URL(location.href);
    if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
    apply();
  }

  function switcher(extra) {
    var box = document.createElement('div');
    box.className = 'lang-switch ' + extra;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Language');
    box.setAttribute('data-i18n-skip', '');
    LANGS.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.lang = l.code;
      b.textContent = l.label;
      b.title = l.name;
      b.setAttribute('lang', l.code);
      b.addEventListener('click', function () { setLang(l.code); });
      box.appendChild(b);
    });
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
