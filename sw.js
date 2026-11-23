// Service worker بسيط: يجلب الصفحة من الإنترنت دائماً (عشان التحديثات تظهر فوراً)
// ويرجع لنسخة محفوظة فقط لو الإنترنت قطع. لا يخزّن طلبات Firebase.
const CACHE = 'easy-v1';
const SHELL = ['/esay/index02.html', '/esay/manifest.json', '/esay/icon-192.png', '/esay/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('/esay/index02.html')))
  );
});
