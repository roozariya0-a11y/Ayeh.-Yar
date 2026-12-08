const CACHE_NAME = 'ayehyar-shell-v3';
const APP_SHELL = ['./', './index.html', './app.js', './app.css', './refresh.css', './kids.html', './manifest.webmanifest', './learning-audio.js', './learning-clips.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

// کش‌های نسخه‌های قبلی پاک می‌شوند تا بخش‌های تازه‌ی اپ به کاربران قدیمی هم برسد.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('ayehyar-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('range')) return;
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  const isPage = request.mode === 'navigate';
  const fromNetwork = () => fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  });
  event.respondWith(
    isPage
      ? fromNetwork().catch(() => caches.match('./index.html'))
      : caches.match(request).then((cached) => cached || fromNetwork().catch(() => caches.match('./index.html')))
  );
});
