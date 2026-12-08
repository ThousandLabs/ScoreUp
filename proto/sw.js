/* ScoreUp Prototype : réseau d'abord (toujours la dernière version), copie gardée pour le hors ligne.
   Ce service worker ne gère que le dossier /proto/ : la vraie appli ScoreUp n'est pas concernée. */
const CACHE = 'scoreup-proto-1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('scoreup-proto-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.includes('/series/')) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r)));
});
