/* =====================================================================
   ScoreUp — Atelier Excel, saisie comme dans Excel :
   1. « Insérer une fonction » (fx) : choix d'une fonction par catégorie,
      puis une case par argument, avec aperçu du résultat ;
   2. aide pendant la frappe : fonctions proposées, argument en cours ;
   3. souris et clavier : glisser pour prendre une plage, F4 pour les $,
      Tab pour compléter, Entrée pour essayer.
   Chargé après atelier-excel.js, qui fournit window.XLS.
   ===================================================================== */
(function () {
  'use strict';
  /* nom : [catégorie, à quoi elle sert, [argument, explication, 1 = facultatif, 1 = critère]…] */
  var V1 = ['Valeur_logique1', 'Première condition, par exemple B2>10.'], V2 = ['Valeur_logique2', 'Deuxième condition.', 1], V3 = ['Valeur_logique3', 'Troisième condition.', 1];
  var N1 = ['Nombre1', 'La plage de nombres, par exemple B2:B7.'], N2 = ['Nombre2', 'Une autre plage ou un autre nombre.', 1], DS = [['Numéro_de_série', 'La cellule qui contient la date.']], T0 = ['Texte', 'Le texte ou la cellule.'];
  var CR = 'Ce qu’il faut trouver : Dakar, >=10, ou une cellule.';
  function ens(so) { return so.concat([['Plage_critères1', 'La colonne où chercher le premier critère.'], ['Critères1', CR, 0, 1], ['Plage_critères2', 'La colonne où chercher le deuxième critère.', 1], ['Critères2', CR, 1, 1]]); }
  var D = {
    SI: ['Logique', 'Affiche un résultat si la condition est vraie, un autre si elle est fausse.', ['Test_logique', 'La condition, par exemple B2>=10.'], ['Valeur_si_vrai', 'Ce qu’on affiche si la condition est vraie.'], ['Valeur_si_faux', 'Ce qu’on affiche sinon. Tu peux y mettre un autre SI.', 1]],
    ET: ['Logique', 'VRAI si toutes les conditions sont vraies.', V1, V2, V3], OU: ['Logique', 'VRAI si au moins une condition est vraie.', V1, V2, V3], NON: ['Logique', 'Inverse une condition.', ['Valeur_logique', 'La condition à inverser.']],
    SIERREUR: ['Logique', 'Remplace un message d’erreur par une valeur de ton choix.', ['Valeur', 'La formule à surveiller.'], ['Valeur_si_erreur', 'Ce qu’on affiche en cas d’erreur.']],
    SOMME: ['Maths et trigonométrie', 'Additionne les nombres d’une plage.', N1, N2], 'SOMME.SI': ['Maths et trigonométrie', 'Additionne les lignes qui remplissent une condition.', ['Plage', 'La colonne où chercher.'], ['Critère', CR, 0, 1], ['Somme_plage', 'La colonne à additionner.', 1]],
    'SOMME.SI.ENS': ['Maths et trigonométrie', 'Additionne les lignes qui remplissent plusieurs conditions.'].concat(ens([['Plage_somme', 'La colonne à additionner. Ici, elle vient en premier.']])), ARRONDI: ['Maths et trigonométrie', 'Arrondit un nombre.', ['Nombre', 'Le nombre ou le calcul à arrondir.'], ['No_chiffres', 'Le nombre de décimales.']], SOMMEPROD: ['Maths et trigonométrie', 'Multiplie des plages ligne par ligne, puis additionne.', ['Matrice1', 'La première plage.'], ['Matrice2', 'La deuxième plage, de même taille.', 1]],
    MOYENNE: ['Statistiques', 'Calcule la moyenne.', N1, N2], MAX: ['Statistiques', 'Donne la plus grande valeur.', N1, N2], MIN: ['Statistiques', 'Donne la plus petite valeur.', N1, N2], NB: ['Statistiques', 'Compte les cellules qui contiennent un nombre.', ['Valeur1', 'La plage à compter.'], ['Valeur2', 'Une autre plage.', 1]], NBVAL: ['Statistiques', 'Compte les cellules remplies, texte compris.', ['Valeur1', 'La plage à compter.'], ['Valeur2', 'Une autre plage.', 1]],
    'NB.SI': ['Statistiques', 'Compte les lignes qui remplissent une condition.', ['Plage', 'La colonne où chercher.'], ['Critère', CR, 0, 1]], 'NB.SI.ENS': ['Statistiques', 'Compte les lignes qui remplissent plusieurs conditions.'].concat(ens([])), 'MOYENNE.SI': ['Statistiques', 'Moyenne des lignes qui remplissent une condition.', ['Plage', 'La colonne où chercher.'], ['Critères', CR, 0, 1], ['Plage_moyenne', 'La colonne dont on veut la moyenne.', 1]], 'GRANDE.VALEUR': ['Statistiques', 'Donne la 1re, 2e, 3e… plus grande valeur.', ['Matrice', 'La plage de nombres.'], ['K', 'Le rang : 2 pour la deuxième plus grande.']],
    RECHERCHEV: ['Recherche et référence', 'Cherche dans la première colonne d’un tableau et renvoie une autre colonne.', ['Valeur_cherchée', 'Ce que tu cherches, par exemple A2.'], ['Table_matrice', 'Tout le tableau. La valeur cherchée doit être dans sa première colonne.'], ['No_index_col', 'Le numéro de la colonne à renvoyer, compté depuis le début du tableau.'], ['Valeur_proche', 'FAUX pour une valeur exacte, VRAI pour une tranche.', 1]],
    RECHERCHEX: ['Recherche et référence', 'Cherche une valeur dans une colonne et renvoie la même ligne d’une autre colonne.', ['Valeur_cherchée', 'Ce que tu cherches, par exemple A2.'], ['Tableau_recherche', 'La colonne où chercher.'], ['Tableau_renvoyé', 'La colonne du résultat.'], ['Si_non_trouvé', 'Le texte à afficher si rien n’est trouvé.', 1]],
    INDEX: ['Recherche et référence', 'Renvoie la valeur placée à une position.', ['Matrice', 'La plage où prendre le résultat.'], ['No_lig', 'La ligne : souvent un EQUIV.'], ['No_col', 'La colonne, si la plage en a plusieurs.', 1]], EQUIV: ['Recherche et référence', 'Donne la position d’une valeur dans une liste.', ['Valeur_cherchée', 'Ce que tu cherches.'], ['Tableau_recherche', 'La liste où chercher : une seule colonne ou une seule ligne.'], ['Type', '0 pour une valeur exacte.', 1]],
    'MOIS.DECALER': ['Date et heure', 'Avance ou recule une date de plusieurs mois.', ['Date_départ', 'La cellule de la date.'], ['Mois', 'Le nombre de mois à ajouter.']], 'FIN.MOIS': ['Date et heure', 'Donne le dernier jour d’un mois.', ['Date_départ', 'La cellule de la date.'], ['Mois', 'Le nombre de mois à ajouter, 0 pour le mois même.']], ANNEE: ['Date et heure', 'Extrait l’année d’une date.'].concat(DS), MOIS: ['Date et heure', 'Extrait le mois d’une date (1 à 12).'].concat(DS), JOUR: ['Date et heure', 'Extrait le jour d’une date.'].concat(DS),
    GAUCHE: ['Texte', 'Garde les premiers caractères.', T0, ['No_car', 'Le nombre de caractères.', 1]], DROITE: ['Texte', 'Garde les derniers caractères.', T0, ['No_car', 'Le nombre de caractères.', 1]], CONCATENER: ['Texte', 'Colle plusieurs textes ensemble.', ['Texte1', 'Le premier texte.'], ['Texte2', 'Le deuxième texte.', 1], ['Texte3', 'Le troisième texte.', 1]]
  };
  var CA = ['Logique', 'Recherche et référence', 'Maths et trigonométrie', 'Statistiques', 'Date et heure', 'Texte', 'Financier', 'Information'];
  /* les autres fonctions connues du calculateur, d'après leur modèle « NOM(arg;[facultatif]) » */
  var AU = { 'NB.VIDE': [3, 'Compte les cellules vides.'], 'ARRONDI.SUP': [2, 'Arrondit toujours vers le haut.'], 'ARRONDI.INF': [2, 'Arrondit toujours vers le bas.'], ABS: [2, 'Enlève le signe moins.'], ENT: [2, 'Garde la partie entière.'], 'SI.CONDITIONS': [0, 'Teste plusieurs conditions à la suite, sans SI imbriqués.'], 'MOYENNE.SI.ENS': [3, 'Moyenne avec plusieurs conditions.'], 'MAX.SI.ENS': [3, 'Plus grande valeur avec conditions.'], 'MIN.SI.ENS': [3, 'Plus petite valeur avec conditions.'], RECHERCHEH: [1, 'Comme RECHERCHEV, mais dans la première ligne.'], EQUIVX: [1, 'Version récente d’EQUIV, exacte par défaut.'], DATE: [4, 'Construit une date.'], DATEDIF: [4, 'Durée entre deux dates, en "y", "m" ou "d". Excel ne la propose pas dans sa liste, mais elle marche si on la tape.'], STXT: [5, 'Extrait une partie d’un texte.'], NBCAR: [5, 'Compte les caractères.'], MAJUSCULE: [5, 'Met en majuscules.'], MINUSCULE: [5, 'Met en minuscules.'], SUPPRESPACE: [5, 'Enlève les espaces en trop.'], CONCAT: [5, 'Colle des textes ou une plage.'], RANG: [3, 'Classement d’un nombre dans une liste.'], 'PETITE.VALEUR': [3, 'Donne la 1re, 2e, 3e… plus petite valeur.'] };
  Object.keys(XLC.FN).sort().forEach(function (n) {
    if (D[n]) return; var f = XLC.FN[n], a = AU[n], g = (f[3] || '').match(/\(([\s\S]*)\)$/); if (!a && !f[5]) return;
    D[n] = [a ? CA[a[0]] : f[4], a ? a[1] : f[5]].concat((g && g[1] ? g[1].split(';') : []).map(function (x, i) { var o = /^\[/.test(x); x = x.replace(/[\[\]"]/g, ''); return [x.charAt(0).toUpperCase() + x.slice(1).replace(/ /g, '_'), 'Une valeur, une cellule ou une plage.', o || i >= f[0] ? 1 : 0, /critère\d*$/.test(x) ? 1 : 0]; }));
  });
  function args(n) { return D[n].slice(2); }
  var FX = null;
  function boite(i) { return document.getElementById('xf' + i); }
  function quoi(i) { var e = xlQui(); return e && e.f[i]; }

  /* ---------- 1. Insérer une fonction ---------- */
  window.xfOuvre = function (i) { if (FX && FX.i === i && boite(i).innerHTML) { xfFerme(); return; } if (FX) xfFerme(); var x = document.getElementById('at' + i), p = x.selectionStart == null ? x.value.length : x.selectionStart; FX = { i: i, p: p, c: 'Logique', q: '' }; liste(); };
  window.xfOn = function () { return !!(FX && FX.n); };
  window.xfFerme = function () { var b = FX && boite(FX.i); if (b) b.innerHTML = ''; var i = FX && FX.i; FX = null; if (i != null) FOCX(i); };
  function noms() { var q = XLC.plat(FX.q).trim().toLowerCase(); return Object.keys(D).filter(function (n) { return q ? (n + ' ' + XLC.plat(D[n][1])).toLowerCase().indexOf(q) >= 0 : D[n][0] === FX.c; }); }
  function lignes() { var L = noms(); return L.length ? L.map(function (n) { return "<button type='button' class='xfl' data-noic='1' onclick='xfPrend(\"" + n + "\")'><b>" + n + '</b><span>' + esc(D[n][1]) + '</span></button>'; }).join('') : "<p class='mu'>Aucune fonction trouvée.</p>"; }
  function liste() {
    boite(FX.i).innerHTML = "<div class='xfb' role='dialog' aria-label='Insérer une fonction'><div class='xfh'><b>Insérer une fonction</b><button type='button' class='back' onclick='xfFerme()'>Fermer</button></div><input type='text' class='xfq' placeholder='Rechercher une fonction' aria-label='Rechercher une fonction' value='" + esc(FX.q) + "' oninput='xfQ(this.value)'><div class='chips'>" + CA.map(function (c, k) { return "<button type='button' class='chip" + (c === FX.c && !FX.q ? ' on' : '') + "' onclick='xfC(" + k + ")'>" + c + '</button>'; }).join('') + "</div><div id='xfn' class='xfn'>" + lignes() + "</div><p class='mu xp'>Dans Excel : onglet <b>Formules</b> › <b>Insérer une fonction</b>, ou le bouton <b>fx</b> à gauche de la barre de formule. Les catégories portent les mêmes noms.</p></div>";
  }
  window.xfQ = function (v) { FX.q = v; document.getElementById('xfn').innerHTML = lignes(); };
  window.xfC = function (k) { FX.c = CA[k]; FX.q = ''; liste(); };
  window.xfPrend = function (n) {
    FX.n = n; FX.v = args(n).map(function () { return ''; });
    boite(FX.i).innerHTML = "<div class='xfb' role='dialog' aria-label='Arguments de la fonction'><div class='xfh'><b data-noic='1'>" + n + "</b><button type='button' class='back' onclick='xfRet()'>← Autres fonctions</button></div><p class='xp'>" + esc(D[n][1]) + '</p>' + args(n).map(function (a, k) { return "<div class='xfa'><label for='xa" + k + "' data-noic='1'>" + (a[2] ? a[0] : '<b>' + a[0] + '</b>') + "</label><input class='sti xli xag' type='text' id='xa" + k + "' autocapitalize='off' autocorrect='off' autocomplete='off' spellcheck='false' onfocus='xlF(this);xfD(" + k + ")' oninput='xfV(" + k + ",this.value)' onblur='xfN(" + k + ",this)' onkeydown='if(event.key===\"Enter\"){event.preventDefault();xfOk()}'><span id='xv" + k + "' data-noic='1'></span></div>"; }).join('')
      + "<p class='xp' id='xfd'></p><p class='xp'>Résultat : <b id='xfr' data-noic='1'></b></p><div class='row'><button type='button' class='btn' onclick='xfOk()'>OK</button><button type='button' class='btn s' onclick='xfFerme()'>Annuler</button></div><p class='mu xp'>Les noms en gras sont obligatoires, comme dans Excel.</p></div>";
    apercu(); var x0 = document.getElementById('xa0'); if (x0) x0.focus({ preventScroll: true });
  };
  window.xfRet = function () { FX.n = null; liste(); };
  window.xfD = function (k) { var a = args(FX.n)[k], d = document.getElementById('xfd'); if (d) d.innerHTML = '<b>' + a[0] + '</b> : ' + esc(a[1]) + (a[2] ? ' Facultatif.' : ''); };
  /* comme Excel, ajoute les guillemets oubliés autour d'un texte ou d'un critère */
  function net(k, v) { v = String(v).trim().replace(/^=(?=[^=])/, function (m) { return args(FX.n)[k][3] ? m : ''; }); if (!v || /["“”«]/.test(v)) return v; if (args(FX.n)[k][3] && /^(<=|>=|<>|<|>|=)[^&]*$/.test(v)) return '"' + v + '"'; return XLC.lis('=' + v).er && /^[A-Za-zÀ-ÿ][^"();=<>&+*\/]*$/.test(v) ? '"' + v + '"' : v; }
  window.xfN = function (k, x) { if (!FX || !FX.n) return; var v = net(k, x.value); if (v !== x.value) { x.value = v; xfV(k, v); } };
  window.xfV = function (k, v) { if (!FX) return; FX.v[k] = v; apercu(); };
  function appel() { var L = FX.v.map(function (v, k) { return net(k, v); }); while (L.length && !L[L.length - 1]) L.pop(); return FX.n + '(' + L.join(';') + ')'; }
  function court(r, f) { if (r.t) { var L = r.t.slice(0, 4).map(function (x) { return x === null ? 'vide' : XLS.aff(x); }); return '{ ' + L.join(' ; ') + (r.t.length > 4 ? ' ; …' : '') + ' }'; } return r.er ? r.er : XLS.aff(r.v, f); }
  function apercu() {
    var f = quoi(FX.i); if (!f) return; var A = args(FX.n);
    A.forEach(function (a, k) { var o = document.getElementById('xv' + k), v = net(k, FX.v[k]); if (!o) return; if (!v) { o.innerHTML = ''; return; } var r = XLC.calc('=' + v, f.sh), g = v.match(/^\$?([A-Z]{1,2})\$?(\d+)$/i); o.innerHTML = '= ' + court(r, g && XLS.fmt(f.sh, g[1].toUpperCase() + g[2])); });
    var o = document.getElementById('xfr'), pret = A.every(function (a, k) { return a[2] || FX.v[k].trim(); }), r = pret && XLC.calc('=' + appel(), f.sh); o.innerHTML = !pret ? '…' : court(r, XLS.fmt(f.sh, f.at)) + (r.er && !r.t ? "</b><br><span class='mu'>" + esc(r.m) + '</span><b>' : '');
  }
  window.xfOk = function () {
    var A = args(FX.n), m = A.findIndex(function (a, k) { return !a[2] && !FX.v[k].trim(); }); if (m >= 0) { suToast('Remplis ' + A[m][0] + '.'); document.getElementById('xa' + m).focus(); return; }
    var x = document.getElementById('at' + FX.i), s = x.value, p = Math.min(FX.p, s.length), t = appel(); if (!s.trim()) { s = ''; p = 0; t = '=' + t; } else if (p === 0) p = s.length;
    var i = FX.i; xfFerme(); XLS.pose(document.getElementById('at' + i), s.slice(0, p) + t + s.slice(p), p + t.length);
  };

  /* ---------- 2. Aide pendant la frappe ---------- */
  function ou(s) { var P = [], q = 0, m; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '"') { q = !q; continue; } if (q) continue; if (c === '(') { m = s.slice(0, i).match(/([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ.]*)\s*$/); P.push({ n: m ? XLC.plat(m[1]).toUpperCase() : '', k: 0 }); } else if (c === ')') P.pop(); else if (c === ';' && P.length) P[P.length - 1].k++; } return q ? null : P[P.length - 1] || {}; }
  function debut(x) { var p = x.selectionStart == null ? x.value.length : x.selectionStart, L = x.value.slice(0, p), o = ou(L), g; if (!o || L[0] !== '=') return { L: L, o: o }; g = L.match(/(^=|[(;=<>+\-*\/&^])\s*([A-Za-z][A-Za-z.]*)$/); return { L: L, o: o, w: g && g[2].toUpperCase() }; }
  function propose(w) { return w ? Object.keys(D).filter(function (n) { return n.indexOf(w) === 0; }).slice(0, 6) : []; }
  function aide(x) {
    var h = document.getElementById('xh' + x.id.slice(2)); if (!h) return; var d = debut(x), L = propose(d.w), o = d.o;
    if (L.length) h.innerHTML = L.map(function (n) { return "<button type='button' class='chip' data-noic='1' title='" + esc(D[n][1]) + "' onpointerdown='event.preventDefault()' onclick='xhPrend(\"" + x.id + '","' + n + "\")'>" + n + '</button>'; }).join('');
    else if (o && o.n && D[o.n]) { var A = args(o.n); h.innerHTML = "<span data-noic='1'>" + o.n + '(' + A.map(function (a, k) { var t = a[2] ? '[' + a[0] + ']' : a[0]; return k === o.k ? '<b>' + t + '</b>' : t; }).join(' ; ') + ')</span>'; }
    else h.innerHTML = '';
  }
  window.xhPrend = function (id, n) { var x = document.getElementById(id), p = x.selectionStart == null ? x.value.length : x.selectionStart, L = x.value.slice(0, p).replace(/[A-Za-z.]+$/, '') + n + '('; XLS.pose(x, L + x.value.slice(p), L.length); };
  document.addEventListener('input', function (e) { var x = e.target; if (x && x.classList && x.classList.contains('xli') && /^at/.test(x.id)) aide(x); });
  ['keyup', 'click'].forEach(function (n) { document.addEventListener(n, function (e) { var x = document.activeElement; if (x && x.classList && x.classList.contains('xli') && /^at/.test(x.id)) aide(x); }); });

  /* ---------- 3. Clavier et souris ---------- */
  document.addEventListener('keydown', function (e) {
    var x = e.target; if (!x || !x.classList || !x.classList.contains('xli')) return;
    if (e.key === 'F4') { e.preventDefault(); XLS.dollar(); return; }
    if (e.key === 'F3' && e.shiftKey && /^at/.test(x.id)) { e.preventDefault(); xfOuvre(+x.id.slice(2)); return; }
    if (e.key === 'Escape' && FX) { e.preventDefault(); e.stopPropagation(); xfFerme(); return; }
    if (e.key === 'Tab' && !e.shiftKey && /^at/.test(x.id)) { var L = propose(debut(x).w); if (L.length) { e.preventDefault(); xhPrend(x.id, L[0]); } }
  });
  var G = null;
  function td(e) { var t = e.target && e.target.closest && e.target.closest('.xls td'); return t && t.dataset.c ? t : null; }
  function zone(a, b) { var A = XLS.A(a), B = XLS.A(b); return [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[0], B[0]), Math.max(A[1], B[1])]; }
  function peint(z) { if (!G) return; [].forEach.call(G.t.querySelectorAll('td'), function (d) { var p = XLS.A(d.dataset.c); d.classList.toggle('xz', !!z && p[0] >= z[0] && p[0] <= z[2] && p[1] >= z[1] && p[1] <= z[3]); }); }
  document.addEventListener('pointerdown', function (e) { var t = td(e); if (!t || e.pointerType !== 'mouse' || e.button || !document.querySelector('input.xli:not(:disabled)')) return; G = { t: t.closest('table'), a: t.dataset.c, b: t.dataset.c }; });
  document.addEventListener('mousedown', function (e) { if (td(e) && document.querySelector('input.xli:not(:disabled)')) e.preventDefault(); /* garde le curseur dans la formule */ });
  document.addEventListener('pointerover', function (e) { if (!G) return; var t = td(e); if (!t || t.closest('table') !== G.t) return; G.b = t.dataset.c; peint(G.a === G.b ? null : zone(G.a, G.b)); });
  document.addEventListener('pointerup', function () { if (!G) return; var g = G; peint(null); G = null; if (g.a !== g.b) { var z = zone(g.a, g.b); XLS.cellule(XLC.lt(z[0]) + z[1] + ':' + XLC.lt(z[2]) + z[3]); } });

  var st = document.createElement('style');
  st.textContent = '.xfb{border:1px solid var(--bd);border-radius:12px;padding:12px;margin:8px 0;background:var(--cd);box-shadow:0 8px 24px rgba(16,26,61,.14)}.xfh{display:flex;justify-content:space-between;align-items:center;gap:8px}.xfh .back{padding:4px 0;margin:0}.xfq{width:100%;box-sizing:border-box;margin:8px 0}.xfn{max-height:260px;overflow-y:auto;border-top:1px solid var(--bd)}.xfl{display:block;width:100%;text-align:left;padding:9px 4px;border:0;border-bottom:1px solid var(--bd);background:none;color:var(--tx);font:inherit;cursor:pointer}.xfl:hover{background:var(--bg)}.xfl span{display:block;font-size:13px;color:var(--mu)}'
    + '.xfa{display:grid;grid-template-columns:1fr;gap:3px;margin:8px 0}.xfa label{font-size:14px;margin:0;font-weight:400}.xfa input{width:100%;box-sizing:border-box;text-align:left;font:16px ui-monospace,Menlo,Consolas,monospace}.xfa span{font-size:13px;color:var(--mu);min-height:1em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.xh{min-height:26px;font-size:13px;color:var(--mu);line-height:1.6;overflow-wrap:anywhere}.xh .chip{margin:2px 4px 2px 0;padding:4px 10px;font-size:13px}.xh b{color:var(--tx)}.xls td.xz{background:var(--ac)!important;color:var(--ax)}.xls td{user-select:none;-webkit-user-select:none}'
    + '@media(min-width:900px){.xfb{position:fixed;z-index:30;top:12px;right:max(14px,calc(50vw - 606px));width:372px;margin:0;box-sizing:border-box;max-height:calc(100vh - 100px);overflow-y:auto}.xfb .chips .chip{padding:5px 10px;font-size:13px}.xfn{max-height:300px}}';
  document.head.appendChild(st);
})();
