// Makes the app open without internet. Texts and the model keep their own caches.
const CACHE = 'app-2';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'logic.js', 'content.js', 'search.js', 'library.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'vendor/archivo.woff2', 'vendor/amiri.woff2'];
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.endsWith('/embeddings.bin')) return;
  const save = r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; };
  if (u.origin === location.origin) e.respondWith(fetch(e.request).then(save).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
  else if (u.href.startsWith('https://cdn.jsdelivr.net/npm/')) e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(save)));
});
