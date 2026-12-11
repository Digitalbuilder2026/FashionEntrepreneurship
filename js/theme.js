// Theme picker. Loaded in <head> (classic script, no defer) so the saved theme applies before first paint.
(function () {
  var KEY = 'stc-theme';
  var THEMES = ['default', 'atelier', 'noir', 'techpack', 'moodboard', 'editorial'];
  function apply(t) {
    if (THEMES.indexOf(t) < 1) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  apply(saved);
  document.addEventListener('DOMContentLoaded', function () {
    var select = document.getElementById('theme');
    if (!select) return;
    select.value = THEMES.indexOf(saved) > 0 ? saved : 'default';
    select.addEventListener('change', function () {
      apply(select.value);
      try { localStorage.setItem(KEY, select.value); } catch (e) {}
    });
  });
})();
