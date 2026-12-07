const CACHE_NAME = 'ayehyar-shell-v2';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

// کش‌های نسخه‌های قبلی پاک می‌شوند تا بخش‌های تازه‌ی اپ به کاربران قدیمی هم برسد.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const isPage = event.request.mode === 'navigate';
  const fromNetwork = () => fetch(event.request).then((response) => {
    if (event.request.url.startsWith(self.location.origin) && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
    }
    return response;
  });
  event.respondWith(
    isPage
      ? fromNetwork().catch(() => caches.match('./index.html'))
      : caches.match(event.request).then((cached) => cached || fromNetwork().catch(() => caches.match('./index.html')))
  );
});
