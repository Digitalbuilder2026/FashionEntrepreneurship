// Language picker. Classic script in <head>: sets <html lang> before paint, then loads i18n/<lang>.json (same origin).
// First visit: the browser's language if supported, else English. A choice from the menu is remembered on this device.
(function () {
  var KEY = 'stc-lang', LANGS = ['en', 'es', 'it', 'fr', 'pt', 'ru'];
  var dicts = {}, lang = 'en', listeners = [];
  function pick() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (LANGS.indexOf(saved) >= 0) return saved;
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < prefs.length; i++) { var base = String(prefs[i]).slice(0, 2).toLowerCase(); if (LANGS.indexOf(base) >= 0) return base; }
    return 'en';
  }
  function load(l) {
    if (dicts[l]) return Promise.resolve(dicts[l]);
    return fetch('i18n/' + l + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { dicts[l] = d; return d; });
  }
  function t(key, vars) {
    var s = (dicts[lang] && dicts[lang][key]) || (dicts.en && dicts.en[key]) || key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    return s;
  }
  function apply() {
    document.documentElement.lang = lang;
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    var attrs = document.querySelectorAll('[data-i18n-attr]');   // "alt:review.beforeAlt;aria-label:…"
    for (var j = 0; j < attrs.length; j++) attrs[j].getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      var p = pair.split(':'); if (p.length === 2) attrs[j].setAttribute(p[0].trim(), t(p[1].trim()));
    });
    if (document.body && document.body.hasAttribute('data-i18n-title')) document.title = t(document.body.getAttribute('data-i18n-title'));
    var sel = document.getElementById('lang'); if (sel) sel.value = lang;
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) { console.warn(e); } });
  }
  function set(l, remember) {
    if (LANGS.indexOf(l) < 0) l = 'en';
    if (remember) { try { localStorage.setItem(KEY, l); } catch (e) {} }
    return Promise.all([load('en'), l === 'en' ? null : load(l)]).then(function () { lang = l; apply(); }, function (e) {
      console.warn('Language file failed, using English', e); lang = 'en'; return load('en').then(apply);
    });
  }
  lang = pick();
  document.documentElement.lang = lang;
  var domReady = new Promise(function (res) { if (document.readyState !== 'loading') res(); else document.addEventListener('DOMContentLoaded', res); });
  var ready = Promise.all([load('en').catch(function () {}), lang === 'en' ? null : load(lang).catch(function () { lang = 'en'; }), domReady]).then(function () {
    apply();
    var sel = document.getElementById('lang');
    if (sel) sel.addEventListener('change', function () { set(sel.value, true); });
  });
  window.I18N = { t: t, set: set, ready: ready, get lang() { return lang; }, onChange: function (fn) { listeners.push(fn); } };
})();
