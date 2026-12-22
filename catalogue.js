/* =====================================================================
   ScoreUp — Catalogue des séries, examen blanc, réglages rangés.
   Chargé après nouvelle-interface.js : il complète les deux interfaces.
   • Catalogue : toutes les séries, par école, filière et matière ;
     les textes sont dans catalogue-series.js, chargé à l'ouverture.
   • Examen blanc : un sujet composé de plusieurs séries d'une matière.
   • Réglages : rubriques, recherche, taille du texte, animations, filière.
   • Nouveautés : une seule annonce par version (WN), dans les deux interfaces.
   ===================================================================== */
(function () {
  'use strict';
  var WN = '75';

  /* ---------- Affichage : taille du texte et animations ---------- */
  function aff() {
    var d = document.documentElement, z = +lsg('qcm_fs') || 1; if (!(z >= 0.8 && z <= 1.6)) z = 1;
    d.style.setProperty('--fs', z); d.classList.toggle('noan', lsg('qcm_an') === '0');
  }
  var st = document.createElement('style');
  st.textContent = '#app{zoom:var(--fs,1)}html.noan *,html.noan *::before,html.noan *::after{animation-duration:.001s!important;transition-duration:.001s!important;scroll-behavior:auto!important}'
    + '.ctq{margin:6px 0 0}.ctq li{margin:0 0 8px}.cth{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.cth .back{padding:4px 0;font-size:14px;white-space:nowrap}'
    + '.cts{display:flex;align-items:center;gap:8px;border-top:1px solid var(--bd);padding:10px 0}.cts:first-of-type{border-top:0}.cts>button:first-child{flex:1;min-width:0;text-align:left;background:none;border:0;color:var(--tx);font:inherit;cursor:pointer;padding:0}.cts b{display:block;font-size:15px;line-height:1.3}.cts .mu{font-size:13px}.cts .btn{width:auto;flex:none;margin:0;min-height:40px;padding:8px 14px;font-size:14px}.cts .ctok{flex:none;font-size:13px;font-weight:700;color:var(--ok)}'
    + '.ebc{display:flex;align-items:center;gap:10px;padding:8px 0;font-weight:400}.ebc input{width:20px;height:20px;margin:0;flex:none}.ebc span{flex:1}';
  document.head.appendChild(st); aff();
  window.fsSet = function (v) { lss('qcm_fs', String(v)); aff(); R(true); };
  window.anSet = function (v) { lss('qcm_an', v ? '1' : '0'); aff(); };

  /* ---------- Filières (complétées avec les formations publiées par l'école) ---------- */
  var PLUS = { management: ['Agrobusiness'], droit: ['Contentieux et recouvrement', 'Administration publique'], ingenieurs: ['Technologie, transport et logistique', 'Mathématiques appliquées et économétrie', 'Électronique et télécommunications'], digital: ['Gestion de projet digital'], madiba: ['Événements culturels'] };
  SCHOOLS.forEach(function (x) { (PLUS[x.id] || []).forEach(function (f) { if (x.fil.indexOf(f) < 0) x.fil.push(f); }); });
  /* Ces filières n'ont pas toutes leurs propres séries : on les relie aux plus proches */
  var PROCHE = { 'Agrobusiness': 'Administration des affaires', 'Contentieux et recouvrement': 'Droit des affaires et fiscalité', 'Administration publique': 'Droit privé fondamental', 'Technologie, transport et logistique': 'Logistique et supply chain', 'Mathématiques appliquées et économétrie': 'Big data et actuariat', 'Électronique et télécommunications': 'Réseaux et systèmes', 'Gestion de projet digital': 'Développement web et mobile', 'Événements culturels': 'Communication' };
  function fil() { var s = mySchool(), f = lsg('qcm_fil'); return s && f && s.fil.indexOf(f) >= 0 ? f : ''; }
  window.filSet = function (v) { lss('qcm_fil', v); if (tmp.ct) tmp.ct.f = v; R(true); };
  function filCard() { var s = mySchool(); return s ? "<label for='fils'>Ma filière</label><select id='fils' onchange='filSet(this.value)'><option value=''>Toutes les filières</option>" + s.fil.map(function (f) { return '<option' + (f === fil() ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select>' : ''; }

  /* ---------- Catalogue ---------- */
  var CAT = null, LOAD = null;
  function mel(id, k) { var h = 7, t = id + k; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
  function build(t) {
    var L = DEMO.filter(function (d) { return !d.kind; }).map(function (d) { return { id: d.id, ec: ['management'], cat: d.cat, name: d.name, fil: null, txt: d.txt }; })
      .concat(SCHOOL_SETS.map(function (d) { return { id: d.id, ec: [d.school], cat: d.cat, name: d.name, fil: null, txt: d.txt }; }));
    t.split('\n#').forEach(function (b) {
      var l = b.replace(/^#/, '').split('\n').filter(Boolean), h = l[0].split('|'), id = h[0];
      L.push({ id: id, ec: h[1].split(','), cat: h[2], name: h[3], fil: h[4] === 'toutes' ? null : h[4].split(';'), nv: 1,
        txt: l.slice(1).map(function (x, k) { var p = x.split('|'), o = p.slice(1, 5), g = mel(id, k) % 4, bon = o[0]; o[0] = o[g]; o[g] = bon; return 'Q: ' + p[0] + '\n' + o.map(function (y, i) { return 'ABCD'[i] + ') ' + y; }).join('\n') + '\nR: ' + 'ABCD'[g] + '\nE: ' + p[5]; }).join('\n\n') });
    });
    return L;
  }
  function charge() {
    if (CAT) return Promise.resolve(CAT);
    if (!LOAD) LOAD = new Promise(function (ok, ko) {
      if (window.CATTXT) { CAT = build(window.CATTXT); return ok(CAT); }
      var s = document.createElement('script'); s.src = 'catalogue-series.js';
      s.onload = function () { try { CAT = build(window.CATTXT); ok(CAT); } catch (e) { LOAD = null; ko(e); } }; s.onerror = function () { LOAD = null; s.remove(); ko(); };
      document.head.appendChild(s);
    });
    return LOAD;
  }
  window.catCharge = charge;
  function rech(x) { return String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function lis() {
    var c = tmp.ct, f = PROCHE[c.f] || c.f, w = rech(c.q || '').trim();
    return CAT.filter(function (x) { return (!c.e || x.ec.indexOf(c.e) >= 0) && (!f || !x.fil || x.fil.indexOf(f) >= 0) && (!w || rech(x.name + ' ' + x.cat).indexOf(w) >= 0) && (!c.n || !gs(x.id)); });
  }
  function nq(x) { return (x.txt.match(/^Q:/gm) || []).length; }
  window.ctE = function (e) { tmp.ct.e = e; tmp.ct.f = e === lsg('qcm_school') ? fil() : ''; R(true); };
  window.ctF = function (v) { tmp.ct.f = v; if (tmp.ct.e === lsg('qcm_school')) lss('qcm_fil', v); R(true); };
  window.ctQ = function (v) { tmp.ct.q = v; var z = document.getElementById('ctl'); if (z) z.innerHTML = liste(); };
  window.ctN = function () { tmp.ct.n = !tmp.ct.n; R(true); };
  window.ctAdd = function (id) { var x = CAT.filter(function (y) { return y.id === id; })[0]; if (!x) return; var n = addSets([x]); save(); try { suClose(); } catch (e) { } suToast(n ? 'Série ajoutée dans « ' + x.cat + ' ».' : 'Cette série est déjà là.'); R(true); };
  window.ctCat = function (cat) { var L = lis().filter(function (x) { return x.cat === cat && !gs(x.id); }), n = addSets(L); save(); suToast(n + (n > 1 ? ' séries ajoutées.' : ' série ajoutée.')); R(true); };
  window.ctAll = function () { var L = lis().filter(function (x) { return !gs(x.id); }); if (!tmp.ct.c) { tmp.ct.c = 1; R(true); return; } tmp.ct.c = 0; var n = addSets(L); save(); suToast(n + (n > 1 ? ' séries ajoutées.' : ' série ajoutée.')); R(true); };
  window.ctVoir = function (id) {
    var x = CAT.filter(function (y) { return y.id === id; })[0]; if (!x) return; var Q = parse(x.txt).Q, on = !!gs(id);
    suOpen("<h3 style='margin-top:0'>" + esc(x.name) + "</h3><p class='mu'>" + esc(x.cat) + ' · ' + Q.length + " questions corrigées. Aperçu :</p><ol class='ctq'>" + Q.slice(0, 6).map(function (q) { return '<li>' + esc(q.q) + '</li>'; }).join('') + '</ol>' + (on ? "<button class='btn' onclick='suClose();go(\"set\",\"" + id + "\")'>Ouvrir la série</button>" : "<button class='btn' onclick='ctAdd(\"" + id + "\")'>Ajouter à mes séries</button>"));
  };
  function liste() {
    var L = lis(), G = {}, h = ''; if (!L.length) return "<div class='cd'><p>Aucune série ne correspond. Change d’école, de filière ou de mot.</p></div>";
    L.forEach(function (x) { (G[x.cat] = G[x.cat] || []).push(x); });
    Object.keys(G).forEach(function (k) {
      var m = G[k].filter(function (x) { return !gs(x.id); }).length;
      h += "<div class='cd'><div class='cth'><b>" + esc(k) + '</b>' + (m > 1 ? "<button class='back' data-k=\"" + esc(k) + "\" onclick='ctCat(this.dataset.k)'>Ajouter les " + m + '</button>' : '') + '</div>' + G[k].map(function (x) {
        return "<div class='cts'><button onclick='ctVoir(\"" + x.id + "\")'><b>" + esc(x.name) + "</b><span class='mu'>" + nq(x) + ' questions · aperçu</span></button>' + (gs(x.id) ? "<span class='ctok'>Ajoutée</span>" : "<button class='btn' aria-label=\"" + esc('Ajouter ' + x.name) + "\" onclick='ctAdd(\"" + x.id + "\")'>Ajouter</button>") + '</div>'; }).join('') + '</div>';
    });
    return h;
  }
  V.cata = function () {
    var h = "<button class='back' onclick='go(\"home\")'>← Retour</button><h1>Catalogue</h1>", c = tmp.ct;
    if (!CAT) { charge().then(function () { if (view === 'cata') R(true); }, function () { tmp.cte = 1; if (view === 'cata') R(true); }); if (tmp.cte) { tmp.cte = 0; return h + "<div class='cd b'><p>Le catalogue n’a pas pu se charger. Vérifie ta connexion, puis réessaie.</p><button class='btn' onclick='R(true)'>Réessayer</button></div>"; } return h + "<p class='mu' role='status'>Chargement…</p>"; }
    if (!c) { var k = lsg('qcm_school'); c = tmp.ct = { e: school(k) ? k : '', f: school(k) ? fil() : '', q: '' }; }
    var L = lis(), m = L.filter(function (x) { return !gs(x.id); }).length, s = school(c.e);
    h += "<p class='mu'>" + CAT.length + ' séries de cours, niveau L1. Ce sont des bases générales : ton cours reste la référence. Tes séries de cours se créent toujours dans « Importer ».</p>'
      + "<div class='chips' role='group' aria-label='École'><button class='chip" + (c.e ? '' : ' on') + "' onclick='ctE(\"\")'>Toutes</button>" + SCHOOLS.map(function (x) { return "<button class='chip" + (c.e === x.id ? ' on' : '') + "' onclick='ctE(\"" + x.id + "\")'>" + esc(x.nom.replace(/^École d(e |’)/, '').replace(' Leadership Institute', '')) + '</button>'; }).join('') + '</div>'
      + (s ? "<label for='ctf'>Filière</label><select id='ctf' onchange='ctF(this.value)'><option value=''>Toutes les filières</option>" + s.fil.map(function (f) { return '<option' + (f === c.f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select>' : '')
      + "<input type='text' aria-label='Rechercher dans le catalogue' placeholder='Rechercher : contrat, SQL, marketing…' value='" + esc(c.q || '') + "' oninput='ctQ(this.value)'>"
      + "<label class='c'><input type='checkbox'" + (c.n ? ' checked' : '') + " onchange='ctN()'> Masquer les séries déjà ajoutées</label>";
    if (m > 1 && !c.q) h += "<button class='btn s' onclick='ctAll()'>" + (c.c ? 'Confirmer : ajouter ' + m + ' séries' : 'Ajouter les ' + m + ' séries affichées') + '</button>';
    return h + "<div id='ctl'>" + liste() + '</div>';
  };
  var imOld = V.imp;
  V.imp = function () { var h = imOld(), i = h.indexOf('</h1>'); return tmp.shr ? h : h.slice(0, i + 5) + "<div class='cd'><b>📚 Catalogue</b><p class='mu'>75 séries toutes prêtes, par école et par filière.</p><button class='btn s' onclick='go(\"cata\")'>Ouvrir le catalogue</button></div>" + h.slice(i + 5); };
  var ecOld = V.ecole;
  V.ecole = function () { var h = ecOld(); if (tmp.ec) h += "<p class='mu'>Après ce choix, le « Catalogue » te propose d’autres séries par filière et par matière.</p>"; return h; };

  /* ---------- Examen blanc : plusieurs séries d'un coup ---------- */
  function ebP() { var P = mixPool(), G = {}; P.forEach(function (r) { var s = gs(r[0]), k = (s && s.cat) || ''; (G[k] = G[k] || []).push(r); }); return G; }
  window.ebT = function (b) { var k = b.dataset.k, L = tmp.eb.m, i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else L.push(k); R(true); };
  window.ebN = function (x) { tmp.eb.n = x; R(true); };
  window.ebG = function () {
    var G = ebP(), e = tmp.eb, P = [], K = e.m.filter(function (k) { return G[k]; }); if (!K.length) { suToast('Choisis au moins une matière.'); return; }
    /* répartition équilibrée entre les matières choisies */
    var D = K.map(function (k) { return shuf(G[k]); }), i = 0; while (P.length < e.n && D.some(function (x) { return x.length; })) { var d = D[i++ % D.length]; if (d.length) P.push(d.pop()); }
    var mi = Math.max(1, Math.round(P.length * (e.t || 1))), ng = document.getElementById('ebng'), neg = !!(ng && ng.checked);
    startMix('mix-blanc', 'Examen blanc' + (K.length === 1 ? ' – ' + (K[0] || 'Sans matière') : ''), P); if (!SESS || SESS.setId !== 'mix-blanc') return;
    SESS.mode = 'exam'; SESS.end = Date.now() + mi * 60000; if (neg) SESS.neg = 0.25; saveS(); R();
  };
  V.blanc = function () {
    var G = ebP(), K = Object.keys(G), h = "<button class='back' onclick='go(\"home\")'>← Retour</button><h1>Examen blanc</h1><p class='mu'>ScoreUp compose un sujet avec les questions de plusieurs séries, chronométré et noté sur 20. Les corrections s’affichent à la fin.</p>";
    if (SESS) return h + "<div class='cd'><p>Une séance est déjà en cours. Termine-la avant de lancer un examen blanc.</p><button class='btn' onclick='resume()'>Reprendre</button></div>";
    if (!K.length) return h + "<div class='cd'><p>Ajoute d’abord des séries de QCM.</p><button class='btn' onclick='go(\"cata\")'>Ouvrir le catalogue</button></div>";
    var e = tmp.eb || (tmp.eb = { m: K.length === 1 ? K.slice() : [], n: 20, t: 1 }), tot = e.m.reduce(function (a, k) { return a + (G[k] ? G[k].length : 0); }, 0);
    h += "<div class='cd'><b>Matières</b>" + K.map(function (k) { return "<label class='ebc'><input type='checkbox' data-k=\"" + esc(k) + "\"" + (e.m.indexOf(k) >= 0 ? ' checked' : '') + " onchange='ebT(this)'><span>" + esc(k || 'Sans matière') + "</span><span class='mu' style='flex:none'>" + G[k].length + ' questions</span></label>'; }).join('') + '</div>'
      + "<div class='cd'><b>Nombre de questions</b><div class='chips'>" + [20, 30, 40, 60].map(function (x) { return "<button class='chip" + (e.n === x ? ' on' : '') + "' onclick='ebN(" + x + ")'>" + x + '</button>'; }).join('') + "</div><b>Temps par question</b><div class='chips'>" + [[0.75, '45 s'], [1, '1 min'], [1.5, '1 min 30'], [2, '2 min']].map(function (x) { return "<button class='chip" + (e.t === x[0] ? ' on' : '') + "' onclick='tmp.eb.t=" + x[0] + ";R(true)'>" + x[1] + '</button>'; }).join('') + "</div><label class='c'><input type='checkbox' id='ebng'> Points négatifs : −0,25 par mauvaise réponse</label></div>";
    var r = Math.min(e.n, tot);
    return h + "<button class='btn' onclick='ebG()'" + (r ? '' : ' disabled style="opacity:.5"') + '>Commencer' + (r ? ' : ' + r + ' questions, ' + Math.max(1, Math.round(r * e.t)) + ' min' : '') + '</button>';
  };

  /* ---------- Accueil : entrées communes aux deux interfaces ---------- */
  window.ctHome = function () { return "<div class='row'><button class='btn s' onclick='go(\"cata\")'>📚 Catalogue</button><button class='btn s' onclick='tmp.eb=null;go(\"blanc\")'>⏱️ Examen blanc</button></div>"; };

  /* ---------- Nouveautés de la version (une seule fois) ---------- */
  window.nouv = function () {
    if (lsg('qcm_wn') === WN) return; lss('qcm_wn', WN); if (!DB.sets.length || tmp.note) return;
    tmp.note = 'Nouveau : le Catalogue réunit 75 séries pour toutes les écoles, les Ateliers inventent des exercices corrigés par filière, et l’Examen blanc mélange tes séries en un sujet chronométré. Les réglages sont rangés par rubrique, avec la taille du texte. Tout est expliqué dans le Guide.';
  };

  /* ---------- Réglages par rubrique ---------- */
  var RB = [['pro', 'Profil', /prénom|école|langue|inviter/i], ['rev', 'Révision', /outils de révision|objectif|édition|série de jours|flamme|voix/i], ['aff', 'Affichage', /interface|apparence|accueil|confort/i], ['don', 'Données', /données|zone sensible|licence|version|installer/i], ['aid', 'Aide', /aide|propos/i]];
  window.rgG = function (k) { tmp.rg = k; tmp.rgq = ''; R(true); };
  window.rgQ = function (v) { tmp.rgq = v; filtre(); };
  function filtre() {
    var a = document.getElementById('app'), w = rech(tmp.rgq || '').trim(), n = 0; if (!a || view !== 'reg') return;
    a.querySelectorAll('.cd[data-g]').forEach(function (c) { var on = w ? rech(c.textContent).indexOf(w) >= 0 : (!tmp.rg || tmp.rg === c.dataset.g); c.style.display = on ? '' : 'none'; if (on) n++; });
    var z = document.getElementById('rgv'); if (z) z.style.display = n ? 'none' : '';
  }
  var regOld = V.reg;
  V.reg = function () {
    var t = document.createElement('template'); t.innerHTML = regOld(); var B = t.content, h1 = B.querySelector('h1');
    var conf = document.createElement('div'); conf.className = 'cd'; var z = +lsg('qcm_fs') || 1;
    conf.innerHTML = "<b>Confort de lecture</b><p class='mu'>Taille du texte dans toute l’appli.</p><div class='chips'>" + [[0.9, 'Petite'], [1, 'Normale'], [1.15, 'Grande'], [1.3, 'Très grande']].map(function (x) { return "<button class='chip" + (z === x[0] ? ' on' : '') + "' onclick='fsSet(" + x[0] + ")'>" + x[1] + '</button>'; }).join('') + "</div><label class='c'><input type='checkbox'" + (lsg('qcm_an') === '0' ? '' : ' checked') + " onchange='anSet(this.checked)'> Animations de l’interface</label>";
    var L = [].slice.call(B.querySelectorAll('.cd')).filter(function (c) { return !c.parentElement || !c.parentElement.closest('.cd'); });
    if (L.length) L[0].parentNode.insertBefore(conf, L[0]); L.push(conf);
    L.forEach(function (c) { var b = c.querySelector('b'), ti = b ? ICO.strip(b.textContent) : '', g = RB.filter(function (r) { return r[2].test(ti); })[0]; c.setAttribute('data-g', g ? g[0] : 'aid'); if (/mon école/i.test(ti)) c.insertAdjacentHTML('beforeend', filCard()); });
    if (h1) h1.insertAdjacentHTML('afterend', "<input type='text' aria-label='Rechercher un réglage' placeholder='Rechercher un réglage' value='" + esc(tmp.rgq || '') + "' oninput='rgQ(this.value)'><div class='chips' role='group' aria-label='Rubriques'>" + [['', 'Tout']].concat(RB).map(function (r) { return "<button class='chip" + ((tmp.rg || '') === r[0] ? ' on' : '') + "' onclick='rgG(\"" + r[0] + "\")'>" + r[1] + '</button>'; }).join('') + "</div><p class='mu' id='rgv' style='display:none'>Aucun réglage ne correspond.</p>");
    setTimeout(filtre, 0); var d = document.createElement('div'); d.appendChild(B); return d.innerHTML;
  };

  /* ---------- Guide ---------- */
  var gOld = V.info;
  V.info = function () {
    var h = gOld(), g = "<div class='cd'><b>📚 Catalogue</b><p>Le Catalogue réunit toutes les séries de ScoreUp, niveau L1. Choisis une école et une filière, touche une série pour voir ses premières questions, puis « Ajouter ». Elle se range dans sa matière. Ce sont des bases générales : si ton prof enseigne une autre règle, suis ton cours.</p></div>"
      + "<div class='cd'><b>🧮 Ateliers</b><p>Les Ateliers inventent des exercices à l’infini et les corrigent par calcul : numération, adressage IP, algorithmes, SQL, HTML et CSS, mathématiques financières, gestion, stocks, indicateurs RH et marketing, économie, scrutins, classements et cas pratiques de droit, capitales africaines, verbes anglais. Remplis les cases, puis touche « Corriger ». « Défi » enchaîne 10 exercices et te note sur 20. L’étoile place un atelier sur l’accueil.</p><p>Arrondis à deux décimales : ScoreUp accepte un petit écart. L’« Atelier de rédaction » te guide pour un cas pratique, une fiche d’arrêt, une dissertation ou un article, et garde tes brouillons sur ton téléphone.</p></div>"
      + "<div class='cd'><b>⏱️ Examen blanc</b><p>Choisis une ou plusieurs matières, le nombre de questions et le temps : ScoreUp compose un sujet équilibré à partir de tes séries, avec une note sur 20 et les corrections à la fin.</p></div>"
      + "<div class='cd'><b>⚙️ Réglages par rubrique</b><p>Les réglages sont rangés dans Profil, Révision, Affichage, Données et Aide, avec une recherche. Dans « Confort de lecture », choisis la taille du texte et coupe les animations. Dans « Mon école », indique ta filière : le Catalogue s’ouvre directement sur elle.</p></div>";
    var i = h.indexOf("<div class='cd'>"); return i >= 0 ? h.slice(0, i) + g + h.slice(i) : h + g;
  };
  var heOld = V.help;
  V.help = function () { var h = heOld(), i = h.indexOf("<div class='cd'>"), g = "<div class='cd'><b>Par où commencer ?</b><p>1. Ouvre le « Catalogue » et ajoute les séries de ta filière.<br>2. Entraîne-toi au calcul et à la méthode dans les « Ateliers ».<br>3. Ajoute tes propres cours avec une IA, comme expliqué plus bas.<br>4. Avant un partiel, lance un « Examen blanc ».</p><div class='row'><button class='btn s' onclick='go(\"cata\")'>Catalogue</button><button class='btn s' onclick='go(\"ateliers\")'>Ateliers</button></div></div>"; return i >= 0 ? h.slice(0, i) + g + h.slice(i) : h + g; };

  /* ---------- Menu ---------- */
  var ix = MNI.map(function (x) { return x && x[0]; }).indexOf('ann');
  MNI.splice(ix < 0 ? 1 : ix, 0, ['cata', '📚', 'Catalogue'], ['ateliers', '🧮', 'Ateliers'], ['blanc', '⏱️', 'Examen blanc']);

  /* ---------- Traduction de l'interface (les exercices restent en français) ---------- */
  try {
    var EN = { 'Catalogue': 'Catalogue', 'Calculs de gestion': 'Business calculations', 'Ateliers': 'Workshops', 'Examen blanc': 'Mock exam', '← Ateliers': '← Workshops', 'Ajouter': 'Add', 'Ajoutée': 'Added', 'Toutes les filières': 'All programmes', 'Filière': 'Programme', 'Ma filière': 'My programme', 'Masquer les séries déjà ajoutées': 'Hide sets already added', 'Rechercher un réglage': 'Search settings', 'Tout': 'All', 'Profil': 'Profile', 'Révision': 'Study', 'Affichage': 'Display', 'Données': 'Data', 'Aide': 'Help', 'Confort de lecture': 'Reading comfort', 'Taille du texte dans toute l’appli.': 'Text size across the app.', 'Petite': 'Small', 'Normale': 'Normal', 'Grande': 'Large', 'Très grande': 'Very large', 'Animations de l’interface': 'Interface animations', 'Corriger': 'Check', 'Voir le corrigé': 'See the solution', 'Corrigé détaillé': 'Detailed solution', 'Nouvel exercice →': 'New exercise →', 'Exercice suivant →': 'Next exercise →', 'Voir ma note': 'See my grade', '🎯 Défi : 10 exercices notés sur 20': '🎯 Challenge: 10 exercises graded out of 20', 'Quitter le défi': 'Leave the challenge', 'Défi terminé': 'Challenge complete', 'Refaire un défi': 'New challenge', 'Entraînement libre': 'Free practice', '✅ Tout est juste !': '✅ All correct!', 'Des exercices inventés à l’infini, avec un corrigé détaillé. L’étoile affiche un atelier sur ton accueil.': 'Endless generated exercises with detailed solutions. The star shows a workshop on your home screen.', 'Pour les autres écoles': 'For the other schools', 'Tous les ateliers': 'All workshops', 'Matières': 'Subjects', 'Nombre de questions': 'Number of questions', 'Temps par question': 'Time per question', 'Points négatifs : −0,25 par mauvaise réponse': 'Negative marking: −0.25 per wrong answer', '📚 Catalogue': '📚 Catalogue', '⏱️ Examen blanc': '⏱️ Mock exam', 'ScoreUp compose un sujet avec les questions de plusieurs séries, chronométré et noté sur 20. Les corrections s’affichent à la fin.': 'ScoreUp builds a timed paper from several sets, graded out of 20. Solutions appear at the end.', 'Ajouter à mes séries': 'Add to my sets', 'Ouvrir la série': 'Open the set', 'Vérifier': 'Check', 'Voir une solution': 'See a solution', 'Masquer la solution': 'Hide the solution', 'Défi suivant →': 'Next challenge →', 'Choisir': 'Choose', 'Résultat': 'Result', 'Réponse': 'Answer', 'Chargement…': 'Loading…' };
    for (var k in EN) if (!window.TLL_EN[k]) window.TLL_EN[k] = EN[k];
    if (TLL.maj) TLL.maj(); /* le dictionnaire a pu être lu avant ces ajouts et ceux de nouvelle-interface.js */
  } catch (e) { }
  try { if (document.getElementById('app').innerHTML) R(true); } catch (e) { }
})();
