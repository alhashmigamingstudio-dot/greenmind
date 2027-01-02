const CACHE = 'greenmind-v3';
const FILES = ['./', 'index.html', 'css/tokens.css', 'css/app.css', 'vendor/three.module.min.js', 'manifest.webmanifest',
  ...['app', 'router', 'store', 'config', 'views', 'tools', 'assistant', 'learn', 'splash3d', 'home3d', 'scene3d', 'weather', 'games', 'extras', 'i18n'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))));
// Network first so updates arrive; cache when offline. API calls are never cached.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
