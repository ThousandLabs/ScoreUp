/* =====================================================================
   ScoreUp — Atelier Excel : fiches méthode, exercices de formules et
   examen guidé. Le calcul est dans excel-calcul.js (XLC).
   Une formule est juste si elle donne le même résultat que le modèle sur
   la feuille affichée ET sur 8 autres feuilles tirées au hasard, dans
   chaque cellule recopiée : toute méthode correcte est donc acceptée.
   Case formule : {t: "x", l: libellé, at: première cellule, dn / rt :
   nombre de recopies vers le bas / la droite, a: modèle, need: fonctions
   demandées, sh: feuille, mk: fabrique d'une autre feuille}.
   ===================================================================== */
(function () {
  'use strict';
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function one(L) { return L[rnd(0, L.length - 1)]; }
  function some(L, n) { return shuf(L).slice(0, n); }
  function P(s) { return '<p>' + s + '</p>'; }
  function K(s) { return "<code class='xf' data-noic='1'>" + esc(s) + '</code>'; }
  function seq(n, f) { var L = [], i; for (i = 0; i < n; i++) L.push(f(i)); return L; }
  function dis(n, f) { var L = [], x, g = 0; while (L.length < n && g++ < 9999) { x = f(); if (L.indexOf(x) < 0) L.push(x); } return L; }
  function D(a, b) { return XLC.ser(rnd(a, b), rnd(1, 12), rnd(1, 28)); }
  function A(ad) { var g = ad.match(/^([A-Z]+)(\d+)$/); return [XLC.nl(g[1]), +g[2]]; }
  var PN = ['Awa', 'Moussa', 'Fatou', 'Ibrahima', 'Aminata', 'Cheikh', 'Khady', 'Ousmane', 'Mariama', 'Abdou', 'Coumba', 'Babacar', 'Ndèye', 'Lamine', 'Rokhaya', 'Modou'], NF = ['Diallo', 'Fall', 'Sarr', 'Ba', 'Faye', 'Gueye', 'Sow', 'Diouf'], VI = ['Dakar', 'Thiès', 'Saint-Louis', 'Kaolack', 'Ziguinchor'], PR = ['Clavier', 'Souris', 'Écran', 'Casque', 'Câble', 'Chargeur', 'Webcam', 'Imprimante'];

  /* ---------- Feuille ---------- */
  function fe(head, rows, fm, plus, fc) { var c = {}; [head].concat(rows).forEach(function (r, i) { r.forEach(function (v, j) { if (v !== '' && v != null) c[XLC.lt(j + 1) + (i + 1)] = v; }); }); for (var k in plus || {}) c[k] = plus[k]; var n = 1, m = 1; Object.keys(c).forEach(function (k) { var z = A(k); m = Math.max(m, z[0]); n = Math.max(n, z[1]); }); return { c: c, n: n, m: Math.max(m, head.length), fm: fm || {}, fc: fc || {} }; }
  function nb(v, d) { return v.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/[\u202f\u00a0]/g, '\u00a0'); }
  function aff(v, f) { if (v === true) return 'VRAI'; if (v === false) return 'FAUX'; if (v == null) return ''; if (typeof v !== 'number') return esc(v); return f === 'd' && v > 0 ? XLC.dtx(v) : f === 'p' ? nb(v * 100, 1) + '\u00a0%' : nb(v, 2); }
  function fmt(s, ad) { return s.fc[ad] || s.fm[A(ad)[0] && XLC.lt(A(ad)[0])]; }
  function cells(f) { var a = A(f.at), L = [], i, j; for (i = 0; i <= (f.dn || 0); i++) for (j = 0; j <= (f.rt || 0); j++) L.push([XLC.lt(a[0] + j) + (a[1] + i), i, j]); return L; }
  /* feuille en HTML ; cb = cellules à remplir ; z = [col. début, col. fin, dernière ligne] */
  function dess(s, cb, z, res) {
    var q1 = cb && cb.d || (cb ? [cb[0]] : []);
    var a = z ? z[0] : 1, b = z ? z[1] : s.m, n = z && z[2] || s.n, i, j, h = "<div class='tw xls' data-noic='1'><table><tr><th></th>";
    for (j = a; j <= b; j++) h += '<th>' + XLC.lt(j) + '</th>'; h += '</tr>';
    for (i = 1; i <= n; i++) { h += '<tr><th>' + i + '</th>'; for (j = a; j <= b; j++) { var ad = XLC.lt(j) + i, v = s.c[ad], t = cb && cb.indexOf(ad); h += "<td data-c='" + ad + "' onclick='xlC(this)' class='" + (i === 1 ? 'xh ' : '') + (typeof v === 'number' ? 'n ' : '') + (cb && t >= 0 ? (q1.indexOf(ad) < 0 ? 'xq2' : 'xq') : '') + "'>" + (res && t >= 0 ? aff(res[ad], fmt(s, ad)) : q1.indexOf(ad) >= 0 ? '?' : aff(v, fmt(s, ad))) + '</td>'; } h += '</tr>'; }
    return h + '</table></div>';
  }

  /* ---------- Correction d'une formule ---------- */
  function egal(a, b) { if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); if (typeof a === 'string' && typeof b === 'string') { var f = function (x) { return XLC.plat(x).trim().toLowerCase().replace(/\s+/g, ' '); }; return f(a) === f(b); } return a === b; }
  function dit(r, f) { return r.er ? r.er : r.v === '' ? 'une case vide' : typeof r.v === 'string' ? '« ' + r.v + ' »' : aff(r.v, f); }
  var MEM = {};
  function lu(s) { return MEM[s] || (MEM[s] = XLC.lis(s)); }
  /* {ok, m: message} */
  function juge(f, txt) {
    var p = XLC.lis(txt), mo = lu(f.a), i, q, C = cells(f), S = f.sh, r, w, m;
    if (p.er) return { ok: 0, m: (p.sy ? '' : p.er + ' ') + p.m };
    var N = XLC.noms(p.a), nn = N.map(function (x) { return x[0]; }), sd = !/\$/.test(txt);
    function piste() {
      if (N.some(function (x) { return (x[0] === 'RECHERCHEV' || x[0] === 'RECHERCHEH') && x[1] === 3; }) && !/VRAI/.test(f.a)) return ' Il manque FAUX à la fin de ta recherche : sans lui, Excel cherche une valeur approchée.';
      if (N.some(function (x) { return x[0] === 'EQUIV' && x[1] === 2; })) return ' Il manque le 0 à la fin d’EQUIV : sans lui, Excel cherche une valeur approchée.';
      return '';
    }
    /* la 1re cellule est toujours juste, seule la recopie échoue : c'est un problème de $ */
    function fige() { if (!/\$/.test(f.a)) return false; for (var g = 0; g < 8; g++) { var T = f.mk(), u = XLC.lance(p.a, T, 0, 0), y = XLC.lance(mo.a, T, 0, 0); if (u.er ? y.er !== u.er : y.er || !egal(u.v, y.v)) return false; } return true; }
    for (q = 0; q <= 8; q++) {
      if (q) S = f.mk();
      for (i = 0; i < C.length; i++) {
        r = XLC.lance(p.a, S, C[i][1], C[i][2]); w = XLC.lance(mo.a, S, C[i][1], C[i][2]);
        if (r.er ? w.er === r.er : !w.er && egal(r.v, w.v)) continue;
        var F = fmt(S, C[i][0]);
        if (q) return { ok: 0, m: 'Le résultat est bon avec ces données, mais il devient faux avec d’autres valeurs.' + (piste() || (nn.length || /[A-Z]+\$?\d/i.test(txt) ? ' Vérifie les cas limites (>= ou >, <= ou <), les cellules choisies et les valeurs écrites à la main.' : ' Utilise les cellules du tableau au lieu d’écrire les valeurs à la main.')) };
        if (i) { m = f.at + ' est juste, mais en recopiant ta formule, ' + C[i][0] + ' donne ' + dit(r, F) + ' au lieu de ' + dit(w, F) + '.'; return { ok: 0, m: m + (piste() || (!fige() ? ' Ta formule ne marche pas sur toutes les lignes : relis l’énoncé et les cas limites (égalité, plus petit, plus grand).' : sd ? ' Une plage ou une cellule se décale : bloque-la avec des $.' : ' Vérifie où tu as mis les $.')) }; }
        if (!r.er && !w.er && typeof r.v === 'string' && typeof w.v === 'number') return { ok: 0, m: 'Ta formule donne ' + dit(r, F) + ' : c’est du texte, pas un nombre. Enlève les guillemets autour du nombre.' };
        return { ok: 0, m: 'En ' + f.at + ', ta formule donne ' + dit(r, F) + ' au lieu de ' + dit(w, F) + '.' + (piste() || (r.er ? ' ' + r.m : '')) };
      }
    }
    var ma = (f.need || []).filter(function (x) { return nn.indexOf(x) < 0; });
    if (ma.length) return { ok: 0, m: 'Le résultat est juste, mais l’exercice demande d’utiliser ' + ma.join(' et ') + '.' };
    return { ok: 1, m: '' };
  }
  window.xlJuge = juge;
  window.xlOk = function (f, v) { var j = juge(f, v); f.msg = j.m; return !!j.ok; };

  /* ---------- Saisie ---------- */
  var FOC = null;
  function champ() { var x = FOC && document.getElementById(FOC); if (!x || x.disabled) { x = document.querySelector('input.xli:not(:disabled)'); FOC = x ? x.id : null; } return x; }
  function pose(x, v, p) { x.value = v; x.focus({ preventScroll: true }); try { x.setSelectionRange(p, p); } catch (e) { } x.oninput(); }
  function ins(t) { var x = champ(); if (!x) return; var a = x.selectionStart, b = x.selectionEnd; if (a == null) a = b = x.value.length; pose(x, x.value.slice(0, a) + t + x.value.slice(b), a + t.length); }
  window.xlF = function (x) { FOC = x.id; };
  /* la cellule montre la formule pendant la frappe, puis les résultats après « Essayer » */
  function montre(f, F) { cells(f).forEach(function (c, k) { var t = document.querySelector('.xls td[data-c="' + c[0] + '"]'); if (t) t.innerHTML = F(c, k); }); }
  window.xlLive = function (i, v) { var e = xlQui(), f = e && e.f[i]; if (!f) return; montre(f, function (c, k) { return k ? '' : v ? "<span class='xlv'>" + esc(v) + '</span>' : '?'; }); };
  /* toucher une cellule écrit son nom à l'endroit du curseur */
  window.xlC = function (td) { var i = (xlQui() || { f: [] }).f.findIndex(function (f) { return f.at === td.dataset.c; }), y = i >= 0 && document.getElementById('at' + i); if (y && !y.disabled) { y.focus({ preventScroll: true }); return; } cellule(td.dataset.c); };
  /* une cellule ou une plage remplace celle qui vient d'être écrite juste avant le curseur, comme dans Excel */
  function cellule(t) {
    var x = champ(); if (!x) return; if (!x.value && !x.classList.contains('xag')) { ins('=' + t); return; }
    var a = x.selectionStart, b = x.selectionEnd; if (a == null) a = b = x.value.length; var g = a === b && x.value.slice(0, a).match(/(^|[^A-Za-z0-9.$:])(\$?[A-Za-z]{1,2}\$?\d+(:\$?[A-Za-z]{1,2}\$?\d+)?)$/); if (g) a -= g[2].length;
    pose(x, x.value.slice(0, a) + t + x.value.slice(b), a + t.length);
  }
  /* touche $ : comme F4 dans Excel, elle fait tourner B2 → $B$2 → B$2 → $B2 */
  window.xlT = function (b) {
    var t = b.dataset.t, x = champ(); if (!x) return; if (t !== '$') { ins(t); return; }
    var p = x.selectionStart == null ? x.value.length : x.selectionStart, L = x.value.slice(0, p), R = x.value.slice(p), g = L.match(/(^|[^A-Za-z0-9.$:])((\$?)[A-Za-z]{1,2}(\$?)\d+(:\$?[A-Za-z]{1,2}\$?\d+)?)$/);
    if (!g) { ins('$'); return; }
    var e = !g[3] && !g[4] ? [1, 1] : g[3] && g[4] ? [0, 1] : g[4] ? [1, 0] : [0, 0], n = g[2].replace(/\$/g, '').replace(/([A-Za-z]+)(\d+)/g, function (_, c, l) { return (e[0] ? '$' : '') + c.toUpperCase() + (e[1] ? '$' : '') + l; }), av = L.slice(0, L.length - g[2].length);
    pose(x, av + n + R, (av + n).length);
  };
  window.xlEs = function (i) {
    var ex = window.xlQui ? xlQui() : null, f = ex && ex.f[i], o = document.getElementById('xo' + i), x = document.getElementById('at' + i); if (!f || !o) return;
    var s = x.value, p = XLC.lis(s); if (p.er) { o.innerHTML = "<b class='xer'>" + esc(p.er) + '</b> ' + esc(p.m); return; }
    var L = cells(f).map(function (c) { var r = XLC.lance(p.a, f.sh, c[1], c[2]); return [c[0], r]; }), k = L.filter(function (z) { return z[1].er; })[0];
    montre(f, function (c, k) { var r = L[k][1]; return r.er ? "<span class='xer'>" + esc(r.er) + '</span>' : aff(r.v, fmt(f.sh, c[0])); });
    o.innerHTML = L.slice(0, 6).map(function (z) { return '<span>' + z[0] + ' : <b' + (z[1].er ? " class='xer'" : '') + '>' + (z[1].er ? esc(z[1].er) : aff(z[1].v, fmt(f.sh, z[0])) || '(vide)') + '</b></span>'; }).join(' ') + (k ? '<br>' + esc(k[1].m) : "<br><i>Ce que donnerait ta formule. Compare avec le tableau avant de corriger.</i>");
  };
  window.xlQui = function () { return route0() === 'xlex' ? EXF : atCur(); };
  function route0() { return document.querySelector('[data-xlex]') ? 'xlex' : 'atl'; }
  var TO = ['=', '(', ')', ';', ':', '"', '$', '<', '>', '&'];
  window.xlCase = function (f, i, e, k) {
    var ds = e.st ? ' disabled' : '';
    return "<div class='xlk" + (k ? ' ' + k : '') + "'><label for='at" + i + "'>" + esc(f.l) + "</label><input class='sti xli' type='text' id='at" + i + "' value='" + esc(e.v[i]) + "' placeholder='=' autocapitalize='off' autocorrect='off' autocomplete='off' spellcheck='false'" + ds + " onfocus='xlF(this)' oninput='" + (e.exa ? 'xlexIn' : 'atIn') + "(" + i + ",this.value);xlLive(" + i + ",this.value)' onkeydown='if(event.key===\"Enter\"){event.preventDefault();xlEs(" + i + ")}'>"
      + (e.st ? '' : "<div class='xh' id='xh" + i + "'></div><div class='xt' role='group' aria-label='Signes utiles'>" + TO.map(function (t) { return "<button type='button' data-noic='1' data-t='" + esc(t) + "' aria-label='" + (t === '$' ? 'Bloquer avec des dollars' : esc(t)) + "' onpointerdown='event.preventDefault()' onclick='FOCX(" + i + ");xlT(this)'>" + esc(t) + '</button>'; }).join('') + "</div><div class='row'><button type='button' class='btn s xe' data-noic='1' onclick='xfOuvre(" + i + ")'><i>fx</i>&nbsp; Insérer une fonction</button><button type='button' class='btn s xe' onclick='xlEs(" + i + ")'>Essayer la formule</button></div><div id='xf" + i + "'></div><div class='xo' id='xo" + i + "' aria-live='polite'></div>")
      + (e.r && e.r[i] === 1 && f.msg ? "<p class='xm'>" + esc(f.msg) + '</p>' : '') + '</div>';
  };
  window.XLS = { pose: pose, cellule: cellule, aff: aff, fmt: fmt, A: A, dollar: function () { xlT({ dataset: { t: '$' } }); } };
  window.FOCX = function (i) { var x = document.getElementById('at' + i); if (x && !x.disabled) FOC = x.id; };

  /* ---------- Fabrique d'exercice ---------- */
  /* o = {e: énoncé, mk: feuille, f: cases, x: explications} */
  function X(o) {
    var s = o.mk(), T = [], f = o.f; f.forEach(function (q) { if (q.t === 'x') { q.sh = s; q.mk = o.mk; T = T.concat(cells(q).map(function (c) { return c[0]; })); } });
    var n1 = f.filter(function (q) { return q.t === 'x'; }), res = {};
    n1.forEach(function (q) { var a = lu(q.a); cells(q).forEach(function (c) { var r = XLC.lance(a.a, s, c[1], c[2]); res[c[0]] = r.er || r.v; }); });
    s.n = Math.max.apply(null, [s.n].concat(T.map(function (a) { return A(a)[1]; }))); s.m = Math.max.apply(null, [s.m].concat(T.map(function (a) { return A(a)[0]; })));
    T.d = n1.map(function (q) { return q.at; });
    return { e: o.e + dess(s, T) + (n1.some(function (q) { return q.dn || q.rt; }) ? "<p class='mu xp'>Écris la formule de la case « ? » : elle est ensuite recopiée dans les cases grisées. Clique sur une cellule pour l’ajouter à ta formule. À la souris, glisse pour prendre une plage.</p>" : "<p class='mu xp'>Clique sur une cellule pour l’ajouter à ta formule. À la souris, glisse pour prendre une plage.</p>"), f: f, c: n1.map(function (q) { return K(q.a); }).join('') + (o.x || []).map(P).join('') + dess(s, T, null, res), k: o.e + JSON.stringify(s.c), xs: s };
  }
  function fx(l, at, a, o) { var f = { t: 'x', l: l, at: at, a: a }; for (var k in o || {}) f[k] = o[k]; return f; }
  function ch(l, a, L) { return { t: 'c', l: l, a: a, o: shuf(L) }; }
  function gen(L) { return function () { return one(L)(); }; }

  /* ===== Niveau 1 : bases ===== */
  function cmd(n) { return dis(n, function () { return one(PR); }).map(function (p) { return [p, rnd(2, 20), rnd(5, 90) * 500]; }); }
  var REF = [
    function () { return X({ e: P('Calcule le <b>montant</b> de chaque ligne : quantité × prix unitaire.'), mk: function () { return fe(['Produit', 'Quantité', 'Prix', 'Montant'], cmd(5)); }, f: [fx('Formule en D2', 'D2', '=B2*C2', { dn: 4 })], x: ['En recopiant vers le bas, B2 devient B3, puis B4… C’est ce qu’on veut ici : pas besoin de $.'] }); },
    function () { return X({ e: P('Calcule le prix <b>TTC</b> de chaque produit. Le taux de TVA est en <b>F1</b>.'), mk: function () { return fe(['Produit', 'Prix HT', 'Prix TTC', '', 'TVA', one([0.18, 0.1, 0.2])], cmd(5).map(function (r) { return [r[0], r[2]]; }), {}, {}, { F1: 'p' }); }, f: [fx('Formule en C2', 'C2', '=B2*(1+$F$1)', { dn: 4 })], x: ['Prix TTC = prix HT × (1 + taux).', 'Le taux reste toujours en F1 : on le bloque avec $F$1. Sans les $, la ligne suivante chercherait le taux en F2, qui est vide.'] }); },
    function () { return X({ e: P('Calcule la <b>remise</b> en francs de chaque client. Le taux de remise est en <b>E1</b>.'), mk: function () { return fe(['Client', 'Achats', 'Remise', 'Taux', one([0.05, 0.08, 0.12])], some(PN, 5).map(function (p) { return [p, rnd(10, 300) * 1000]; }), {}, {}, { E1: 'p' }); }, f: [fx('Formule en C2', 'C2', '=B2*$E$1', { dn: 4 })], x: ['B2 doit changer à chaque ligne (pas de $), E1 ne doit jamais bouger ($E$1).'] }); },
    function () { return X({ e: P('Calcule la <b>part</b> de chaque ville dans le total des ventes (ventes de la ville ÷ total).'), mk: function () { return fe(['Ville', 'Ventes', 'Part'], shuf(VI).map(function (v) { return [v, rnd(10, 200) * 1000]; }), { C: 'p' }); }, f: [fx('Formule en C2', 'C2', '=B2/SOMME($B$2:$B$6)', { dn: 4 })], x: ['Le total se calcule toujours sur la même plage : $B$2:$B$6. Sans les $, elle glisserait vers le bas et le total serait faux.'] }); },
    function () { return X({ e: P('Tableau à double entrée : calcule le prix <b>après remise</b>. Les prix sont en colonne A, les taux de remise en ligne 1. La formule de B2 sera recopiée vers le bas <b>et</b> vers la droite.'), mk: function () { var t = some([0.05, 0.1, 0.15, 0.2, 0.25, 0.3], 3).sort(); return fe(['Prix'].concat(t), dis(4, function () { return rnd(4, 60) * 1000; }).map(function (p) { return [p]; }), {}, {}, { B1: 'p', C1: 'p', D1: 'p' }); }, f: [fx('Formule en B2', 'B2', '=$A2*(1-B$1)', { dn: 3, rt: 2 })], x: ['Le prix est toujours en colonne A : on bloque la <b>colonne</b> avec $A2.', 'Le taux est toujours en ligne 1 : on bloque la <b>ligne</b> avec B$1.'] }); }
  ];
  var AG = [['la <b>somme</b>', 'Total', '=SOMME(B2:B7)'], ['la <b>moyenne</b>', 'Moyenne', '=MOYENNE(B2:B7)'], ['la plus <b>grande</b> valeur', 'Maximum', '=MAX(B2:B7)'], ['la plus <b>petite</b> valeur', 'Minimum', '=MIN(B2:B7)'], ['l’<b>écart</b> entre la plus grande et la plus petite valeur', 'Écart', '=MAX(B2:B7)-MIN(B2:B7)'], ['la moyenne <b>arrondie à 1 décimale</b>', 'Moyenne arrondie', '=ARRONDI(MOYENNE(B2:B7);1)'], ['la <b>deuxième</b> plus grande valeur', 'Deuxième', '=GRANDE.VALEUR(B2:B7;2)']];
  var AX = { SOMME: 'SOMME additionne tous les nombres de la plage.', MOYENNE: 'MOYENNE additionne puis divise par le nombre de valeurs.', MAX: 'MAX renvoie la plus grande valeur, MIN la plus petite.', MIN: 'MIN renvoie la plus petite valeur.', ARRONDI: 'ARRONDI entoure le calcul : ARRONDI(calcul;nombre de décimales).', 'GRANDE.VALEUR': 'GRANDE.VALEUR(plage;2) renvoie la 2e plus grande valeur, avec 3 la 3e, etc.' };
  var AGR = [
    function () { var L = some(AG, 2), n = one([0, 1]); return X({ e: P((n ? 'Notes de la classe' : 'Ventes de la semaine') + '. Calcule ' + L[0][0] + ' en <b>B9</b>, puis ' + L[1][0] + ' en <b>B10</b>.'), mk: function () { return fe([n ? 'Étudiant' : 'Vendeur', n ? 'Note' : 'Ventes'], some(PN, 6).map(function (p) { return [p, n ? rnd(8, 38) / 2 : rnd(20, 400) * 500]; }), {}, { A9: L[0][1], A10: L[1][1] }); }, f: [fx('Formule en B9', 'B9', L[0][2]), fx('Formule en B10', 'B10', L[1][2])], x: L.map(function (l) { return AX[l[2].match(/[A-Z.]+/)[0]]; }).filter(function (x, i, T) { return T.indexOf(x) === i; }) }); },
    function () { return X({ e: P('Certaines notes manquent. Compte en <b>B9</b> le nombre d’étudiants <b>inscrits</b>, et en <b>B10</b> le nombre de <b>notes saisies</b>.'), mk: function () { var t = some([0, 1, 2, 3, 4, 5], rnd(1, 3)), abs = Math.random() < 0.6; return fe(['Étudiant', 'Note'], some(PN, 6).map(function (p, i) { var z = t.indexOf(i); return [p, z < 0 ? rnd(8, 38) / 2 : z === 0 && abs ? 'Absent' : '']; }), {}, { A9: 'Inscrits', A10: 'Notes saisies' }); }, f: [fx('Formule en B9', 'B9', '=NBVAL(A2:A7)'), fx('Formule en B10', 'B10', '=NB(B2:B7)')], x: ['NBVAL compte les cellules <b>remplies</b>, texte compris.', 'NB compte seulement les <b>nombres</b> : les cases vides et « Absent » sont ignorés.'] }); }
  ];

  /* ===== Niveau 2 : conditions ===== */
  function siX(q, head, rows, fm, cond, wr, oui, non, a, extra) {
    return function () { return X({ e: P(q), mk: function () { return fe(head, rows(), fm, extra && extra()); }, f: [ch('1. Si…', cond, [cond].concat(wr)), ch('2. alors…', oui, [oui, non]), ch('3. sinon…', non, [oui, non]), fx('4. La formule', a[0], a[1], { dn: a[2] })], x: ['En français : si ' + esc(cond) + ', alors ' + esc(oui) + ', sinon ' + esc(non) + '.', 'Chaque partie est séparée par un point-virgule : SI(<b>condition</b>;<b>alors</b>;<b>sinon</b>).'].concat(a[3] || []) }); };
  }
  function bord(L, v) { L[rnd(0, L.length - 1)] = v; return L; }
  function ecole() { return bord(seq(5, function () { return rnd(8, 36) / 2; }), 10); }
  var SI1 = [
    siX('Écris « Admis » si la moyenne est <b>au moins 10</b>, sinon « Ajourné ».', ['Étudiant', 'Moyenne', 'Résultat'], function () { var N = ecole(); return some(PN, 5).map(function (p, i) { return [p, N[i]]; }); }, {}, 'la moyenne est supérieure ou égale à 10', ['la moyenne est supérieure à 10', 'la moyenne est inférieure à 10'], 'Admis', 'Ajourné', ['C2', '=SI(B2>=10;"Admis";"Ajourné")', 4, ['« Au moins 10 » veut dire que 10 compte : il faut >= et pas >.', 'Un texte s’écrit toujours entre guillemets.']]),
    siX('Écris « À commander » si le stock est <b>strictement inférieur</b> au stock minimum, sinon « OK ».', ['Produit', 'Stock', 'Minimum', 'Action'], function () { return cmd(5).map(function (r, i) { var m = rnd(4, 15); return [r[0], i === 2 ? m : rnd(1, 28), m]; }); }, {}, 'le stock est inférieur au minimum', ['le stock est supérieur au minimum', 'le stock est inférieur ou égal au minimum'], 'À commander', 'OK', ['D2', '=SI(B2<C2;"À commander";"OK")', 4, ['On compare deux cellules de la même ligne : B2 et C2.']]),
    siX('Le client a droit à <b>5 %</b> de remise si ses achats atteignent <b>100 000 F</b>. Sinon, la remise est de 0. Calcule la remise en francs.', ['Client', 'Achats', 'Remise'], function () { var N = bord(seq(5, function () { return rnd(20, 250) * 1000; }), 100000); return some(PN, 5).map(function (p, i) { return [p, N[i]]; }); }, {}, 'les achats sont supérieurs ou égaux à 100 000', ['les achats sont supérieurs à 100 000', 'les achats sont inférieurs à 100 000'], 'achats × 5 %', '0', ['C2', '=SI(B2>=100000;B2*5%;0)', 4, ['Un SI peut aussi renvoyer un <b>calcul</b> : pas de guillemets dans ce cas.', 'Dans une formule, on écrit 100000 sans espace.']]),
    siX('Le vendeur touche la prime si ses ventes <b>dépassent</b> son objectif. Écris « Oui » ou « Non ».', ['Vendeur', 'Ventes', 'Objectif', 'Prime ?'], function () { return some(PN, 5).map(function (p, i) { var o = rnd(4, 20) * 50000; return [p, i === 1 ? o : rnd(4, 24) * 50000, o]; }); }, {}, 'les ventes sont supérieures à l’objectif', ['les ventes sont supérieures ou égales à l’objectif', 'les ventes sont inférieures à l’objectif'], 'Oui', 'Non', ['D2', '=SI(B2>C2;"Oui";"Non")', 4, ['« Dépasser » veut dire strictement plus grand : à égalité, pas de prime.']])
  ];
  var SI2 = [
    function () { return X({ e: P('Écris la <b>mention</b> : « Très bien » à partir de 16, « Bien » à partir de 14, « Assez bien » à partir de 12, « Passable » à partir de 10, sinon « Ajourné ».'), mk: function () { return fe(['Étudiant', 'Moyenne', 'Mention'], some(PN, 7).map(function (p, i) { return [p, i < 4 ? [16, 14, 12, 10][i] : rnd(12, 38) / 2]; })); }, f: [ch('Par quel test commencer ?', 'moyenne >= 16', ['moyenne >= 16', 'moyenne >= 10', 'moyenne < 16']), fx('Formule en C2', 'C2', '=SI(B2>=16;"Très bien";SI(B2>=14;"Bien";SI(B2>=12;"Assez bien";SI(B2>=10;"Passable";"Ajourné"))))', { dn: 6 })], x: ['On commence par le plus grand seuil. Chaque « sinon » contient le SI suivant.', 'En commençant par B2>=10, tous les admis auraient « Passable » : Excel s’arrête au premier test vrai.', 'À la fin, on ferme autant de parenthèses qu’on a ouvert de SI (ici 4).'] }); },
    function () { return X({ e: P('Note chaque livraison :<br>« <b>Rapide</b> » si le délai réel est inférieur au délai prévu <b>et</b> que le client est satisfait (« Oui ») ;<br>« <b>À revoir</b> » si le délai réel est supérieur au délai prévu <b>et</b> que le client n’est pas satisfait (« Non ») ;<br>« <b>Correcte</b> » dans tous les autres cas.'), mk: function () { return fe(['Client', 'Délai réel', 'Délai prévu', 'Satisfait', 'Livraison'], some(PN, 6).map(function (p, i) { var d = rnd(3, 9), k = [-1, 1, 0, 1, -1, 0][i]; return [p, d + k * rnd(1, 2), d, i < 2 ? ['Oui', 'Non'][i] : i < 5 ? ['Oui', 'Oui', 'Non'][i - 2] : 'Non']; })); }, f: [ch('Pour « Rapide », il faut…', 'les deux conditions à la fois : ET', ['les deux conditions à la fois : ET', 'une seule des deux conditions : OU']), fx('Formule en E2', 'E2', '=SI(ET(B2<C2;D2="Oui");"Rapide";SI(ET(B2>C2;D2="Non");"À revoir";"Correcte"))', { dn: 5 })], x: ['ET(…;…) est vrai si <b>toutes</b> les conditions sont vraies. Il se place à l’intérieur du SI, à la place de la condition.', 'Le dernier « sinon » ramasse tous les autres cas : pas besoin de les écrire.'] }); },
    function () { return X({ e: P('Un étudiant est « <b>Exonéré</b> » s’il est boursier (« Oui ») <b>ou</b> si sa moyenne est d’au moins 16. Sinon, il « <b>Paie</b> ».'), mk: function () { return fe(['Étudiant', 'Boursier', 'Moyenne', 'Frais'], some(PN, 6).map(function (p, i) { return [p, ['Oui', 'Oui', 'Non', 'Non', 'Non', one(['Oui', 'Non'])][i], [rnd(16, 18), rnd(8, 15), 16, rnd(17, 19), rnd(8, 15), rnd(8, 19)][i]]; })); }, f: [ch('Il suffit…', 'd’une seule condition : OU', ['des deux conditions à la fois : ET', 'd’une seule condition : OU']), fx('Formule en D2', 'D2', '=SI(OU(B2="Oui";C2>=16);"Exonéré";"Paie")', { dn: 5 })], x: ['OU(…;…) est vrai dès qu’<b>une</b> condition est vraie.'] }); },
    function () { return X({ e: P('L’agence touche une <b>commission</b> sur le prix de vente : <b>7 %</b> s’il est supérieur au prix estimé, <b>5 %</b> s’il est égal, <b>2 %</b> s’il est inférieur. Calcule la commission en francs.'), mk: function () { return fe(['Bien', 'Estimé', 'Vendu', 'Commission'], ['Terrain', 'Studio', 'Villa', 'Garage', 'Bureau'].map(function (b, i) { var e = rnd(20, 90) * 100000; return [b, e, e + [1, 0, -1, rnd(-1, 1), 1][i] * rnd(1, 9) * 100000]; })); }, f: [fx('Formule en D2', 'D2', '=C2*SI(C2>B2;7%;SI(C2=B2;5%;2%))', { dn: 4 })], x: ['Trois cas : deux SI suffisent, le dernier « sinon » donne le troisième.', 'Ici, le SI choisit le <b>taux</b>, puis on multiplie par le prix. Répéter le prix dans chaque cas est juste aussi.'] }); }
  ];
  function ventes(n) { return seq(n, function (i) { return [one(PN.slice(0, 5)), i < 4 ? VI[i] : one(VI.slice(0, 4)), rnd(2, 60) * 5000]; }); }
  var NBS = [
    function () { var v = one(VI.slice(0, 4)); return X({ e: P('Combien de ventes ont été faites à <b>' + v + '</b> ? Réponds en <b>C11</b>. Quel est leur montant total ? Réponds en <b>C12</b>.'), mk: function () { return fe(['Vendeur', 'Ville', 'Montant'], shuf(ventes(8)), {}, { A11: 'Nombre', A12: 'Total' }); }, f: [fx('Formule en C11', 'C11', '=NB.SI(B2:B9;"' + v + '")'), fx('Formule en C12', 'C12', '=SOMME.SI(B2:B9;"' + v + '";C2:C9)')], x: ['NB.SI(où chercher;quoi) <b>compte</b>. SOMME.SI(où chercher;quoi;quoi additionner) <b>additionne</b>.', 'Les deux plages de SOMME.SI commencent et finissent à la même ligne.'] }); },
    function () { return X({ e: P('Calcule le <b>total des ventes de chaque ville</b> dans le petit tableau de droite. La formule de F2 sera recopiée vers le bas.'), mk: function () { var L = shuf(ventes(8)), V = VI.slice(0, 4); return fe(['Vendeur', 'Ville', 'Montant', '', 'Ville', 'Total'], L.map(function (r, i) { return r.concat(['', V[i] || '']); })); }, f: [fx('Formule en F2', 'F2', '=SOMME.SI($B$2:$B$9;E2;$C$2:$C$9)', { dn: 3 })], x: ['Le critère est la ville écrite en E2 : pas de guillemets, c’est une cellule.', 'Les deux plages doivent rester fixes ($), alors que E2 doit descendre avec la recopie.'] }); },
    function () { var s = rnd(10, 14); return X({ e: P('Compte en <b>B10</b> le nombre de notes <b>supérieures ou égales à ' + s + '</b>. Calcule en <b>B11</b> la moyenne de ces notes.'), mk: function () { return fe(['Étudiant', 'Note'], some(PN, 7).map(function (p, i) { return [p, i === 3 ? s : i === 4 ? 17 : rnd(10, 38) / 2]; }), {}, { A10: 'Nombre', A11: 'Moyenne' }); }, f: [fx('Formule en B10', 'B10', '=NB.SI(B2:B8;">=' + s + '")'), fx('Formule en B11', 'B11', '=MOYENNE.SI(B2:B8;">=' + s + '")')], x: ['Avec un signe, le critère complet se met entre guillemets : ">=' + s + '".'] }); },
    function () { var v = one(VI.slice(0, 2)), p = one(PN.slice(0, 3)); return X({ e: P('Total des ventes de <b>' + p + '</b> à <b>' + v + '</b> : réponds en <b>C11</b>.'), mk: function () { return fe(['Vendeur', 'Ville', 'Montant'], shuf(seq(8, function (i) { return [i < 2 ? p : one(PN.slice(0, 3)), i < 3 ? v : one(VI.slice(0, 2)), rnd(2, 60) * 5000]; })), {}, { A11: 'Total' }); }, f: [fx('Formule en C11', 'C11', '=SOMME.SI.ENS(C2:C9;A2:A9;"' + p + '";B2:B9;"' + v + '")')], x: ['Deux conditions : SOMME.SI.ENS. Attention, la plage à <b>additionner vient en premier</b>, contrairement à SOMME.SI.'] }); },
    function () { return X({ e: P('Calcule le <b>total des primes</b> de chaque commercial. Attention : deux commerciaux portent le même nom de famille.'), mk: function () { var f = some(NF, 3), p = some(PN, 4), Q = [[f[0], p[0]], [f[0], p[1]], [f[1], p[2]], [f[2], p[3]]], L = shuf(Q.concat(seq(4, function () { return one(Q); }))); return fe(['Nom', 'Prénom', 'Prime', '', 'Nom', 'Prénom', 'Total'], L.map(function (r, i) { return [r[0], r[1], rnd(2, 30) * 2500, ''].concat(Q[i] || []); })); }, f: [fx('Formule en G2', 'G2', '=SOMME.SI.ENS($C$2:$C$9;$A$2:$A$9;E2;$B$2:$B$9;F2)', { dn: 3 })], x: ['Avec le nom seul, les primes des deux homonymes seraient mélangées. Il faut deux critères : le nom <b>et</b> le prénom.', 'C’est un piège classique d’examen : vérifie toujours s’il y a des noms en double.'] }); }
  ];

  /* ===== Niveau 3 : dates et recherches ===== */
  var DAT = [
    function () { return X({ e: P('Calcule la <b>date de livraison</b> : date de commande + délai en mois.'), mk: function () { return fe(['Client', 'Commande', 'Délai (mois)', 'Livraison'], some(PN, 5).map(function (p, i) { return [p, i === 2 ? XLC.ser(rnd(2023, 2026), one([1, 3, 5, 8, 10]), 31) : D(2023, 2026), i === 2 ? 1 : rnd(1, 14)]; }), { B: 'd', D: 'd' }); }, f: [fx('Formule en D2', 'D2', '=MOIS.DECALER(B2;C2)', { dn: 4 })], x: ['MOIS.DECALER(date;nombre de mois) avance d’un nombre exact de mois.', 'B2+C2*30 est faux : les mois n’ont pas tous 30 jours.', 'Dans Excel, si tu vois un nombre comme 45 688, mets la cellule au format Date.'] }); },
    function () { var j = one([15, 30, 45, 60]); return X({ e: P('Chaque facture se paie <b>' + j + ' jours</b> après sa date. Calcule l’<b>échéance</b>.'), mk: function () { return fe(['Facture', 'Date', 'Échéance'], seq(5, function (i) { return ['F' + (101 + i), D(2023, 2026)]; }), { B: 'd', C: 'd' }); }, f: [fx('Formule en C2', 'C2', '=B2+' + j, { dn: 4 })], x: ['Pour Excel, une date est un nombre de jours : ajouter ' + j + ' avance de ' + j + ' jours. Pas besoin de fonction.'] }); },
    function () { return X({ e: P('Extrais le <b>mois</b> de chaque vente en C2, puis l’<b>année</b> en D2. Tu pourras ensuite compter les ventes par mois.'), mk: function () { return fe(['Vente', 'Date', 'Mois', 'Année'], seq(5, function (i) { return ['V' + (i + 1), D(2022, 2026)]; }), { B: 'd' }); }, f: [fx('Formule en C2', 'C2', '=MOIS(B2)', { dn: 4 }), fx('Formule en D2', 'D2', '=ANNEE(B2)', { dn: 4 })], x: ['MOIS renvoie un nombre de 1 à 12, ANNEE renvoie l’année sur 4 chiffres. JOUR existe aussi.'] }); },
    function () { return X({ e: P('Calcule l’<b>ancienneté en années complètes</b> de chaque employé à la date écrite en <b>F1</b>.'), mk: function () { var r = XLC.ser(2026, rnd(3, 10), rnd(5, 25)); return fe(['Employé', 'Embauche', 'Ancienneté', '', 'Au', r], some(PN, 5).map(function (p, i) { var y = rnd(2012, 2024); return [p, i === 1 ? XLC.ser(y, 12, 20) : i === 2 ? XLC.ser(y, 1, 5) : XLC.ser(y, rnd(1, 12), rnd(1, 28))]; }), { B: 'd' }, {}, { F1: 'd' }); }, f: [fx('Formule en C2', 'C2', '=DATEDIF(B2;$F$1;"y")', { dn: 4 })], x: ['DATEDIF(début;fin;"y") compte les années <b>complètes</b>. Avec "m", il compte les mois.', 'ANNEE($F$1)-ANNEE(B2) se trompe d’un an quand l’anniversaire d’embauche n’est pas encore passé.', 'La date de référence est la même pour tous : $F$1.'] }); }
  ];
  function cat(n) { return dis(n, function () { return one(['A', 'B', 'C']) + rnd(101, 199); }); }
  function catal(sup) {
    return function () {
      var R = shuf(cat(5)), N = some(PR, 5), cx = shuf(R).slice(0, 5); if (sup) cx[rnd(0, 4)] = 'Z' + rnd(101, 199);
      return fe(['Code', 'Prix', '', '', 'Code', 'Produit', 'Prix'], seq(5, function (i) { return [cx[i], '', '', '', R[i], N[i], rnd(3, 90) * 1000]; }));
    };
  }
  var RV = [
    function () { return X({ e: P('Retrouve le <b>prix</b> de chaque code dans le catalogue de droite (E à G). Utilise <b>RECHERCHEV</b>.'), mk: catal(0), f: [fx('Formule en B2', 'B2', '=RECHERCHEV(A2;$E$2:$G$6;3;FAUX)', { dn: 4, need: ['RECHERCHEV'] })], x: ['Lis-la ainsi : cherche <b>A2</b> dans la première colonne de <b>E2:G6</b>, et donne la <b>3e</b> colonne, en correspondance <b>exacte</b> (FAUX).', 'Le catalogue ne bouge pas : $E$2:$G$6.'] }); },
    function () { return X({ e: P('Cherche chaque code dans le catalogue de droite (E à G). Certains n’existent pas. Affiche le <b>prix</b>, ou « <b>Inconnu</b> » si le code est introuvable. Utilise <b>RECHERCHEV</b>.'), mk: catal(1), f: [fx('Formule en B2', 'B2', '=SIERREUR(RECHERCHEV(A2;$E$2:$G$6;3;FAUX);"Inconnu")', { dn: 4, need: ['RECHERCHEV'] })], x: ['Un code absent donne #N/A. SIERREUR(formule;"Inconnu") remplace l’erreur par ton texte.'] }); },
    function () { return X({ e: P('Trouve le <b>taux de commission</b> de chaque vendeur grâce au barème de droite : à partir de 0, à partir de 200 000, etc. Utilise <b>RECHERCHEV</b>.'), mk: function () { var B = [0, 200000, 500000, 1000000]; return fe(['Vendeur', 'Ventes', 'Taux', '', 'À partir de', 'Taux'], some(PN, 5).map(function (p, i) { return [p, i === 1 ? one(B.slice(1)) : i === 2 ? rnd(1010, 1900) * 1000 : rnd(20, 1400) * 1000, '', ''].concat(i < 4 ? [B[i], [0.02, 0.04, 0.06, 0.09][i]] : []); }), { C: 'p', F: 'p' }); }, f: [fx('Formule en C2', 'C2', '=RECHERCHEV(B2;$E$2:$F$5;2;VRAI)', { dn: 4, need: ['RECHERCHEV'] })], x: ['Ici, on cherche une <b>tranche</b>, pas une valeur exacte : on met VRAI. Excel prend la plus grande valeur qui ne dépasse pas B2.', 'Avec VRAI, la première colonne du barème doit être triée du plus petit au plus grand.'] }); }
  ];
  function gauche() { var R = shuf(cat(5)), N = some(PR, 5), cx = shuf(R); return fe(['Code', 'Produit', '', 'Produit', 'Prix', 'Code'], seq(5, function (i) { return [cx[i], '', '', N[i], rnd(3, 90) * 1000, R[i]]; })); }
  function best() { var v = dis(6, function () { return rnd(20, 400) * 1000; }); return fe(['Vendeur', 'Ville', 'Ventes'], some(PN, 6).map(function (p, i) { return [p, one(VI), v[i]]; }), {}, { A9: 'Meilleur vendeur' }); }
  var IE = [
    function () { return X({ e: P('Retrouve le <b>nom du produit</b> de chaque code. Dans le catalogue, le code est à <b>droite</b> du produit : RECHERCHEV ne marche pas. Utilise <b>INDEX</b> et <b>EQUIV</b>.'), mk: gauche, f: [fx('Formule en B2', 'B2', '=INDEX($D$2:$D$6;EQUIV(A2;$F$2:$F$6;0))', { dn: 4, need: ['INDEX', 'EQUIV'] })], x: ['<b>EQUIV</b>(A2;$F$2:$F$6;0) donne la <b>position</b> du code dans la liste (1, 2, 3…).', '<b>INDEX</b>($D$2:$D$6;position) va chercher le produit à cette position.', 'Les deux plages ont la même taille et commencent à la même ligne.'] }); },
    function () { return X({ e: P('Affiche en <b>C9</b> le <b>nom du meilleur vendeur</b> (celui qui a le plus vendu). Utilise <b>INDEX</b> et <b>EQUIV</b>.'), mk: best, f: [fx('Formule en C9', 'C9', '=INDEX(A2:A7;EQUIV(MAX(C2:C7);C2:C7;0))', { need: ['INDEX', 'EQUIV'] })], x: ['1. MAX(C2:C7) trouve la plus grande vente.', '2. EQUIV(…;C2:C7;0) trouve sa position.', '3. INDEX(A2:A7;…) renvoie le nom à cette position.', 'C’est la formule du « meilleur commercial », très demandée en examen.'] }); },
    function () { return X({ e: P('Tableau à double entrée : trouve en <b>B9</b> le tarif de la ville écrite en <b>B7</b> pour le mois écrit en <b>B8</b>. Utilise <b>INDEX</b> et deux <b>EQUIV</b>.'), mk: function () { var V = some(VI, 4), M = ['Janvier', 'Février', 'Mars']; return fe(['Ville'].concat(M), V.map(function (v) { return [v].concat(dis(3, function () { return rnd(5, 60) * 500; })); }), {}, { A7: 'Ville', B7: one(V), A8: 'Mois', B8: one(M), A9: 'Tarif' }); }, f: [fx('Formule en B9', 'B9', '=INDEX(B2:D5;EQUIV(B7;A2:A5;0);EQUIV(B8;B1:D1;0))', { need: ['INDEX', 'EQUIV'] })], x: ['INDEX(tableau;<b>ligne</b>;<b>colonne</b>) : le premier EQUIV donne la ligne, le second la colonne.', 'Le tableau commence en B2 : les en-têtes n’en font pas partie.'] }); }
  ];
  var RX = [
    function () { return X({ e: P('Retrouve le <b>nom du produit</b> de chaque code avec <b>RECHERCHEX</b>. Le code peut être à gauche ou à droite, cela ne change rien.'), mk: gauche, f: [fx('Formule en B2', 'B2', '=RECHERCHEX(A2;$F$2:$F$6;$D$2:$D$6)', { dn: 4, need: ['RECHERCHEX'] })], x: ['Lis-la ainsi : cherche <b>A2</b> dans <b>F2:F6</b>, et renvoie ce qui est sur la même ligne dans <b>D2:D6</b>.', 'Pas de numéro de colonne ni de FAUX : la recherche est exacte par défaut.'] }); },
    function () { return X({ e: P('Affiche le <b>prix</b> de chaque code, ou « <b>Inconnu</b> » si le code n’existe pas. Utilise <b>RECHERCHEX</b>.'), mk: catal(1), f: [fx('Formule en B2', 'B2', '=RECHERCHEX(A2;$E$2:$E$6;$G$2:$G$6;"Inconnu")', { dn: 4, need: ['RECHERCHEX'] })], x: ['Le 4e élément est le texte à afficher si rien n’est trouvé : SIERREUR devient inutile.'] }); },
    function () { return X({ e: P('Affiche en <b>C9</b> le <b>nom du meilleur vendeur</b> avec <b>RECHERCHEX</b>.'), mk: best, f: [fx('Formule en C9', 'C9', '=RECHERCHEX(MAX(C2:C7);C2:C7;A2:A7)', { need: ['RECHERCHEX'] })], x: ['On cherche la plus grande vente, MAX(C2:C7), dans la colonne des ventes, et on renvoie le nom.'] }); }
  ];

  /* ===== Niveau 4 : analyser ===== */
  /* On abîme une formule juste, l'élève la répare. */
  var CAS = [
    [/;FAUX\)/, function (s) { return s.replace(';FAUX)', ')'); }], [/\$/, function (s) { return s.replace(/\$/g, ''); }], [/;/, function (s) { return s.replace(/;/g, ','); }],
    [/"[A-Za-zÀ-ÿ]+"/, function (s) { return s.replace(/"([A-Za-zÀ-ÿ]+)"/, '$1'); }], [/>=/, function (s) { return s.replace('>=', '>'); }], [/;0\)\)$/, function (s) { return s.replace(/;0\)\)$/, '))'); }], [/^=/, function (s) { return s.slice(1); }]
  ];
  function casse() {
    for (var g = 0; g < 60; g++) {
      var e = one(one([REF, SI1, SI2, NBS, RV, IE]))(), f = e.f[e.f.length - 1], C = CAS.filter(function (c) { return c[0].test(f.a); }), b = one(C)[1](f.a), r = XLC.calc(b, f.sh), j;
      if (e.f.filter(function (q) { return q.t === 'x'; }).length > 1) continue;
      j = juge(f, b); if (j.ok || j.m.indexOf('Le résultat est bon') === 0) continue;
      var L = cells(f).map(function (c) { return [c[0], XLC.calc(b, f.sh, c[1], c[2])]; });
      f.d = b; f.l = 'Corrige la formule'; e.f = [f];
      e.e += "<div class='xb'><p>Quelqu’un a écrit :</p>" + K(b) + '<p>' + (r.sy ? (b[0] === '=' ? 'Excel refuse la formule.' : 'Excel affiche le texte tel quel, sans rien calculer.') : 'Résultat : ' + L.slice(0, 6).map(function (z) { return z[0] + ' = <b>' + (z[1].er ? esc(z[1].er) : aff(z[1].v, fmt(f.sh, z[0]))) + '</b>'; }).join(' ; ') + '.') + ' Trouve l’erreur et corrige-la.</p></div>';
      e.c = P('<b>L’erreur :</b> ' + esc(j.m)) + e.c; e.k = 'c' + e.k + b; return e;
    }
    return SI1[0]();
  }
  var GR = { h: 'Histogramme', c: 'Courbe', s: 'Secteurs (camembert)' };
  function tcd() {
    var R = seq(9, function (i) { return [one(PN.slice(0, 4)), VI[i % 3], one(['Villa', 'Studio', 'Terrain']), one(['Janvier', 'Février', 'Mars', 'Avril']), rnd(2, 40) * 100000]; }); R = shuf(R);
    var H = ['Vendeur', 'Ville', 'Bien', 'Mois', 'Montant'], Q = one([[1, 'S', 'h', 'Quelle ville rapporte le plus ? On veut <b>comparer</b> les villes entre elles.'], [2, 'N', 'h', 'Quel type de bien se vend le plus souvent ? On veut <b>comparer</b> le nombre de ventes.'], [0, 'S', 'h', 'Quel vendeur a fait le plus gros montant ? On veut <b>comparer</b> les vendeurs.'], [3, 'S', 'c', 'Comment <b>évoluent</b> les montants vendus mois après mois ?'], [1, 'S', 's', 'Quelle <b>part</b> du montant total chaque ville représente-t-elle ?'], [0, 'M', 'h', 'Quel est le montant moyen d’une vente pour chaque vendeur ? On veut <b>comparer</b> les vendeurs.'], [3, 'N', 'c', 'Comment <b>évolue</b> le nombre de ventes mois après mois ?']]);
    var OP = { S: 'Somme', N: 'Nombre', M: 'Moyenne' }, G = {}; R.forEach(function (r) { (G[r[Q[0]]] = G[r[Q[0]]] || []).push(r[4]); });
    var K0 = Object.keys(G); if (Q[0] === 3) K0 = ['Janvier', 'Février', 'Mars', 'Avril'].filter(function (m) { return G[m]; });
    function v(k) { var s = G[k].reduce(function (a, b) { return a + b; }, 0); return Q[1] === 'S' ? s : Q[1] === 'N' ? G[k].length : s / G[k].length; }
    var t = one(K0), s = fe(H, R);
    return { e: P(Q[3]) + P('Tu prépares un <b>tableau croisé dynamique</b>. Que choisis-tu ?') + dess(s), f: [ch('Champ en Lignes', H[Q[0]], H), { t: 'c', l: 'Champ en Valeurs', a: 'Montant', o: ['Montant', 'Mois', 'Ville'] }, { t: 'c', l: 'Calcul sur les valeurs', a: OP[Q[1]], o: ['Somme', 'Nombre', 'Moyenne'] }, { t: 'c', l: 'Graphique adapté', a: GR[Q[2]], o: [GR.h, GR.c, GR.s] }, { t: 'n', l: 'Résultat pour ' + t, a: Math.round(v(t) * 100) / 100 }],
      c: "<div class='tw'><table><tr><th>" + H[Q[0]] + '</th><th>' + OP[Q[1]] + ' de Montant</th></tr>' + K0.map(function (k) { return '<tr><td>' + esc(k) + "</td><td class='n'>" + nb(v(k), 2) + '</td></tr>'; }).join('') + '</table></div>' + P('En <b>Lignes</b>, on met ce qu’on veut comparer (« pour chaque… »). En <b>Valeurs</b>, ce qu’on calcule.') + P('Histogramme pour comparer, courbe pour une évolution dans le temps, secteurs pour les parts d’un total.') + P('Dans Excel : clique dans le tableau, puis Insertion › Tableau croisé dynamique. Pour changer le calcul : clic droit sur une valeur › « Synthétiser les valeurs par ».'), k: JSON.stringify([Q[3], R]) };
  }

  /* ---------- Fiches méthode : [à quoi ça sert, exemple, lecture, erreurs] ---------- */
  var FI = {
    ref: ['Une formule recopiée se décale toute seule. Le <b>$</b> empêche ce décalage.', '=B2*$F$1', ['<b>B2</b> devient B3, B4… en descendant.', '<b>$F$1</b> ne bouge jamais.', '<b>$A2</b> bloque la colonne, <b>B$1</b> bloque la ligne.'], ['Oublier le $ sur un taux ou un total placé dans une seule case.', 'Écrire 18 % à la main au lieu d’utiliser la cellule.'], 'Sur ordinateur, la touche F4 ajoute les $, ici comme dans Excel. Sur téléphone, touche le $ sous la case.'],
    agr: ['Résumer une colonne en un seul nombre.', '=SOMME(B2:B7)', ['<b>B2:B7</b> veut dire « de B2 jusqu’à B7 ».', 'MOYENNE, MAX et MIN s’écrivent pareil.', 'NB compte les nombres, NBVAL compte les cases remplies.', 'ARRONDI(calcul;2) garde 2 décimales.'], ['Prendre l’en-tête ou le total dans la plage.', 'Mettre ; à la place de : dans une plage. B2;B7 = deux cases seulement.']],
    si: ['Afficher un résultat différent selon une condition.', '=SI(B2>=10;"Admis";"Ajourné")', ['Dis la phrase en français d’abord : <b>si</b> la note est au moins 10, <b>alors</b> Admis, <b>sinon</b> Ajourné.', 'Remplace chaque virgule de la phrase par un point-virgule.', 'Signes : = égal, &lt;&gt; différent, &lt; inférieur, &gt; supérieur, &lt;= et &gt;= avec égalité.'], ['Oublier les guillemets autour d’un texte.', 'Confondre « plus de 10 » (>10) et « au moins 10 » (>=10).', 'Mettre des guillemets autour d’un nombre.']],
    siet: ['Gérer plus de deux cas, ou plusieurs conditions à la fois.', '=SI(ET(B2>=10;C2="Oui");"Validé";"Refusé")', ['<b>ET</b> : toutes les conditions doivent être vraies.', '<b>OU</b> : une seule suffit.', 'Trois cas ou plus : mets un nouveau SI à la place du « sinon ».'], ['Écrire 10&lt;B2&lt;15 : Excel comprend autre chose. Il faut ET(B2&gt;10;B2&lt;15).', 'Commencer par le plus petit seuil quand on teste avec >=.', 'Ne pas fermer toutes les parenthèses.']],
    nbsi: ['Compter ou additionner seulement les lignes qui remplissent une condition.', '=SOMME.SI(B2:B9;"Dakar";C2:C9)', ['Où chercher : <b>B2:B9</b>.', 'Quoi chercher : <b>"Dakar"</b>.', 'Quoi additionner : <b>C2:C9</b>.', 'Pour compter : NB.SI(B2:B9;"Dakar").', 'Plusieurs conditions : SOMME.SI.ENS, avec la plage à additionner <b>en premier</b>.'], ['Oublier les $ sur les plages quand on recopie.', 'Écrire >=10 sans guillemets : il faut ">=10".', 'Mélanger deux personnes qui ont le même nom.']],
    dat: ['Calculer une échéance, une durée, ou ranger des ventes par mois.', '=MOIS.DECALER(B2;3)', ['Part de la date en <b>B2</b> et avance de <b>3 mois</b>.', 'Ajouter des jours : =B2+30.', 'MOIS(B2), ANNEE(B2) : une partie de la date.', 'DATEDIF(B2;C2;"y") : années complètes entre deux dates.'], ['Voir un nombre comme 45688 : c’est une date mal affichée, change le format de la cellule.', 'Compter 30 jours pour un mois.']],
    rv: ['Retrouver une information dans un tableau à partir d’un code ou d’un nom.', '=RECHERCHEV(A2;$E$2:$G$6;3;FAUX)', ['<b>A2</b> : ce que je cherche.', '<b>$E$2:$G$6</b> : le tableau. Le code doit être dans sa <b>première</b> colonne.', '<b>3</b> : le numéro de la colonne à renvoyer.', '<b>FAUX</b> : je veux exactement ce code.'], ['Oublier FAUX : Excel peut donner un mauvais résultat sans prévenir.', 'Compter la colonne depuis A au lieu du début du tableau.', 'Oublier les $ autour du tableau.']],
    ie: ['La même chose que RECHERCHEV, mais sans limite : la colonne cherchée peut être n’importe où. Marche dans toutes les versions d’Excel.', '=INDEX($D$2:$D$6;EQUIV(A2;$F$2:$F$6;0))', ['<b>EQUIV</b> répond : « à quelle position ? » Exemple : 4.', '<b>INDEX</b> répond : « qu’y a-t-il à la position 4 ? »', 'Écris d’abord EQUIV tout seul, vérifie le nombre, puis mets-le dans INDEX.'], ['Oublier le 0 à la fin d’EQUIV (recherche exacte).', 'Prendre deux plages qui ne commencent pas à la même ligne.', 'Inverser les deux : INDEX prend la colonne du <b>résultat</b>, EQUIV celle de la <b>recherche</b>.']],
    rx: ['La version moderne et la plus simple des recherches. Elle existe seulement dans Excel 2021, Excel 2024 et Microsoft 365.', '=RECHERCHEX(A2;$F$2:$F$6;$D$2:$D$6;"Inconnu")', ['<b>A2</b> : ce que je cherche.', '<b>$F$2:$F$6</b> : où je cherche.', '<b>$D$2:$D$6</b> : ce que je veux récupérer.', '<b>"Inconnu"</b> : le texte si rien n’est trouvé (facultatif).'], ['Si Excel affiche #NOM?, ta version est trop ancienne : utilise INDEX et EQUIV.', 'Prendre deux plages de tailles différentes.']],
    err: ['Lire le message d’Excel pour trouver l’erreur plus vite.', '=SIERREUR(B2/C2;0)', ['<b>#NOM?</b> : fonction mal écrite, ou guillemets oubliés.', '<b>#N/A</b> : valeur introuvable.', '<b>#VALEUR!</b> : calcul avec du texte.', '<b>#REF!</b> : cellule ou colonne qui n’existe pas.', '<b>#DIV/0!</b> : division par zéro.', 'Formule refusée : virgule au lieu de point-virgule, ou parenthèse en trop.'], ['Cacher une erreur avec SIERREUR sans chercher d’où elle vient.', 'Croire qu’une formule sans message est juste : le résultat peut être faux.']],
    tcd: ['Résumer des centaines de lignes en quelques clics, sans formule.', null, ['<b>Lignes</b> : ce qu’on compare (par ville, par vendeur, par mois).', '<b>Valeurs</b> : ce qu’on calcule (somme, nombre, moyenne).', 'Histogramme pour comparer, courbe pour une évolution, secteurs pour des parts.', 'Dans Excel : Insertion › Tableau croisé dynamique, puis Graphique croisé dynamique.'], ['Oublier d’actualiser après avoir changé les données (clic droit › Actualiser).', 'Laisser « Nombre » quand on veut une somme.', 'Un graphique sans titre.']]
  };
  function fiche(k, ouv) { var f = FI[k]; if (!f) return ''; if (window.matchMedia && matchMedia('(min-width:900px)').matches) ouv = 1; return "<details class='cd'" + (ouv ? ' open' : '') + "><summary><b>📖 Fiche méthode</b></summary><p>" + f[0] + '</p>' + (f[1] ? K(f[1]) : '') + '<ul>' + f[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p><b>Erreurs fréquentes</b></p><ul>' + f[3].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (f[4] ? P(f[4]) : '') + '</details>'; }
  var NV = [['Bases', ['ref', 'agr']], ['Conditions', ['si', 'siet', 'nbsi']], ['Dates et recherches', ['dat', 'rv', 'ie', 'rx']], ['Analyser', ['err', 'tcd']]];
  var TY = [['ref', 'Formules et $', gen(REF)], ['agr', 'SOMME, MOYENNE, MAX', gen(AGR)], ['si', 'SI', gen(SI1)], ['siet', 'SI imbriqués, ET, OU', gen(SI2)], ['nbsi', 'NB.SI et SOMME.SI', gen(NBS)], ['dat', 'Dates', gen(DAT)], ['rv', 'RECHERCHEV', gen(RV)], ['ie', 'INDEX et EQUIV', gen(IE)], ['rx', 'RECHERCHEX', gen(RX)], ['err', 'Réparer une formule', casse], ['tcd', 'Tableaux croisés', tcd]];
  window.XLT = { ref: REF, agr: AGR, si: SI1, siet: SI2, nbsi: NBS, dat: DAT, rv: RV, ie: IE, rx: RX };
  function vus() { var z = DB.at && DB.at.xls || {}; return Array.isArray(z.vu) ? z.vu : []; }
  AT.unshift({ id: 'xls', large: 1, nom: 'Excel', ic: '📊', ec: ['management', 'ingenieurs'], ds: 'Une fiche courte, puis des formules à écrire sur une vraie petite feuille : SI, SOMME.SI, RECHERCHEV, INDEX et EQUIV, dates, tableaux croisés.', ty: TY,
    nv: function (k) {
      var n = NV.filter(function (x) { return x[1].indexOf(k) >= 0; })[0] || NV[0];
      return "<div class='chips' role='group' aria-label='Niveau'>" + NV.map(function (x, i) { return "<button class='chip" + (x === n ? ' on' : '') + "' aria-pressed='" + (x === n) + "' onclick='atType(\"" + x[1][0] + "\")'>" + (i + 1) + '. ' + x[0] + '</button>'; }).join('') + "</div><div class='chips xth' role='group' aria-label='Thème'>" + n[1].map(function (t) { var y = TY.filter(function (z) { return z[0] === t; })[0]; return "<button class='chip" + (t === k ? ' on' : '') + "' aria-pressed='" + (t === k) + "' data-noic='1' onclick='atType(\"" + t + "\")'>" + esc(y[1]) + '</button>'; }).join('') + '</div>';
    },
    fiche: function (k) { return fiche(k, vus().indexOf(k) < 0); },
    plus: function () { return "<button class='btn s' onclick='go(\"xlsf\")'>📊 Feuille libre : un vrai petit tableur pour s’entraîner</button><button class='btn s' onclick='go(\"xlex\")'>📝 Examen guidé : un sujet complet, étape par étape</button>"; }
  });
  /* la fiche s'ouvre d'elle-même tant que l'élève n'a pas corrigé un premier exercice du thème */
  var ck = window.atCheck, sw = window.atShow;
  function marque() { var e = atCur(); if (e && e.id === 'xls' && e.st) { var z = DB.at.xls, L = vus(); if (L.indexOf(e.ty) < 0) { L.push(e.ty); z.vu = L; save(); } } }
  window.atCheck = function (f) { ck(f); marque(); }; window.atShow = function () { sw(); marque(); };

  /* ===================================================================
     Examen guidé : un sujet complet (données inventées), 10 étapes.
     Étape juste du premier coup : 2 points ; après une erreur : 1 point ;
     réponse affichée : 0. État gardé dans DB.xlx.
     =================================================================== */
  var CO = ['I', 'J', 'K', 'L', 'M'], N = 12, VEH = ['Berline', 'Utilitaire', 'Moto'], RE = ['Dakar', 'Thiès', 'Saint-Louis'], MF = {
    I: '=MOIS.DECALER(D2;E2)', J: '=SI(ET(E2<F2;H2>G2);"Excellente";SI(ET(E2>F2;H2<G2);"Mauvaise";"Normale"))', K: '=SI(H2>G2;"Oui";"Non")',
    L: '=H2*(SI(H2>G2;7%;SI(H2=G2;5%;2%))+SI(E2<F2;1%;0))', M: '=SI(J2="Excellente";L2*2%;SI(K2="Oui";L2*1%;0))', P: '=$S$1+SOMME.SI($A$2:$A$13;O2;$M$2:$M$13)', S2: '=SOMME(L2:L13)', S3: '=S2-SOMME(P2:P5)', S4: '=INDEX(O2:O5;EQUIV(MAX(P2:P5);P2:P5;0))'
  };
  function tire() {
    var V = some(PN, 4), g, R;
    for (g = 0; g < 200; g++) {
      R = seq(N, function (i) { var e = rnd(40, 180) * 100000, p = rnd(2, 8), k = [[-1, 1], [1, -1], [0, 0], [-1, 0], [1, 1], [-1, -1]][i % 6]; return [V[i % 4], RE[i % 3 === 0 ? 0 : rnd(0, 2)], one(VEH), D(2025, 2025), Math.max(1, p + k[0] * rnd(1, 3)), p, e, e + k[1] * rnd(1, 12) * 100000]; }); R = shuf(R);
      var s = plein(feu({ V: V, R: R }), 9), pr = [2, 3, 4, 5].map(function (i) { return s.c['P' + i]; }).sort(function (a, b) { return b - a; }), cn = RE.map(function (r) { return R.filter(function (x) { return x[1] === r; }).length; }).sort(function (a, b) { return b - a; });
      if (pr[0] > pr[1] && cn[0] > cn[1] && s.c.S3 > 0) break;
    }
    return { V: V, R: R };
  }
  function feu(d) { var x = { O1: 'Commercial', P1: 'Salaire', R1: 'Salaire fixe', S1: 200000, R2: 'Chiffre d’affaires', R3: 'Bénéfice', R4: 'Meilleur commercial' }; d.V.forEach(function (v, i) { x['O' + (i + 2)] = v; }); var s = fe(['Commercial', 'Région', 'Véhicule', 'Commande', 'Délai réel (mois)', 'Délai prévu', 'Prix estimé', 'Prix vendu', 'Livraison', 'Évaluation', 'Prime ?', 'Commission', 'Montant prime'], d.R, { D: 'd', I: 'd' }, x); s.n = N + 1; return s; }
  /* remplit les colonnes des étapes déjà faites */
  function plein(s, k) {
    CO.forEach(function (c, i) { if (i < k) { var a = lu(MF[c]).a, t = {}; for (var j = 0; j < N; j++) t[c + (j + 2)] = XLC.lance(a, s, j, 0).v; for (var q in t) s.c[q] = t[q]; } });
    if (k > 5) for (var j = 0; j < 4; j++) s.c['P' + (j + 2)] = XLC.lance(lu(MF.P).a, s, j, 0).v;
    ['S2', 'S3', 'S4'].forEach(function (c, i) { if (k > 6 + i) s.c[c] = XLC.lance(lu(MF[c]).a, s).v; }); return s;
  }
  var ET = [
    ['Date de livraison', 'Calcule la date de <b>livraison</b> : date de commande + délai réel, qui est en mois.', 'I2', MF.I, 'dat'],
    ['Évaluation de la vente', '« <b>Excellente</b> » si le délai réel est inférieur au délai prévu <b>et</b> le prix vendu supérieur au prix estimé.<br>« <b>Mauvaise</b> » si le délai réel est supérieur au délai prévu <b>et</b> le prix vendu inférieur au prix estimé.<br>« <b>Normale</b> » sinon.', 'J2', MF.J, 'siet'],
    ['Droit à la prime', '« <b>Oui</b> » si le prix vendu est supérieur au prix estimé, « <b>Non</b> » sinon.', 'K2', MF.K, 'si'],
    ['Commission de l’agence', 'La commission se calcule sur le <b>prix vendu</b> : <b>7 %</b> s’il est supérieur au prix estimé, <b>5 %</b> s’il est égal, <b>2 %</b> s’il est inférieur. Si le délai réel est inférieur au délai prévu, l’agence gagne <b>1 % de plus</b>.', 'L2', MF.L, 'siet'],
    ['Montant de la prime', 'La prime se calcule sur la <b>commission</b> : <b>2 %</b> si l’évaluation est « Excellente » ; sinon <b>1 %</b> si le commercial a droit à la prime ; sinon <b>0</b>.', 'M2', MF.M, 'siet'],
    ['Salaire de chaque commercial', 'Salaire = <b>salaire fixe</b> (en S1) + <b>total de ses primes</b> (colonne M).', 'P2', MF.P, 'nbsi'],
    ['Chiffre d’affaires', 'Le chiffre d’affaires de l’agence est la <b>somme des commissions</b>.', 'S2', MF.S2, 'agr'],
    ['Bénéfice', 'Bénéfice = chiffre d’affaires − <b>total des salaires</b>.', 'S3', MF.S3, 'agr'],
    ['Meilleur commercial', 'Affiche le <b>nom</b> du commercial qui a le plus gros salaire.', 'S4', MF.S4, 'ie'],
    ['Tableau croisé', 'On veut savoir quelle <b>région</b> fait le plus de ventes, et le montrer dans un graphique.', null, null, 'tcd']
  ];
  var EXF = null;
  function etat() { var z = DB.xlx; return z && Array.isArray(z.R) && z.R.length === N && Array.isArray(z.V) && typeof z.i === 'number' && Array.isArray(z.p) ? z : null; }
  function etape() {
    var z = etat(), i = z.i, e = ET[i]; if (EXF && EXF.z === z && EXF.i === i) return EXF;
    var s = plein(feu(z), i), f;
    if (e[2]) { f = [fx('Formule en ' + e[2], e[2], e[3], { dn: i < 5 ? N - 1 : i === 5 ? 3 : 0 })]; f[0].sh = s; f[0].mk = function () { var d = { V: some(PN, 4) }; d.R = seq(N, function () { var a = rnd(40, 180) * 100000, p = rnd(2, 8); return [one(d.V), one(RE), one(VEH), D(2024, 2026), Math.max(1, p + rnd(-2, 2)), p, a, a + rnd(-1, 1) * rnd(1, 12) * 100000]; }); var q = plein(feu(d), i); q.c.S1 = rnd(10, 40) * 10000; if (i > 5) plein(q, i); return q; }; }
    else { var C = {}; z.R.forEach(function (r) { C[r[1]] = (C[r[1]] || 0) + 1; }); var b = RE.slice().sort(function (x, y) { return (C[y] || 0) - (C[x] || 0); })[0]; f = [{ t: 'c', l: 'Champ en Lignes', a: 'Région', o: ['Commercial', 'Région', 'Véhicule', 'Livraison'] }, { t: 'c', l: 'Calcul sur les valeurs', a: 'Nombre', o: ['Somme', 'Nombre', 'Moyenne'] }, { t: 'c', l: 'Région avec le plus de ventes', a: b, o: RE }, { t: 'c', l: 'Graphique adapté', a: GR.h, o: [GR.h, GR.c] }]; }
    EXF = { z: z, i: i, f: f, v: f.map(function (_, k) { return z.v && z.v[k] || ''; }), sh: s, st: 0, r: null, es: z.es || 0, exa: 1 }; return EXF;
  }
  window.xlexIn = function (k, v) { if (EXF) { EXF.v[k] = v; EXF.z.v = EXF.v.slice(); } };
  window.xlexGo = function () { DB.xlx = tire(); DB.xlx.i = 0; DB.xlx.p = []; DB.xlx.es = 0; EXF = null; save(); R(); };
  window.xlexOk = function () {
    var e = etape(); if (e.st) return; if (e.v.every(function (x) { return !String(x).trim(); })) { suToast(e.i < 9 ? 'Écris d’abord ta formule.' : 'Remplis au moins une case.'); return; }
    e.r = e.f.map(function (f, k) { return atOkF(f, e.v[k]) ? 2 : 1; });
    if (e.r.every(function (x) { return x === 2; })) { e.st = 1; e.z.p[e.i] = e.es ? 1 : 2; try { GM().xp += e.es ? 3 : 6; bump(); } catch (x) { } } else { e.es++; e.z.es = e.es; }
    save(); R(true); setTimeout(function () { var x = document.getElementById('xlr'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 40);
  };
  window.xlexVoir = function () { var e = etape(); e.st = 2; e.r = null; e.z.p[e.i] = 0; save(); R(true); };
  window.xlexSuite = function () { var z = etat(); if (z.p[z.i] == null) return; z.i++; z.v = null; z.es = 0; EXF = null; if (z.i >= ET.length) { var n = z.p.reduce(function (a, b) { return a + b; }, 0), t = DB.at = DB.at && !Array.isArray(DB.at) ? DB.at : {}, q = t.xls = t.xls || { n: 0, ok: 0 }; q.ex = Math.max(q.ex || 0, n); try { GM().xp += n; } catch (e) { } } save(); R(); };
  function barres(L) { var m = Math.max.apply(null, L.map(function (x) { return x[1]; })) || 1; return "<div class='xbr'>" + L.map(function (x) { return '<span>' + esc(x[0]) + "</span><i style='width:" + Math.round(x[1] / m * 100) + "%'></i><b>" + nb(x[1], 0) + '</b>'; }).join('') + '</div>'; }
  V.xlex = function () {
    var z = etat(), h = "<div data-xlex='1'><button class='back' onclick='atOpen(\"xls\")'>← Excel</button><h1>Examen guidé</h1>", rec = DB.at && DB.at.xls && DB.at.xls.ex;
    if (!z) return h + "<p class='mu'>Un sujet complet, comme à un examen d’Excel de première année. Les données sont inventées.</p><div class='cd'><p>Tu travailles pour une <b>agence qui vend des véhicules</b>. On te donne " + N + " ventes. En 10 étapes, tu complètes le tableau, tu calcules les salaires et le bénéfice, puis tu obtiens un <b>tableau de bord</b>.</p><p>Étape juste du premier coup : 2 points. Après une erreur : 1 point. Tu peux arrêter et reprendre plus tard.</p></div>" + (rec != null ? "<p class='mu'>Ton record : " + rec + ' / 20</p>' : '') + "<button class='btn' onclick='xlexGo()'>Commencer</button></div>";
    if (z.i >= ET.length) {
      var s = plein(feu(z), 9), n = z.p.reduce(function (a, b) { return a + b; }, 0), par = function (c, l) { return function (k) { return [k, z.R.reduce(function (a, r, j) { return a + (r[c] === k ? (l ? s.c[l + (j + 2)] : 1) : 0); }, 0)]; }; };
      return h + "<div class='cd g' style='text-align:center'><p class='mu'>Examen terminé</p><div class='big'>" + n + " / 20</div><b>" + mention(n) + "</b></div><div class='cd'><b>Ton tableau de bord</b><div class='xkp'><div><span>Chiffre d’affaires</span><b>" + nb(s.c.S2, 0) + "\u00a0F</b></div><div><span>Bénéfice</span><b>" + nb(s.c.S3, 0) + "\u00a0F</b></div><div><span>Meilleur commercial</span><b>" + esc(s.c.S4) + "</b></div><div><span>Ventes</span><b>" + N + "</b></div></div><p><b>Nombre de ventes par région</b></p>" + barres(RE.map(par(1))) + '<p><b>Commissions par véhicule (F)</b></p>' + barres(VEH.map(par(2, 'L'))) + '<p><b>Salaire par commercial (F)</b></p>' + barres(z.V.map(function (v, i) { return [v, s.c['P' + (i + 2)]]; })) + "<p class='mu'>Dans Excel, chaque graphique vient d’un tableau croisé dynamique. Donne un titre à chacun et regroupe-les sur une seule feuille.</p></div><details class='cd'><summary><b>Toutes les formules</b></summary>" + ET.slice(0, 9).map(function (e) { return '<p>' + e[0] + ' (' + e[2] + ')</p>' + K(e[3]); }).join('') + "</details><button class='btn' onclick='xlexGo()'>Nouveau sujet</button></div>";
    }
    var e = etape(), t = ET[z.i], T = e.f[0].t === 'x' ? cells(e.f[0]).map(function (c) { return c[0]; }) : null, res = null, sy = z.i > 4 && z.i < 9, zo = [1, Math.min(13, 8 + Math.min(z.i, 5) + (z.i < 5 ? 1 : 0)), N + 1];
    if (T && e.st) { res = {}; var a = lu(t[3]).a; cells(e.f[0]).forEach(function (c) { res[c[0]] = XLC.lance(a, e.sh, c[1], c[2]).v; }); }
    h += "<div class='top'><span>Étape " + (z.i + 1) + ' / ' + ET.length + '</span><span>' + z.p.slice(0, z.i).reduce(function (a, b) { return a + b; }, 0) + " points</span></div><div class='bar'><i style='width:" + (z.i + 1) * 10 + "%'></i></div><div class='xlg'><div class='xlfi'>" + fiche(t[4], 0)
      + "</div><div class='xlma'><div class='cd'><b>" + (z.i + 1) + '. ' + esc(t[0]) + '</b><p>' + t[1] + '</p>' + (sy ? dess(e.sh, T, [15, 19, 5], res) + "<details open><summary class='mu'>Les ventes (colonnes A à M)</summary>" + dess(e.sh, null, zo) + '</details>' : dess(e.sh, T, zo, res)) + (T ? "<p class='mu xp'>" + (T.length > 1 ? 'Écris la formule de la case « ? » : elle est ensuite recopiée dans les cases grisées. ' : '') + 'Touche une cellule pour l’ajouter à ta formule. Le tableau se fait glisser sur le côté.</p>' : '');
    e.f.forEach(function (f, i) {
      var k = e.r ? ['', 'sko', 'sok'][e.r[i]] : ''; if (f.t === 'x') { h += xlCase(f, i, e, k); if (e.st === 2) h += "<p class='atrep'>Réponse : " + K(f.a) + '</p>'; return; }
      h += "<div class='stf " + k + "'><span>" + esc(f.l) + "</span><select class='sti' id='at" + i + "' aria-label='" + esc(f.l) + "'" + (e.st ? ' disabled' : '') + " onchange='xlexIn(" + i + ",this.value)'><option value=''>Choisir</option>" + f.o.map(function (o, j) { return "<option value='" + j + "'" + (String(e.v[i]) === String(j) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>'; if (e.st === 2) h += "<p class='atrep'>Réponse : <b>" + esc(f.a) + '</b></p>';
    });
    h += '</div>';
    if (e.st) h += "<div id='xlr' class='cd " + (e.st === 1 ? 'g' : '') + "'><b>" + (e.st === 1 ? '✅ Étape réussie : ' + z.p[z.i] + ' point' + (z.p[z.i] > 1 ? 's' : '') : 'Réponse affichée : 0 point') + '</b>' + (T ? "<p class='mu'>Une formule possible :</p>" + K(t[3]) : '') + "</div><button class='btn' onclick='xlexSuite()'>" + (z.i === ET.length - 1 ? 'Voir mon tableau de bord' : 'Étape suivante →') + '</button>';
    else h += (e.r ? "<div id='xlr' class='cd b'><b>❌ Pas encore. Corrige et réessaie.</b></div>" : '') + "<div class='row'><button class='btn' onclick='xlexOk()'>Vérifier</button><button class='btn s' onclick='xlexVoir()'>Voir la réponse</button></div>";
    return h + '</div></div></div>';
  };

  var st = document.createElement('style');
  st.textContent = '.xls table{min-width:0;font-size:13px}.xls th,.xls td{padding:5px 8px;white-space:nowrap}.xls th{color:var(--mu);font-weight:500;font-size:12px}.xls tr>th:first-child{position:sticky;left:0;z-index:1}.xls td{cursor:pointer;text-align:left}.xls td.n{text-align:right}.xls td.xh{font-weight:600}.xls td.xq{outline:2px solid var(--ac);outline-offset:-2px;font-weight:700;text-align:center}.xls td.xq2{background:var(--bg)}'
    + '.xf{display:block;overflow-x:auto;white-space:pre;font:600 14px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:8px 10px;margin:6px 0;border-radius:8px;background:var(--bg);border:1px solid var(--bd)}.atrep code{font-weight:700;word-break:break-word;text-align:left}'
    + '.xlk{margin:12px 0;text-align:left}.xlk label{display:block;font-weight:600;margin-bottom:4px}.xlk .xli{width:100%;box-sizing:border-box;text-align:left;font:16px ui-monospace,Menlo,Consolas,monospace}.xlk.sok .xli{border-color:var(--ok)}.xlk.sko .xli{border-color:var(--ko)}.xt{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin:6px 0}.xt button{min-height:40px;padding:0;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:var(--tx);font:600 17px ui-monospace,Menlo,Consolas,monospace}.xe{margin:2px 0}.xo{font-size:14px;line-height:1.7}.xo span{margin-right:12px;white-space:nowrap}.xo i{color:var(--mu)}.xer{color:var(--ko)}.xm{margin:6px 0 0;font-size:14px;line-height:1.5}.xp{font-size:13px}.xb{border-left:3px solid var(--ko);padding-left:10px;margin:8px 0}'
    + '.xlv{display:inline-block;max-width:190px;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom;font:600 12px ui-monospace,Menlo,Consolas,monospace}.xe i{font-family:Georgia,serif}@media(min-width:900px){#app:has(.xlg){max-width:1240px}body:has(.xlg) .mnb{right:max(12px,calc(50vw - 608px))}body:has(.xlg) .pr-nav{max-width:1240px}.xlg{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:0 18px;align-items:start}.xlfi{grid-column:2;grid-row:1;position:sticky;top:12px;max-height:calc(100vh - 110px);overflow-y:auto}.xlma{grid-column:1;grid-row:1;min-width:0}.xlg .xls table{font-size:15px}.xlg .xls th,.xlg .xls td{padding:6px 14px}.xlv{max-width:420px}}@media(hover:hover) and (pointer:fine){.xt{display:none}}'
    + '.xkp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.xkp div{border:1px solid var(--bd);border-radius:10px;padding:8px 10px}.xkp span{display:block;font-size:13px;color:var(--mu)}.xbr{display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;align-items:center;font-size:14px;margin-bottom:12px}.xbr i{height:14px;border-radius:4px;background:var(--ac);display:block}';
  document.head.appendChild(st);
})();
