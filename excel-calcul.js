/* =====================================================================
   ScoreUp — Calculateur de formules Excel en français.
   Lit une formule (=SI(B2>=10;"Admis";"Ajourné")), la calcule sur une
   feuille et explique les erreurs avec des mots simples.
   Feuille : {c: {B2: valeur}, n: dernière ligne}. Dates : numéros de série
   d'Excel (1 = 01/01/1900). XLC.calc(formule, feuille, dl, dc) : dl et dc
   sont le décalage de recopie (lignes, colonnes) ; les $ le bloquent.
   Renvoie {v: valeur} ou {er: "#N/A", m: explication, sy: 1 si Excel
   refuserait la saisie}.
   ===================================================================== */
var XLC = (function () {
  'use strict';
  function XE(c, m, sy) { this.c = c; this.m = m; this.sy = sy; }
  function err(c, m) { throw new XE(c, m); }
  function syn(m) { throw new XE('Formule refusée', m, 1); }
  function plat(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function bas(s) { return String(s).toLowerCase(); }
  function lt(n) { var s = ''; while (n > 0) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; }
  function nl(s) { return s.split('').reduce(function (a, x) { return a * 26 + x.charCodeAt(0) - 64; }, 0); }
  /* ---------- Dates ---------- */
  function ser(a, m, j) { return Math.round(Date.UTC(a, m - 1, j) / 864e5) + 25569; }
  function dt(n) { var d = new Date((Math.floor(n) - 25569) * 864e5); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, j: d.getUTCDate() }; }
  function p2(x) { return (x < 10 ? '0' : '') + x; }
  function dtx(n) { var d = dt(n); return p2(d.j) + '/' + p2(d.m) + '/' + d.a; }
  function dec(n, k) { var d = dt(n), t = d.a * 12 + d.m - 1 + k, a = Math.floor(t / 12), m = t % 12 + 1, f = new Date(Date.UTC(a, m, 0)).getUTCDate(); return ser(a, m, Math.min(d.j, f)); }
  /* ---------- Conversions ---------- */
  function lire(s) { var t = String(s).trim().replace(/[\s\u00a0\u202f]/g, ''), g; if (/^[+-]?\d+(,\d+)?%?$/.test(t)) { g = parseFloat(t.replace(',', '.')); return /%$/.test(t) ? g / 100 : g; } g = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (g && +g[2] >= 1 && +g[2] <= 12 && +g[1] >= 1 && +g[1] <= 31) return ser(+g[3], +g[2], +g[1]); return null; }
  function num(v) { if (v && v.er) throw v.er; if (typeof v === 'number') return v; if (v === null || v === undefined) return 0; if (v === true) return 1; if (v === false) return 0; var n = lire(v); if (n === null) err('#VALEUR!', 'La formule fait un calcul avec du texte (« ' + v + ' »). Vérifie les cellules que tu utilises.'); return n; }
  function txt(v) { if (v && v.er) throw v.er; if (v === null || v === undefined) return ''; if (v === true) return 'VRAI'; if (v === false) return 'FAUX'; if (typeof v === 'number') return String(Math.round(v * 1e10) / 1e10).replace('.', ','); return String(v); }
  function bool(v) { if (v && v.er) throw v.er; if (typeof v === 'boolean') return v; if (typeof v === 'number') return v !== 0; if (v === null || v === undefined) return false; if (/^vrai$/i.test(v)) return true; if (/^faux$/i.test(v)) return false; err('#VALEUR!', 'Une condition doit donner VRAI ou FAUX. Compare avec =, <, > ou <>.'); }
  /* ---------- Lecture ---------- */
  var EN = { IF: 'SI', SUM: 'SOMME', AVERAGE: 'MOYENNE', COUNT: 'NB', COUNTA: 'NBVAL', COUNTIF: 'NB.SI', SUMIF: 'SOMME.SI', AVERAGEIF: 'MOYENNE.SI', COUNTIFS: 'NB.SI.ENS', SUMIFS: 'SOMME.SI.ENS', AVERAGEIFS: 'MOYENNE.SI.ENS', VLOOKUP: 'RECHERCHEV', HLOOKUP: 'RECHERCHEH', XLOOKUP: 'RECHERCHEX', MATCH: 'EQUIV', EDATE: 'MOIS.DECALER', EOMONTH: 'FIN.MOIS', IFERROR: 'SIERREUR', AND: 'ET', OR: 'OU', NOT: 'NON', ROUND: 'ARRONDI', YEAR: 'ANNEE', MONTH: 'MOIS', DAY: 'JOUR', LEFT: 'GAUCHE', RIGHT: 'DROITE', MID: 'STXT', LEN: 'NBCAR', LARGE: 'GRANDE.VALEUR', SMALL: 'PETITE.VALEUR', RANK: 'RANG', SUMPRODUCT: 'SOMMEPROD', UPPER: 'MAJUSCULE', LOWER: 'MINUSCULE', INT: 'ENT', TRIM: 'SUPPRESPACE', IFS: 'SI.CONDITIONS', XMATCH: 'EQUIVX' };
  function lex(s) {
    s = String(s).replace(/«\s?|\s?»|[“”„]/g, '"').replace(/[\u00a0\u202f]/g, ' ').replace(/[−–]/g, '-').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/≠/g, '<>').trim();
    if (!s) syn('La case est vide.');
    if (s[0] !== '=') syn('Une formule commence toujours par le signe =.');
    var i = 1, T = [], g, r;
    while (i < s.length) {
      r = s.slice(i);
      if ((g = r.match(/^\s+/))) { i += g[0].length; continue; }
      if (r[0] === '"') { g = r.match(/^"((?:[^"]|"")*)"/); if (!g) syn('Il manque un guillemet : un texte s’écrit entre deux guillemets, "comme ceci".'); T.push({ t: 's', v: g[1].replace(/""/g, '"') }); i += g[0].length; continue; }
      if ((g = r.match(/^(?:'([^'!]+)'|([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*))!/))) { T.push({ t: 'h', v: g[1] || g[2] }); i += g[0].length; continue; }
      if ((g = r.match(/^(\$?)([A-Za-z]{1,2})(\$?)(\d{1,5})(?![A-Za-z0-9_.(])/))) { if (g[4] === '0') syn('La ligne 0 n’existe pas : la première ligne est la 1.'); T.push({ t: 'r', c: nl(g[2].toUpperCase()), l: +g[4], ac: !!g[1], al: !!g[3] }); i += g[0].length; continue; }
      if ((g = r.match(/^(\$?)([A-Za-z]{1,2})\s*:\s*(\$?)([A-Za-z]{1,2})(?![A-Za-z0-9_.($])/))) { T.push({ t: 'k', a: nl(g[2].toUpperCase()), b: nl(g[4].toUpperCase()), aa: !!g[1], ab: !!g[3] }); i += g[0].length; continue; }
      if ((g = r.match(/^\d+(,\d+)?/))) {
        if (/^\d+\.\d/.test(r)) syn('Dans Excel en français, les décimales s’écrivent avec une virgule : ' + r.match(/^\d+\.\d+/)[0].replace('.', ',') + '.');
        T.push({ t: 'n', v: parseFloat(g[0].replace(',', '.')) }); i += g[0].length; continue;
      }
      if ((g = r.match(/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9._]*/))) {
        var w = plat(g[0]).toUpperCase(), suite = r.slice(g[0].length), fn = /^\s*\(/.test(suite); i += g[0].length;
        if (fn) { if (EN[w] && !FN[w]) syn('Dans Excel en français, ' + w + ' s’appelle ' + EN[w] + '.'); if (!FN[w]) { var pr = proche(w); err('#NOM?', 'La fonction ' + w + ' n’existe pas ici.' + (pr ? ' Voulais-tu écrire ' + pr + ' ?' : '')); } T.push({ t: 'f', v: w }); }
        else if (w === 'VRAI' || w === 'FAUX') T.push({ t: 'b', v: w === 'VRAI' });
        else if (FN[w]) syn('Après ' + w + ', il faut une parenthèse ouvrante.');
        else err('#NOM?', 'Excel ne connaît pas « ' + g[0] + ' ». Si c’est du texte, mets-le entre guillemets : "' + g[0] + '".');
        continue;
      }
      if ((g = r.match(/^(<=|>=|<>|[=<>+\-*\/^&%();:])/))) { T.push({ t: 'o', v: g[0] }); i += g[0].length; continue; }
      if (r[0] === ',') syn('Dans Excel en français, on sépare les éléments par un point-virgule ( ; ), pas par une virgule.');
      if (r[0] === "'") syn('Un texte s’écrit entre guillemets doubles ( " ), pas entre apostrophes.');
      syn('Le caractère « ' + r[0] + ' » n’a pas sa place ici.');
    }
    return T;
  }
  function dist(a, b) { var D = [], i, j; for (i = 0; i <= a.length; i++) { D[i] = [i]; for (j = 1; j <= b.length; j++) D[i][j] = i ? Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return D[a.length][b.length]; }
  function proche(w) { var m = null, d = 3; Object.keys(FN).forEach(function (k) { var x = dist(w, k); if (x < d) { d = x; m = k; } }); return m; }
  function lireF(s) {
    var T = lex(s), i = 0;
    function op(v) { return T[i] && T[i].t === 'o' && T[i].v === v; }
    function bin(sub, L) { return function () { var a = sub(), o; while (T[i] && T[i].t === 'o' && L.indexOf(T[i].v) >= 0) { o = T[i++].v; a = { k: 'b', o: o, a: a, b: sub() }; } return a; }; }
    function un() { if (op('-')) { i++; return { k: 'm', a: un() }; } if (op('+')) { i++; return un(); } var a = at(); while (op('%')) { i++; a = { k: 'p', a: a }; } return a; }
    var pw = bin(un, ['^']), mu = bin(pw, ['*', '/']), ad = bin(mu, ['+', '-']), cc = bin(ad, ['&']), cp = bin(cc, ['=', '<>', '<', '>', '<=', '>=']);
    function at() {
      var x = T[i++]; if (!x) syn('La formule s’arrête trop tôt : il manque quelque chose à la fin.');
      if (x.t === 'n' || x.t === 's' || x.t === 'b') return { k: 'v', v: x.v };
      if (x.t === 'r') { if (op(':')) { i++; var y = T[i++]; if (!y || y.t !== 'r') syn('Une plage s’écrit avec deux cellules : B2:B7.'); return { k: 'g', a: x, b: y }; } return { k: 'r', r: x }; }
      if (x.t === 'k') return { k: 'c', r: x };
      if (x.t === 'h') { var z = at(); if ('rgc'.indexOf(z.k) < 0) syn('Après le nom d’une feuille et le !, il faut une cellule.'); return { k: 'h', n: x.v, a: z }; }
      if (x.t === 'f') {
        i++; var A = [], d = FN[x.v];
        if (op(')')) i++; else for (; ;) {
          if (op(';') || op(')')) A.push({ k: 'e' }); else A.push(cp());
          if (op(';')) { i++; continue; }
          if (op(')')) { i++; break; }
          if (!T[i]) break; /* Excel ajoute lui-même les parenthèses fermantes oubliées à la fin */
          syn('Dans ' + x.v + ', il manque un point-virgule ou un signe entre deux éléments.');
        }
        if (A.length < d[0]) syn('Il manque un élément dans ' + x.v + ' : ' + d[3] + '.');
        if (A.length > d[1]) syn('Il y a trop d’éléments dans ' + x.v + ' : ' + d[3] + '.');
        return { k: 'f', n: x.v, a: A };
      }
      if (x.v === '(') { var a = cp(); if (!T[i]) return a; if (!op(')')) { syn(op(';') ? 'Il y a un point-virgule en dehors d’une fonction.' : 'Il manque un signe entre deux éléments.'); } i++; return a; }
      syn('Le signe « ' + x.v + ' » est mal placé.');
    }
    var a = cp();
    if (T[i]) syn(op(')') ? 'Il y a une parenthèse fermante en trop.' : op(';') ? 'Il y a un point-virgule en dehors d’une fonction : vérifie les parenthèses.' : 'Il manque un signe entre deux éléments.');
    return a;
  }
  /* ---------- Calcul ---------- */
  function rang(v) { return typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2; }
  function cmp(a, b) {
    if (a && a.er) throw a.er; if (b && b.er) throw b.er;
    if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0; if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
    if (rang(a) !== rang(b)) return rang(a) - rang(b);
    if (typeof a === 'string') { a = bas(a); b = bas(b); return a === b ? 0 : a.localeCompare(b, 'fr') || (a < b ? -1 : 1); }
    if (typeof a === 'number' && Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a))) return 0;
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function calc2(o, a, b) {
    switch (o) {
      case '+': return num(a) + num(b); case '-': return num(a) - num(b); case '*': return num(a) * num(b);
      case '/': if (num(b) === 0) err('#DIV/0!', 'La formule divise par zéro ou par une cellule vide.'); return num(a) / num(b);
      case '^': return Math.pow(num(a), num(b)); case '&': return txt(a) + txt(b);
    }
    var c = cmp(a, b); return o === '=' ? c === 0 : o === '<>' ? c !== 0 : o === '<' ? c < 0 : o === '>' ? c > 0 : o === '<=' ? c <= 0 : c >= 0;
  }
  function tab(x) { return x && x.T ? x.T : [[x]]; }
  function map2(a, b, f) {
    if (!(a && a.T) && !(b && b.T)) return f(a, b);
    var A = tab(a), B = tab(b), n = Math.max(A.length, B.length), m = Math.max(A[0].length, B[0].length), R = [], i, j;
    function g(M, i, j) { var L = M[M.length === 1 ? 0 : i]; return L ? L[L.length === 1 ? 0 : j] : undefined; }
    for (i = 0; i < n; i++) { R.push([]); for (j = 0; j < m; j++) { var u = g(A, i, j), v = g(B, i, j); try { if (u === undefined || v === undefined) err('#N/A', 'Les plages n’ont pas la même taille.'); R[i].push(f(u, v)); } catch (e) { if (!(e instanceof XE)) throw e; R[i].push({ er: e }); } } }
    return { T: R, ar: 1 };
  }
  function ev(x, E) {
    switch (x.k) {
      case 'v': return x.v; case 'e': return null;
      case 'r': var p = pos(x.r, E); return val(E.f, p[0], p[1]);
      case 'g': var a = pos(x.a, E), b = pos(x.b, E); return zone(E.f, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]));
      case 'c': var c1 = x.r.a + (x.r.aa ? 0 : E.dc), c2 = x.r.b + (x.r.ab ? 0 : E.dc); if (c1 < 1 || c2 < 1) err('#REF!', 'La formule sort de la feuille.'); return zone(E.f, 1, Math.min(c1, c2), E.f.n || 60, Math.max(c1, c2));
      case 'h': var fe = E.f.feuille && E.f.feuille(x.n); if (!fe) err('#REF!', 'La feuille « ' + x.n + ' » n’existe pas.'); return ev(x.a, { f: fe, dl: E.dl, dc: E.dc });
      case 'm': return map2(ev(x.a, E), 0, function (u) { return -num(u); });
      case 'p': return map2(ev(x.a, E), 0, function (u) { return num(u) / 100; });
      case 'b': return map2(ev(x.a, E), ev(x.b, E), function (u, v) { return calc2(x.o, u, v); });
    }
    return FN[x.n][2](x.a, E);
  }
  function pos(r, E) { var l = r.l + (r.al ? 0 : E.dl), c = r.c + (r.ac ? 0 : E.dc); if (l < 1 || c < 1) err('#REF!', 'En recopiant, la formule sort de la feuille.'); return [l, c]; }
  function val(f, l, c) { var v = f.g ? f.g(lt(c) + l) : f.c[lt(c) + l]; return v === undefined || v === '' ? null : v; }
  function zone(f, l1, c1, l2, c2) { var R = [], i, j; for (i = l1; i <= l2; i++) { R.push([]); for (j = c1; j <= c2; j++) R[i - l1].push(val(f, i, j)); } return { T: R, z: [l1, c1, l2, c2] }; }
  function un1(v) { if (v && v.T) { if (v.T.length === 1 && v.T[0].length === 1) v = v.T[0][0]; else err('#VALEUR!', 'Ici, il faut une seule cellule, pas une plage entière.'); } if (v && v.er) throw v.er; return v; }
  function E1(x, E) { return un1(ev(x, E)); }
  function plage(x, E, q) { var v = ev(x, E); if (!v || !v.z) err('#VALEUR!', (q || 'Cet élément') + ' doit être une plage, par exemple B2:B7.'); return v; }
  function lig(v) { var L = []; v.T.forEach(function (r) { r.forEach(function (x) { L.push(x); }); }); return L; }
  /* nombres d'une liste d'arguments : dans une plage, le texte est ignoré */
  function nbs(A, E) { var L = []; A.forEach(function (a) { var v = ev(a, E); if (v && v.T) lig(v).forEach(function (x) { if (x && x.er) throw x.er; if (typeof x === 'number') L.push(x); }); else if (a.k === 'r') { if (typeof v === 'number') L.push(v); } else L.push(num(v)); }); return L; }
  function som(L) { return L.reduce(function (a, b) { return a + b; }, 0); }
  function moy(L) { if (!L.length) err('#DIV/0!', 'Aucun nombre ne correspond : la moyenne est impossible.'); return som(L) / L.length; }
  function joker(s) { return /[*?]/.test(s) ? new RegExp('^' + s.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/~\*/g, '\\*').replace(/~\?/g, '\\?').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i') : null; }
  function crit(c) {
    if (c === null) c = 0;
    if (typeof c !== 'string') return function (x) { return x !== null && typeof x === typeof c && cmp(x, c) === 0; };
    var g = c.match(/^(<=|>=|<>|=|<|>)?([\s\S]*)$/), o = g[1] || '=', t = g[2], n = lire(t), j = joker(t);
    if (n !== null) return function (x) { if (o === '<>') return !(typeof x === 'number' && cmp(x, n) === 0); if (typeof x === 'string' && o === '=') return lire(x) === n; return typeof x === 'number' && calc2(o, x, n); };
    if (t === '') return function (x) { return o === '<>' ? x !== null : o === '=' ? x === null : false; };
    if (j && (o === '=' || o === '<>')) return function (x) { var y = typeof x === 'string' && j.test(x); return o === '=' ? y : !y; };
    return function (x) { if (o === '<>') return !(typeof x === 'string' && cmp(x, t) === 0); return typeof x === 'string' && calc2(o, x, t); };
  }
  function ens(A, E) { var K = null, i, P, L, f; for (i = 0; i < A.length; i += 2) { if (!A[i + 1]) syn('Chaque plage de critères doit être suivie de son critère.'); P = plage(A[i], E, 'Une plage de critères'); L = lig(P); f = crit(E1(A[i + 1], E)); if (K && L.length !== K.length) err('#VALEUR!', 'Toutes les plages doivent avoir la même taille.'); L = L.map(f); K = K ? K.map(function (x, z) { return x && L[z]; }) : L; } return K; }
  function pris(A, E, so) { var V = lig(plage(so, E, 'La plage à calculer')), K = ens(A, E); if (V.length !== K.length) err('#VALEUR!', 'Toutes les plages doivent avoir la même taille.'); return V.filter(function (x, i) { return K[i] && typeof x === 'number'; }); }
  function siX(A, E) { var K = lig(plage(A[0], E, 'Le premier élément')).map(crit(E1(A[1], E))), P = A[2] ? plage(A[2], E, 'La plage à calculer') : plage(A[0], E), z = plage(A[0], E).z; /* Excel aligne la plage à calculer sur la taille de la première */ var V = lig(zone(E.f, P.z[0], P.z[1], P.z[0] + z[2] - z[0], P.z[1] + z[3] - z[1])); return V.filter(function (x, i) { return K[i] && typeof x === 'number'; }); }
  /* position dans une liste : exacte, ou approchée par dichotomie comme Excel (liste triée) */
  function ici(v, L) { var j = typeof v === 'string' ? joker(v) : null, i; for (i = 0; i < L.length; i++) if (L[i] !== null && (j ? typeof L[i] === 'string' && j.test(L[i]) : rang(L[i]) === rang(v) && cmp(L[i], v) === 0)) return i; return -1; }
  function env(v, L) { var a = 0, b = L.length - 1, r = -1, m; while (a <= b) { m = (a + b) >> 1; if (L[m] !== null && rang(L[m]) === rang(v) && cmp(L[m], v) <= 0) { r = m; a = m + 1; } else b = m - 1; } return r; }
  function na(v) { err('#N/A', 'La valeur cherchée (« ' + txt(v) + ' ») n’a pas été trouvée. Vérifie la plage de recherche.'); }
  function rech(A, E, h) {
    var v = E1(A[0], E), P = plage(A[1], E, 'Le tableau de recherche').T, n = Math.floor(num(E1(A[2], E))), ap = A[3] ? bool(E1(A[3], E)) : true; if (h) P = P[0].map(function (_, j) { return P.map(function (r) { return r[j]; }); });
    if (n < 1) err('#VALEUR!', 'Le numéro de colonne commence à 1.'); if (n > P[0].length) err('#REF!', 'Le tableau n’a que ' + P[0].length + (h ? ' lignes' : ' colonnes') + ' : le numéro ' + n + ' n’existe pas.');
    var L = P.map(function (r) { return r[0]; }), i = ap ? env(v, L) : ici(v, L); if (i < 0) na(v); return P[i][n - 1];
  }
  function voisin(v, L, s) { var b = -1; L.forEach(function (x, i) { if (x === null || rang(x) !== rang(v)) return; var c = cmp(x, v); if (s < 0 ? c <= 0 && (b < 0 || cmp(x, L[b]) > 0) : c >= 0 && (b < 0 || cmp(x, L[b]) < 0)) b = i; }); return b; }
  function trie(A, E, s) { var L = lig(plage(A[0], E)).filter(function (x) { return typeof x === 'number'; }).sort(function (a, b) { return s * (a - b); }), k = num(E1(A[1], E)); if (k < 1 || k > L.length) err('#NOMBRE!', 'Ce rang n’existe pas dans la plage.'); return L[Math.ceil(k) - 1]; }
  function arr(v, d, f) { var p = Math.pow(10, d), x = Math.abs(v) * p; x = f(x); return (v < 0 ? -1 : 1) * x / p; }
  function logi(A, E) { var L = []; A.forEach(function (a) { var v = ev(a, E); if (v && v.T) lig(v).forEach(function (x) { if (x !== null && typeof x !== 'string') L.push(bool(x)); }); else L.push(bool(v)); }); return L; }
  function T1(f) { return function (A, E) { return f(txt(E1(A[0], E))); }; }
  function D1(k) { return function (A, E) { var n = num(E1(A[0], E)); if (n < 0) err('#NOMBRE!', 'Ce n’est pas une date.'); return dt(n)[k]; }; }
  function memo(x) { return { k: 'v', v: x }; }
  var FN = {
    SOMME: [1, 99, function (A, E) { return som(nbs(A, E)); }, 'SOMME(plage)'],
    MOYENNE: [1, 99, function (A, E) { return moy(nbs(A, E)); }, 'MOYENNE(plage)'],
    MIN: [1, 99, function (A, E) { var L = nbs(A, E); return L.length ? Math.min.apply(null, L) : 0; }, 'MIN(plage)'],
    MAX: [1, 99, function (A, E) { var L = nbs(A, E); return L.length ? Math.max.apply(null, L) : 0; }, 'MAX(plage)'],
    NB: [1, 99, function (A, E) { return nbs(A, E).length; }, 'NB(plage)'],
    NBVAL: [1, 99, function (A, E) { return A.reduce(function (s, a) { var v = ev(a, E); return s + (v && v.T ? lig(v) : [v]).filter(function (x) { return x !== null; }).length; }, 0); }, 'NBVAL(plage)'],
    'NB.VIDE': [1, 1, function (A, E) { return lig(plage(A[0], E)).filter(function (x) { return x === null; }).length; }, 'NB.VIDE(plage)'],
    ARRONDI: [2, 2, function (A, E) { return arr(num(E1(A[0], E)), num(E1(A[1], E)), function (x) { return Math.round(x + 1e-9); }); }, 'ARRONDI(nombre;décimales)'],
    'ARRONDI.SUP': [2, 2, function (A, E) { return arr(num(E1(A[0], E)), num(E1(A[1], E)), function (x) { return Math.ceil(x - 1e-9); }); }, 'ARRONDI.SUP(nombre;décimales)'],
    'ARRONDI.INF': [2, 2, function (A, E) { return arr(num(E1(A[0], E)), num(E1(A[1], E)), function (x) { return Math.floor(x + 1e-9); }); }, 'ARRONDI.INF(nombre;décimales)'],
    ABS: [1, 1, function (A, E) { return Math.abs(num(E1(A[0], E))); }, 'ABS(nombre)'],
    ENT: [1, 1, function (A, E) { return Math.floor(num(E1(A[0], E)) + 1e-12); }, 'ENT(nombre)'],
    SI: [2, 3, function (A, E) {
      var c = ev(A[0], E); if (c && c.T && c.T.length * c.T[0].length > 1) { var o = map2(c, ev(A[1], E), function (u, v) { return bool(u) ? { ok: v } : { no: 1 }; }); return map2(o, A[2] ? ev(A[2], E) : false, function (u, v) { return u.no ? v : u.ok; }); }
      return bool(un1(c)) ? E1(A[1], E) : A[2] ? E1(A[2], E) : false;
    }, 'SI(condition;si vrai;si faux)'],
    'SI.CONDITIONS': [2, 60, function (A, E) { for (var i = 0; i < A.length; i += 2) { if (!A[i + 1]) syn('Chaque condition doit être suivie de son résultat.'); if (bool(E1(A[i], E))) return E1(A[i + 1], E); } err('#N/A', 'Aucune condition n’est vraie. Termine par VRAI;"résultat par défaut".'); }, 'SI.CONDITIONS(condition1;résultat1;condition2;résultat2)'],
    SIERREUR: [2, 2, function (A, E) { try { return E1(A[0], E); } catch (e) { if (!(e instanceof XE) || e.sy) throw e; return E1(A[1], E); } }, 'SIERREUR(formule;valeur si erreur)'],
    ET: [1, 60, function (A, E) { return logi(A, E).every(Boolean); }, 'ET(condition1;condition2)'],
    OU: [1, 60, function (A, E) { return logi(A, E).some(Boolean); }, 'OU(condition1;condition2)'],
    NON: [1, 1, function (A, E) { return !bool(E1(A[0], E)); }, 'NON(condition)'],
    'NB.SI': [2, 2, function (A, E) { return ens(A, E).filter(Boolean).length; }, 'NB.SI(plage;critère)'],
    'NB.SI.ENS': [2, 60, function (A, E) { return ens(A, E).filter(Boolean).length; }, 'NB.SI.ENS(plage1;critère1;plage2;critère2)'],
    'SOMME.SI': [2, 3, function (A, E) { return som(siX(A, E)); }, 'SOMME.SI(plage du critère;critère;plage à additionner)'],
    'MOYENNE.SI': [2, 3, function (A, E) { return moy(siX(A, E)); }, 'MOYENNE.SI(plage du critère;critère;plage à calculer)'],
    'SOMME.SI.ENS': [3, 61, function (A, E) { return som(pris(A.slice(1), E, A[0])); }, 'SOMME.SI.ENS(plage à additionner;plage1;critère1;plage2;critère2)'],
    'MOYENNE.SI.ENS': [3, 61, function (A, E) { return moy(pris(A.slice(1), E, A[0])); }, 'MOYENNE.SI.ENS(plage à calculer;plage1;critère1)'],
    'MAX.SI.ENS': [3, 61, function (A, E) { var L = pris(A.slice(1), E, A[0]); return L.length ? Math.max.apply(null, L) : 0; }, 'MAX.SI.ENS(plage;plage1;critère1)'],
    'MIN.SI.ENS': [3, 61, function (A, E) { var L = pris(A.slice(1), E, A[0]); return L.length ? Math.min.apply(null, L) : 0; }, 'MIN.SI.ENS(plage;plage1;critère1)'],
    RECHERCHEV: [3, 4, function (A, E) { return rech(A, E, 0); }, 'RECHERCHEV(valeur cherchée;tableau;numéro de colonne;FAUX)'],
    RECHERCHEH: [3, 4, function (A, E) { return rech(A, E, 1); }, 'RECHERCHEH(valeur cherchée;tableau;numéro de ligne;FAUX)'],
    RECHERCHEX: [3, 6, function (A, E) {
      var v = E1(A[0], E), L = lig(plage(A[1], E, 'La plage de recherche')), R = plage(A[2], E, 'La plage du résultat').T, m = A[4] && A[4].k !== 'e' ? num(E1(A[4], E)) : 0, i, H = R.length === 1 && L.length > 1;
      if (L.length !== (H ? R[0].length : R.length)) err('#VALEUR!', 'La plage de recherche et la plage du résultat doivent avoir la même taille.');
      i = m === 2 ? ici(v, L) : m ? voisin(v, L, m) : L.findIndex(function (x) { return x !== null && rang(x) === rang(v) && cmp(x, v) === 0; });
      if (i < 0) { if (A[3] && A[3].k !== 'e') return E1(A[3], E); na(v); }
      return H ? R[0][i] : R[i].length === 1 ? R[i][0] : { T: [R[i]] };
    }, 'RECHERCHEX(valeur cherchée;plage de recherche;plage du résultat;si absent)'],
    INDEX: [2, 3, function (A, E) {
      var P = plage(A[0], E, 'Le premier élément d’INDEX').T, a = Math.floor(num(E1(A[1], E))), b = A[2] ? Math.floor(num(E1(A[2], E))) : 0;
      if (!A[2] && P.length === 1) { b = a; a = 1; } else if (!A[2]) b = P[0].length === 1 ? 1 : 0;
      if (a < 0 || b < 0) err('#VALEUR!', 'Une position commence à 1.'); if (a > P.length || b > P[0].length) err('#REF!', 'INDEX cherche une ligne ou une colonne en dehors de la plage.');
      var Q = a ? [P[a - 1]] : P; return b ? (a ? Q[0][b - 1] : { T: Q.map(function (r) { return [r[b - 1]]; }) }) : { T: Q };
    }, 'INDEX(plage;ligne;colonne)'],
    EQUIV: [2, 3, function (A, E) {
      var v = E1(A[0], E), P = plage(A[1], E, 'La plage de recherche'), m = A[2] ? num(E1(A[2], E)) : 1, L = lig(P), i;
      if (P.T.length > 1 && P.T[0].length > 1) err('#N/A', 'EQUIV cherche dans une seule colonne ou une seule ligne.');
      if (m === 0) i = ici(v, L); else if (m > 0) i = env(v, L); else { i = -1; for (var q = 0; q < L.length && L[q] !== null && cmp(L[q], v) >= 0; q++) i = q; }
      if (i < 0) na(v); return i + 1;
    }, 'EQUIV(valeur cherchée;plage;0)'],
    EQUIVX: [2, 4, function (A, E) { var v = E1(A[0], E), L = lig(plage(A[1], E, 'La plage de recherche')), m = A[2] ? num(E1(A[2], E)) : 0, i = m === 2 ? ici(v, L) : m ? voisin(v, L, m) : ici(v, L); if (i < 0) na(v); return i + 1; }, 'EQUIVX(valeur cherchée;plage)'],
    'MOIS.DECALER': [2, 2, function (A, E) { return dec(num(E1(A[0], E)), Math.trunc(num(E1(A[1], E)))); }, 'MOIS.DECALER(date;nombre de mois)'],
    'FIN.MOIS': [2, 2, function (A, E) { var d = dt(dec(num(E1(A[0], E)), Math.trunc(num(E1(A[1], E))))); return ser(d.a, d.m + 1, 1) - 1; }, 'FIN.MOIS(date;nombre de mois)'],
    ANNEE: [1, 1, D1('a'), 'ANNEE(date)'], MOIS: [1, 1, D1('m'), 'MOIS(date)'], JOUR: [1, 1, D1('j'), 'JOUR(date)'],
    DATE: [3, 3, function (A, E) { return ser(num(E1(A[0], E)), num(E1(A[1], E)), num(E1(A[2], E))); }, 'DATE(année;mois;jour)'],
    DATEDIF: [3, 3, function (A, E) { var a = Math.floor(num(E1(A[0], E))), b = Math.floor(num(E1(A[1], E))), u = bas(txt(E1(A[2], E))); if (a > b) err('#NOMBRE!', 'La date de début doit venir avant la date de fin.'); if (u === 'd') return b - a; var x = dt(a), y = dt(b), m = (y.a - x.a) * 12 + y.m - x.m - (y.j < x.j ? 1 : 0); if (u === 'm') return m; if (u === 'y') return Math.floor(m / 12); err('#NOMBRE!', 'L’unité s’écrit "y" (années), "m" (mois) ou "d" (jours).'); }, 'DATEDIF(début;fin;"y")'],
    GAUCHE: [1, 2, function (A, E) { return txt(E1(A[0], E)).slice(0, A[1] ? num(E1(A[1], E)) : 1); }, 'GAUCHE(texte;nombre)'],
    DROITE: [1, 2, function (A, E) { var s = txt(E1(A[0], E)), n = A[1] ? num(E1(A[1], E)) : 1; return n > 0 ? s.slice(-n) : ''; }, 'DROITE(texte;nombre)'],
    STXT: [3, 3, function (A, E) { var d = num(E1(A[1], E)); if (d < 1) err('#VALEUR!', 'La position commence à 1.'); return txt(E1(A[0], E)).substr(d - 1, num(E1(A[2], E))); }, 'STXT(texte;début;nombre)'],
    NBCAR: [1, 1, T1(function (s) { return s.length; }), 'NBCAR(texte)'],
    MAJUSCULE: [1, 1, T1(function (s) { return s.toUpperCase(); }), 'MAJUSCULE(texte)'], MINUSCULE: [1, 1, T1(function (s) { return s.toLowerCase(); }), 'MINUSCULE(texte)'],
    SUPPRESPACE: [1, 1, T1(function (s) { return s.trim().replace(/ +/g, ' '); }), 'SUPPRESPACE(texte)'],
    CONCATENER: [1, 60, function (A, E) { return A.map(function (a) { return txt(E1(a, E)); }).join(''); }, 'CONCATENER(texte1;texte2)'],
    CONCAT: [1, 60, function (A, E) { return A.map(function (a) { var v = ev(a, E); return v && v.T ? lig(v).map(txt).join('') : txt(v); }).join(''); }, 'CONCAT(texte1;texte2)'],
    RANG: [2, 3, function (A, E) { var v = num(E1(A[0], E)), L = lig(plage(A[1], E)).filter(function (x) { return typeof x === 'number'; }), s = A[2] && num(E1(A[2], E)) ? 1 : -1; if (L.indexOf(v) < 0) na(v); return 1 + L.filter(function (x) { return s > 0 ? x < v : x > v; }).length; }, 'RANG(nombre;plage)'],
    'GRANDE.VALEUR': [2, 2, function (A, E) { return trie(A, E, -1); }, 'GRANDE.VALEUR(plage;rang)'], 'PETITE.VALEUR': [2, 2, function (A, E) { return trie(A, E, 1); }, 'PETITE.VALEUR(plage;rang)'],
    SOMMEPROD: [1, 30, function (A, E) { var V = A.map(function (a) { var v = ev(a, E); return v && v.T ? lig(v) : [v]; }), n = V[0].length; if (V.some(function (L) { return L.length !== n; })) err('#VALEUR!', 'Toutes les plages doivent avoir la même taille.'); return som(V[0].map(function (_, i) { return V.reduce(function (p, L) { if (L[i] && L[i].er) throw L[i].er; return p * (typeof L[i] === 'number' ? L[i] : 0); }, 1); })); }, 'SOMMEPROD(plage1;plage2)']
  };
  function lance(ast, f, dl, dc) {
    try {
      var v = ev(ast, { f: f, dl: dl || 0, dc: dc || 0 });
      if (v && v.T) { if (v.T.length === 1 && v.T[0].length === 1) v = v.T[0][0]; else return { er: '#VALEUR!', t: lig(v), T: v.T, m: 'Ta formule renvoie plusieurs cellules à la fois. Il faut un seul résultat.' }; }
      if (v && v.er) throw v.er;
      if (typeof v === 'number' && !isFinite(v)) err('#NOMBRE!', 'Le calcul donne un nombre impossible.');
      return { v: v === null ? 0 : v };
    } catch (e) { if (e instanceof XE) return { er: e.c, m: e.m, sy: e.sy }; if (e instanceof RangeError) return { er: '#NOMBRE!', m: 'Le calcul est impossible avec ces valeurs.' }; throw e; }
  }
  function lis(s) { try { return { a: lireF(s) }; } catch (e) { if (e instanceof XE) return { er: e.c, m: e.m, sy: e.sy }; throw e; } }
  return {
    FN: FN, EN: EN, XE: XE, K: { ev: ev, E1: E1, plage: plage, lig: lig, nbs: nbs, num: num, txt: txt, bool: bool, err: err, arr: arr, trie: trie, som: som, moy: moy, cmp: cmp, rang: rang, lire: lire, crit: crit, zone: zone, map2: map2, T1: T1, pos: pos, tab: tab, dec: dec },
    lis: lis, lance: lance, ser: ser, dt: dt, dtx: dtx, lt: lt, nl: nl, plat: plat,
    calc: function (s, f, dl, dc) { var p = lis(s); return p.er ? p : lance(p.a, f, dl, dc); },
    noms: function (s) { var L = []; (function w(x) { if (!x || typeof x !== 'object') return; if (x.k === 'f') L.push([x.n, x.a.length]); [x.a, x.b].forEach(function (y) { Array.isArray(y) ? y.forEach(w) : w(y); }); })(s); return L; }
  };
})();
