/* =====================================================================
   Licence en ligne Thousand Labs (tl-licence.js, identique dans chaque appli)
   Le code d'activation devient une clé : après un effacement du navigateur ou
   sur un nouveau téléphone, il suffit de le ressaisir pour retrouver la licence.
   - Aucune donnée personnelle : le serveur ne reçoit qu'une empreinte du code
     (jamais le code) et l'identifiant aléatoire de l'appareil d'origine.
   - Un code n'est actif que sur un appareil à la fois : quand il est réactivé
     ailleurs, l'ancien appareil se verrouille à sa vérification suivante.
   - 3 réactivations au plus par période de 30 jours (limite du serveur).
   - Sans Internet, rien ne change : la licence reste vérifiée sur l'appareil.
   Clés : tl_lic_<appli> (état), tl_rev (transferts à signaler), tl_bak_<appli>.
   ===================================================================== */
var TLC = (function () {
  var API = 'https://licences.thousandlabs.workers.dev', SEM = 7 * 864e5, TU = {}, ESS = {};
  function g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function s(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function st(a) { try { return JSON.parse(g('tl_lic_' + a)) || {}; } catch (e) { return {}; } }
  function sst(a, o) { s('tl_lic_' + a, JSON.stringify(o)); }
  function hash(a, c) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode('TL-LIC/v1|' + a + '|' + c)).then(function (b) {
      return Array.from(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    });
  }
  function post(p, b) {
    if (!(window.fetch && window.crypto && crypto.subtle) || navigator.onLine === false) return Promise.reject(new Error('hors ligne'));
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, 9000);
    return fetch(API + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), cache: 'no-store', signal: ac ? ac.signal : undefined })
      .then(function (r) { return r.json().then(function (j) { j._s = r.status; if (t) clearTimeout(t); return j; }); });
  }
  function txt(a, fr, tu) { return TU[a] && tu ? tu : fr; }
  function note(m, long) {
    try {
      var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = m;
      d.setAttribute('style', 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99999;max-width:92vw;background:#101a3d;color:#fff;padding:12px 16px;border-radius:12px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);text-align:center');
      (document.body || document.documentElement).appendChild(d); setTimeout(function () { d.remove(); }, long ? 10000 : 5000);
    } catch (e) {}
  }
  function flush() {
    var q = []; try { q = JSON.parse(g('tl_rev')) || []; } catch (e) {}
    if (!q.length) return;
    q.forEach(function (x) {
      post('/v1/revoke', x).then(function (j) {
        if (j && j.ok) { var r = []; try { r = JSON.parse(g('tl_rev')) || []; } catch (e) {} s('tl_rev', JSON.stringify(r.filter(function (y) { return y.h !== x.h; }))); }
      }).catch(function () {});
    });
  }
  // Enregistre la licence (première fois) ou vérifie qu'elle n'a pas été réactivée ailleurs.
  function reg(a, c, dev, moved) {
    return hash(a, c).then(function (h) {
      return post('/v1/reg', { app: a, h: h, dev: dev }).then(function (j) {
        if (!j || j._s !== 200) return;
        var o = st(a);
        if (o.h !== h) { o = { h: h }; o.g = j.g; }
        if (o.g == null) o.g = j.g;
        o.t = Date.now();
        if (j.x || j.g > o.g) { o.m = Date.now(); delete o.t; sst(a, o); if (moved) moved(); return 'moved'; }
        delete o.m; sst(a, o);
      });
    }).catch(function () {});
  }
  // Après un verrouillage (licence réactivée ailleurs), explique une fois pourquoi.
  try {
    window.addEventListener('load', function () {
      Object.keys(localStorage).forEach(function (k) {
        if (!/^tl_lic_/.test(k)) return; var a = k.slice(7), o = st(a);
        if (o.m && !o.ms) setTimeout(function () { note(TLC.moved(a), 1); setTimeout(function () { var x = st(a); if (x.m) { x.ms = 1; sst(a, x); } }, 5000); }, 2000);
      });
    });
  } catch (e) {}
  return {
    /* À l'activation : vérifie le code sur l'appareil ; s'il ne correspond pas,
       demande au serveur de le réactiver ici. Renvoie le résultat de check. */
    ok: function (a, c, check, getDev, setDev) {
      return Promise.resolve(check(c)).then(function (r) {
        var m = st(a).m;
        if (r && !m) { reg(a, c, getDev()); return r; }
        if (!c || c.length < 20) return r;
        return hash(a, c).then(function (h) {
          if (Date.now() - (ESS[h] || 0) < 60000) return m ? false : r; // un scan répète le même code : une seule demande par minute
          ESS[h] = Date.now();
          return post('/v1/react', { app: a, h: h }).then(function (j) {
            if (j && j.dev) {
              var old = getDev(); setDev(j.dev);
              return Promise.resolve(check(c)).then(function (r2) {
                if (r2) { sst(a, { h: h, g: j.g, t: Date.now() }); note(txt(a, 'Licence retrouvée : votre code a été réactivé sur cet appareil.', 'Licence retrouvée : ton code a été réactivé sur cet appareil.')); }
                else setDev(old);
                return r2;
              });
            }
            if (j && j.e === 'limite') note(txt(a, 'Ce code a déjà été réactivé 3 fois ce mois-ci. Réessayez le ' + new Date(j.next).toLocaleDateString('fr-FR') + ' ou contactez Thousand Labs.', 'Ce code a déjà été réactivé 3 fois ce mois-ci. Réessaie le ' + new Date(j.next).toLocaleDateString('fr-FR') + ' ou contacte Thousand Labs.'), 1);
            else if (j && j.e === 'transfere') note(txt(a, 'Ce code a été transféré vers un autre téléphone : il ne peut plus être utilisé.', 'Ce code a été transféré vers un autre téléphone : il ne peut plus être utilisé.'), 1);
            return m ? false : r;
          }, function () { return r; });
        });
      }).catch(function () { return false; });
    },
    /* Au démarrage d'une appli activée : enregistrement, puis une vérification par semaine. */
    sync: function (a, c, dev, moved) {
      if (!c) return;
      try { if (navigator.storage && navigator.storage.persist && !g('tl_persist')) navigator.storage.persist().then(function (p) { if (p) s('tl_persist', '1'); }); } catch (e) {}
      flush();
      var o = st(a);
      if (o.t && Date.now() - o.t < SEM && o.g != null) return;
      setTimeout(function () { reg(a, c, dev, moved); }, 2500);
    },
    /* Transfert manuel : signale au serveur que ce code ne doit plus être réactivé. */
    revoke: function (a, c) {
      if (!c || !(window.crypto && crypto.subtle)) return;
      hash(a, c).then(function (h) {
        var q = []; try { q = JSON.parse(g('tl_rev')) || []; } catch (e) {}
        if (!q.some(function (y) { return y.h === h; })) q.push({ app: a, h: h });
        s('tl_rev', JSON.stringify(q)); s('tl_lic_' + a, null); flush();
      }).catch(function () {});
    },
    /* Message affiché une fois quand la licence a été réactivée sur un autre appareil. */
    moved: function (a) {
      var o = st(a); if (!o.m) return '';
      return txt(a, 'Votre code a été réactivé sur un autre appareil le ' + new Date(o.m).toLocaleDateString('fr-FR') + '. Pour utiliser l’appli ici, saisissez de nouveau votre code d’activation.', 'Ton code a été réactivé sur un autre appareil le ' + new Date(o.m).toLocaleDateString('fr-FR') + '. Pour utiliser l’appli ici, saisis de nouveau ton code d’activation.');
    },
    tu: function (a) { TU[a] = 1; },
    note: note,
    /* Rappel hebdomadaire de sauvegarde (pour les applis qui n'en ont pas déjà un). */
    backup: function (a, run, label) {
      var k = 'tl_bak_' + a, t = +g(k) || 0;
      if (!t) { s(k, String(Date.now())); return; }
      if (Date.now() - t < SEM) return;
      setTimeout(function () {
        try {
          var d = document.createElement('div');
          d.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:16px;z-index:9999;max-width:480px;margin:0 auto;background:#fff;color:#14213d;border-radius:14px;padding:14px;box-shadow:0 8px 28px rgba(0,0,0,.25);font:14px/1.45 system-ui,sans-serif');
          d.innerHTML = '<div style="display:flex;gap:10px;align-items:flex-start"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:1px"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg><div><b>Sauvegarde de la semaine</b><br>Si le navigateur est vidé ou si vous changez de téléphone, cette sauvegarde vous permettra de tout retrouver.</div></div><div style="display:flex;gap:8px;margin-top:10px;justify-content:flex-end"><button type="button" data-k="0" style="border:0;background:transparent;color:inherit;padding:8px 12px;font:inherit">Plus tard</button><button type="button" data-k="1" style="border:0;background:#14213d;color:#fff;border-radius:10px;padding:8px 14px;font:inherit;font-weight:600">' + (label || 'Télécharger la sauvegarde') + '</button></div>';
          d.addEventListener('click', function (e) {
            var b = e.target.closest('button'); if (!b) return;
            s(k, String(b.dataset.k === '1' ? Date.now() : Date.now() - SEM + 864e5)); d.remove();
            if (b.dataset.k === '1') try { run(); } catch (er) {}
          });
          document.body.appendChild(d);
        } catch (e) {}
      }, 4000);
    }
  };
})();
