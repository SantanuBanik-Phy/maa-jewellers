/* Maa Jewellers service worker
 * - Pages, CSS and JS: network first, so every deploy shows at once; if the network is slow (over 3.5 s) or gone,
 *   the last saved copy opens instead, so the shop still works on a weak mobile connection.
 * - Photos, fonts and the Firebase library: cache first; they never change, so repeat visits skip the download.
 * - Payments, the admin panel, /api, Firebase data and the Google Sheet are never cached.
 * - Notifications (rate changes, offers, order updates) arrive here from Firebase Cloud Messaging and open the right page.
 * Bump V to clear every old cache. */
const V = 'mj-v12';
const IMG = V + '-media';
const CORE = ['/', '/assets/style.css', '/assets/app.js', '/assets/logo.svg', '/manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== V && k !== IMG).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const pageKey = (req, u) => (req.mode === 'navigate' ? u.origin + (u.pathname === '/' ? '/' : u.pathname) : req);

async function networkFirst(req, u) {
  const c = await caches.open(V), key = pageKey(req, u);
  const net = fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') c.put(key, res.clone()).catch(() => {});
    return res;
  });
  try {
    return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3500))]);
  } catch (e) {
    const hit = await c.match(key);
    if (hit) return hit;
    try { return await net; } catch (e2) {
      if (req.mode === 'navigate') { const home = await c.match(u.origin + '/index.html') || await c.match(u.origin + '/'); if (home) return home; }
      return Response.error();
    }
  }
}
async function cacheFirst(req) {
  const c = await caches.open(IMG);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
    c.put(req, res.clone()).then(() => trim(c, 160)).catch(() => {});
  }
  return res;
}
async function trim(c, max) {
  const ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(IMG);
  const hit = await c.match(req);
  const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()).catch(() => {}); return res; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    const p = u.pathname;
    if (p.startsWith('/api/') || p === '/admin.html' || p.startsWith('/assets/admin') || p === '/sw.js' ||
        p.startsWith('/.well-known/') || p.endsWith('.apk')) return;
    if (p.startsWith('/assets/img/') || p.startsWith('/assets/icons/')) return e.respondWith(cacheFirst(req));
    return e.respondWith(networkFirst(req, u));
  }
  if (u.hostname === 'images.unsplash.com' || u.hostname === 'fonts.gstatic.com' ||
      (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))) return e.respondWith(cacheFirst(req));
  if (u.hostname === 'fonts.googleapis.com') return e.respondWith(staleWhileRevalidate(req));
});

/* ---------- notifications ----------
 * The shop's server sends data-only messages: { title, body, url, tag, lang }. */
self.addEventListener('push', (e) => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = j.data || j.notification || j; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'মা জুয়েলার্স';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '', icon: '/assets/icons/icon-192.png', badge: '/assets/icons/badge-96.png',
    tag: d.tag || 'mj', renotify: !!d.tag, lang: d.lang || 'bn', data: { url: d.url || '/' }, vibrate: [80, 40, 80]
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    const w = ws.find((c) => c.url.startsWith(self.location.origin));
    if (w) return w.navigate(url.href).then((c) => (c || w).focus()).catch(() => w.focus());
    return self.clients.openWindow(url.href);
  }));
});
