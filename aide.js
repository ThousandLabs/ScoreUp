/* =====================================================================
   ScoreUp — Réglages et aide, en version simple. Chargé en dernier.
   Rien n'est supprimé : les cartes de V.reg, V.info et V.help sont
   relues, puis rangées en rubriques courtes avec une recherche.
   • Réglages : RB = [clé, nom, icône, titres des cartes, résumé].
   • Aide : SUJ = [clé, nom, icône, titres des articles].
   • AP : article affiché par le « ? » de chaque page.
   ===================================================================== */
(function () {
  'use strict';
  function rech(x) { return String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'"); }
  function tpl(h) { var t = document.createElement('template'); t.innerHTML = h; return t.content; }
  function html(f) { var d = document.createElement('div'); d.appendChild(f); return d.innerHTML; }
  function cartes(f) { return [].slice.call(f.querySelectorAll('.cd')).filter(function (c) { return !c.parentElement || !c.parentElement.closest('.cd'); }); }
  function titre(c) { var b = c.querySelector('b'); return b ? ICO.strip(b.textContent).trim() : ''; }
  function li(js, i, t, s) { return "<button class='ali' onclick='" + js + "'><span class='eci'>" + i + '</span><span><b>' + t + '</b><small>' + s + "</small></span><span class='alf' aria-hidden='true'>›</span></button>"; }
  var st = document.createElement('style');
  st.textContent = '.ali{width:100%;display:flex;align-items:center;gap:12px;border-radius:14px;padding:11px 12px;background:var(--cd);border:1.5px solid var(--bd);color:var(--tx);text-align:left;margin:8px 0 0;cursor:pointer;font:inherit}.ali>span:nth-child(2){flex:1;min-width:0}.ali b{display:block;font-size:16px;line-height:1.3}.ali small{display:block;font-size:13px;line-height:1.35;color:var(--mu);overflow-wrap:anywhere}.alf{font-size:22px;color:var(--mu);line-height:1}'
    + '.aac{background:var(--cd);border:1.5px solid var(--bd);border-radius:14px;margin:8px 0 0}.aac>summary{padding:13px 14px;font-weight:700;cursor:pointer;line-height:1.35}.aac>div{padding:0 14px 12px}.aac>div>p:first-child{margin-top:0}'
    + '.aqb{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;border:1.5px solid var(--bd);background:var(--cd);color:var(--ac);font:700 15px/1 system-ui,sans-serif;cursor:pointer;padding:0;flex:none;position:relative}.aqb::after{content:"";position:absolute;inset:-9px}h1 .aqb{margin-left:10px;vertical-align:middle}'
    + '.otl{display:flex;align-items:center;gap:8px;border-top:1px solid var(--bd);padding:4px 0}.otl label.c{flex:1;margin:6px 0!important;align-items:center!important}#app label.c>input{flex:none}.otd{margin:0 0 10px 30px;font-size:14px}';
  document.head.appendChild(st);

  /* ---------- Réglages ---------- */
  var RB = [
    ['pro', 'Mon profil', '🎓', /prénom|école|langue/i, function () { var p = atProf(), s = mySchool(); return [myName(), p ? p.n : s ? s.nom : ''].filter(Boolean).join(' · ') || 'Prénom, école, filière, langue'; }],
    ['rev', 'Révision', '🎯', /outils de révision|objectif|édition|série de jours/i, function () { var o = OPT(), n = RVK.filter(function (k) { return o[k[0]] || (k[0] === 'atl' && o.atl !== 0); }).length; return 'Objectif : ' + GM().gl + ' questions par jour · ' + n + ' outil' + (n > 1 ? 's' : '') + ' actif' + (n > 1 ? 's' : ''); }],
    ['aff', 'Affichage', '🎨', /interface|apparence|accueil|confort/i, function () { return 'Taille du texte, mode sombre, interface'; }],
    ['don', 'Données et installation', '💾', /données|zone sensible|version|installer|secours/i, function () { return DB.sets.length + ' série' + (DB.sets.length > 1 ? 's' : '') + ' · sauvegarde, installation, version'; }],
    ['lic', 'Licence', '🔑', /licence/i, function () { return ACT ? 'ScoreUp est activé' : 'Activer ScoreUp, voir ton essai'; }],
    ['aid', 'Aide et contact', '💬', /./, function () { return 'Guide, WhatsApp, inviter un camarade'; }]
  ];
  function rub(k) { return RB.filter(function (r) { return r[0] === k; })[0]; }
  window.rgG = function (k) { tmp.rg = k; tmp.rgq = ''; R(); };
  window.rgQ = function (v) { tmp.rgq = v; filtre(); };
  /* Toutes les cartes restent dans la page ; seules celles de la rubrique ou de la recherche sont visibles */
  function filtre() {
    var a = document.getElementById('app'), w = rech(tmp.rgq || '').trim(), n = 0, m = document.getElementById('rgm'); if (!a || view !== 'reg') return;
    a.querySelectorAll('.cd[data-g]').forEach(function (c) { var on = w ? rech(c.textContent).indexOf(w) >= 0 : !!tmp.rg && tmp.rg === c.dataset.g; c.style.display = on ? '' : 'none'; if (on) n++; });
    if (m) m.style.display = w ? 'none' : ''; var z = document.getElementById('rgv'); if (z) z.style.display = w && !n ? '' : 'none';
  }
  window.otQ = function (b) { var d = b.parentElement.nextElementSibling; d.hidden = !d.hidden; b.setAttribute('aria-expanded', String(!d.hidden)); };
  var regOld = V.reg;
  V.reg = function () {
    if (OPT().atl === undefined) OPT().atl = 1; /* actif par défaut : la case doit le montrer */
    var B = tpl(regOld()), h1 = B.querySelector('h1'), bk = B.querySelector('.back'), r = rub(tmp.rg), z = +lsg('qcm_fs') || 1, L;
    var conf = document.createElement('div'); conf.className = 'cd';
    conf.innerHTML = "<b>Confort de lecture</b><p class='mu'>Taille du texte dans toute l’appli.</p><div class='chips'>" + [[0.9, 'Petite'], [1, 'Normale'], [1.15, 'Grande'], [1.3, 'Très grande']].map(function (x) { return "<button class='chip" + (z === x[0] ? ' on' : '') + "' onclick='fsSet(" + x[0] + ")'>" + x[1] + '</button>'; }).join('') + "</div><label class='c'><input type='checkbox'" + (lsg('qcm_an') === '0' ? '' : ' checked') + " onchange='anSet(this.checked)'> Animations de l’interface</label>";
    L = cartes(B); if (L.length) L[0].parentNode.insertBefore(conf, L[0]); L.push(conf);
    L.forEach(function (c) {
      var t = titre(c), g = RB.filter(function (x) { return x[3].test(t); })[0][0]; if (/inviter/i.test(t)) g = 'aid';
      c.setAttribute('data-g', g); c.style.display = r && r[0] === g ? '' : 'none';
      if (/mon école/i.test(t)) c.insertAdjacentHTML('beforeend', filCard());
      /* Outils : le nom et la case ; l'explication s'ouvre avec « ? » */
      if (/outils de révision/i.test(t)) c.querySelectorAll('label.c').forEach(function (l) {
        var m = l.querySelector('span.mu'), br = l.querySelector('br'); if (!m) return; var d = document.createElement('p'), w = document.createElement('div'), nom = l.querySelector('b').textContent;
        d.className = 'mu otd'; d.hidden = true; d.innerHTML = m.innerHTML; m.remove(); if (br) br.remove(); w.className = 'otl'; l.parentNode.insertBefore(w, l); w.appendChild(l);
        w.insertAdjacentHTML('beforeend', "<button type='button' class='aqb' aria-expanded='false' aria-label=\"" + esc('Explication : ' + ICO.strip(nom).trim()) + "\" onclick='otQ(this)'>?</button>"); w.parentNode.insertBefore(d, w.nextSibling);
      });
    });
    if (r) { h1.textContent = r[1]; if (bk) { bk.textContent = '← Réglages'; bk.setAttribute('onclick', 'rgG("")'); } }
    else h1.insertAdjacentHTML('afterend', "<input type='text' aria-label='Rechercher un réglage' placeholder='Rechercher un réglage' value='" + esc(tmp.rgq || '') + "' oninput='rgQ(this.value)'><div id='rgm'>" + RB.map(function (x) { return li('rgG("' + x[0] + '")', x[2], x[1], esc(x[4]())); }).join('') + "</div><p class='mu' id='rgv' style='display:none'>Aucun réglage ne correspond.</p>");
    setTimeout(filtre, 0); return html(B);
  };

  /* ---------- Aide ---------- */
  var SUJ = [
    ['deb', 'Bien démarrer', '📘', /^(vidéo de démo|à quoi|pour démarrer|catalogue|ma filière|mon école|séries d.exemple)/i],
    ['rev', 'Réviser', '🎯', /^(les modes|pendant les qcm|examen blanc|exercices et réponses|reprendre|révision|note sur 20|annales|rechercher|outils de révision|sur ordinateur)/i],
    ['atl', 'Ateliers et calculs', '🧮', /^(ateliers?|feuille libre|calculatrice|cycle|écritures|comptabilité)/i],
    ['ser', 'Mes séries', '📚', /^(mes matières|import|partager une série|mode édition|questions douteuses|vérifier|fiabilité)/i],
    ['mot', 'Progrès et motivation', '🏆', /^(xp|série de jours|objectif|résultat|bilan|partager un badge|maîtrise|mes examens|points faibles|défier)/i],
    ['app', 'Téléphone, licence et sauvegarde', '📱', /^(?!nouveautés)/i],
    ['nov', 'Nouveautés', '🎁', /^nouveautés/i]
  ];
  /* Bouton d'action à la fin de certains articles */
  var ACT0 = [[/^vidéo de démo/i, 'Voir la démo', 'demo()'], [/^catalogue/i, 'Ouvrir le catalogue', 'go("cata")'], [/^ateliers/i, 'Ouvrir les ateliers', 'go("ateliers")'], [/^examen blanc/i, 'Lancer un examen blanc', 'tmp.eb=null;go("blanc")'], [/^ma filière/i, 'Indiquer ma filière', 'filGo()'], [/^(pour démarrer|à quoi)/i, 'Créer des QCM avec une IA', 'go("help")'], [/^mes matières/i, 'Ouvrir mes matières', 'go("cats")'], [/^import/i, 'Importer des questions', 'go("imp")'], [/^atelier stat/i, 'Ouvrir l’atelier', 'go("stat")'], [/^cycle/i, 'Ouvrir le cycle comptable', 'go("cyc")'], [/^annales/i, 'Ouvrir les annales', 'go("ann")'], [/^(outils|objectif|série de jours|mode édition)/i, 'Régler', 'regGo("rev")'], [/^(nouvelle interface)/i, 'Régler', 'regGo("aff")'], [/^trouver un réglage/i, 'Ouvrir les réglages', 'go("reg")'], [/^activation/i, 'Voir ma licence', 'regGo("lic")'], [/^tes séries peuvent/i, 'Sauvegarder', 'go("bk")'], [/^mes examens/i, 'Ajouter une date', 'go("goals")'], [/^(points faibles|maîtrise|bilan)/i, 'Voir mes statistiques', 'go("stats")'], [/^(partager un badge|xp)/i, 'Voir mes badges', 'go("bdg")'], [/^rechercher/i, 'Rechercher', 'go("find")'], [/^mon école/i, 'Régler', 'regGo("pro")']];
  var infoOld = V.info, helpOld = V.help;
  function articles() {
    var L = cartes(tpl(infoOld())).map(function (c) {
      var t = titre(c), b = c.querySelector('b'), s = SUJ.filter(function (x) { return x[3].test(t); })[0] || SUJ[5]; if (b) b.remove();
      if (s[0] === 'nov') { var P = [].slice.call(c.children); if (P.length > 4) { var d = document.createElement('details'); d.innerHTML = '<summary><b>Nouveautés plus anciennes</b></summary>'; P.slice(4).forEach(function (x) { d.appendChild(x); }); c.appendChild(d); } }
      return { t: t, h: c.innerHTML, s: s[0], w: rech(t + ' ' + c.textContent + (/^tes séries peuvent/i.test(t) ? ' sauvegarde sauvegarder restaurer perdre' : '')) };
    });
    parties().forEach(function (p) { L.push({ t: p.t, h: "<button class='btn s' onclick='hlpGo(" + p.i + ")'>Ouvrir cette étape</button>", s: 'ia', w: rech(p.t + ' ' + p.w) }); });
    return L;
  }
  function act(t) { var a = ACT0.filter(function (x) { return x[0].test(t); })[0]; return a ? "<button class='btn s' onclick='suClose();" + a[2] + "'>" + a[1] + '</button>' : ''; }
  function pli(a, o) { return "<details class='aac'" + (o ? ' open' : '') + '><summary>' + esc(a.t) + '</summary><div>' + a.h + (a.s === 'ia' ? '' : act(a.t)) + '</div></details>'; }
  window.gdT = function (k) { tmp.gt = k; tmp.gq = ''; R(); };
  window.gdQ = function (v) {
    tmp.gq = v; var w = rech(v).trim(), z = document.getElementById('gdl'), m = document.getElementById('gdm'); if (!z) return; m.style.display = w ? 'none' : ''; if (!w) { z.innerHTML = ''; return; }
    var K = w.split(/\s+/), L = articles().filter(function (a) { return K.every(function (k) { return a.w.indexOf(k) >= 0; }); }), T0 = function (a) { return K.every(function (k) { return rech(a.t).indexOf(k) >= 0; }) ? 0 : a.s === 'nov' ? 2 : 1; };
    L.sort(function (a, b) { return T0(a) - T0(b); });
    z.innerHTML = L.length ? "<p class='mu'>" + L.length + ' réponse' + (L.length > 1 ? 's' : '') + '</p>' + L.map(function (a) { return pli(a, L.length === 1); }).join('') : "<div class='cd'><p>Rien trouvé. Essaie un autre mot, ou écris-nous.</p><button class='btn s' onclick='regGo(\"aid\")'>Nous contacter</button></div>";
  };
  V.info = function () {
    var s = SUJ.filter(function (x) { return x[0] === tmp.gt; })[0], L = articles();
    if (s) { var A = L.filter(function (a) { return a.s === s[0]; }); return "<button class='back' onclick='gdT(\"\")'>← Aide</button><h1>" + s[1] + "</h1><p class='mu'>Touche un titre pour l’ouvrir.</p>" + A.map(function (a) { return pli(a, A.length === 1); }).join(''); }
    if (tmp.gq) setTimeout(function () { gdQ(tmp.gq || ''); }, 0);
    return "<button class='back' onclick='go(\"home\")'>← Retour</button><h1>Aide</h1><input type='text' aria-label='Rechercher dans l’aide' placeholder='Rechercher dans l’aide' value='" + esc(tmp.gq || '') + "' oninput='gdQ(this.value)'><div id='gdl'></div><div id='gdm'>" + demoLi() + "<h3>Je veux…</h3>"
      + li('go("cata")', '📚', 'Réviser tout de suite', 'Ajouter des séries prêtes pour ma filière') + li('go("help")', '🤖', 'Créer des QCM avec mon cours', 'La méthode avec une IA, étape par étape') + li('go("ateliers")', '🧮', 'M’entraîner au calcul et à la méthode', 'Exercices corrigés à l’infini') + li('tmp.eb=null;go("blanc")', '⏱️', 'Préparer un partiel', 'Un sujet chronométré, noté sur 20') + li('hlpGo("Changer de téléphone")', '📱', 'Changer de téléphone', 'Garder mes séries et ma licence')
      + '<h3>Tous les sujets</h3>' + SUJ.map(function (x) { var A = L.filter(function (a) { return a.s === x[0]; }); return li('gdT("' + x[0] + '")', x[2], x[1], esc(x[0] === 'nov' ? 'Ce qui a changé dernièrement' : A.slice(0, 3).map(function (a) { return a.t; }).join(', ') + (A.length > 3 ? '…' : ''))); }).join('') + '</div>';
  };

  /* Vidéo de démonstration : chargée seulement si on touche « Lire la vidéo » (video/demo.mp4, jamais mise en cache) */
  var PLAY = "<svg class='ic' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='10'/><path d='M10 8l6 4-6 4z'/></svg>";
  function demoLi() { return li('demo()', PLAY, 'Voir la démo en vidéo', 'ScoreUp en 2 minutes, sans le son · 4 Mo'); }
  window.demo = function () {
    suOpen("<h3 style='margin-top:0'>ScoreUp en 2 minutes</h3><div id='dmz'><p>Du premier lancement à l’examen blanc. Tout est expliqué par écrit, sans le son.</p><p class='mu'>La vidéo utilise Internet : environ 4 Mo.</p><button class='btn' onclick='demoGo()'>Lire la vidéo</button></div>");
  };
  window.demoGo = function () {
    var z = document.getElementById('dmz'); if (!z) return;
    z.innerHTML = "<video controls autoplay muted playsinline preload='auto' style='display:block;width:100%;max-height:68vh;border-radius:14px;background:#0F1B45' src='video/demo.mp4'></video>";
    z.firstChild.onerror = function () { z.innerHTML = "<p>La vidéo ne se charge pas. Vérifie ta connexion, puis réessaie. Le guide écrit reste disponible sans Internet.</p><button class='btn' onclick='demoGo()'>Réessayer</button>"; };
  };

  /* « Comment faire » : chaque étape se replie */
  function parties() {
    var B = tpl(helpOld()), P = [], c = null, k = [];
    [].slice.call(B.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && (n.classList.contains('back') || n.tagName === 'H1')) return;
      if (n.nodeType === 1 && n.tagName === 'H3') { c = { t: n.textContent, n: [] }; P.push(c); return; }
      if (n.nodeType === 1 && n.classList.contains('cd') && n.querySelector('b') && !c) { var t = titre(n), d = { t: t, n: [].slice.call(n.childNodes) }; n.querySelector('b').remove(); d.n = [].slice.call(n.childNodes); P.push(d); return; }
      if (c) c.n.push(n); else k.push(n);
    });
    if (k.length && P.length) P[0].n = k.concat(P[0].n);
    P.forEach(function (p, i) { var f = document.createDocumentFragment(); p.n.forEach(function (x) { f.appendChild(x); }); p.w = f.textContent; p.h = html(f); p.i = i; });
    return P;
  }
  window.hlpGo = function (x) { tmp.ho = typeof x === 'number' ? x : parties().filter(function (p) { return p.t === x; }).map(function (p) { return p.i; })[0]; go('help'); setTimeout(function () { var e = document.getElementById('hp' + tmp.ho); if (e && tmp.ho) e.scrollIntoView({ block: 'start' }); }, 60); };
  V.help = function () {
    var o = tmp.ho || 0;
    return "<button class='back' onclick='go(\"info\")'>← Aide</button><h1>Comment faire</h1><p class='mu'>Touche une étape pour l’ouvrir.</p>" + demoLi() + parties().map(function (p) { return "<details class='aac' id='hp" + p.i + "'" + (p.i === o ? ' open' : '') + " ontoggle='if(this.open)tmp.ho=" + p.i + "'><summary>" + esc(p.t) + '</summary><div>' + p.h + '</div></details>'; }).join('');
  };

  /* ---------- « ? » : l'aide de la page, sans la quitter ---------- */
  var AP = { ateliers: /^ateliers$/i, atl: /^ateliers$/i, xlex: /^atelier excel$/i, xlsf: /^feuille libre$/i, lab: /^ateliers$/i, redac: /^ateliers$/i, cata: /^catalogue$/i, filiere: /^ma filière$/i, blanc: /^examen blanc$/i, stat: /^atelier statistique$/i, cyc: /^cycle comptable$/i, cybo: /^cycle comptable$/i, cybc: /^cycle comptable$/i, cycr: /^cycle comptable$/i, cybl: /^cycle comptable$/i, cygl: /^cycle comptable$/i, jour: /^écritures au journal$/i, imp: /^import$/i, ann: /^annales$/i, stats: /^maîtrise et calendrier$/i, bdg: /^xp, niveaux et badges$/i, goals: /^mes examens$/i, cats: /^mes matières$/i, find: /^rechercher$/i, bk: /^tes séries peuvent/i, set: /^les modes$/i, themes: /^nouvelle interface/i };
  window.aideP = function () { var r = AP[view], a = r && articles().filter(function (x) { return r.test(x.t); })[0]; if (!a) { go('info'); return; } suOpen("<h3 style='margin-top:0'>" + esc(a.t) + '</h3>' + a.h + "<button class='btn s' onclick='suClose();go(\"info\")'>Toute l’aide</button>"); };
  var R1 = window.R;
  window.R = function (k) { R1(k); try { var h = AP[view] && document.querySelector('#app h1'); if (h && !h.querySelector('.aqb')) h.insertAdjacentHTML('beforeend', "<button type='button' class='aqb' aria-label='Aide sur cette page' onclick='aideP()'>?</button>"); } catch (e) { } };

  /* ---------- Navigation ---------- */
  var go1 = window.go, vise = null;
  window.go = function (v, x) {
    if (v === 'reg' && view !== 'reg') { tmp.rg = vise || (view === 'filiere' || view === 'ecole' ? 'pro' : ''); tmp.rgq = ''; }
    if (v === 'info' && view !== 'info') { tmp.gt = ''; tmp.gq = ''; }
    if (v === 'help' && view !== 'help' && tmp.ho === undefined) tmp.ho = 0;
    vise = null; go1(v, x);
  };
  window.regGo = function (k) { if (view === 'reg') { rgG(k); return; } vise = k; go('reg'); };
  /* Bouton Retour du téléphone : une rubrique revient d'abord à son sommaire */
  window.retourRub = function () {
    if (view === 'reg' && tmp.rg) { rgG(''); return true; }
    if (view === 'info' && tmp.gt) { gdT(''); return true; }
    return false;
  };

  /* ---------- Retour à l'écran précédent, à la même hauteur ----------
     PILE : écrans traversés depuis l'accueil (vue, élément, défilement, blocs ouverts). Une séance (PASSE) n'y entre pas :
     en sortir ramène à l'écran d'où elle a été lancée. Ouvrir un écran déjà dans la pile y revient. */
  window.PILE = [];
  var PASSE = /^(quiz|exq|anq|flash|res)$/, SOUS = ['rg', 'rgq', 'gt', 'gq', 'ho', 'f', 'fq', 'ct', 'eb', 'ato'], ici = { v: view, c: cur }, geste = '', vient = null;
  try { history.scrollRestoration = 'manual'; } catch (e) { }
  function blocs() { return [].slice.call(document.querySelectorAll('#app details')); }
  function photo() { var t = {}; SOUS.forEach(function (k) { t[k] = tmp[k]; }); return { v: ici.v, c: ici.c, y: window.scrollY, d: blocs().map(function (x) { return x.open; }), t: t }; }
  function existe(e) { return !/^(set|ast|exp|edq)$/.test(e.v) || !!gs(e.c); }
  function dernier() { while (PILE.length && !existe(PILE[PILE.length - 1])) PILE.pop(); return PILE.pop() || { v: 'home', c: null, y: 0, d: [], t: {} }; }
  function remet(e) {
    var D = blocs(); if (e.d.length === D.length) D.forEach(function (x, i) { x.open = e.d[i]; });
    /* un écran qui finit de se charger peut être trop court au premier essai */
    var stop = false, fin = function () { stop = true; }; ['touchstart', 'wheel', 'keydown'].forEach(function (n) { window.addEventListener(n, fin, { once: true, passive: true }); });
    [0, 60, 250].forEach(function (ms) { var f = function () { if (!stop && ici.v === e.v && ici.c === e.c) window.scrollTo(0, e.y); }; if (ms) setTimeout(f, ms); else f(); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    geste = t.closest('.pr-nav,#mnov') ? 'menu' : t.closest('.back,.pr-bk') ? 'retour' : '';
    if (geste) setTimeout(function () { geste = ''; }, 0);
  }, true);
  window.retour = function () { vient = dernier(); view = vient.v; cur = vient.c; tmp.cf = 0; R(); };
  var R2 = window.R;
  window.R = function (k) {
    if (view !== ici.v || cur !== ici.c) {
      var e = vient, g = geste, seance = SESS && PASSE.test(ici.v); geste = '';
      if (!e && g === 'retour' && view === 'home') { e = dernier(); view = e.v; cur = e.c; }
      if (!e) {
        for (var i = PILE.length - 1; i >= 0; i--) if (PILE[i].v === view && PILE[i].c === cur) { e = PILE[i]; PILE.length = i; break; }
        if (e && (g === 'menu' || (view === 'home' && tmp.note))) e = null;
        else if (!e && view !== 'home' && g !== 'retour' && view !== ici.v && !PASSE.test(ici.v)) { if (g === 'menu' && document.querySelector('.pr-nav')) PILE.length = Math.min(PILE.length, 1); if (!(g === 'menu' && PILE.length && document.querySelector('.pr-nav'))) PILE.push(photo()); }
      }
      if (view === 'home') PILE.length = 0;
      if (e) SOUS.forEach(function (x) { if (e.t[x] !== undefined) tmp[x] = e.t[x]; });
      vient = null; ici = { v: view, c: cur };
      R2(e ? true : k); ici = { v: view, c: cur };
      if (e) { remet(e); if (seance && view !== 'home') suToast('Séance gardée : reprends-la depuis l’accueil.'); }
      return;
    }
    vient = null; R2(k); ici = { v: view, c: cur };
  };

  MNI.forEach(function (m, i) { if (m && m[0] === 'info') m[2] = 'Aide et guide'; }); for (var i = MNI.length - 1; i >= 0; i--) if (MNI[i] && MNI[i][0] === 'help') MNI.splice(i, 1);
  try { if (document.getElementById('app').innerHTML) R(true); } catch (e) { }
})();
