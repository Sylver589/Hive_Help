/* Desktop preview controls: keep a real phone aspect ratio by default,
   with an optional expanded presentation mode for easier screen sharing. */
(() => {
  const desktopQuery = '(min-width: 768px) and (pointer: fine), (min-width: 1025px)';
  const desktop = matchMedia(desktopQuery);
  const KEY = 'hive-preview-mode';

  function getMode() {
    return localStorage.getItem(KEY) || 'phone';
  }

  function fitPhone() {
    const expanded = document.body.classList.contains('preview-expanded');
    const scale = desktop.matches && !expanded
      ? Math.min(1, Math.max(0.1, (innerHeight - 32) / 856), Math.max(0.1, (innerWidth - 32) / 402))
      : 1;
    document.documentElement.style.setProperty('--phone-scale', String(scale));
  }

  function syncToggle() {
    const btn = document.getElementById('preview-toggle');
    const state = document.getElementById('preview-toggle-state');
    if (!btn || !state) return;
    const expanded = document.body.classList.contains('preview-expanded');
    btn.setAttribute('aria-pressed', expanded ? 'true' : 'false');
    state.textContent = expanded ? 'Presentation view' : 'Phone frame';
  }

  function applyMode(mode) {
    const expanded = desktop.matches && mode === 'expanded';
    document.body.classList.toggle('preview-expanded', expanded);
    document.body.classList.toggle('preview-phone', !expanded);
    syncToggle();
    fitPhone();
  }

  function toggleMode() {
    const next = document.body.classList.contains('preview-expanded') ? 'phone' : 'expanded';
    localStorage.setItem(KEY, next);
    applyMode(next);
  }

  function init() {
    applyMode(getMode());
    document.getElementById('preview-toggle')?.addEventListener('click', toggleMode);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  addEventListener('resize', fitPhone, { passive: true });
  desktop.addEventListener('change', () => applyMode(getMode()));
})();
