(function () {
  "use strict";

  const key = "chronicle-rheostat-unlocked";

  function loadUnlocked() {
    try {
      const value = Number.parseInt(localStorage.getItem(key), 10);
      return Number.isFinite(value) ? Math.max(1, Math.min(5, value)) : 1;
    } catch (_) {
      return 1;
    }
  }

  function saveUnlocked(level) {
    try {
      localStorage.setItem(key, String(Math.max(1, Math.min(5, level))));
    } catch (_) {
      // Storage can be unavailable in privacy-restricted contexts.
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Save = { loadUnlocked, saveUnlocked };
})();
