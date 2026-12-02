(function () {
  'use strict';
  if (/\/(?:ap)(?:\/|$)/.test(location.pathname)) return;
  var key = 'yp.theme.v1', listeners = new Set(), preference = null;
  var media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  try { var stored = localStorage.getItem(key); if (stored === 'light' || stored === 'dark') preference = stored; } catch (_) {}
  var theme;
  function apply() {
    theme = preference || (media && media.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    var color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = theme === 'dark' ? '#101822' : '#1da1f2';
    listeners.forEach(function (listener) { listener(); });
  }
  window.YPTheme = Object.freeze({
    get: function () { return theme; },
    subscribe: function (listener) { listeners.add(listener); return function () { listeners.delete(listener); }; },
    set: function (value) {
      if (value !== 'light' && value !== 'dark') return;
      preference = value;
      try { localStorage.setItem(key, value); } catch (_) { /* Current tab still works without storage. */ }
      apply();
    }
  });
  if (media && media.addEventListener) media.addEventListener('change', function () { if (!preference) apply(); });
  window.addEventListener('storage', function (event) {
    if (event.key !== key && event.key !== null) return;
    preference = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
    apply();
  });
  apply();
})();
