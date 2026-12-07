// Only the explicit, immutable chapter-pack URLs are served from this cache.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith('/offline/book/')) return;
  event.respondWith(caches.open('readup-offline-books-v1').then(async (cache) =>
    (await cache.match(event.request)) || new Response('This book is not downloaded. Open Books while online to save it.', {
      status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  ));
});
