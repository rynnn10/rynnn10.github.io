// Offline ringan. Hanya menyentuh file milik situs ini (allowlist), sehingga API luar, peta,
// join/, .well-known/, projects/, dan situs repo lain di domain yang sama tidak pernah lewat cache.
const CACHE = 'rynnn-v20261224-36';
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

const OFFLINE = ['/offline.html', '/assets/css/style.css', '/assets/css/accent.css', '/assets/js/i18n.js', '/assets/images/my-avatar.png', '/assets/images/icons.svg'];

self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE)
    .then(cache => cache.addAll(OFFLINE.map(url => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => /^(riyan|rynnn)-/.test(k) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

const save = async (request, response) => {
  if (response.ok || response.type === 'opaque') (await caches.open(CACHE)).put(request, response.clone());
  return response;
};

// pages, scripts and styles: always ask the server first, so a push shows up right away
const networkFirst = async request => {
  try {
    return await save(request, await fetch(request.url, { cache: 'no-cache' }));
  } catch (error) {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') return caches.match('/offline.html');
    throw error;
  }
};

const staleWhileRevalidate = async (event, request) => {
  const cached = await caches.match(request);
  const fresh = fetch(request).then(response => save(request, response));
  if (!cached) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return cached;
};

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (FONTS.includes(url.hostname)) return event.respondWith(staleWhileRevalidate(event, request));
  if (url.origin !== location.origin) return;

  const path = url.pathname;
  if (request.mode === 'navigate') {
    if (path === '/' || path === '/index.html' || path.startsWith('/p/') || path.startsWith('/en/p/')) event.respondWith(networkFirst(request));
  } else if (/^\/(assets\/(js|css)\/|assets\/images\/icons\.svg|manifest\.webmanifest)/.test(path)) {
    event.respondWith(networkFirst(request));
  } else if (path.startsWith('/assets/images/')) {
    event.respondWith(staleWhileRevalidate(event, request));
  }
});
