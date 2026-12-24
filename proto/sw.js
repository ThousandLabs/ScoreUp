/* Le prototype est terminé : ce service worker efface son ancienne copie, puis se retire. ScoreUp n'est pas concerné. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('scoreup-proto-')).map(k => caches.delete(k)))).then(() => self.registration.unregister())); });
