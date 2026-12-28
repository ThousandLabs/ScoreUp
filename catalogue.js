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
  var WN = '80';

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
  /* Licences affichées sur groupeism.sn (relevé du 23 décembre 2026) : elles passent en tête de liste. Les autres noms (spécialités, masters) restent, des élèves les ont choisis. */
  var LIC = {
    management: ['Comptabilité, finance et audit', 'Administration des affaires', 'Management international', 'Marketing et commerce international', 'Marketing et communication', 'Ressources humaines', 'Qualité, hygiène, sécurité et environnement (QHSE)', 'Agrobusiness'],
    droit: ['Droit des affaires', 'Juriste d’entreprise', 'Droit - Gestion', 'Droit privé fondamental', 'Droit public', 'Administration publique', 'Contentieux et recouvrement'],
    ingenieurs: ['Informatique appliquée à la gestion (IAGE)', 'Génie logiciel', 'Réseaux et systèmes', 'Informatique', 'Intelligence artificielle', 'Cybersécurité', 'Technologie, transport et logistique', 'Mathématiques appliquées et économétrie', 'Modélisation statistique, économique et financière', 'Électronique et télécommunications'],
    digital: ['Concepteur et développeur de solutions digitales', 'Chef de projet web et multimédia'],
    madiba: ['Science politique', 'Relations internationales', 'Action humanitaire', 'Communication', 'Journalisme et métiers de l’information']
  };
  SCHOOLS.forEach(function (x) { var L = LIC[x.id] || []; PLUS[x.id] = PLUS[x.id] || []; x.fil = L.concat(x.fil.concat(PLUS[x.id]).filter(function (f, i, T) { return L.indexOf(f) < 0 && T.indexOf(f) === i; })); });
  SCHOOLS.forEach(function (x) { (PLUS[x.id] || []).forEach(function (f) { if (x.fil.indexOf(f) < 0) x.fil.push(f); }); });
  /* Ces filières n'ont pas toutes leurs propres séries : on les relie aux plus proches */
  var PROCHE = { 'Marketing et commerce international': 'Marketing, vente et relation client', 'Marketing et communication': 'Marketing, vente et relation client', 'Qualité, hygiène, sécurité et environnement (QHSE)': 'Administration des affaires', 'Droit des affaires': 'Droit des affaires et fiscalité', 'Juriste d’entreprise': 'Droit des affaires et fiscalité', 'Droit - Gestion': 'Droit des affaires et fiscalité', 'Droit public': 'Droit privé fondamental', 'Informatique': 'Génie logiciel', 'Intelligence artificielle': 'Big data et actuariat', 'Cybersécurité': 'Sécurité des systèmes d’information', 'Modélisation statistique, économique et financière': 'Big data et actuariat', 'Concepteur et développeur de solutions digitales': 'Développement web et mobile', 'Chef de projet web et multimédia': 'Développement web et mobile', 'Action humanitaire': 'Relations internationales', 'Agrobusiness': 'Administration des affaires', 'Contentieux et recouvrement': 'Droit des affaires et fiscalité', 'Administration publique': 'Droit privé fondamental', 'Technologie, transport et logistique': 'Logistique et supply chain', 'Mathématiques appliquées et économétrie': 'Big data et actuariat', 'Électronique et télécommunications': 'Réseaux et systèmes', 'Gestion de projet digital': 'Développement web et mobile', 'Événements culturels': 'Communication' };
  function fil() { var p = atProf(); return !p ? '' : p.x ? '*' : p.n; }
  window.filCard = filCard; function filCard() { var p = atProf(); return mySchool() ? "<p style='margin:10px 0 4px'><b>Ma filière</b><br>" + (p ? esc(p.n) : "<span class='mu'>Pas encore indiquée</span>") + "</p><button class='btn s' onclick='filGo()'>" + (p ? 'Changer de filière' : 'Indiquer ma filière') + '</button>' : ''; }
  function garde(n, P, x) { if (x) { lss('qcm_filx', JSON.stringify({ n: n, p: P })); lss('qcm_fil', ''); } else { lss('qcm_fil', n); lss('qcm_filx', ''); } tmp.ct = null; tmp.ato = false; }

  /* Filière saisie à la main : mots reconnus → filières les plus proches. L'ordre va du plus précis au plus général. */
  var MOTS = [
    [/\biage\b|miage|informatique.*gestion|gestion.*informatique/, 'Informatique appliquée à la gestion (IAGE)'], [/cyber|securite.*(info|reseau|system)|hack/, 'Sécurité des systèmes d’information'], [/market\w*.*(digital|numeri|web)|(digital|web)\w* market|e-?commerce/, 'Marketing digital'], [/commun\w*.*(digital|numeri|web)|community|reseaux sociaux/, 'Communication digitale'], [/projet.*(digital|numeri|web)/, 'Gestion de projet digital'],
    [/\bweb\b|mobile|front|full ?stack/, 'Développement web et mobile'], [/design|\bux\b|\bui\b|graphi|infograph/, 'Webdesign et UX/UI'], [/multimedia|audiovisu|video|cinema|animation|photo/, 'Création multimédia'],
    [/data|donnees|intelligence artificielle|\bia\b|actuari|machine learning/, 'Big data et actuariat'], [/electro|telecom|robot|automat|embarqu/, 'Électronique et télécommunications'], [/mathemat|econometr|statisti/, 'Mathématiques appliquées et économétrie'], [/reseau(?!x sociaux)|systeme|cloud/, 'Réseaux et systèmes'], [/logiciel|program|developp?eu|informati|\bcode/, 'Génie logiciel'],
    [/notari|patrimoin|immobili/, 'Droit notarial et gestion du patrimoine'], [/mari(t|n)|portuair|douan/, 'Droit maritime et activités portuaires'], [/energ|\bmine|petrol|\bgaz\b/, 'Droit de l’énergie et des mines'], [/marches? publi/, 'Passation des marchés publics'], [/contentieux|recouvr/, 'Contentieux et recouvrement'], [/administration publi|secteur public|\bena\b/, 'Administration publique'], [/fiscal|droit.*affaire|juri\w* .*(affaire|entrepri)/, 'Droit des affaires et fiscalité'], [/droit|jurid|juris|penal|magistrat|avocat|barreau/, 'Droit privé fondamental'],
    [/relations? inter|diploma|geopoliti|cooperation|humanitair/, 'Relations internationales'], [/politi/, 'Science politique'], [/territori|gouvernance|decentral|collectivit|amenagement/, 'Gouvernance territoriale'], [/journal|media\b|medias|presse|redaction/, 'Journalisme et métiers de l’information'], [/evenement|culturel/, 'Événements culturels'], [/communic|relations? publi|publicit/, 'Communication'],
    [/agro|agri|elevage/, 'Agrobusiness'], [/transport|transit/, 'Technologie, transport et logistique'], [/logist|supply|achat|approvision/, 'Logistique et supply chain'], [/banqu|assuran|bourse|microfinan/, 'Banque et assurance'], [/compta|financ|audit|controle de gestion|expert/, 'Comptabilité, finance et audit'], [/ressources? humain|\bg?rh\b|personnel/, 'Ressources humaines'], [/market|vente|commerc|relation client/, 'Marketing, vente et relation client'], [/(management|commerce|affaires|business) inter|import|export/, 'Management international'], [/gestion|manage|affaires|entrepre|hotel|touris|sante|projet|econom|\bbba\b|\bqualite/, 'Administration des affaires']
  ];
  window.filProche = function (t) {
    var w = rech(t), s = mySchool(), R0 = []; MOTS.forEach(function (m) { if (m[0].test(w) && R0.indexOf(m[1]) < 0) R0.push(m[1]); });
    var ex = Object.keys(ATFA).filter(function (f) { return rech(f) === w.trim(); })[0]; if (ex) return [ex];
    /* « gestion » ou « droit » seuls sont vagues : on les ignore si un mot plus précis est reconnu, sauf quand c'est le seul lien avec l'école choisie */
    var V0 = ['Administration des affaires', 'Droit privé fondamental', 'Génie logiciel', 'Marketing, vente et relation client'], ici = function (f) { return s.fil.indexOf(f) >= 0; };
    if (R0.indexOf('Communication digitale') >= 0) V0.push('Communication');
    var P0 = R0.filter(function (f) { return V0.indexOf(f) < 0; }); if (P0.length) R0 = P0.some(ici) ? P0 : P0.concat(R0.filter(function (f) { return V0.indexOf(f) >= 0 && ici(f); }));
    return R0.sort(function (a, b) { return (s.fil.indexOf(b) >= 0) - (s.fil.indexOf(a) >= 0); }).slice(0, 3);
  };
  window.filGo = function (deb) { tmp.fl = { deb: deb ? 1 : 0, ret: view === 'reg' || view === 'ateliers' || view === 'cata' ? view : 'home', e: 0 }; go('filiere'); };
  window.filPick = function (b) { var n = b.dataset.f; garde(n, [n]); tmp.fl.e = 3; R(); };
  window.filMan = function () { tmp.fl.e = 1; R(); setTimeout(function () { var i = document.getElementById('flx'); if (i) i.focus(); }, 60); };
  window.filNext = function () { var i = document.getElementById('flx'), v = i ? i.value.replace(/\s+/g, ' ').trim().slice(0, 80) : ''; if (v.length < 2) { suToast('Écris le nom de ta filière.'); return; } tmp.fl.n = v; tmp.fl.p = filProche(v); tmp.fl.tr = tmp.fl.p.slice(); tmp.fl.e = 2; R(); };
  window.filTog = function (b) { var p = tmp.fl.p, i = p.indexOf(b.dataset.f); if (i >= 0) p.splice(i, 1); else p.push(b.dataset.f); R(true); };
  window.filOk = function () { garde(tmp.fl.n, tmp.fl.p, 1); tmp.fl.e = 3; R(); };
  window.filEnd = function (add) { /* retour dans la rubrique d'où l'on vient */ var n = 0; if (add) { n = addSets(mesSeries().filter(function (x) { return !gs(x.id); })); save(); } var r = tmp.fl.deb ? 'home' : tmp.fl.ret; tmp.fl = null; if (r === 'home' && n) tmp.note = n + (n > 1 ? ' séries ajoutées' : ' série ajoutée') + ' pour ta filière. Bonne révision !'; else if (n) suToast(n + (n > 1 ? ' séries ajoutées.' : ' série ajoutée.')); go(r); };
  function mesSeries() { return CAT ? choix(lsg('qcm_school'), fil()) : []; }
  V.filiere = function () {
    var s = mySchool(), z = tmp.fl || (tmp.fl = { ret: 'home', e: 0 }); if (!s) return V.ecole();
    var h = "<button class='back' onclick='" + (z.e === 1 || z.e === 2 ? 'tmp.fl.e--;R()' : 'filEnd()') + "'>" + (z.deb && !z.e ? 'Passer cette étape' : '← Retour') + '</button>';
    if (z.e === 1) return h + "<h1>Le nom de ta filière</h1><p class='mu'>Écris-le comme sur ton inscription. ScoreUp cherche les filières les plus proches pour te proposer des séries et des ateliers adaptés.</p><label for='flx'>Ma filière</label><input type='text' id='flx' maxlength='80' value='" + esc(z.n || '') + "' placeholder='Ex. Fiscalité, Cybersécurité, Tourisme…' onkeydown='if(event.key===\"Enter\")filNext()'><button class='btn' onclick='filNext()'>Continuer</button>";
    if (z.e === 2) {
      var L = z.tr.concat(s.fil.filter(function (f) { return z.tr.indexOf(f) < 0; }));
      return h + '<h1>' + esc(z.n) + '</h1><p>' + (z.tr.length ? 'Voici ce qui s’en rapproche le plus. Tu peux ajuster.' : 'ScoreUp ne reconnaît pas cette filière. Coche celles dont les cours ressemblent aux tiens, ou continue avec les contenus généraux de ton école.') + "</p><div class='cd'>" + L.map(function (f) { return "<label class='ebc'><input type='checkbox' data-f=\"" + esc(f) + "\"" + (z.p.indexOf(f) >= 0 ? ' checked' : '') + " onchange='filTog(this)'><span>" + esc(f) + '</span></label>'; }).join('') + "</div><button class='btn' onclick='filOk()'>Continuer</button>";
    }
    if (z.e === 3) {
      var p = atProf(), A = AT.filter(function (a) { return (!a.on || a.on()) && (p.p.length ? atDe(p.p).indexOf(a) >= 0 : a.ec.indexOf(s.id) >= 0); });
      h += '<h1>' + esc(p.n) + '</h1>' + (p.x && p.p.length ? "<p class='mu'>Contenus proches : " + esc(p.p.join(', ')) + '.</p>' : '') + (atOn() ? "<div class='cd'><b>🧮 " + A.length + ' ateliers pour toi</b><p>' + A.map(function (a) { return esc(a.nom); }).join(', ') + '.</p></div>' : '');
      if (!CAT) { if (!z.ko) charge().then(function () { if (view === 'filiere') R(true); }, function () { z.ko = 1; if (view === 'filiere') R(true); }); return h + (z.ko ? "<p class='mu'>Les séries n’ont pas pu se charger. Tu les retrouveras dans le Catalogue.</p>" : "<p class='mu' role='status'>Chargement…</p>") + "<button class='btn' onclick='filEnd()'>Continuer</button>"; }
      var S0 = mesSeries(), m = S0.filter(function (x) { return !gs(x.id); }), K = []; m.forEach(function (x) { if (K.indexOf(x.cat) < 0) K.push(x.cat); });
      h += "<div class='cd'><b>📚 " + S0.length + ' séries pour toi</b><p>' + (m.length ? m.length + ' à ajouter : ' + esc(K.join(', ')) + '.' : 'Tu les as déjà toutes.') + "</p><p class='mu'>Tu peux aussi les choisir une par une plus tard, dans le Catalogue.</p></div>";
      return h + (m.length ? "<button class='btn' onclick='filEnd(1)'>Ajouter ces " + m.length + " séries</button><button class='btn s' onclick='filEnd()'>Continuer sans ajouter</button>" : "<button class='btn' onclick='filEnd()'>Continuer</button>");
    }
    return h + "<h1>Quelle est ta filière ?</h1><p class='mu'>" + esc(s.nom) + '. ScoreUp affichera seulement les ateliers et les séries qui te concernent.</p>' + s.fil.map(function (f) { var a = atProf(); return "<button class='btn s' data-f=\"" + esc(f) + "\" onclick='filPick(this)'>" + esc(f) + (a && !a.x && a.n === f ? ' (actuelle)' : '') + '</button>'; }).join('') + "<button class='btn' onclick='filMan()'>Ma filière n’est pas dans la liste</button>";
  };
  /* Après le choix de l'école, on demande la filière */
  var pickOld = window.ecPick;
  window.ecPick = function (imp) { var av = lsg('qcm_school'), g = window.go; window.go = function () { }; try { pickOld(imp); } finally { window.go = g; } /* un seul changement d'écran, sinon le bouton Retour du téléphone quitte l'appli */ if (av !== lsg('qcm_school')) { lss('qcm_fil', ''); lss('qcm_filx', ''); tmp.ct = null; } if (mySchool() && !atProf()) filGo(1); else go('home'); };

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
  /* f : nom d'une filière, « * » pour la filière saisie à la main, vide pour toutes */
  /* Séries d'une école utiles aussi à une filière d'une autre école */
  var IG = ['Informatique appliquée à la gestion (IAGE)', 'Management et technologies'], EXT = { 'demo-compta': IG, 'demo-stats': IG.concat('Big data et actuariat'), 'demo-management': IG, 'demo-marketing': IG };
  function choix(e, f) {
    var p = atProf(), P = (f === '*' ? (p ? p.p : []) : f ? [f] : []).map(function (x) { return PROCHE[x] || x; });
    return CAT.filter(function (x) { var ec = !e || x.ec.indexOf(e) >= 0; if (!P.length) return ec; if ((!e || e === 'ingenieurs' || f === '*') && EXT[x.id] && EXT[x.id].some(function (y) { return P.indexOf(y) >= 0; })) return true; return x.fil ? (ec || f === '*') && P.some(function (y) { return x.fil.indexOf(y) >= 0; }) : ec; });
  }
  function lis() {
    var c = tmp.ct, w = rech(c.q || '').trim();
    return choix(c.e, c.f).filter(function (x) { return (!w || rech(x.name + ' ' + x.cat).indexOf(w) >= 0) && (!c.n || !gs(x.id)); });
  }
  function nq(x) { return (x.txt.match(/^Q:/gm) || []).length; }
  window.ctE = function (e) { tmp.ct.e = e; tmp.ct.f = e === lsg('qcm_school') ? fil() : ''; R(true); };
  window.ctF = function (v) { tmp.ct.f = v; R(true); };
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
      + (s ? "<label for='ctf'>Filière</label><select id='ctf' onchange='ctF(this.value)'><option value=''>Toutes les filières</option>" + (c.e === lsg('qcm_school') && atProf() && atProf().x ? "<option value='*'" + (c.f === '*' ? ' selected' : '') + '>' + esc(atProf().n) + '</option>' : '') + s.fil.map(function (f) { return '<option' + (f === c.f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select>' : '')
      + "<input type='text' aria-label='Rechercher dans le catalogue' placeholder='Rechercher : contrat, SQL, marketing…' value='" + esc(c.q || '') + "' oninput='ctQ(this.value)'>"
      + "<label class='c'><input type='checkbox'" + (c.n ? ' checked' : '') + " onchange='ctN()'> Masquer les séries déjà ajoutées</label>";
    if (m > 1 && !c.q) h += "<button class='btn s' onclick='ctAll()'>" + (c.c ? 'Confirmer : ajouter ' + m + ' séries' : 'Ajouter les ' + m + ' séries affichées') + '</button>';
    return h + "<div id='ctl'>" + liste() + '</div>';
  };
  var imOld = V.imp;
  V.imp = function () { var h = imOld(), i = h.indexOf('</h1>'); return tmp.shr ? h : h.slice(0, i + 5) + "<div class='cd'><b>📚 Catalogue</b><p class='mu'>82 séries toutes prêtes, par école et par filière.</p><button class='btn s' onclick='go(\"cata\")'>Ouvrir le catalogue</button></div>" + h.slice(i + 5); };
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
  window.ctHome = function () { return (mySchool() && !atProf() ? "<button class='btn s' onclick='filGo()'>🎓 Indiquer ma filière</button>" : '') + "<div class='row'><button class='btn s' onclick='go(\"cata\")'>📚 Catalogue</button><button class='btn s' onclick='tmp.eb=null;go(\"blanc\")'>⏱️ Examen blanc</button></div>"; };

  /* ---------- Nouveautés de la version (une seule fois) ---------- */
  window.nouv = function () {
    if (lsg('qcm_wn') === WN) return; lss('qcm_wn', WN); if (!DB.sets.length || tmp.note) return;
    tmp.note = 'Nouveau : ta licence ne se perd plus. Si tu vides le navigateur ou changes de téléphone, ressaisis simplement ton code d’activation : ScoreUp le réactive tout seul.';
  };

  /* ---------- Guide ---------- */
  var gOld = V.info;
  V.info = function () {
    var h = gOld(), g = "<div class='cd'><b>📚 Catalogue</b><p>Le Catalogue réunit toutes les séries de ScoreUp, niveau L1. Choisis une école et une filière, touche une série pour voir ses premières questions, puis « Ajouter ». Elle se range dans sa matière. Ce sont des bases générales : si ton prof enseigne une autre règle, suis ton cours.</p></div>"
      + "<div class='cd'><b>🧮 Ateliers</b><p>Les Ateliers inventent des exercices à l’infini et les corrigent par calcul : bases de la comptabilité, numération, adressage IP, algorithmes, SQL, HTML et CSS, mathématiques financières, gestion, stocks, indicateurs RH et marketing, économie, scrutins, classements et cas pratiques de droit, capitales africaines, verbes anglais. Remplis les cases, puis touche « Corriger ». « Défi » enchaîne 10 exercices et te note sur 20. L’étoile place un atelier sur l’accueil.</p><p>Arrondis à deux décimales : ScoreUp accepte un petit écart. L’« Atelier de rédaction » te guide pour un cas pratique, une fiche d’arrêt, une dissertation ou un article, et garde tes brouillons sur ton téléphone.</p></div>"
      + "<div class='cd'><b>📊 Atelier Excel</b><p>Choisis un niveau, puis un thème. Lis la fiche méthode, puis écris la formule sous le tableau. Clique sur une cellule pour l’ajouter à ta formule. « Insérer une fonction » ouvre la même aide que l’onglet Formules d’Excel : choisis la fonction, puis remplis une case par argument. L’atelier marche sur téléphone, mais il est plus confortable sur ordinateur : glisse la souris pour prendre une plage, F4 ajoute les $, Tab complète le nom d’une fonction et Entrée essaie la formule. Sur téléphone, le bouton $ remplace F4. « Essayer la formule » montre ce qu’Excel afficherait, sans te noter. « Corriger » vérifie aussi ta formule avec d’autres données et dans les cases recopiées : toute méthode juste est acceptée. Les formules s’écrivent comme dans Excel en français, avec des points-virgules. L’« Examen guidé » te fait compléter un sujet entier en 10 étapes, jusqu’au tableau de bord. Tu peux l’arrêter et le reprendre plus tard.</p></div>"
      + "<div class='cd'><b>📊 Feuille libre</b><p>Dans Ateliers › Excel, la « Feuille libre » est un petit tableur : plus de 150 fonctions, mise en forme, tri, filtre, recopie, plusieurs feuilles, tableaux croisés et graphiques. Tu peux ouvrir un fichier Excel ou CSV, puis enregistrer ton travail en fichier Excel. « Missions » charge 200 ventes inventées et te pose 8 questions comme en examen. Elle est faite pour l’ordinateur, mais marche aussi sur téléphone. Ton classeur reste dans ce navigateur : il n’est pas dans la sauvegarde de ScoreUp, donc enregistre-le en fichier Excel si tu y tiens.</p></div>"
      + "<div class='cd'><b>⏱️ Examen blanc</b><p>Choisis une ou plusieurs matières, le nombre de questions et le temps : ScoreUp compose un sujet équilibré à partir de tes séries, avec une note sur 20 et les corrections à la fin.</p></div>"
      + "<div class='cd'><b>⚙️ Trouver un réglage</b><p>Les Réglages s’ouvrent sur six rubriques : Mon profil, Révision, Affichage, Données et installation, Licence, Aide et contact. Touche une rubrique pour voir seulement ses réglages, ou écris un mot dans la recherche. Dans Affichage › « Confort de lecture », choisis la taille du texte et coupe les animations. Le bouton « ? » à côté d’un titre ou d’un outil explique à quoi il sert.</p></div>"
      + "<div class='cd'><b>Site de secours</b><p>Si le site principal de ScoreUp a un problème, l’appli déjà installée continue de s’ouvrir. Pour changer d’adresse, ouvre Réglages › Données et installation › « Site de secours » : tes séries, tes résultats et ta licence te suivent, sans nouveau code. Ensuite, chaque site garde ses propres données. La feuille libre d’Excel et la séance en cours ne sont pas transférées. Garde l’adresse de secours de côté : elle sert aussi si l’appli ne s’ouvre plus.</p></div><div class='cd'><b>Bouton Retour</b><p>Le bouton Retour, celui du téléphone comme celui de ScoreUp, te ramène à l’écran précédent, là où tu étais. Pour revenir tout en haut de l’accueil, touche « Accueil ».</p></div><div class='cd'><b>Vidéo de démonstration</b><p>Une vidéo de 2 minutes montre ScoreUp du premier lancement à l’examen blanc. Elle utilise Internet et ne se charge que si tu touches « Lire la vidéo ».</p></div><div class='cd'><b>🎓 Ma filière</b><p>Après l’école, ScoreUp te demande ta filière : les Ateliers et le Catalogue montrent alors ce qui te concerne. Si elle n’est pas dans la liste, touche « Ma filière n’est pas dans la liste » et écris son nom : ScoreUp te propose les contenus les plus proches. Tu peux la changer dans Réglages, « Mon école », et voir les autres ateliers avec le bouton en bas de la page Ateliers.</p></div>";
    var i = h.indexOf("<div class='cd'>"); return i >= 0 ? h.slice(0, i) + g + h.slice(i) : h + g;
  };
  var heOld = V.help;
  V.help = function () { var h = heOld(), i = h.indexOf("<div class='cd'>"), g = "<div class='cd'><b>Par où commencer ?</b><p>1. Ouvre le « Catalogue » et ajoute les séries de ta filière.<br>2. Entraîne-toi au calcul et à la méthode dans les « Ateliers ».<br>3. Ajoute tes propres cours avec une IA, comme expliqué plus bas.<br>4. Avant un partiel, lance un « Examen blanc ».</p><div class='row'><button class='btn s' onclick='go(\"cata\")'>Catalogue</button><button class='btn s' onclick='go(\"ateliers\")'>Ateliers</button></div></div>"; return i >= 0 ? h.slice(0, i) + g + h.slice(i) : h + g; };

  /* ---------- Menu ---------- */
  var ix = MNI.map(function (x) { return x && x[0]; }).indexOf('ann');
  MNI.splice(ix < 0 ? 1 : ix, 0, ['cata', '📚', 'Catalogue'], ['ateliers', '🧮', 'Ateliers'], ['blanc', '⏱️', 'Examen blanc']);

  /* ---------- Traduction de l'interface (les exercices restent en français) ---------- */
  try {
    var EN = { 'Excel': 'Excel', 'Fiche méthode': 'Method sheet', 'Essayer la formule': 'Try the formula', 'Insérer une fonction': 'Insert function', 'Feuille libre': 'Free spreadsheet', 'Feuille libre : un vrai petit tableur pour s’entraîner': 'Free spreadsheet: a small real one to practise', 'Un petit tableur pour t’entraîner : formules, tri, tableaux croisés, graphiques.': 'A small spreadsheet to practise: formulas, sorting, pivot tables, charts.', 'Tableau croisé': 'Pivot table', 'Graphique': 'Chart', 'Filtrer': 'Filter', 'Recopier en bas': 'Fill down', 'Largeur': 'Width', 'Rechercher une fonction': 'Search for a function', 'Autres fonctions': 'Other functions', 'Annuler': 'Cancel', 'Examen guidé': 'Guided exam', 'Examen guidé : un sujet complet, étape par étape': 'Guided exam: a full paper, step by step', 'Vérifier': 'Check', 'Voir la réponse': 'Show the answer', 'Étape suivante': 'Next step', 'Voir mon tableau de bord': 'See my dashboard', 'Ton tableau de bord': 'Your dashboard', 'Nouveau sujet': 'New paper', 'Toutes les formules': 'All the formulas', 'Pas encore. Corrige et réessaie.': 'Not yet. Fix it and try again.', 'Atelier Excel': 'Excel workshop', 'Nouveau : ta licence ne se perd plus. Si tu vides le navigateur ou changes de téléphone, ressaisis simplement ton code d’activation : ScoreUp le réactive tout seul.': 'New: your licence is no longer lost. If you clear the browser or change phones, just enter your activation code again: ScoreUp reactivates it by itself.', 'Nouveau : le bouton Retour te ramène à l’écran précédent, exactement là où tu étais.': 'New: the Back button now returns you to the previous screen, exactly where you were.', 'Site de secours': 'Backup site', 'Continuer sur le site de secours': 'Continue on the backup site', 'Revenir au site principal': 'Go back to the main site', 'Copier l’adresse': 'Copy the address', 'Reprendre mes données': 'Bring my data here', 'Si le site principal a un problème, continue sur une copie de ScoreUp hébergée ailleurs.': 'If the main site has a problem, continue on a copy of ScoreUp hosted elsewhere.', 'Tu utilises le site de secours de ScoreUp. Tu peux revenir au site principal quand tu veux.': 'You are using the ScoreUp backup site. You can go back to the main site whenever you like.', 'Tes séries, tes résultats et ta licence te suivent, sans nouveau code. Ensuite, chaque site garde ses propres données. Adresse : {}': 'Your sets, results and licence come with you, with no new code. After that, each site keeps its own data. Address: {}', 'Si le site principal de ScoreUp a un problème, l’appli déjà installée continue de s’ouvrir. Pour changer d’adresse, ouvre Réglages › Données et installation › « Site de secours » : tes séries, tes résultats et ta licence te suivent, sans nouveau code. Ensuite, chaque site garde ses propres données. La feuille libre d’Excel et la séance en cours ne sont pas transférées. Garde l’adresse de secours de côté : elle sert aussi si l’appli ne s’ouvre plus.': 'If the main ScoreUp site has a problem, the installed app still opens. To switch address, open Settings › Data and installation › “Backup site”: your sets, results and licence come with you, with no new code. After that, each site keeps its own data. The free spreadsheet and the session in progress are not transferred. Keep the backup address somewhere safe: it also helps if the app no longer opens.', 'Bouton Retour': 'Back button', 'Le bouton Retour, celui du téléphone comme celui de ScoreUp, te ramène à l’écran précédent, là où tu étais. Pour revenir tout en haut de l’accueil, touche « Accueil ».': 'The Back button, on your phone or in ScoreUp, returns you to the previous screen, where you were. To go to the top of the home screen, tap “Home”.', 'Séance gardée : reprends-la depuis l’accueil.': 'Session saved: resume it from the home screen.', 'Voir la démo en vidéo': 'Watch the video demo', 'ScoreUp en 2 minutes, sans le son · 4 Mo': 'ScoreUp in 2 minutes, no sound · 4 MB', 'ScoreUp en 2 minutes': 'ScoreUp in 2 minutes', 'Du premier lancement à l’examen blanc. Tout est expliqué par écrit, sans le son.': 'From first launch to mock exam. Everything is explained in on-screen text (in French), no sound.', 'La vidéo utilise Internet : environ 4 Mo.': 'The video uses Internet: about 4 MB.', 'Lire la vidéo': 'Play the video', 'La vidéo ne se charge pas. Vérifie ta connexion, puis réessaie. Le guide écrit reste disponible sans Internet.': 'The video will not load. Check your connection and try again. The written guide still works offline.', 'Réessayer': 'Try again', 'Voir la démo': 'Watch the demo', 'Voir la démo (2 min)': 'Watch the demo (2 min)', 'Vidéo de démonstration': 'Demo video', 'Une vidéo de 2 minutes montre ScoreUp du premier lancement à l’examen blanc. Elle utilise Internet et ne se charge que si tu touches « Lire la vidéo ».': 'A 2-minute video shows ScoreUp from first launch to mock exam. It uses Internet and only loads when you tap “Play the video”.', 'Nouveau : une vidéo de 2 minutes montre comment marche ScoreUp. Ouvre « Aide et guide », puis « Voir la démo en vidéo ».': 'New: a 2-minute video shows how ScoreUp works. Open “Help and guide”, then “Watch the video demo”.', 'Catalogue': 'Catalogue', 'Calculs de gestion': 'Business calculations', 'Ateliers': 'Workshops', 'Examen blanc': 'Mock exam', '← Ateliers': '← Workshops', 'Ajouter': 'Add', 'Ajoutée': 'Added', 'Toutes les filières': 'All programmes', 'Filière': 'Programme', 'Quelle est ta filière ?': 'What is your programme?', 'Ma filière n’est pas dans la liste': 'My programme is not listed', 'Passer cette étape': 'Skip this step', 'Changer de filière': 'Change programme', 'Indiquer ma filière': 'Set my programme', '🎓 Indiquer ma filière': '🎓 Set my programme', 'Le nom de ta filière': 'Name of your programme', 'Continuer sans ajouter': 'Continue without adding', 'Masquer les ateliers des autres filières': 'Hide other workshops', 'Ma filière': 'My programme', 'Masquer les séries déjà ajoutées': 'Hide sets already added', 'Rechercher un réglage': 'Search settings', 'Tout': 'All', 'Profil': 'Profile', 'Révision': 'Study', 'Affichage': 'Display', 'Données': 'Data', 'Aide': 'Help', 'Aide et guide': 'Help and guide', 'Réviser tout de suite': 'Study right now', 'Ajouter des séries prêtes pour ma filière': 'Add ready-made sets for my programme', 'Créer des QCM avec mon cours': 'Create quizzes from my course', 'La méthode avec une IA, étape par étape': 'The method with an AI, step by step', 'M’entraîner au calcul et à la méthode': 'Practise calculations and methods', 'Exercices corrigés à l’infini': 'Endless exercises with solutions', 'Préparer un partiel': 'Prepare for an exam', 'Un sujet chronométré, noté sur 20': 'A timed paper graded out of 20', 'Changer de téléphone': 'Change phone', 'Garder mes séries et ma licence': 'Keep my sets and licence', 'Taille du texte, mode sombre, interface': 'Text size, dark mode, interface', 'Activer ScoreUp, voir ton essai': 'Activate ScoreUp, see your trial', 'ScoreUp est activé': 'ScoreUp is activated', 'Guide, WhatsApp, inviter un camarade': 'Guide, WhatsApp, invite a friend', 'Objectif : {#} questions par jour · {#} outils actifs': 'Goal: {#} questions a day · {#} tools on', '{#} séries · sauvegarde, installation, version': '{#} sets · backup, installation, version', '{#} série · sauvegarde, installation, version': '{#} set · backup, installation, version', 'Touche un titre pour l’ouvrir.': 'Tap a title to open it.', 'Touche une étape pour l’ouvrir.': 'Tap a step to open it.', 'Toute l’aide': 'All help', 'Ce qui a changé dernièrement': 'What changed recently', '← Aide': '← Help', 'Je veux…': 'I want to…', 'Tous les sujets': 'All topics', 'Mon profil': 'My profile', 'Données et installation': 'Data and installation', 'Aide et contact': 'Help and contact', 'Bien démarrer': 'Getting started', 'Réviser': 'Studying', 'Ateliers et calculs': 'Workshops and calculations', 'Mes séries': 'My sets', 'Progrès et motivation': 'Progress and motivation', 'Téléphone, licence et sauvegarde': 'Phone, licence and backup', 'Nouveautés': 'What’s new', 'Aide sur cette page': 'Help on this page', 'Rechercher dans l’aide': 'Search help', 'Nouveautés plus anciennes': 'Older news', 'Confort de lecture': 'Reading comfort', 'Taille du texte dans toute l’appli.': 'Text size across the app.', 'Petite': 'Small', 'Normale': 'Normal', 'Grande': 'Large', 'Très grande': 'Very large', 'Animations de l’interface': 'Interface animations', 'Corriger': 'Check', 'Voir le corrigé': 'See the solution', 'Corrigé détaillé': 'Detailed solution', 'Nouvel exercice →': 'New exercise →', 'Exercice suivant →': 'Next exercise →', 'Voir ma note': 'See my grade', '🎯 Défi : 10 exercices notés sur 20': '🎯 Challenge: 10 exercises graded out of 20', 'Quitter le défi': 'Leave the challenge', 'Défi terminé': 'Challenge complete', 'Refaire un défi': 'New challenge', 'Entraînement libre': 'Free practice', '✅ Tout est juste !': '✅ All correct!', 'Des exercices inventés à l’infini, avec un corrigé détaillé. L’étoile affiche un atelier sur ton accueil.': 'Endless generated exercises with detailed solutions. The star shows a workshop on your home screen.', 'Pour les autres écoles': 'For the other schools', 'Tous les ateliers': 'All workshops', 'Matières': 'Subjects', 'Nombre de questions': 'Number of questions', 'Temps par question': 'Time per question', 'Points négatifs : −0,25 par mauvaise réponse': 'Negative marking: −0.25 per wrong answer', '📚 Catalogue': '📚 Catalogue', '⏱️ Examen blanc': '⏱️ Mock exam', 'ScoreUp compose un sujet avec les questions de plusieurs séries, chronométré et noté sur 20. Les corrections s’affichent à la fin.': 'ScoreUp builds a timed paper from several sets, graded out of 20. Solutions appear at the end.', 'Ajouter à mes séries': 'Add to my sets', 'Ouvrir la série': 'Open the set', 'Vérifier': 'Check', 'Voir une solution': 'See a solution', 'Masquer la solution': 'Hide the solution', 'Défi suivant →': 'Next challenge →', 'Choisir': 'Choose', 'Résultat': 'Result', 'Réponse': 'Answer', 'Chargement…': 'Loading…' };
    for (var k in EN) if (!window.TLL_EN[k]) window.TLL_EN[k] = EN[k];
    if (TLL.maj) TLL.maj(); /* le dictionnaire a pu être lu avant ces ajouts et ceux de nouvelle-interface.js */
  } catch (e) { }
  try { if (document.getElementById('app').innerHTML) R(true); } catch (e) { }
})();
