/* ScoreUp — service worker : appli disponible hors ligne, mises à jour AU CHOIX de l'utilisateur.

   Fonctionnement :
   • chaque version de l'appli a son propre cache (CACHE ci-dessous) ;
   • une nouvelle version se télécharge en silence, mais l'appli continue d'ouvrir la version
     ACCEPTÉE par l'utilisateur (notée dans le cache « scoreup-meta ») ;
   • l'appli propose alors la mise à jour : « Mettre à jour » (instantané), « Plus tard »
     ou « Rester sur ma version ». Rien ne change sans son accord ;
   • les données (séries, résultats, licence) ne sont jamais touchées : seule la version des fichiers change.

   À CHAQUE NOUVELLE VERSION de l'appli : augmenter le numéro de CACHE, sinon personne ne la reçoit. */
const CACHE = 'scoreup-v7.6.0';
const PREFIX = 'scoreup-v'; /* les applis Thousand Labs partagent le même domaine : on ne touche qu'à NOS caches */
const META = 'scoreup-meta';
const ACC = './__version-acceptee';
const ASSETS = ['./', './index.html', './nouvelle-interface.js', './calculatrice.js', './ateliers.js', './excel-calcul.js', './excel-fonctions.js', './atelier-excel.js', './excel-saisie.js', './feuille-excel.js', './catalogue.js', './secours.js', './aide.js', './tl-licence.js', './catalogue-series.js', './manifest.webmanifest', './icon-192.png?v=tl3', './icon-512.png?v=tl3', './apple-touch-icon.png?v=tl3'];
const EXTRA = ['./jsQR.js', './lib/pdf.js', './lib/pdf.worker.js'];
const OFFLINE = () => new Response(
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;padding:24px;text-align:center"><h2>Hors ligne</h2><p>Ouvrez l\'appli une fois avec une connexion pour l\'activer hors ligne, puis réessayez.</p></body>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

/* Version acceptée par l'utilisateur (nom de son cache) */
const getAcc = () => caches.open(META).then(c => c.match(ACC)).then(r => r ? r.text() : null).catch(() => null);
const setAcc = v => caches.open(META).then(c => c.put(ACC, new Response(v)));
/* Le cache réellement servi : la version acceptée si elle existe encore, sinon la version actuelle */
const served = () => getAcc().then(a => a && a !== CACHE ? caches.has(a).then(h => h ? a : CACHE) : CACHE);

/* Écran d'activation d'une ancienne version : elle n'y propose jamais la mise à jour. Une personne dont l'essai est fini
   resterait donc bloquée sur une version qui ne connaît pas les nouveaux codes. On ajoute la proposition à cet écran,
   et seulement là ; rien ne change sans un appui sur le bouton. */
const AIDE = `<script>(function(){setInterval(function(){var g=document.querySelector('.gt'),c=navigator.serviceWorker&&navigator.serviceWorker.controller;
if(!g||!c||document.getElementById('majg'))return;var d=document.createElement('div');d.id='majg';d.className='cd';
d.innerHTML="<b>Une nouvelle version de ScoreUp est prête</b><p class='mu'>Mets à jour avant d’entrer un nouveau code. Tes séries et tes résultats sont conservés.</p><button class='btn' type='button'>Mettre à jour</button>";
d.querySelector('button').onclick=function(){var h=new MessageChannel();h.port1.onmessage=function(){location.reload()};c.postMessage({t:'accept'},[h.port2])};
g.insertBefore(d,g.children[1]||null)},800)})()<\/script>`;
const avecAide = m => m.text().then(h => new Response(h.includes('</body>') ? h.replace(/<\/body>(?![\s\S]*<\/body>)/, () => AIDE + '</body>') : h + AIDE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))
      .then(() => Promise.all(EXTRA.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))));
  self.skipWaiting(); /* sans risque : c'est la version ACCEPTÉE qui est servie, pas forcément celle-ci */
});
self.addEventListener('activate', e => {
  e.waitUntil(getAcc().then(a => {
    /* Première installation de ce système (ou utilisateur tout neuf) : cette version devient la version acceptée */
    const keep = a ? caches.has(a).then(h => h ? a : setAcc(CACHE).then(() => CACHE)) : setAcc(CACHE).then(() => CACHE);
    return keep.then(acc => caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE && k !== acc).map(k => caches.delete(k)))));
  }).then(() => self.clients.claim()));
});

/* Dialogue avec l'appli : état des versions, acceptation d'une mise à jour */
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0], reply = x => { if (port) port.postMessage(x); };
  if (d.t === 'state') { e.waitUntil(served().then(acc => reply({ cur: CACHE, acc: acc }))); return; }
  if (d.t === 'accept') {
    e.waitUntil(setAcc(CACHE).then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => reply({ ok: true })));
  }
});

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url), path = url.pathname;
  if (url.origin !== location.origin) return;
  /* Le prototype (/proto/) a son propre service worker : on n'y touche pas */
  if (path.includes('/proto/')) return;
  /* Séries par code (series/K7F2.json) : toujours en ligne, jamais gardées en cache */
  if (path.includes('/series/')) return;
  /* Vidéo de démonstration : toujours en ligne, jamais gardée en cache (lecture par morceaux) */
  if (path.endsWith('.mp4')) return;
  /* Brochures PDF (et autres documents) : toujours la version en ligne, la copie enregistrée seulement hors ligne */
  if (/\.pdf$/i.test(path)) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(path, cp)); } return res; })
      .catch(() => caches.match(path).then(m => m || OFFLINE())));
    return;
  }
  /* La page de l'appli : celle de la version acceptée (instantané, même hors ligne) */
  if (r.mode === 'navigate' && (path.endsWith('/') || path.endsWith('/index.html'))) {
    e.respondWith(served().then(v => caches.open(v).then(c => c.match('./index.html').then(m => m || c.match('./'))).then(m => m && v !== CACHE ? avecAide(m) : m))
      .then(m => m || fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
        if (res.ok && !res.redirected && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); }
        return res;
      }))
      .catch(() => OFFLINE()));
    return;
  }
  /* Autres fichiers : version acceptée d'abord, puis réseau */
  e.respondWith(served().then(v => caches.open(v)).then(c => c.match(r)).then(m => m || caches.match(r)).then(m => m || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  })));
});
