/* Offline app shell. No remote student information is cached. */
const CACHE = 'hive-help-mobile-shell-v11';
const ROOT = new URL('./', self.location.href);
const PATHS = ['./','index.html','register.html','dashboard.html','css/styles.css','css/mobile-app.css','css/phone-frame.css','js/data.js','js/auth.js','js/dashboard.js','js/install.js','js/phone-frame.js','data/mock-data.json','manifest.json','icons/app-192.png','icons/app-512.png','icons/hive-logo-yellow.png','icons/hive-logo-navy.png','icons/hive-logo-cream.png','icons/hive-welcome-mark.webp'];
const URLS = new Set(PATHS.map(path => new URL(path, ROOT).href));
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...URLS])).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('hive-help-mobile-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url); url.search = ''; url.hash = '';
  if (!URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try { const response = await fetch(req); if (response.ok) await cache.put(url.href,response.clone()); return response; }
    catch (error) { const saved = await cache.match(url.href); return saved || Response.error(); }
  })());
});
