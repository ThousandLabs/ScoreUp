/* =====================================================================
   ScoreUp — nouvelle interface (au choix) et mises à jour au choix.
   1. Partie commune (les deux interfaces) :
      • au premier lancement après cette version, chacun choisit entre la nouvelle
        interface et l'interface classique (modifiable dans Réglages) ;
      • quand une nouvelle version est prête, ScoreUp la propose : « Mettre à jour »,
        « Plus tard » ou « Rester sur ma version » (voir sw.js) ;
      • Réglages : choix de l'interface et version de l'appli.
   2. Nouvelle interface (seulement si elle est choisie) : accueil centré sur le
      prochain partiel avec « Continuer », matières en cartes, séries rangées par
      unités automatiques, menu « ⋯ », barre d'onglets, profil, thèmes débloqués
      avec l'XP, raccourcis clavier sur ordinateur.
   Le moteur (séries, corrigés, examens, annales, import, licence) est le même :
   les données ne changent pas d'une interface à l'autre.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Choix de l'interface ---------- */
  var UI = lsg('qcm_ui');
  if (UI !== 'new' && UI !== 'classic') {
    UI = null;
    /* Nouvel utilisateur (aucune série, aucune école choisie) : directement la nouvelle interface */
    if (!(DB.sets && DB.sets.length) && lsg('qcm_school') === null && !(DB.hist && DB.hist.length)) { UI = 'new'; lss('qcm_ui', 'new'); }
  }
  var NEWUI = UI === 'new';
  window.uiSet = function (v) { lss('qcm_ui', v); try { suClose(); } catch (e) { } location.reload(); };
  function busy() { return document.getElementById('suov') || document.getElementById('mnov') || document.querySelector('.gt') || /^(quiz|exq|anq|flash)$/.test(view); }
  function uiAsk() {
    if (lsg('qcm_ui') || busy()) return;
    suOpen("<h3 style='margin-top:0'>Une nouvelle interface pour ScoreUp</h3><p>Plus vivante et plus simple : un accueil centré sur ton prochain partiel avec un bouton « Continuer », tes séries rangées par matière et par unité, une barre d’onglets et des thèmes de couleur à débloquer avec ton XP.</p><p class='mu'>Tes séries, tes résultats, ton XP et ta licence ne changent pas. Tu pourras revenir en arrière à tout moment dans Réglages.</p><button class='btn' onclick='uiSet(\"new\")'>L’essayer</button><button class='btn s' onclick='uiSet(\"classic\")'>Garder l’interface classique</button>");
  }

  /* ---------- Mises à jour au choix ---------- */
  var VS = null;
  function vnum(c) { return String(c || '').replace('scoreup-v', ''); }
  function swAsk(m) {
    return new Promise(function (res) {
      try {
        var c = navigator.serviceWorker && navigator.serviceWorker.controller; if (!c) return res(null);
        var ch = new MessageChannel(); ch.port1.onmessage = function (e) { res(e.data); };
        c.postMessage(m, [ch.port2]); setTimeout(function () { res(null); }, 4000);
      } catch (e) { res(null); }
    });
  }
  function updSheet(s) {
    suOpen("<h3 style='margin-top:0'>Une nouvelle version de ScoreUp est prête</h3><p>Version " + vnum(s.cur) + " (tu utilises la " + vnum(s.acc) + "). Elle est déjà téléchargée : la mise à jour prend une seconde.</p><p class='mu'>Rien ne change tant que tu ne l’as pas choisi. Tes séries, tes résultats et ta licence sont gardés dans tous les cas. Les nouveautés sont expliquées dans le Guide.</p><button class='btn' onclick='updYes()'>Mettre à jour</button><button class='btn s' onclick='suClose()'>Plus tard</button><button class='btn s' onclick='updStay()'>Rester sur ma version</button>");
  }
  function updCheck(force) {
    swAsk({ t: 'state' }).then(function (s) {
      if (s) VS = s;
      if (!s || s.cur === s.acc) return;
      if (!force && (lsg('qcm_skipv') === s.cur || busy())) return;
      updSheet(s);
    });
  }
  window.updYes = function () { swAsk({ t: 'accept' }).then(function () { location.reload(); }); };
  window.updStay = function () { if (VS) lss('qcm_skipv', VS.cur); suClose(); suToast('Tu restes sur ta version. Tu pourras mettre à jour quand tu veux dans Réglages.'); };
  window.updOpen = function () { if (VS && VS.cur !== VS.acc) updSheet(VS); else suToast('ScoreUp est à jour.'); };
  try { navigator.serviceWorker.addEventListener('controllerchange', function () { setTimeout(function () { updCheck(false); }, 800); }); } catch (e) { }
  setTimeout(function () { uiAsk(); setTimeout(function () { updCheck(false); }, 500); }, 1200);

  /* ---------- Réglages : interface et version ---------- */
  var regOld = V.reg;
  V.reg = function () {
    var h = regOld(), ui = lsg('qcm_ui') === 'new' ? 'new' : 'classic', up = VS && VS.cur !== VS.acc;
    var card = "<div class='cd'><b>Interface</b><p class='mu'>Change quand tu veux : tes séries et tes résultats restent les mêmes.</p><div class='row'>"
      + "<button class='btn" + (ui === 'new' ? '' : ' s') + "' onclick='uiSet(\"new\")'>Nouvelle</button><button class='btn" + (ui === 'classic' ? '' : ' s') + "' onclick='uiSet(\"classic\")'>Classique</button></div></div>"
      + "<div class='cd'><b>Version de l’appli</b><p>" + (VS ? 'Version ' + vnum(VS.acc) + (up ? ' · la version ' + vnum(VS.cur) + ' est prête' : ' · à jour') : 'Version installée') + "</p>"
      + (up ? "<button class='btn' onclick='updOpen()'>Voir la mise à jour</button>" : "") + "</div>";
    var i = h.indexOf('</h1>');
    return i >= 0 ? h.slice(0, i + 5) + card + h.slice(i + 5) : card + h;
  };

  /* ---------- Traductions (interface en anglais) ---------- */
  try {
    window.TLL_EN = window.TLL_EN || {};
    var EN = {
      'Une nouvelle interface pour ScoreUp': 'A new look for ScoreUp',
      'L’essayer': 'Try it', 'Garder l’interface classique': 'Keep the classic look',
      'Une nouvelle version de ScoreUp est prête': 'A new version of ScoreUp is ready',
      'Mettre à jour': 'Update', 'Plus tard': 'Later', 'Rester sur ma version': 'Stay on my version',
      'Interface': 'Interface', 'Nouvelle': 'New', 'Classique': 'Classic', 'Version de l’appli': 'App version',
      'Voir la mise à jour': 'See the update', 'Change quand tu veux : tes séries et tes résultats restent les mêmes.': 'Switch anytime: your sets and results stay the same.',
      'Mes matières': 'My subjects', 'Ajouter une série': 'Add a set', 'Pour toi': 'For you', 'CONTINUER': 'CONTINUE', 'REPRENDRE': 'RESUME',
      'Prêt à réviser ?': 'Ready to revise?', 'PROCHAIN PARTIEL': 'NEXT EXAM', 'TA PROCHAINE SÉANCE': 'YOUR NEXT SESSION',
      'Mes partiels': 'My exams', 'Ajouter la date d’un partiel': 'Add an exam date', 'Accueil': 'Home', 'Annales': 'Past papers', 'Ajouter': 'Add', 'Profil': 'Profile',
      'Thèmes': 'Themes', 'Statistiques': 'Statistics', 'Mes badges': 'My badges', 'Historique': 'History', 'Favoris': 'Favorites', 'Sauvegarde': 'Backup', 'Réglages': 'Settings',
      'Comment faire': 'How to', 'Guide': 'Guide', 'Archivées': 'Archived', 'Sans matière': 'No subject', 'Gratuit': 'Free', 'Débloqué': 'Unlocked', 'Actif': 'Active',
      'MOYENNE DE TES MEILLEURES NOTES': 'AVERAGE OF YOUR BEST GRADES', 'ENTRAÎNEMENT EXAMEN': 'EXAM PRACTICE', 'Unité': 'Unit', 'Matière': 'Subject',
      'Exporter ou partager par code': 'Export or share by code', 'Archiver': 'Archive', 'Réactiver': 'Restore', 'Modifier': 'Edit', 'Supprimer': 'Delete', 'Confirmer la suppression': 'Confirm deletion',
      'Inviter un camarade': 'Invite a classmate', 'Partager ScoreUp': 'Share ScoreUp', 'jours de suite': 'days in a row', 'XP totale': 'total XP',
      'Installer ScoreUp sur l’écran d’accueil': 'Install ScoreUp on the home screen',
      'Écritures au journal': 'Journal entries', 'Passer des écritures, trois niveaux': 'Post entries, three levels', 'pour répondre': 'to answer', 'pour continuer': 'to continue', 'Entrée': 'Enter',
      'Nouveau : une nouvelle interface, au choix. Accueil centré sur ton prochain partiel avec un bouton « Continuer », séries rangées par matière et par unité, menu « ⋯ » sur chaque série, barre d’onglets, profil et thèmes de couleur à débloquer avec ton XP. Tu choisis entre la nouvelle interface et l’interface classique dans Réglages, à tout moment.': 'New: a new look, if you want it. A home screen built around your next exam with a “Continue” button, sets organized by subject and unit, a “⋯” menu on each set, a tab bar, a profile and colour themes unlocked with your XP. Choose between the new look and the classic look in Settings, anytime.',
      'Nouveau aussi : les mises à jour au choix. Quand une nouvelle version est prête, ScoreUp te la propose : tu peux mettre à jour tout de suite, plus tard, ou rester sur ta version.': 'Also new: updates are your choice. When a new version is ready, ScoreUp offers it: update now, later, or stay on your version.',
      'Nouvelle interface et mises à jour': 'New look and updates',
      'Dans Réglages › Affichage, choisis la nouvelle interface ou l’interface classique. Tes séries, tes résultats, ton XP et ta licence sont les mêmes dans les deux.': 'In Settings › Interface, choose the new look or the classic look. Your sets, results, XP and licence are the same in both.',
      'Quand une nouvelle version de ScoreUp est prête, l’appli te la propose : « Mettre à jour » (instantané), « Plus tard » ou « Rester sur ma version ». Tu retrouves ce choix dans Réglages › Données et installation.': 'When a new version of ScoreUp is ready, the app offers it: “Update” (instant), “Later” or “Stay on my version”. You will find this choice in Settings › App version.'
    };
    for (var k in EN) window.TLL_EN[k] = EN[k];
  } catch (e) { }

  if (!NEWUI) return;

  /* =================== Nouvelle interface =================== */
    var D = document.documentElement;
    D.classList.add('pr');

    /* ---------- Icônes au trait ---------- */
    var IP = {
      home: 'M3 11l9-8 9 8M5 10v10h14V10',
      doc: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5',
      plus: 'M12 5v14M5 12h14',
      user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0',
      cal: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18',
      book: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19V5',
      dots: '',
      back: 'm15 18-6-6 6-6',
      lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
      palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z',
      chart: 'M4 19V5M4 19h16M8 15l3-4 3 2 5-6',
      medal: 'M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8 3l4 6 4-6',
      clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
      star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
      tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
      save: 'M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7',
      gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
      help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01',
      search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
      bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
      hist: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
      archive: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4'
    };
    function ic(n, sz, extra) {
      sz = sz || 20;
      if (n === 'dots') return "<svg width='" + sz + "' height='" + sz + "' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><circle cx='5' cy='12' r='2'/><circle cx='12' cy='12' r='2'/><circle cx='19' cy='12' r='2'/></svg>";
      if (n === 'flame') return "<svg width='" + sz + "' height='" + sz + "' viewBox='0 0 24 24' fill='#F2A516' aria-hidden='true'><path d='M12 2c1 4 5 5.5 5 10.5A5 5 0 0 1 7 12.5c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9z'/></svg>";
      if (n === 'boltf') return "<svg width='" + sz + "' height='" + sz + "' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='" + IP.bolt + "'/></svg>";
      return "<svg width='" + sz + "' height='" + sz + "' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'" + (extra || '') + "><path d='" + IP[n] + "'/></svg>";
    }
    function E(s) { return esc(String(s == null ? '' : s)); }
    function J(s) { return JSON.stringify(String(s)).replace(/'/g, '&#39;'); }
    function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

    /* ---------- Thèmes (débloqués avec l'XP totale, rien ne se dépense) ---------- */
    var TH = [
      { n: 'Classique', need: 0, dk: 0, bg: '#F6F7FB', cd: '#FFFFFF', tx: '#14213D', mu: '#5B6478', bd: '#E3E7F0', ac: '#2447C9', ad: '#1A3399', so: '#E8EDFB', ax: '#FFFFFF' },
      { n: 'Nuit', need: 0, dk: 1, bg: '#0F1730', cd: '#18223F', tx: '#EEF1FA', mu: '#A9B2CC', bd: '#2A355E', ac: '#7D97FF', ad: '#4F68D6', so: '#22305A', ax: '#0B1230' },
      { n: 'Sable', need: 0, dk: 0, bg: '#FBF4E8', cd: '#FFFFFF', tx: '#2B2118', mu: '#6E6255', bd: '#EADFCB', ac: '#B85F27', ad: '#8E4A1E', so: '#F6E6D6', ax: '#FFFFFF' },
      { n: 'Forêt', need: 500, dk: 0, bg: '#EEF5EF', cd: '#FFFFFF', tx: '#12261A', mu: '#53665A', bd: '#D5E5D9', ac: '#17794A', ad: '#0F5734', so: '#DDF0E4', ax: '#FFFFFF' },
      { n: 'Corail', need: 1500, dk: 0, bg: '#FFF1EC', cd: '#FFFFFF', tx: '#2A1712', mu: '#6E5750', bd: '#F3D9CF', ac: '#C8441F', ad: '#9E3417', so: '#FDE1D7', ax: '#FFFFFF' },
      { n: 'Lagon', need: 3000, dk: 0, bg: '#EAF7F6', cd: '#FFFFFF', tx: '#0E2626', mu: '#4E6969', bd: '#CBE7E5', ac: '#0B7F7F', ad: '#065C5C', so: '#D3F0EE', ax: '#FFFFFF' },
      { n: 'Aurore', need: 5000, dk: 1, bg: '#1E1433', cd: '#2A1D45', tx: '#F3ECFF', mu: '#B9A9D6', bd: '#3D2C61', ac: '#C48BFF', ad: '#8A47D6', so: '#3A2760', ax: '#1A0E2E' },
      { n: 'Or', need: 10000, dk: 1, bg: '#121212', cd: '#1E1E1E', tx: '#F5F1E6', mu: '#B5AD98', bd: '#333026', ac: '#E0B22C', ad: '#A67C0F', so: '#2E2A1C', ax: '#141414' }
    ];
    function xp() { try { return GM().xp || 0; } catch (e) { return 0; } }
    function thIdx() { var i = +(lsg('qcm_pth') || 0); if (!(i >= 0 && i < TH.length) || xp() < TH[i].need) i = 0; return i; }
    function applyTheme() {
      var t = TH[thIdx()], st = D.style;
      D.setAttribute('data-theme', t.dk ? 'dark' : 'light');
      st.setProperty('--bg', t.bg); st.setProperty('--cd', t.cd); st.setProperty('--tx', t.tx); st.setProperty('--mu', t.mu);
      st.setProperty('--bd', t.bd); st.setProperty('--ac', t.ac); st.setProperty('--ax', t.ax);
      st.setProperty('--pad', t.ad); st.setProperty('--pso', t.so);
      var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t.bg);
    }
    window.prPickTheme = function (i) {
      var t = TH[i]; if (!t) return;
      if (xp() < t.need) { suToast('Encore ' + fmt(t.need - xp()) + ' XP pour ouvrir le thème ' + t.n + '.'); return; }
      lss('qcm_pth', String(i)); applyTheme(); R(true);
    };
    /* L'ancien bouton « Mode sombre » ouvre maintenant les thèmes */
    window.theme = function () { go('themes'); };

    /* ---------- Styles de la nouvelle interface ---------- */
    var css = ""
      + "html.pr h1,html.pr h2,html.pr h3,html.pr .pr-f{font-family:Nunito,system-ui,sans-serif}"
      + "html.pr h1{font-weight:900;letter-spacing:-.2px}html.pr h2{font-weight:800;font-size:22px;line-height:1.3}html.pr h3{font-weight:800}"
      + "html.pr .cd{border:2px solid var(--bd);border-radius:18px;box-shadow:0 3px 0 var(--bd)}"
      + "html.pr .btn{border-radius:14px;font-family:Nunito,system-ui,sans-serif;font-weight:900;letter-spacing:.3px;box-shadow:0 4px 0 var(--pad,rgba(0,0,0,.25));transition:transform .08s,box-shadow .08s}"
      + "html.pr .btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--pad,rgba(0,0,0,.25))}"
      + "html.pr .btn.s,html.pr .btn.d{border-width:2px;box-shadow:0 3px 0 var(--bd)}html.pr .btn.s:active,html.pr .btn.d:active{box-shadow:0 0 0 var(--bd)}"
      + "html.pr .btn.ecl{box-shadow:0 4px 0 #8a5a00}"
      + "html.pr .opt{border:2px solid var(--bd);border-radius:16px;box-shadow:0 4px 0 var(--bd);font-weight:600;transition:transform .08s}"
      + "html.pr .opt:active{transform:translateY(2px)}"
      + "html.pr .opt b{border-radius:9px;border:2px solid var(--bd);background:var(--cd);font-family:Nunito,system-ui,sans-serif;font-weight:900}"
      + "html.pr .opt.sel{border-color:var(--ac);box-shadow:0 4px 0 var(--ac);background:var(--pso)}html.pr .opt.sel b{border-color:var(--ac);color:var(--ac)}"
      + "html.pr .opt.ok{border-color:var(--ok);box-shadow:0 4px 0 var(--ok)}html.pr .opt.ok b{border-color:var(--ok);color:var(--ok)}"
      + "html.pr .opt.ko{border-color:var(--ko);box-shadow:0 4px 0 var(--ko)}html.pr .opt.ko b{border-color:var(--ko);color:var(--ko)}"
      + "html.pr .chip{border-width:2px;font-weight:700}"
      + "html.pr input[type=text],html.pr input[type=number],html.pr textarea,html.pr select{border-radius:12px;border-width:2px}"
      + "html.pr #app{padding-bottom:118px}html.pr.pr-quiz #app{padding-bottom:40px}"
      + ".pr-top{display:flex;align-items:center;justify-content:space-between;margin:2px 56px 6px 0}"
      + ".pr-logo{font-family:Nunito,system-ui,sans-serif;font-weight:900;font-size:24px;color:var(--ac);display:flex;align-items:center;gap:8px}"
      + ".pr-tag{font:800 10.5px system-ui,sans-serif;letter-spacing:1px;padding:3px 7px;border-radius:6px;background:#F2A516;color:#14213D}"
      + ".pr-st{display:flex;gap:12px;align-items:center}.pr-st button{display:flex;align-items:center;gap:4px;border:0;background:none;padding:6px 2px;font-family:Nunito,system-ui,sans-serif;font-weight:900;font-size:16px;cursor:pointer}"
      + ".pr-hero{margin:12px 0;border-radius:22px;padding:16px;background:var(--ac);color:var(--ax);box-shadow:0 5px 0 var(--pad)}"
      + ".pr-k{font-size:12px;font-weight:800;letter-spacing:1px;opacity:.9;display:flex;align-items:center;gap:6px}"
      + ".pr-hero h2{color:inherit;margin:4px 0 2px;font-size:23px;font-weight:900}.pr-hero p{margin:0;opacity:.92;font-size:14px}"
      + ".pr-go{display:block;width:100%;margin-top:14px;height:52px;border:0;border-radius:14px;background:var(--ax);color:var(--ac);font:900 16.5px Nunito,system-ui,sans-serif;letter-spacing:.5px;box-shadow:0 4px 0 rgba(0,0,0,.2);cursor:pointer}"
      + ".pr-go:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.2)}"
      + ".pr-sub{font-size:12.5px;opacity:.88;text-align:center;margin-top:8px}.pr-lk{background:none;border:0;color:inherit;text-decoration:underline;font:600 13px system-ui,sans-serif;cursor:pointer;padding:4px}"
      + ".pr-h{display:flex;align-items:center;justify-content:space-between;margin:22px 0 10px}.pr-h b{font-family:Nunito,system-ui,sans-serif;font-weight:900;font-size:19px}"
      + ".pr-a{border:0;background:none;color:var(--ac);font-weight:700;font-size:14px;display:flex;align-items:center;gap:4px;cursor:pointer;padding:6px 0}"
      + ".pr-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}"
      + ".pr-m{text-align:left;border-radius:18px;padding:14px;background:var(--cd);border:2px solid var(--bd);box-shadow:0 4px 0 var(--bd);color:var(--tx);cursor:pointer;font:inherit}"
      + ".pr-m:active,.pr-s:active{transform:translateY(3px);box-shadow:0 1px 0 var(--bd)}"
      + ".pr-mt{display:flex;align-items:center;justify-content:space-between}.pr-mi{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:#fff}"
      + ".pr-mn{font-family:Nunito,system-ui,sans-serif;font-weight:800;font-size:16px;margin-top:10px;line-height:1.25}.pr-ms{font-size:12.5px;color:var(--mu);margin-top:2px}"
      + ".pr-bar{display:flex;align-items:center;gap:12px;margin:6px 0 12px}.pr-bk{width:40px;height:40px;flex:none;border-radius:12px;border:2px solid var(--bd);background:var(--cd);display:grid;place-items:center;color:var(--mu);cursor:pointer}"
      + ".pr-bar h1{margin:0;font-size:24px}"
      + ".pr-band{border-radius:18px;padding:14px 16px;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:12px}"
      + ".pr-band small{display:block;font-size:11.5px;font-weight:800;letter-spacing:1px;opacity:.9}.pr-band b{font-family:Nunito,system-ui,sans-serif;font-size:26px;font-weight:900}"
      + ".pr-u{margin-top:22px}.pr-uk{display:flex;align-items:center;gap:10px;font-size:11.5px;font-weight:800;letter-spacing:1px;color:var(--mu)}.pr-uk i{flex:1;height:2px;background:var(--bd)}"
      + ".pr-un{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-top:4px}.pr-un b{font-family:Nunito,system-ui,sans-serif;font-weight:900;font-size:18px}.pr-un span{font-size:12.5px;color:var(--mu);white-space:nowrap}"
      + ".pr-ub{height:8px;border-radius:4px;background:var(--bd);margin-top:8px;overflow:hidden}.pr-ub i{display:block;height:100%;border-radius:4px}"
      + ".pr-s{display:flex;align-items:center;gap:10px;border-radius:16px;padding:10px 6px 10px 12px;background:var(--cd);border:2px solid var(--bd);box-shadow:0 4px 0 var(--bd);margin-top:10px}"
      + ".pr-sl{flex:1;min-width:0;display:flex;align-items:center;gap:12px;border:0;background:none;padding:0;text-align:left;color:var(--tx);cursor:pointer;font:inherit}"
      + ".pr-ty{display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.5px;padding:2px 7px;border-radius:6px;background:var(--pso);color:var(--ac)}"
      + ".pr-sn{display:block;font-weight:700;font-size:14.5px;margin-top:4px;line-height:1.3}.pr-sm{display:block;font-size:12.5px;color:var(--mu);margin-top:2px}"
      + ".pr-dot{flex:none;width:40px;height:40px;border-radius:10px;border:0;background:none;display:grid;place-items:center;color:var(--mu);cursor:pointer}"
      + ".pr-nav{position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:100%;max-width:640px;box-sizing:border-box;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));background:var(--cd);border-top:2px solid var(--bd);padding:8px 6px calc(12px + env(safe-area-inset-bottom,0px));z-index:15}"
      + "html.big .pr-nav{max-width:900px}"
      + ".pr-nav button{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;color:var(--mu);font:700 11.5px system-ui,sans-serif;cursor:pointer;padding:0}"
      + ".pr-nav span{width:46px;height:30px;border-radius:10px;display:grid;place-items:center;border:2px solid transparent}"
      + ".pr-nav .on{color:var(--ac)}.pr-nav .on span{background:var(--pso);border-color:var(--ac)}"
      + ".pr-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.pr-3 div{border-radius:16px;padding:12px 6px;background:var(--cd);border:2px solid var(--bd);text-align:center}"
      + ".pr-3 b{display:block;font-family:Nunito,system-ui,sans-serif;font-weight:900;font-size:22px}.pr-3 small{font-size:12px;color:var(--mu)}"
      + ".pr-li{width:100%;display:flex;align-items:center;gap:12px;border-radius:16px;padding:12px 14px;background:var(--cd);border:2px solid var(--bd);box-shadow:0 3px 0 var(--bd);color:var(--tx);text-align:left;margin-top:10px;cursor:pointer;font:inherit}"
      + ".pr-li>span:first-child{width:38px;height:38px;flex:none;border-radius:12px;background:var(--pso);display:grid;place-items:center;color:var(--ac)}"
      + ".pr-li b{display:block;font-family:Nunito,system-ui,sans-serif;font-weight:800;font-size:16px}.pr-li small{display:block;font-size:12.5px;color:var(--mu)}"
      + ".pr-tg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}"
      + ".pr-t{text-align:left;border-radius:16px;padding:12px;background:var(--cd);border:2px solid var(--bd);box-shadow:0 4px 0 var(--bd);color:var(--tx);cursor:pointer;font:inherit}"
      + ".pr-t.on{border-color:var(--ac);box-shadow:0 4px 0 var(--ac)}.pr-t.off{opacity:.55}"
      + ".pr-t i{display:inline-block;width:22px;height:22px;border-radius:7px;margin-right:6px}"
      + ".pr-t b{display:block;font-family:Nunito,system-ui,sans-serif;font-weight:800;font-size:15.5px;margin-top:8px}.pr-t small{font-size:12.5px;font-weight:700;color:var(--mu)}"
      + ".pr-sh label{display:block;font-weight:700;margin:14px 0 6px}.pr-sh .row{gap:8px}"
      + ".pr-kb{font-size:13px;color:var(--mu);margin:14px 0 0;display:flex;flex-wrap:wrap;gap:6px 14px}.pr-kb kbd{display:inline-block;min-width:20px;padding:1px 6px;margin-right:4px;border:1px solid var(--bd);border-bottom-width:2px;border-radius:6px;background:var(--cd);color:var(--tx);font:600 12px ui-monospace,Menlo,Consolas,monospace;text-align:center}"
      + "html.pr .row .btn{min-width:0;padding-left:6px;padding-right:6px;font-size:14px;letter-spacing:0}"
      + "@media (max-width:360px){.pr-g{grid-template-columns:1fr}}"
      /* Téléphone à l'horizontale : barre d'onglets plus basse (icône et nom côte à côte) pour laisser la place au contenu */
      + "@media (orientation:landscape) and (max-height:520px){.pr-nav{padding:4px 6px calc(4px + env(safe-area-inset-bottom,0px));padding-left:max(6px,env(safe-area-inset-left,0px));padding-right:max(6px,env(safe-area-inset-right,0px))}.pr-nav button{flex-direction:row;justify-content:center;gap:6px;font-size:12.5px}.pr-nav span{width:38px;height:28px}html.pr #app{padding-bottom:84px}}";
    var stl = document.createElement('style'); stl.id = 'pr-css'; stl.textContent = css; document.head.appendChild(stl);

    /* ---------- Outils ---------- */
    function ringSvg(p, col, inner, sz) {
      sz = sz || 44; var r = 18, c = 2 * Math.PI * r, f = Math.max(0.02, Math.min(1, p / 100));
      return "<svg width='" + sz + "' height='" + sz + "' viewBox='0 0 44 44' aria-hidden='true' style='flex:none'><circle cx='22' cy='22' r='18' fill='none' stroke='var(--bd)' stroke-width='5'/><circle cx='22' cy='22' r='18' fill='none' stroke='" + col + "' stroke-width='5' stroke-linecap='round' stroke-dasharray='" + (f * c).toFixed(1) + " " + c.toFixed(1) + "' transform='rotate(-90 22 22)'/>" + (inner ? "<text x='22' y='26.5' text-anchor='middle' font-family='Nunito,system-ui,sans-serif' font-weight='900' font-size='12.5' fill='" + col + "'>" + inner + "</text>" : "") + "</svg>";
    }
    function setsOf(cat) { return DB.sets.filter(function (s) { return setOn(s) && (s.cat || '') === cat; }); }
    function best(s) { var b = bestG(s.id, s.kind === 'an' ? 1 : 0); return b === null || b === undefined ? null : Math.round(b * 10) / 10; }
    function mst(s) { return s.kind === 'an' ? (best(s) !== null ? Math.min(100, Math.round(best(s) / 20 * 100)) : 0) : mastery(s); }
    function noteTxt(g) { return String(g).replace('.', ','); }
    function unitOf(s) {
      if (s.unit) return s.unit;
      if (s.kind === 'an') return 'Annales';
      var m = String(s.name || '').split(/\s[–—-]\s/);
      if (m.length > 1 && m[0].trim()) return m[0].trim();
      return s.kind === 'ex' ? 'Exercices' : 'Autres séries';
    }
    function dueCount() { var t = ds(new Date()), n = 0; try { mixPool().forEach(function (r) { var x = DB.srs && DB.srs[sKey(r[0], r[1])]; if (x && x.d <= t) n++; }); } catch (e) { } return n; }
    function catName(c) { return c || 'Sans matière'; }
    function mats() {
      var L = DB.cats.filter(function (k) { return !k.a; }).map(function (k) { return { n: k.n, c: k.c }; });
      if (DB.sets.some(function (s) { return setOn(s) && !s.cat; })) L.push({ n: '', c: '#5B6478' });
      return L;
    }

    /* ---------- « Continuer » : la séance la plus utile maintenant ---------- */
    function nextStep(goalCat) {
      if (SESS) { var s0 = gs(SESS.setId); return { t: 'Reprendre : ' + (s0 ? s0.name : 'ta séance'), a: 'resume()' }; }
      var due = dueCount(), pool = 0; try { pool = mixPool().length; } catch (e) { }
      if (due > 0 && pool >= 4) return { t: due + (due > 1 ? ' questions ratées à revoir aujourd’hui' : ' question ratée à revoir aujourd’hui'), a: 'eclair()' };
      var C = DB.sets.filter(function (s) { return setOn(s) && s.kind !== 'an' && (!goalCat || s.cat === goalCat); });
      if (!C.length) C = DB.sets.filter(function (s) { return setOn(s) && s.kind !== 'an'; });
      C.sort(function (a, b) { return mst(a) - mst(b); });
      if (C.length) return { t: 'Suggestion : ' + C[0].name, a: 'go("set",' + J(C[0].id) + ')' };
      return { t: 'Ajoute tes premières séries', a: 'tmp.d=null;tmp.imp=null;go("imp")' };
    }

    /* ---------- Accueil ---------- */
    V.home = function () {
      /* mêmes migrations de données que l'accueil de ScoreUp */
      ['migr', 'migrAn', 'migrAn2', 'migrAn3', 'migrAn4', 'migrAn6', 'gmInit'].forEach(function (f) { try { if (typeof window[f] === 'function') window[f](); } catch (e) { } });
      var G = GM(), st = streak(), h = '';
      h += "<div class='pr-top'><div class='pr-logo'>ScoreUp</div><div class='pr-st'>"
        + "<button onclick='go(\"stats\")' aria-label='Série de jours' style='color:#E08A00'>" + ic('flame', 19) + st.n + "</button>"
        + "<button onclick='go(\"prof\")' aria-label='XP' style='color:var(--ac)'>" + ic('boltf', 17) + fmt(G.xp) + "</button></div></div>";
      h += greet() + (typeof trialBanner === 'function' ? trialBanner() : '') + (typeof exBanner === 'function' ? exBanner() : '') + (typeof bkBanner === 'function' ? bkBanner() : '');
      if (typeof nouv === 'function') nouv();
      if (tmp.note) { h += "<div class='cd g'>" + tmp.note + "</div>"; tmp.note = null; }
      if (!store) h += "<div class='w'>Ce navigateur ne permet pas de sauvegarder : tes séries disparaîtront quand tu fermeras la page.</div>"; else if (FULL) h += "<div class='w'>" + FULLMSG + "</div>";

      var goals = (DB.goals || []).filter(function (g) { return dDiff(g.d) >= 0; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      var g = goals[0], nx = nextStep(g && g.c);
      h += "<div class='pr-hero'>";
      if (g) {
        var dd = dDiff(g.d), toRev = DB.sets.filter(function (s) { return setOn(s) && s.kind !== 'an' && (!g.c || s.cat === g.c) && mst(s) < 60; }).length;
        h += "<div class='pr-k'>" + ic('cal', 15) + "PROCHAIN PARTIEL</div><h2>" + E(g.n) + (dd === 0 ? ", aujourd’hui" : dd === 1 ? ", demain" : ", dans " + dd + " jours") + "</h2>"
          + "<p>" + (toRev ? toRev + (toRev > 1 ? ' séries pas encore maîtrisées' : ' série pas encore maîtrisée') + (g.c ? ' en ' + E(g.c) : '') : 'Tout est bien avancé. Continue sur ta lancée.') + "</p>";
      } else {
        h += "<div class='pr-k'>" + ic('bolt', 15) + "TA PROCHAINE SÉANCE</div><h2>Prêt à réviser ?</h2><p>Ajoute la date de ton prochain partiel : ScoreUp organisera tes révisions autour.</p>";
      }
      h += "<button class='pr-go' onclick='" + nx.a + "'>" + (SESS ? 'REPRENDRE' : 'CONTINUER') + "</button><div class='pr-sub'>" + E(nx.t) + "</div>";
      h += "<div style='text-align:center'><button class='pr-lk' onclick='go(\"goals\")'>" + (g ? 'Mes partiels' : 'Ajouter la date d’un partiel') + "</button></div></div>";

      if (!DB.sets.length) {
        h += "<div class='cd'><p>Aucune série pour l’instant. Choisis ton école pour recevoir ses séries, ou ajoute tes propres questions.</p>" + (mySchool() ? "<button class='btn s' onclick='ad(this)'>Ajouter les séries de mon école</button>" : "<button class='btn s' onclick='tmp.ec=null;go(\"ecole\")'>Choisir mon école</button>") + "</div>";
      }
      var M = mats();
      if (M.length) {
        h += "<div class='pr-h'><b>Mes matières</b><button class='pr-a' onclick='tmp.d=null;tmp.imp=null;go(\"imp\")'>" + ic('plus', 16) + "Ajouter une série</button></div><div class='pr-g'>";
        M.forEach(function (k) {
          var L = setsOf(k.n), Q = L.filter(function (s) { return s.kind !== 'an'; }), p = Q.length ? Math.round(Q.reduce(function (a, s) { return a + mst(s); }, 0) / Q.length) : 0;
          var N = L.map(best).filter(function (x) { return x !== null; }), avg = N.length ? Math.round(N.reduce(function (a, x) { return a + x; }, 0) / N.length * 10) / 10 : null;
          h += "<button class='pr-m' onclick='go(\"mat\"," + J(k.n || '__none') + ")'><div class='pr-mt'><span class='pr-mi' style='background:" + k.c + "'>" + ic('book', 20) + "</span>" + ringSvg(p, k.c, '', 40) + "</div>"
            + "<div class='pr-mn'>" + E(catName(k.n)) + "</div><div class='pr-ms'>" + L.length + (L.length > 1 ? ' séries' : ' série') + (avg !== null ? ' · moy. ' + noteTxt(avg) + '/20' : '') + "</div></button>";
        });
        h += "</div>";
      }
      var extra = (typeof wkHome === 'function' ? wkHome() : '') + (typeof weakCard === 'function' ? weakCard() : '');
      h += "<div class='pr-h'><b>Pour toi</b></div>" + eclairBtn() + (typeof rvHome === 'function' ? rvHome() : '')
        + "<div class='row'><button class='btn s' onclick='go(\"ann\")'>Annales</button><button class='btn s' onclick='tmp.fq=\"\";go(\"find\")'>Rechercher</button></div>"
        + progCard() + extra;
      var nArc = DB.sets.filter(function (s) { return !setOn(s); }).length;
      if (nArc) h += "<button class='pr-li' onclick='tmp.f=\"ar\";go(\"arc\")'><span>" + ic('archive') + "</span><span><b>Archivées</b><small>" + nArc + (nArc > 1 ? ' séries masquées' : ' série masquée') + "</small></span></button>";
      if (IP) h += "<button class='btn s' onclick='inst()'>Installer ScoreUp sur l’écran d’accueil</button>";
      return h;
    };

    /* ---------- Matière : séries rangées par unités ---------- */
    V.mat = function () {
      var name = cur === '__none' ? '' : (cur || ''), k = DB.cats.filter(function (c) { return c.n === name; })[0], col = k ? k.c : '#5B6478';
      var L = setsOf(name), h = "<div class='pr-bar'><button class='pr-bk' aria-label='Retour' onclick='go(\"home\")'>" + ic('back') + "</button><h1>" + E(catName(name)) + "</h1></div>";
      var N = L.map(best).filter(function (x) { return x !== null; }), avg = N.length ? Math.round(N.reduce(function (a, x) { return a + x; }, 0) / N.length * 10) / 10 : null;
      var order = [];
      L.forEach(function (s) { var u = unitOf(s); if (order.indexOf(u) < 0 && u !== 'Annales') order.push(u); });
      if (L.some(function (s) { return unitOf(s) === 'Annales'; })) order.push('Annales');
      h += "<div class='pr-band' style='background:" + col + "'><div><small>MOYENNE DE TES MEILLEURES NOTES</small><b>" + (avg !== null ? noteTxt(avg) + '/20' : '–') + "</b></div><div style='text-align:right;font-size:13px'>" + L.length + (L.length > 1 ? ' séries' : ' série') + "<br>" + order.length + (order.length > 1 ? ' unités' : ' unité') + "</div></div>";
      if (!L.length) h += "<div class='cd' style='margin-top:14px'><p>Aucune série dans cette matière. Ajoute-en une : elle se rangera ici toute seule.</p><button class='btn s' onclick='tmp.d=null;tmp.imp=null;go(\"imp\")'>Ajouter une série</button></div>";
      order.forEach(function (u, i) {
        var U = L.filter(function (s) { return unitOf(s) === u; }), p = Math.round(U.reduce(function (a, s) { return a + mst(s); }, 0) / U.length);
        h += "<div class='pr-u'><div class='pr-uk'>" + (u === 'Annales' ? 'ENTRAÎNEMENT EXAMEN' : 'UNITÉ ' + (i + 1)) + "<i></i></div><div class='pr-un'><b>" + E(u) + "</b><span>" + U.length + (U.length > 1 ? ' séries' : ' série') + " · " + p + " %</span></div><div class='pr-ub'><i style='width:" + p + "%;background:" + col + "'></i></div>";
        U.forEach(function (s) {
          var b = best(s), due = srsDue(s).length, n = s.questions.length;
          var ty = s.kind === 'an' ? 'ANNALE' : s.kind === 'ex' ? 'EXERCICES' : 'QCM';
          var meta = (s.kind === 'an' ? 'Sujet d’examen' : n + (n > 1 ? ' questions' : ' question')) + (b !== null ? ' · meilleure note ' + noteTxt(b) + '/20' : ' · pas encore faite') + (due ? ' · ' + due + ' à revoir' : '');
          h += "<div class='pr-s'><button class='pr-sl' onclick='go(" + J(s.kind === 'an' ? 'ast' : 'set') + "," + J(s.id) + ")' aria-label='" + E('Lancer ' + s.name) + "'>" + ringSvg(mst(s), col, b !== null ? noteTxt(Math.round(b)) : '–', 46)
            + "<span style='min-width:0'><span class='pr-ty'>" + ty + "</span><span class='pr-sn'>" + E(s.name) + "</span><span class='pr-sm'>" + meta + "</span></span></button>"
            + "<button class='pr-dot' aria-label='Options de la série' onclick='prMore(" + J(s.id) + ")'>" + ic('dots', 18) + "</button></div>";
        });
        h += "</div>";
      });
      h += "<p class='mu' style='margin-top:18px'>Les unités se forment toutes seules à partir du nom des séries. Une série importée rejoint son unité, ou en crée une nouvelle. Tu peux aussi la déplacer avec le menu « ⋯ ».</p>";
      return h;
    };

    /* Séries archivées */
    V.arc = function () {
      var L = DB.sets.filter(function (s) { return !setOn(s); }), h = "<div class='pr-bar'><button class='pr-bk' aria-label='Retour' onclick='go(\"home\")'>" + ic('back') + "</button><h1>Archivées</h1></div>";
      if (!L.length) return h + "<div class='cd'><p>Aucune série archivée.</p></div>";
      L.forEach(function (s) { h += "<div class='pr-s'><span class='pr-sl' style='cursor:default'><span style='min-width:0'><span class='pr-sn'>" + E(s.name) + "</span><span class='pr-sm'>" + E(catName(s.cat)) + (catArc(s.cat) ? ' · matière archivée' : '') + "</span></span></span>" + (s.ar ? "<button class='btn s' style='width:auto;margin:0 6px 0 0' onclick='serArc(" + J(s.id) + ")'>Réactiver</button>" : "<button class='btn s' style='width:auto;margin:0 6px 0 0' onclick='go(\"cats\")'>Mes matières</button>") + "</div>"; });
      return h;
    };

    /* Menu « ⋯ » d'une série */
    window.prMore = function (id) {
      var s = gs(id); if (!s) return;
      var h = "<div class='pr-sh'><h3 style='margin:0 0 4px'>" + E(s.name) + "</h3><p class='mu' style='margin:0'>" + E(catName(s.cat)) + " · unité « " + E(unitOf(s)) + " »</p>";
      if (DB.cats.length) h += "<label for='prC'>Matière</label><select id='prC' onchange='setcat(" + J(id) + ",this.value);suClose()'><option value=''>Sans matière</option>" + DB.cats.map(function (k) { return "<option value=\"" + E(k.n) + "\"" + (s.cat === k.n ? ' selected' : '') + ">" + E(k.n) + "</option>"; }).join('') + "</select>";
      if (s.kind !== 'an') h += "<label for='prU'>Unité</label><div class='row'><input type='text' id='prU' maxlength='40' value=\"" + E(s.unit || '') + "\" placeholder=\"" + E(unitOf(s)) + "\"><button class='btn s' style='width:auto;flex:none;margin:0' onclick='prUnit(" + J(id) + ")'>OK</button></div>";
      h += "<div style='margin-top:14px'><button class='btn s' onclick='suClose();go(\"exp\"," + J(id) + ")'>Exporter ou partager par code</button>"
        + "<button class='btn s' onclick='suClose();serArc(" + J(id) + ")'>" + (s.ar ? 'Réactiver' : 'Archiver') + "</button>"
        + (EDM() ? "<button class='btn s' onclick='suClose();go(\"edq\"," + J(id) + ")'>Modifier</button>" : "")
        + "<button class='btn d' id='prDel' onclick='prDel(" + J(id) + ",this)'>Supprimer</button></div></div>";
      suOpen(h);
    };
    window.prUnit = function (id) { var s = gs(id), i = document.getElementById('prU'); if (!s || !i) return; var v = i.value.trim(); if (v) s.unit = v; else delete s.unit; save(); suClose(); suToast(v ? 'Série déplacée dans l’unité « ' + v + ' ».' : 'Unité automatique rétablie.'); R(true); };
    window.prDel = function (id, b) { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer la suppression'; return; } tmp.del = id; suClose(); del(id); };

    /* ---------- Profil ---------- */
    V.prof = function () {
      var G = GM(), st = streak(), lv = lvInfo(G.xp), x = G.xp, nx = TH.filter(function (t) { return t.need > x; })[0];
      var prev = TH.filter(function (t) { return t.need <= x; }).reduce(function (a, t) { return Math.max(a, t.need); }, 0);
      var h = "<h1>Profil</h1><div class='pr-3'><div><b style='color:#E08A00'>" + st.n + "</b><small>jours de suite</small></div><div><b style='color:var(--ac)'>" + fmt(x) + "</b><small>XP totale</small></div><div><b style='color:var(--ok)'>" + lv.n + "</b><small>" + E(lv.nm) + "</small></div></div>";
      h += "<div class='cd'><div style='display:flex;justify-content:space-between;gap:10px;font-weight:700;font-size:14px'><span>" + (nx ? 'Prochain thème : ' + nx.n : 'Tous les thèmes sont débloqués') + "</span><span class='mu'>" + (nx ? 'encore ' + fmt(nx.need - x) + ' XP' : '') + "</span></div><div class='bar' style='margin-top:8px'><i style='width:" + (nx ? Math.round((x - prev) / (nx.need - prev) * 100) : 100) + "%;background:#F2A516'></i></div></div>";
      var it = [['themes', 'palette', 'Thèmes', TH.filter(function (t) { return x >= t.need; }).length + ' sur ' + TH.length + ' débloqués'],
        ['stats', 'chart', 'Statistiques', 'Réussite, semaine, calendrier'], ['bdg', 'medal', 'Mes badges', 'Ce que tu as déjà débloqué'],
        ['hist', 'hist', 'Historique', 'Tes dernières séances'], ['fav', 'star', 'Favoris', 'Les questions que tu as gardées'],
        ['goals', 'cal', 'Mes partiels', 'Les dates qui organisent tes révisions'], ['cats', 'tag', 'Mes matières', 'Couleurs, ordre, archives'],
        ['bk', 'save', 'Sauvegarde', 'Garder tes séries en lieu sûr'], ['reg', 'gear', 'Réglages', 'Profil, révision, affichage, licence'],
        ['info', 'help', 'Aide et guide', 'Créer des QCM, réponses à tes questions']];
      if (typeof rvOn === 'function' && rvOn('jour')) it.unshift(['jour', 'book', 'Écritures au journal', 'Passer des écritures, trois niveaux']);
      it.forEach(function (r) { h += "<button class='pr-li' onclick='go(\"" + r[0] + "\")'><span>" + ic(r[1]) + "</span><span><b>" + r[2] + "</b><small>" + r[3] + "</small></span></button>"; });
      h += "<button class='pr-li' onclick='suInvite()'><span>" + ic('user') + "</span><span><b>Inviter un camarade</b><small>Partager ScoreUp</small></span></button>";
      return h;
    };

    /* ---------- Thèmes ---------- */
    V.themes = function () {
      var x = xp(), cu = thIdx(), h = "<div class='pr-bar'><button class='pr-bk' aria-label='Retour' onclick='go(\"prof\")'>" + ic('back') + "</button><h1>Thèmes</h1></div>";
      h += "<p class='mu'>Trois thèmes sont offerts. Les autres s’ouvrent quand ton XP totale atteint leur palier : rien ne se dépense. Tu as " + fmt(x) + " XP.</p><div class='pr-tg'>";
      TH.forEach(function (t, i) {
        var open = x >= t.need, on = i === cu;
        h += "<button class='pr-t" + (on ? ' on' : '') + (open ? '' : ' off') + "' onclick='prPickTheme(" + i + ")' aria-label='" + E(t.n + (open ? (on ? ', thème actif' : ', disponible') : ', verrouillé jusqu’à ' + t.need + ' XP')) + "'>"
          + "<span><i style='background:" + t.bg + ";border:1.5px solid #C4CAD8'></i><i style='background:" + t.ac + "'></i><i style='background:" + t.ad + "'></i></span>"
          + "<b>" + t.n + "</b><small" + (on ? " style='color:var(--ok)'" : "") + ">" + (on ? 'Actif' : t.need === 0 ? 'Gratuit' : open ? 'Débloqué' : 'À ' + fmt(t.need) + ' XP') + "</small></button>";
      });
      return h + "</div>";
    };

    /* ---------- Barre d'onglets, thème, nouveaux thèmes, raccourcis ---------- */
    var TABS = [['home', 'home', 'Accueil'], ['ann', 'doc', 'Annales'], ['ateliers', 'bolt', 'Ateliers'], ['imp', 'plus', 'Ajouter'], ['prof', 'user', 'Profil']];
    var GROUP = { ateliers: 'ateliers', filiere: 'prof', atl: 'ateliers', xlex: 'ateliers', xlsf: 'ateliers', lab: 'ateliers', redac: 'ateliers', stat: 'ateliers', cyc: 'ateliers', cata: 'imp', blanc: 'home', jour: 'ateliers', fiche: 'home', home: 'home', mat: 'home', arc: 'home', find: 'home', set: 'home', ann: 'ann', ast: 'ann', imp: 'imp', exp: 'imp', prof: 'prof', themes: 'prof', stats: 'prof', bdg: 'prof', hist: 'prof', fav: 'prof', goals: 'prof', cats: 'prof', bk: 'prof', reg: 'prof', help: 'prof', info: 'prof', ecole: 'prof' };
    function navHtml() {
      var a = GROUP[view];
      return "<nav class='pr-nav' aria-label='Navigation'>" + TABS.map(function (t) {
        var go2 = t[0] === 'imp' ? "tmp.d=null;tmp.imp=null;go(\"imp\")" : "go(\"" + t[0] + "\")";
        return "<button class='" + (a === t[0] ? 'on' : '') + "' onclick='" + go2 + "'><span>" + ic(t[1]) + "</span>" + t[2] + "</button>";
      }).join('') + "</nav>";
    }
    function after() {
      var app = document.getElementById('app'); if (!app) return;
      var inQuiz = view === 'quiz' || view === 'flash' || view === 'exq' || view === 'anq' || (view === 'ecole' && lsg('qcm_school') === null) || (view === 'filiere' && tmp.fl && tmp.fl.deb);
      D.classList.toggle('pr-quiz', !!inQuiz);
      var old = document.querySelector('.pr-nav'); if (old) old.remove();
      if (!inQuiz && GROUP[view]) document.body.insertAdjacentHTML('beforeend', navHtml());
      if ((view === 'quiz' || view === 'exq' || view === 'anq') && window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches && app.querySelector('.opt') && !app.querySelector('.pr-kb'))
        app.insertAdjacentHTML('beforeend', "<p class='pr-kb' aria-hidden='true'><span><kbd>A</kbd><kbd>B</kbd><kbd>C</kbd><kbd>D</kbd>pour répondre</span><span><kbd>Entrée</kbd>pour continuer</span></p>");
      var n = TH.filter(function (t) { return xp() >= t.need; }).length, seen = +(lsg('qcm_pthn') || 0);
      if (!seen) lss('qcm_pthn', String(n));
      else if (n > seen) { lss('qcm_pthn', String(n)); var t = TH[n - 1]; setTimeout(function () { suToast('Nouveau thème débloqué : ' + t.n + '. Va dans Profil › Thèmes pour l’essayer.'); }, 600); }
    }
    var R0 = R;
    window.R = R = function (keep) { R0(keep); try { after(); } catch (e) { } };
    document.addEventListener('keydown', function (e) {
      if (!/^(quiz|exq|anq)$/.test(view) || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tg = t && t.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
      if (document.getElementById('mnov') || document.getElementById('suov')) return;
      var app = document.getElementById('app'), k = e.key;
      if (k === 'Enter' || k === 'ArrowRight') { var nx = app.querySelector('[data-nx]'); if (nx) { e.preventDefault(); nx.click(); } return; }
      var i = -1; if (/^[a-fA-F]$/.test(k)) i = k.toUpperCase().charCodeAt(0) - 65; else if (/^[1-6]$/.test(k)) i = +k - 1;
      var O = app.querySelectorAll('.opt'); if (i >= 0 && O[i]) { e.preventDefault(); O[i].click(); }
    });

    applyTheme();
    try { R(true); } catch (e) { }
})();
