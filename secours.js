/* =====================================================================
   ScoreUp — Site de secours. Chargé juste avant aide.js.
   La même appli est en ligne à deux adresses : le site principal (APPURL)
   et une copie chez un autre hébergeur (SEC). Réglages › Données et
   installation › « Site de secours » ouvre l'autre adresse en y emportant
   séries, résultats et licence : aucun nouveau code n'est nécessaire.
   • Les données voyagent dans la partie « # » du lien, que le navigateur
     n'envoie jamais à un serveur ; elle est effacée dès l'arrivée et le
     lien expire après 15 minutes.
   • À l'arrivée, les séries passent par clean(), comme une sauvegarde.
   • SEC vide : la carte n'est pas affichée.
   ===================================================================== */
(function () {
  'use strict';
  var SEC = 'https://thousandlabs.pages.dev/ScoreUp/';
  var TAG = '#secours=', MAX = 1000000, DUREE = 15 * 60000;
  var ICI = SEC && location.href.indexOf(SEC) === 0, AUTRE = ICI ? APPURL : SEC;
  /* Clés reprises : tout ce qui n'est pas ici (séance en cours, feuille libre) reste sur l'ancien site */
  var N = /^\d{1,15}$/, C = /^[\w.\-]{1,40}$/, T = /^[^<>&"]{1,80}$/;
  var CLES = { qcm_id: /^[0-9a-f]{24}$/, qcm_act: /^[A-Za-z0-9_.\-]{20,300}$/, qcm_trial: N, qcm_seen: N, qcm_lock: C, qcm_exend: /^(over|cheat|dover|dcheat)$/, qcm_paye: C,
    qcm_name: T, qcm_school: C, qcm_fil: C, qcm_filx: T, qcm_th: C, qcm_tp: C, qcm_big: C, qcm_fs: C, qcm_an: C, qcm_ui: C, qcm_vib: C, qcm_hello: C, qcm_wn: C, qcm_edit: C, qcm_pth: C, qcm_pthn: C };

  function enB64(u) { var s = '', i; for (i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deB64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function flux(u, F) { return new Response(new Blob([u]).stream().pipeThrough(new F('gzip'))).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function emballe(o) {
    var u = new TextEncoder().encode(JSON.stringify(o));
    return window.CompressionStream ? flux(u, CompressionStream).then(function (z) { return 'z' + enB64(z); }) : Promise.resolve('j' + enB64(u));
  }
  function deballe(s) {
    var u = deB64(s.slice(1)), p = s[0] === 'z' ? (window.DecompressionStream ? flux(u, DecompressionStream) : Promise.reject(new Error('navigateur trop ancien'))) : Promise.resolve(u);
    return p.then(function (x) { return JSON.parse(new TextDecoder().decode(x)); });
  }

  /* ---------- Départ ---------- */
  window.secGo = function (b) {
    if (!AUTRE) return; b.disabled = true;
    var stop = function (m) { b.disabled = false; suToast(m); };
    fetch(AUTRE + 'icon-192.png?t=' + Date.now(), { mode: 'no-cors', cache: 'no-store' }).then(function () {
      save();
      var k = {}, x = null; Object.keys(CLES).forEach(function (c) { var v = lsg(c); if (v !== null && CLES[c].test(v)) k[c] = v; });
      try { x = JSON.parse(lsg('tl_xfer_scoreup')); } catch (e) { }
      var o = { v: 1, t: Date.now(), k: k, x: x && x.code && x.sig ? x : undefined, db: DB };
      return emballe(o).then(function (s) {
        if (s.length <= MAX) { location.href = AUTRE + TAG + s; return; }
        delete o.db; o.gros = 1;
        return emballe(o).then(function (s2) {
          b.disabled = false; window.secGros = function () { location.href = AUTRE + TAG + s2; };
          suOpen("<h3 style='margin-top:0'>Tes séries sont trop lourdes pour le lien</h3><p>1. Exporte une sauvegarde dans Réglages › Données et installation.<br>2. Reviens ici et touche « Continuer » : ta licence te suit.<br>3. Sur l’autre site, restaure la sauvegarde.</p><button class='btn' onclick='secGros()'>Continuer</button>");
        });
      });
    }).catch(function () { stop('Ce site ne répond pas. Vérifie ta connexion, puis réessaie.'); });
  };

  /* ---------- Arrivée ---------- */
  var recu = location.hash.indexOf(TAG) === 0 ? location.hash.slice(TAG.length) : '';
  var vierge = !!window.SECV; /* noté en tête d'index.html, avant que l'appli n'écrive ses données */
  /* Gardé le temps de l'onglet : l'appli peut se recharger une fois (reprise de l'essai) avant la fin de l'arrivée */
  try {
    if (recu) sessionStorage.setItem('su_sec', (vierge ? 'v' : 'n') + recu);
    else { var g = sessionStorage.getItem('su_sec'); if (g) { vierge = g[0] === 'v'; recu = g.slice(1); } }
  } catch (e) { }
  function oubli() { try { sessionStorage.removeItem('su_sec'); } catch (e) { } }
  function pose(o) {
    oubli();
    if (o.k.qcm_id && o.k.qcm_act || !ACT) Object.keys(CLES).forEach(function (c) { var v = o.k[c]; if (typeof v === 'string' && CLES[c].test(v)) lss(c, v); });
    if (o.x && typeof o.x.code === 'string' && typeof o.x.sig === 'string' && !o.k.qcm_act) lss('tl_xfer_scoreup', JSON.stringify(o.x));
    var d = o.db && clean({ app: 'ScoreUp', db: o.db }); if (d) { DB = d; save(); }
    lss('qcm_sec', o.gros ? '2' : '1'); location.reload();
  }
  if (recu) {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    deballe(recu).then(function (o) {
      if (!o || o.v !== 1 || !o.k) throw new Error('lien illisible');
      if (!(Math.abs(Date.now() - o.t) < DUREE)) { oubli(); setTimeout(function () { suToast('Ce lien a expiré. Recommence depuis les Réglages de l’autre site.'); }, 1200); return; }
      if (vierge) { setTimeout(function () { pose(o); }, 300); return; }
      window.secOui = function () { suClose(); pose(o); };
      setTimeout(oubli, 1500);
      setTimeout(function () { suOpen("<h3 style='margin-top:0'>Reprendre tes données ici ?</h3><p>" + (o.db ? 'Les séries et les résultats déjà présents sur ce site seront remplacés par ceux de l’autre site.' : 'Ta licence et tes réglages seront repris ici. Tes séries sur ce site ne changent pas.') + "</p><button class='btn' onclick='secOui()'>Reprendre mes données</button>"); }, 1200);
    }).catch(function () { oubli(); setTimeout(function () { suToast('Le transfert n’a pas marché. Recommence depuis les Réglages de l’autre site.'); }, 1200); });
  } else if (lsg('qcm_sec')) {
    var gros = lsg('qcm_sec') === '2'; lsr('qcm_sec');
    setTimeout(function () { suToast(gros ? 'Ta licence est reprise. Il reste à restaurer ta sauvegarde.' : 'Tes données et ta licence sont reprises.'); }, 1200);
  }

  /* ---------- Réglages ---------- */
  if (!AUTRE) return;
  var regOld = V.reg;
  V.reg = function () {
    var h = regOld(), i = h.search(/<div class='cd'><b>[^<]*Licence<\/b>/);
    var c = "<div class='cd'><b>Site de secours</b><p>" + (ICI ? 'Tu utilises le site de secours de ScoreUp. Tu peux revenir au site principal quand tu veux.' : 'Si le site principal a un problème, continue sur une copie de ScoreUp hébergée ailleurs.')
      + "</p><p class='mu'>Tes séries, tes résultats et ta licence te suivent, sans nouveau code. Ensuite, chaque site garde ses propres données. Adresse : " + AUTRE.replace(/^https?:\/\/|\/$/g, '') + "</p><div class='row'><button class='btn s' onclick='secGo(this)'>" + (ICI ? 'Revenir au site principal' : 'Continuer sur le site de secours') + "</button><button class='btn s' onclick='copy(\"" + AUTRE + "\",this)'>Copier l’adresse</button></div></div>";
    return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
  };
})();
