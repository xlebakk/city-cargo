const prefix = 'city-cargo:' + self.registration.scope + ':';
const version = prefix + '__REVISION__';
const root = self.registration.scope;
const files = new Set(__STATIC_URLS__.map(path => new URL(path, root).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll([...files].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const previous = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== version);
    await Promise.all(previous.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('authorization')) return;
  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    url.search = '';
    if (url.href !== root && url.href !== root + 'index.html') return;
    event.respondWith(fetch(request).catch(() => caches.match(root, { cacheName: version })));
  } else if (files.has(request.url) && request.url !== root) {
    event.respondWith(caches.match(request, { cacheName: version }).then(hit => hit || fetch(request)));
  }
});
