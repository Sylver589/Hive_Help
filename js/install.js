/* Installation is optional. Browser installation prompts require HTTPS/localhost. */
(() => {
  let deferred = null;
  const button = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(e => console.warn('Offline setup unavailable:', e)));
  }
  if (!button) return;
  button.hidden = standalone();
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferred = event; button.hidden = false; });
  window.addEventListener('appinstalled', () => { deferred = null; button.hidden = true; help.hidden = true; });
  button.addEventListener('click', async () => {
    if (deferred) { const prompt = deferred; deferred = null; await prompt.prompt(); await prompt.userChoice; return; }
    help.hidden = false;
    help.textContent = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      ? 'In Safari, tap Share, then Add to Home Screen.'
      : 'Open your browser menu and select Install app or Add to Home screen. Install from an HTTPS address or localhost.';
  });
})();
