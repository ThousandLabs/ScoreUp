/* =====================================================================
   ScoreUp — calculatrice flottante (option « Calculatrice » dans Réglages › Outils de révision).
   • Une languette sur le bord droit de l'écran ouvre la fenêtre ; on peut faire glisser la languette
     vers le haut ou le bas.
   • La fenêtre se déplace par sa barre de titre et se redimensionne librement par le coin en bas à
     droite (taille libre, entre un minimum et la taille de l'écran) ; les touches et le texte suivent.
   • « Réduire » range la fenêtre dans la languette sans perdre le calcul en cours.
   • « Insérer » écrit le résultat dans la dernière case touchée (tableau, montant, réponse) sans
     ouvrir le clavier du téléphone ; « Copier » le met dans le presse-papiers.
   • Affichage naturel, comme sur les calculatrices scientifiques : fraction (deux carrés séparés par
     une barre), racine carrée (barre au-dessus de son contenu), carré et puissance (exposant surélevé).
     Le calcul est un arbre : une « ligne » est une liste d'éléments (caractères ou modèles), et chaque
     modèle contient ses propres lignes (numérateur, dénominateur, contenu de la racine, exposant).
   • Curseur : toucher la ligne de calcul (ou un carré) place le curseur à cet endroit ; les flèches
     le déplacent et passent d'un carré à l'autre ; les touches écrivent et effacent au curseur.
   • Calcul sûr (pas d'eval) : + − × ÷, parenthèses, virgule, pourcentage (200 + 10 % = 220), racine,
     puissance, fraction ; multiplication implicite (2√9 = 6) ; un signe en trop à la fin est ignoré.
   • Résultat en décimal ; le bouton « a/b » l'affiche aussi en fraction simplifiée quand c'est possible.
     « Insérer » et « Copier » prennent toujours la forme décimale.
   • Historique des 10 derniers résultats ; position, taille et historique gardés sur l'appareil.
   • Sur ordinateur : chiffres, opérateurs, ^, flèches, Entrée, Retour arrière, Suppr et Échap au
     clavier, quand aucune case n'est en cours de saisie.
   ===================================================================== */
(function(){
  var K='su_calc',ST={x:null,y:null,w:280,h:460,lx:null,ly:null,lw:null,lh:null,open:false,fy:55,hist:[]};
  try{var s=JSON.parse(localStorage.getItem(K)||'null');if(s&&typeof s==='object')for(var k in ST)if(s[k]!==undefined)ST[k]=s[k]}catch(e){}
  if(!Array.isArray(ST.hist))ST.hist=[];
  function sv(){try{localStorage.setItem(K,JSON.stringify(ST))}catch(e){}}
  var ROOT=[],C={r:ROOT,i:0},RES=null,ERR=false,JUST=false,FR=false,TGT=null,W=null,FAB=null;
  function T(s){try{return (window.TLL&&TLL.lang()==='en'&&TLL.tr)?TLL.tr(s):s}catch(e){return s}}

  /* ---------- Icônes au trait ---------- */
  var I={
    calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h4"/>',
    min:'<path d="M5 12h14"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
    hist:'<path d="M3 12a9 9 0 1 0 9-9 9.8 9.8 0 0 0-6.7 2.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    ins:'<path d="M9 10 4 15l5 5"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>',
    back:'<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><path d="m18 9-6 6M12 9l6 6"/>',
    frac:'<rect x="8" y="2.5" width="8" height="7" rx="1" stroke-dasharray="2 1.6"/><path d="M4 12h16"/><rect x="8" y="14.5" width="8" height="7" rx="1" stroke-dasharray="2 1.6"/>',
    lt:'<path d="m15 18-6-6 6-6"/>',rt:'<path d="m9 18 6-6-6-6"/>',
    grip:'<path d="M21 15 15 21M21 9 9 21"/>'};
  function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>'}

  /* ---------- Modèle : lignes et éléments ----------
     élément : {c:'7'} caractère (chiffre, '.', + - * /, ( ), %) ;
               {f:'frac',n:[],d:[]} ; {f:'sqrt',a:[]} ; {f:'pow',e:[]} (exposant de ce qui précède). */
  function kids(it){return it.f==='frac'?[it.n,it.d]:it.f==='sqrt'?[it.a]:it.f==='pow'?[it.e]:[]}
  /* Parent d'une ligne : {it, row, idx, k} (k = rang de la ligne dans l'élément) */
  function par(r){var out=null;(function w(row){for(var i=0;i<row.length&&!out;i++){var ks=kids(row[i]);for(var j=0;j<ks.length;j++){if(ks[j]===r){out={it:row[i],row:row,idx:i,k:j};return}w(ks[j]);if(out)return}}})(ROOT);return out}
  function count(row){var n=0;row.forEach(function(it){n++;kids(it).forEach(function(k){n+=count(k)})});return n}
  function empty(it){return kids(it).every(function(k){return !k.length})}

  /* ---------- Calcul (analyseur sans eval) ----------
     La ligne est d'abord écrite en texte : fraction → ((n)/(d)), racine → R(a), puissance → ^(e).
     Chaque ligne perd ses signes ou parenthèses ouvrantes en trop à la fin. */
  function ser(row){var s='';row.forEach(function(it){
      if(it.c!==undefined)s+=it.c;
      else if(it.f==='frac')s+='(('+need(it.n)+')/('+need(it.d)+'))';
      else if(it.f==='sqrt')s+='R('+need(it.a)+')';
      else if(it.f==='pow')s+='^('+need(it.e)+')'});
    return s.replace(/[+\-*\/(]+$/,'')}
  function need(r){var s=ser(r);if(!s)throw 0;return s}
  function toks(s){var t=[],i=0,m;s=s.replace(/\s| | /g,'');
    while(i<s.length){var c=s[i];
      if((m=/^(\d+(?:[.,]\d*)?|[.,]\d+)/.exec(s.slice(i)))){t.push({n:parseFloat(m[1].replace(',','.'))});i+=m[1].length;continue}
      if('+-−'.indexOf(c)>=0){t.push(c==='+'?'+':'-');i++;continue}
      if('*×x'.indexOf(c)>=0){t.push('*');i++;continue}
      if('/÷:'.indexOf(c)>=0){t.push('/');i++;continue}
      if('()%^R'.indexOf(c)>=0){t.push(c);i++;continue}
      throw 0}
    return t}
  function calc(s){s=String(s).replace(/[\s  ]+$/,'').replace(/[+\-−*×\/÷:(^]+$/,'');var t=toks(s),p=0;
    function pk(){return t[p]}
    function opd(x){return x==='('||x==='R'||(x&&typeof x==='object')}
    function prim(){var x=t[p++];
      if(x==='('){var r=add();if(t[p]===')')p++;return {v:r}}
      if(x==='R'){var a=prim().v;if(a<0)throw 0;return {v:Math.sqrt(a)}}
      if(x&&typeof x==='object')return {v:x.n};throw 0}
    function pw(){var a=prim();while(pk()==='^'){p++;var b=una().v;a={v:Math.pow(a.v,b)}}
      while(pk()==='%'){p++;a={v:a.v/100,pc:true}}return a}
    function una(){if(pk()==='-'){p++;var o=una();return {v:-o.v,pc:o.pc}}if(pk()==='+'){p++;return una()}return pw()}
    function mul(){var a=una();for(;;){var x=pk();if(x==='*'||x==='/'){p++;var b=una();a={v:x==='*'?a.v*b.v:a.v/b.v}}else if(opd(x)){var c=una();a={v:a.v*c.v}}else break}return a}
    function add(){var a=mul().v;while(pk()==='+'||pk()==='-'){var op=t[p++],b=mul(),v=b.pc?a*b.v:b.v;a=op==='+'?a+v:a-v}return a}
    if(!t.length)throw 0;var r=add();while(t[p]===')')p++;if(p<t.length||!isFinite(r))throw 0;
    return Math.round(r*1e10)/1e10}
  function val(){return calc(ser(ROOT))}
  /* Affichage : 1 250 000,5 */
  function fmt(n){if(n==null)return '';var neg=n<0,a=Math.abs(n),s=(a>=1e15||(a!==0&&a<1e-9))?a.toExponential(6):String(a);
    if(s.indexOf('e')<0){var p=s.split('.');s=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(p[1]?','+p[1]:'')}
    return (neg?'−':'')+s}
  /* Valeur à insérer dans une case : sans espaces, virgule décimale */
  function raw(n){return String(n).replace('.',',')}
  /* Fraction simplifiée (fractions continues), dénominateur jusqu'à 10 000 */
  function toFrac(x){if(!isFinite(x)||Math.abs(x-Math.round(x))<1e-12||Math.abs(x)>1e9)return null;var s=x<0?-1:1,a=Math.abs(x),h1=1,h0=0,k1=0,k0=1,b=a;
    for(var i=0;i<30;i++){var q=Math.floor(b),h2=q*h1+h0,k2=q*k1+k0;if(k2>10000)break;h0=h1;h1=h2;k0=k1;k1=k2;if(Math.abs(a-h1/k1)<1e-9)return [s*h1,k1];b=1/(b-q);if(!isFinite(b))break}
    return null}
  /* Texte d'une ligne pour l'historique */
  var PS={'*':'×','/':'÷','-':'−','.':','};
  function lin(row){return row.map(function(it){if(it.c!==undefined)return PS[it.c]||it.c;
      if(it.f==='frac')return '('+lin(it.n)+')/('+lin(it.d)+')';if(it.f==='sqrt')return '√('+lin(it.a)+')';
      var e=lin(it.e);return /^\d+$/.test(e)?e.replace(/\d/g,function(d){return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]}):'^('+e+')'}).join('')}

  /* ---------- Case cible (dernière case touchée dans l'appli) ---------- */
  function okField(el){if(!el||!el.closest||el.closest('.sucalc'))return false;if(!el.closest('#app'))return false;
    if(el.tagName==='TEXTAREA')return true;if(el.tagName!=='INPUT')return false;var y=(el.type||'text').toLowerCase();
    return (y==='text'||y==='number'||y==='search'||y==='tel')&&!el.readOnly&&!el.disabled}
  function keyOf(el){var a=Array.prototype.slice.call(document.querySelectorAll('#app input,#app textarea'));
    return {el:el,id:el.id||'',cf:el.getAttribute('data-cf')||'',i:a.indexOf(el),v:window.view,ph:el.getAttribute('placeholder')||''}}
  function tgt(){if(!TGT)return null;if(TGT.el&&TGT.el.isConnected)return TGT.el;if(TGT.v!==window.view)return null;var e=null;
    if(TGT.id)e=document.getElementById(TGT.id);if(!e&&TGT.cf)e=document.querySelector("[data-cf='"+TGT.cf.replace(/'/g,"\\'")+"']");
    if(!e&&TGT.i>=0)e=document.querySelectorAll('#app input,#app textarea')[TGT.i];if(e&&okField(e)){TGT.el=e;return e}return null}
  document.addEventListener('focusin',function(e){if(okField(e.target)){TGT=keyOf(e.target);if(W&&ST.open)tLbl()}},true);
  function tLbl(){var b=W&&W.querySelector('.scins'),l=W&&W.querySelector('.sctg');if(!b)return;var e=tgt();b.disabled=!e||cv()===null;
    if(l)l.textContent=e?T('Case choisie')+(TGT.ph?' : '+T(TGT.ph):''):T('Touche une case, puis « Insérer »')}

  /* ---------- Fenêtre ---------- */
  var KEYS=[['√','sqrt','fn'],['x<sup>2</sup>','sq','fn'],['x<sup>y</sup>','pw','fn'],['FR','fr','fn'],
            ['C','cl','fn'],['(','(','fn'],[')',')','fn'],['÷','/','op'],
            ['7','7'],['8','8'],['9','9'],['×','*','op'],
            ['4','4'],['5','5'],['6','6'],['−','-','op'],
            ['1','1'],['2','2'],['3','3'],['+','+','op'],
            ['%','%','fn'],['0','0'],[',','.'],['=','=','eq']];
  var KL={sqrt:'Racine carrée',sq:'Au carré',pw:'Puissance',fr:'Fraction'};
  function css(){if(document.getElementById('sucalc-css'))return;var st=document.createElement('style');st.id='sucalc-css';st.textContent=
   '.sucalc,.sucfab{font-family:inherit;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}'+
   '.sucfab{position:fixed;right:0;z-index:96;width:40px;height:48px;border:1px solid var(--bd,#d3d9e2);border-right:0;border-radius:14px 0 0 14px;background:var(--ac,#2447c9);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.18);padding:0;cursor:pointer;transform:translateY(-50%)}'+
   '.sucfab svg,.sucalc svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
   '.sucfab.has::after{content:"";position:absolute;top:7px;left:7px;width:7px;height:7px;border-radius:50%;background:#fff}'+
   '.sucalc{--k:1;position:fixed;z-index:97;display:flex;flex-direction:column;background:var(--cd,#fff);color:var(--tx,#14181f);border:1px solid var(--bd,#d3d9e2);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);overflow:hidden;min-width:220px;min-height:320px}'+
   '.sucalc .sch{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 12px;background:var(--ac,#2447c9);color:#fff;cursor:move;flex:none}'+
   '.sucalc .sch b{flex:1;font-size:14px;display:flex;align-items:center;gap:6px}.sucalc .sch b svg{width:18px;height:18px}'+
   '.sucalc .sch button{background:transparent;border:0;color:#fff;width:34px;height:34px;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}'+
   '.sucalc .sch button:active,.sucalc .sch button.on{background:rgba(255,255,255,.2)}'+
   '.sucalc .scd{padding:calc(6px*var(--k)) 12px calc(4px*var(--k));text-align:right;flex:none;min-width:0}'+
   '.sucalc .scl{display:flex;align-items:center;gap:4px}.sucalc .scl .sce{flex:1;min-width:0}'+
   '.sucalc .scar{flex:none;width:calc(30px*var(--k));height:calc(30px*var(--k));border:1px solid var(--bd,#d3d9e2);border-radius:8px;background:var(--bg,#f1f3f6);color:var(--tx,#14181f);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}.sucalc .scar svg{width:calc(16px*var(--k));height:calc(16px*var(--k))}.sucalc .scar[hidden]{display:none}'+
   /* Ligne de calcul en affichage naturel */
   '.sucalc .sce{font-size:calc(19px*var(--k));color:var(--tx,#14181f);min-height:1.6em;overflow-x:auto;overflow-y:hidden;white-space:nowrap;scrollbar-width:none;touch-action:pan-x;display:flex;align-items:center;padding:2px 0}.sucalc .sce.dn{color:var(--mu,#5d6675);font-size:calc(15px*var(--k))}'+
   '.sucalc .sce>.scw:first-child{margin-left:auto}'+
   '.sucalc .scw{display:inline-flex;align-items:center;min-height:1.2em;cursor:text}'+
   '.sucalc .scw>span[data-i]{display:inline-block;padding:2px 0;cursor:text}'+
   '.sucalc .scbx{display:inline-block;width:.8em;height:1em;border:1.5px dashed var(--mu,#5d6675);border-radius:3px;margin:0 1px;cursor:pointer;vertical-align:middle}.sucalc .scbx.on{border-color:var(--ac,#2447c9);background:rgba(36,71,201,.08)}'+
   '.sucalc .scfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 3px;font-size:.88em}'+
   '.sucalc .scfr>.scw{padding:0 3px;justify-content:center;min-width:1em}.sucalc .scfr>.scw:first-child{border-bottom:1.5px solid currentColor;padding-bottom:2px;align-self:stretch}.sucalc .scfr>.scw:last-child{padding-top:2px}'+
   '.sucalc .scsq{display:inline-flex;align-items:stretch;margin:0 1px 0 2px}.sucalc .scsq>svg.scrd{width:.6em;height:auto;flex:none;stroke-width:1.6;vector-effect:non-scaling-stroke}.sucalc .scsq>.scw{border-top:1.5px solid currentColor;padding:2px 2px 0;margin-left:-1px}'+
   '.sucalc .scpw{display:inline-flex;align-self:center;position:relative;top:-.55em;font-size:.68em;margin-left:1px}'+
   '.sucalc .scc{display:inline-block;width:2px;height:1.15em;margin:0 -1px;vertical-align:middle;background:var(--ac,#2447c9);animation:scblink 1s steps(1) infinite}'+
   '@keyframes scblink{50%{opacity:0}}'+
   '.sucalc .scrr{display:flex;align-items:center;gap:6px}.sucalc .scr{flex:1;min-width:0;text-align:right;font-size:calc(30px*var(--k));font-weight:700;min-height:1.25em;overflow-x:auto;white-space:nowrap;scrollbar-width:none;font-variant-numeric:tabular-nums}'+
   '.sucalc .scr.err{color:var(--ko,#b42318);font-size:calc(18px*var(--k))}'+
   '.sucalc .scr .scfr{font-size:.62em;vertical-align:middle}.sucalc .scr .scfr>span{padding:0 4px}.sucalc .scr .scfr>span:first-child{border-bottom:2px solid currentColor}'+
   '.sucalc .scsd{flex:none;border:1px solid var(--bd,#d3d9e2);border-radius:8px;background:var(--bg,#f1f3f6);color:var(--tx,#14181f);font:inherit;font-size:calc(12px*var(--k));font-weight:700;padding:4px 7px;cursor:pointer}.sucalc .scsd[hidden]{display:none}.sucalc .scsd.on{background:var(--ac,#2447c9);color:#fff;border-color:var(--ac,#2447c9)}'+
   '.sucalc .sca{display:flex;gap:6px;padding:0 8px 6px;flex:none}.sucalc .sca button{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;min-height:calc(34px*var(--k));border-radius:10px;border:1px solid var(--bd,#d3d9e2);background:var(--bg,#f1f3f6);color:var(--tx,#14181f);font:inherit;font-size:calc(13px*var(--k));font-weight:600;cursor:pointer;padding:0 6px}'+
   '.sucalc .sca button svg{width:calc(16px*var(--k));height:calc(16px*var(--k))}.sucalc .sca .scins{background:var(--ok,#17794a);border-color:var(--ok,#17794a);color:#fff}.sucalc .sca button:disabled{opacity:.45;cursor:default}'+
   '.sucalc .sctg{font-size:calc(11.5px*var(--k));color:var(--mu,#5d6675);padding:0 12px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none}'+
   '.sucalc .sck{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:5px;padding:0 8px 8px;min-height:0}'+
   '.sucalc .sck button{border:0;border-radius:11px;background:var(--bg,#f1f3f6);color:var(--tx,#14181f);font:inherit;font-size:calc(19px*var(--k));font-weight:600;cursor:pointer;min-height:0;padding:0;display:flex;align-items:center;justify-content:center}'+
   '.sucalc .sck button sup{font-size:.6em;margin-top:-.6em}'+
   '.sucalc .sck button:active{filter:brightness(.88)}.sucalc .sck .op{color:var(--ac,#2447c9);font-size:calc(22px*var(--k))}.sucalc .sck .fn{color:var(--mu,#5d6675)}'+
   '.sucalc .sck .sci{color:var(--ac,#2447c9);background:transparent;border:1px solid var(--bd,#d3d9e2);font-size:calc(17px*var(--k))}'+
   '.sucalc .sck .eq{background:var(--ac,#2447c9);color:#fff}.sucalc .sck svg{width:calc(22px*var(--k));height:calc(22px*var(--k))}'+
   '.sucalc .sch2{flex:1;overflow:auto;padding:0 8px 8px;min-height:0}.sucalc .sch2 button{display:block;width:100%;text-align:right;border:0;border-bottom:1px solid var(--bd,#d3d9e2);background:transparent;color:var(--tx,#14181f);font:inherit;padding:8px 6px;cursor:pointer}'+
   '.sucalc .sch2 small{display:block;color:var(--mu,#5d6675);font-size:calc(12px*var(--k))}.sucalc .sch2 b{font-size:calc(17px*var(--k))}.sucalc .sch2 p{color:var(--mu,#5d6675);text-align:center;font-size:13px}'+
   '.sucalc .scz{position:absolute;right:0;bottom:0;width:30px;height:30px;cursor:nwse-resize;color:var(--mu,#5d6675);display:flex;align-items:flex-end;justify-content:flex-end;padding:3px}.sucalc .scz svg{width:18px;height:18px}'+
   '.sucflash{outline:3px solid var(--ok,#17794a)!important;outline-offset:1px;transition:outline-color .6s}'+
   /* Téléphone à l'horizontale : deux colonnes */
   '.sucalc.land{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);grid-template-rows:auto 1fr auto auto;min-height:0}'+
   '.sucalc.land .sch{grid-column:1/-1}.sucalc.land .scd{grid-column:1;grid-row:2;align-self:center}.sucalc.land .sca{grid-column:1;grid-row:3}'+
   '.sucalc.land .sctg{grid-column:1;grid-row:4;white-space:normal}.sucalc.land .scbd{grid-column:2;grid-row:2/5;padding-top:8px}'+
   '.sucfab{right:env(safe-area-inset-right,0px)}'+
   '@media print{.sucalc,.sucfab{display:none!important}}';
   document.head.appendChild(st)}

  var HV=false;
  function body(){if(HV){var h=ST.hist.length?ST.hist.map(function(x,i){return "<button type='button' data-h='"+i+"'><small>"+esc(x.e)+" =</small><b>"+esc(fmt(x.r))+"</b></button>"}).join(''):"<p>"+T('Aucun calcul pour l’instant.')+"</p>";
      return "<div class='sch2'>"+h+"</div>"}
    return "<div class='sck'>"+KEYS.map(function(k){var v=k[1],cl=k[2]||'',lb=k[0],t='';
      if(v==='cl'){cl='fn';lb=(ROOT.length&&!JUST)?ic('back'):'C';t=T('Effacer')}
      if(KL[v]){cl='sci';t=T(KL[v])}if(v==='fr')lb=ic('frac');
      return "<button type='button' class='"+cl+"' data-k='"+v+"'"+(t?" title='"+t+"' aria-label='"+t+"'":"")+">"+lb+"</button>"}).join('')+"</div>"}
  function esc(s){return String(s).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]})}
  function draw(){if(!W)return;W.querySelector('.scbd').innerHTML=body();W.querySelector('.schb').classList.toggle('on',HV);disp()}

  /* Rendu d'une ligne : chaque ligne a un numéro (data-r) pour que le toucher place le curseur */
  var RM=[];
  function rr(row){var id=RM.length;RM.push(row);var cur=!JUST&&C.r===row,h='';
    if(!row.length)return "<span class='scw' data-r='"+id+"'>"+(cur?"<i class='scc'></i>":"")+(row===ROOT?"":"<span class='scbx"+(cur?" on":"")+"' data-r='"+id+"' data-i='0'></span>")+"</span>";
    row.forEach(function(it,i){if(cur&&C.i===i)h+="<i class='scc'></i>";
      if(it.c!==undefined)h+="<span data-r='"+id+"' data-i='"+i+"'>"+esc(PS[it.c]||it.c)+"</span>";
      else if(it.f==='frac')h+="<span class='scfr'>"+rr(it.n)+rr(it.d)+"</span>";
      else if(it.f==='sqrt')h+="<span class='scsq'><svg class='scrd' viewBox='0 0 10 24' preserveAspectRatio='none' aria-hidden='true'><path d='M0 14 3 13 6 23 10 .8'/></svg>"+rr(it.a)+"</span>";
      else if(it.f==='pow')h+="<span class='scpw'>"+rr(it.e)+"</span>"});
    if(cur&&C.i===row.length)h+="<i class='scc'></i>";
    return "<span class='scw' data-r='"+id+"'>"+h+"</span>"}
  function hasOp(row){return row.some(function(it,i){return it.f||(it.c!==undefined&&/[+*\/%()]/.test(it.c))||(it.c==='-'&&i>0)})}
  function disp(){if(!W)return;var e=W.querySelector('.sce'),r=W.querySelector('.scr'),sd=W.querySelector('.scsd');
    RM=[];e.innerHTML=rr(ROOT)+(JUST?"<span style='margin-left:.25em'>=</span>":"");e.classList.toggle('dn',JUST);
    W.querySelectorAll('.scar').forEach(function(b){b.hidden=JUST||!ROOT.length});
    var v=null;try{v=ROOT.length?val():null}catch(x){v=null}
    var show=JUST?RES:(v!==null&&hasOp(ROOT)?v:null),fr=show!==null?toFrac(show):null;
    if(ERR){r.textContent=T('Calcul impossible');r.className='scr err'}
    else{r.className='scr';if(show===null)r.innerHTML=ROOT.length?'&nbsp;':'0';
      else if(FR&&fr)r.innerHTML=(fr[0]<0?'−':'')+"<span class='scfr'><span>"+fmt(Math.abs(fr[0]))+"</span><span>"+fmt(fr[1])+"</span></span>";
      else r.textContent=fmt(show)}
    sd.hidden=!fr||ERR;sd.classList.toggle('on',FR);
    var cc=e.querySelector('.scc');if(cc){var er=e.getBoundingClientRect(),xr=cc.getBoundingClientRect();if(xr.left<er.left+8||xr.right>er.right-8)e.scrollLeft+=xr.left-er.left-er.width/2}else e.scrollLeft=e.scrollWidth;
    r.scrollLeft=r.scrollWidth;
    var cur=cv();W.querySelector('.sccp').disabled=cur===null;tLbl();
    if(FAB)FAB.classList.toggle('has',!!ROOT.length&&!ST.open)}
  /* Valeur actuelle à copier / insérer : le résultat, sinon le calcul en cours s'il est complet */
  function cv(){if(JUST&&RES!==null)return RES;if(!ROOT.length)return null;try{return val()}catch(x){return null}}

  /* ---------- Déplacements du curseur ---------- */
  function right(){var r=C.r,i=C.i;
    if(i<r.length){var it=r[i];if(it.c!==undefined){C.i++;return}C={r:kids(it)[0],i:0};return}
    var p=par(r);if(!p)return;var ks=kids(p.it);if(p.k<ks.length-1){C={r:ks[p.k+1],i:0};return}C={r:p.row,i:p.idx+1}}
  function left(){var r=C.r,i=C.i;
    if(i>0){var it=r[i-1];if(it.c!==undefined){C.i--;return}var ks=kids(it),l=ks[ks.length-1];C={r:l,i:l.length};return}
    var p=par(r);if(!p)return;if(p.k>0){var q=kids(p.it)[p.k-1];C={r:q,i:q.length};return}C={r:p.row,i:p.idx}}
  function home(){C={r:ROOT,i:0}}function end(){C={r:ROOT,i:ROOT.length}}
  /* Effacer : un caractère avant le curseur ; un modèle vide est supprimé, un modèle rempli est ouvert */
  function back(){var r=C.r,i=C.i;
    if(i>0){var it=r[i-1];if(it.c!==undefined||empty(it)){r.splice(i-1,1);C.i--;return}left();return}
    var p=par(r);if(!p)return;if(empty(p.it)){p.row.splice(p.idx,1);C={r:p.row,i:p.idx};return}left()}
  function del(){var r=C.r,i=C.i;if(i<r.length){var it=r[i];if(it.c!==undefined||empty(it))r.splice(i,1);else right()}}

  /* ---------- Saisie au curseur ---------- */
  function prev(){return C.i>0?C.r[C.i-1]:null}function next(){return C.r[C.i]||null}
  function isOp(it){return it&&it.c!==undefined&&'+-*/'.indexOf(it.c)>=0}
  function isVal(it){return it&&(it.f==='frac'||it.f==='sqrt'||it.f==='pow'||(it.c!==undefined&&/[\d)%.]/.test(it.c)))}
  function put(it){C.r.splice(C.i,0,it);C.i++}
  function fromNum(n){ROOT=String(n).split('').map(function(c){return {c:c}});C={r:ROOT,i:ROOT.length}}
  function press(k){ERR=false;
    if(k==='lt'){left();return draw()}if(k==='rt'){right();return draw()}
    if(k==='home'){home();return draw()}if(k==='end'){end();return draw()}
    if(k==='cl'){if(JUST||!ROOT.length){ROOT=[];C={r:ROOT,i:0};RES=null;JUST=false;FR=false}else back();return draw()}
    if(k==='del'){if(!JUST)del();return draw()}
    if(k==='ac'){ROOT=[];C={r:ROOT,i:0};RES=null;JUST=false;FR=false;return draw()}
    if(k==='='){if(!ROOT.length)return;try{var r=val();RES=r;JUST=true;ST.hist.unshift({e:lin(ROOT).replace(/[+−×÷(]+$/,''),r:r});ST.hist=ST.hist.slice(0,10);sv()}catch(x){ERR=true}return draw()}
    if(JUST){JUST=false;if('+-*/%'.indexOf(k)>=0||k==='sq'||k==='pw')fromNum(RES);else{ROOT=[];C={r:ROOT,i:0}}RES=null}
    if(count(ROOT)>120)return;
    var b=prev();
    if('+-*/'.indexOf(k)>=0){
      if(!b&&C.r===ROOT&&!ROOT.length&&k!=='-')put({c:'0'});
      else if(isOp(b)&&!(k==='-'&&'*/'.indexOf(b.c)>=0)){C.r.splice(C.i-1,1);C.i--}
      if(isOp(next()))C.r.splice(C.i,1);
      put({c:k});return draw()}
    if(k==='.'){var j=C.i-1,d='';while(j>=0&&C.r[j].c!==undefined&&/[\d.]/.test(C.r[j].c))d+=C.r[j--].c;j=C.i;while(j<C.r.length&&C.r[j].c!==undefined&&/[\d.]/.test(C.r[j].c))d+=C.r[j++].c;
      if(d.indexOf('.')>=0)return;if(!(b&&b.c!==undefined&&/\d/.test(b.c)))put({c:'0'});put({c:'.'});return draw()}
    if(k==='%'){if(!isVal(b))return;put({c:'%'});return draw()}
    if(k==='('){put({c:'('});return draw()}
    if(k===')'){if(!isVal(b))return;put({c:')'});return draw()}
    if(k==='sqrt'){var a=[];put({f:'sqrt',a:a});C={r:a,i:0};return draw()}
    if(k==='fr'){var nu=[],de=[];put({f:'frac',n:nu,d:de});C={r:nu,i:0};return draw()}
    if(k==='sq'){if(!isVal(b))return;put({f:'pow',e:[{c:'2'}]});return draw()}
    if(k==='pw'){if(!isVal(b))return;var e=[];put({f:'pow',e:e});C={r:e,i:0};return draw()}
    if(/^\d$/.test(k)){put({c:k});return draw()}}

  function insert(){var v=cv(),e=tgt();if(v===null)return;if(!e){toast(T('Touche d’abord la case à remplir, puis « Insérer ».'));return}
    var s=e.type==='number'?String(v):raw(v);
    try{var setter=Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set;setter.call(e,s)}catch(x){e.value=s}
    e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));
    try{e.dispatchEvent(new Event('blur'))}catch(x){}
    var el=tgt()||e;try{el.classList.add('sucflash');setTimeout(function(){el.classList.remove('sucflash')},900)}catch(x){}
    toast(T('Résultat inséré')+' : '+fmt(v))}
  function copy(){var v=cv();if(v===null)return;var s=raw(v);
    var done=function(){toast(T('Résultat copié')+' : '+fmt(v))};
    try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(done,fb);return}}catch(x){}fb();
    function fb(){try{var t=document.createElement('textarea');t.value=s;t.setAttribute('readonly','');t.style.cssText='position:fixed;left:-999px;top:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();done()}catch(x){toast(s)}}}
  function toast(m){try{suToast(m)}catch(e){}}
  function vw(){return window.innerWidth||document.documentElement.clientWidth}function vh(){return window.innerHeight||document.documentElement.clientHeight}
  /* Téléphone à l'horizontale : écran plus large que haut et peu de hauteur. La calculatrice passe
     alors sur deux colonnes (affichage à gauche, touches à droite) et garde sa propre position et sa
     propre taille, pour retrouver celles de la verticale quand on retourne le téléphone. */
  function land(){return vw()>vh()&&vh()<520}
  function ks(){return land()?['lx','ly','lw','lh']:['x','y','w','h']}
  function fit(){if(!W)return;var L=land(),k=ks(),X=k[0],Y=k[1],Wd=k[2],Hd=k[3];W.classList.toggle('land',L);
    if(L){if(ST[Wd]===null)ST[Wd]=Math.min(480,vw()-56);if(ST[Hd]===null)ST[Hd]=Math.min(330,vh()-16)}
    var mw=Math.max(220,vw()-8),mh=L?vh()-8:Math.max(320,vh()-8),nw=L?Math.min(360,mw):220,nh=L?Math.min(200,mh):320;
    ST[Wd]=Math.min(Math.max(ST[Wd],nw),mw);ST[Hd]=Math.min(Math.max(ST[Hd],nh),mh);
    if(ST[X]===null){ST[X]=vw()-ST[Wd]-48;ST[Y]=Math.max(8,(vh()-ST[Hd])/2)}
    ST[X]=Math.min(Math.max(ST[X],4),vw()-ST[Wd]-4);ST[Y]=Math.max(4,Math.min(ST[Y],vh()-ST[Hd]-4));
    W.style.left=ST[X]+'px';W.style.top=ST[Y]+'px';W.style.width=ST[Wd]+'px';W.style.height=ST[Hd]+'px';
    W.style.setProperty('--k',Math.max(.8,Math.min(2.6,L?Math.min(ST[Wd]/480,ST[Hd]/300):Math.min(ST[Wd]/280,ST[Hd]/460))).toFixed(3))}

  /* Glisser (déplacer, redimensionner, languette) avec la souris, le doigt ou le stylet du tableau */
  function drag(el,move,end){el.addEventListener('pointerdown',function(e){if(e.button>0)return;if(e.target.closest&&e.target.closest('.sch button'))return;e.preventDefault();var x0=e.clientX,y0=e.clientY,mv=false;
    try{el.setPointerCapture(e.pointerId)}catch(x){}var s=move(null);
    function m(ev){var dx=ev.clientX-x0,dy=ev.clientY-y0;if(Math.abs(dx)+Math.abs(dy)>14)mv=true;if(mv)move(s,dx,dy)}
    function u(){if(mv)el._sudrag=Date.now();el.removeEventListener('pointermove',m);el.removeEventListener('pointerup',u);el.removeEventListener('pointercancel',u);sv();if(end)end(mv)}
    el.addEventListener('pointermove',m);el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u)})}

  /* Toucher la ligne de calcul : curseur avant ou après le caractère touché, dans le carré touché, ou au bout */
  function tapExpr(e,ex){if(!ROOT.length)return;if(JUST){JUST=false;RES=null}
    var t=e.target.closest('[data-r]');
    if(t&&t.hasAttribute('data-i')){var row=RM[+t.getAttribute('data-r')],i=+t.getAttribute('data-i');if(!row)return draw();
      if(t.classList.contains('scbx'))C={r:row,i:0};else{var rc=t.getBoundingClientRect();C={r:row,i:e.clientX<rc.left+rc.width/2?i:i+1}}return draw()}
    if(t){var rw=RM[+t.getAttribute('data-r')];if(rw){var f=t.firstElementChild;C={r:rw,i:(f&&e.clientX<f.getBoundingClientRect().left)?0:rw.length};return draw()}}
    var sp=ex.querySelector('[data-i]');C=(sp&&e.clientX<sp.getBoundingClientRect().left)?{r:ROOT,i:0}:{r:ROOT,i:ROOT.length};draw()}

  function build(){css();W=document.createElement('div');W.className='sucalc';W.setAttribute('data-noic','');W.setAttribute('role','dialog');W.setAttribute('aria-label',T('Calculatrice'));
    W.innerHTML="<div class='sch'><b>"+ic('calc')+T('Calculatrice')+"</b><button type='button' class='schb' title='"+T('Historique')+"' aria-label='"+T('Historique')+"'>"+ic('hist')+"</button><button type='button' class='scmn' title='"+T('Réduire')+"' aria-label='"+T('Réduire')+"'>"+ic('min')+"</button><button type='button' class='scx' title='"+T('Fermer')+"' aria-label='"+T('Fermer')+"'>"+ic('x')+"</button></div>"+
      "<div class='scd'><div class='scl'><button type='button' class='scar' data-k='lt' title='"+T('Curseur à gauche')+"' aria-label='"+T('Curseur à gauche')+"'>"+ic('lt')+"</button><div class='sce'></div><button type='button' class='scar' data-k='rt' title='"+T('Curseur à droite')+"' aria-label='"+T('Curseur à droite')+"'>"+ic('rt')+"</button></div>"+
      "<div class='scrr'><button type='button' class='scsd' title='"+T('Fraction ou décimal')+"' hidden>a/b ⇄ 0,5</button><div class='scr' aria-live='polite'>0</div></div></div>"+
      "<div class='sca'><button type='button' class='sccp'>"+ic('copy')+T('Copier')+"</button><button type='button' class='scins'>"+ic('ins')+T('Insérer')+"</button></div><div class='sctg'></div>"+
      "<div class='scbd' style='flex:1;display:flex;flex-direction:column;min-height:0'></div><div class='scz' title='"+T('Agrandir ou réduire')+"'>"+ic('grip')+"</div>";
    document.body.appendChild(W);
    /* Toucher la calculatrice ne vole pas la case en cours et ferme le clavier du téléphone */
    W.addEventListener('pointerdown',function(e){var a=document.activeElement;if(!(e.target.closest&&e.target.closest('.sch2')))e.preventDefault();if(a&&okField(a))try{a.blur()}catch(x){}});
    W.addEventListener('click',function(e){var ex=e.target.closest&&e.target.closest('.sce');if(ex)return tapExpr(e,ex);
      var b=e.target.closest&&e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-k'))return press(b.getAttribute('data-k'));
      if(b.hasAttribute('data-h')){var h=ST.hist[+b.getAttribute('data-h')];if(h){fromNum(h.r);JUST=false;RES=null;HV=false;draw()}return}
      if(b.classList.contains('scsd')){FR=!FR;return disp()}
      if(b.classList.contains('schb')){HV=!HV;return draw()}
      if(b.classList.contains('scmn'))return show(false);
      if(b.classList.contains('scx')){ROOT=[];C={r:ROOT,i:0};RES=null;JUST=false;HV=false;FR=false;return show(false)}
      if(b.classList.contains('sccp'))return copy();
      if(b.classList.contains('scins'))return insert()});
    /* Appui long sur C : tout effacer */
    var lt=null;W.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest("[data-k='cl']"))lt=setTimeout(function(){lt=null;press('ac')},550)});
    ['pointerup','pointercancel','pointerleave'].forEach(function(n){W.addEventListener(n,function(){if(lt){clearTimeout(lt);lt=null}})});
    drag(W.querySelector('.sch'),function(s,dx,dy){var k=ks();if(!s)return {x:ST[k[0]],y:ST[k[1]]};ST[k[0]]=s.x+dx;ST[k[1]]=s.y+dy;fit()});
    drag(W.querySelector('.scz'),function(s,dx,dy){var k=ks();if(!s)return {w:ST[k[2]],h:ST[k[3]]};ST[k[2]]=s.w+dx;ST[k[3]]=s.h+dy;fit()});
    fit();draw()}
  function buildFab(){css();FAB=document.createElement('button');FAB.type='button';FAB.className='sucfab';FAB.setAttribute('data-noic','');FAB.setAttribute('aria-label',T('Calculatrice'));FAB.title=T('Calculatrice');FAB.innerHTML=ic('calc');
    FAB.style.top=ST.fy+'%';document.body.appendChild(FAB);
    /* Ouverture au « clic » (souris, doigt, stylet, clavier), sauf juste après un vrai glissement : marche aussi sur les tableaux interactifs dont le navigateur gère mal les événements tactiles */
    FAB.addEventListener('click',function(){if(FAB._sudrag&&Date.now()-FAB._sudrag<600)return;show(!ST.open)});
    FAB.addEventListener('pointerdown',function(){var a=document.activeElement;if(a&&okField(a))try{a.blur()}catch(x){}});
    drag(FAB,function(s,dx,dy){if(!s)return {y:ST.fy};ST.fy=Math.min(90,Math.max(10,s.y+dy/vh()*100));FAB.style.top=ST.fy+'%'},null)}
  function show(on){ST.open=!!on;sv();if(on){if(!W)build();W.style.display='flex';fit();draw()}else if(W)W.style.display='none';if(FAB)FAB.classList.toggle('has',!!ROOT.length&&!ST.open)}

  /* Activée ? (option des outils de révision ; cachée sur l'écran d'activation et l'accueil de départ) */
  function on(){try{return !!(window.DB&&DB.opt&&DB.opt.calc)&&!!document.querySelector('#app')&&!document.querySelector('#app .gt,#app .wl')}catch(e){return false}}
  function sync(){var o=on();if(o&&!FAB)buildFab();if(FAB)FAB.style.display=o?'flex':'none';if(!o){if(W)W.style.display='none'}else if(ST.open)show(true);if(W&&ST.open&&o)tLbl()}
  window.SUCALC={sync:sync,open:function(){show(true)},calc:calc,toFrac:toFrac};
  addEventListener('resize',function(){if(W&&ST.open)fit()});
  /* Clavier de l'ordinateur, seulement quand aucune case n'est en cours de saisie */
  document.addEventListener('keydown',function(e){if(!W||!ST.open||W.style.display==='none'||e.ctrlKey||e.metaKey||e.altKey)return;var a=document.activeElement;
    if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable))return;
    var k=e.key,m={'ArrowLeft':'lt','ArrowRight':'rt','Home':'home','End':'end','Enter':'=','=':'=','Backspace':'cl','Delete':'del','Escape':'esc','.':'.',',':'.','x':'*','X':'*','*':'*','/':'/','+':'+','-':'-','%':'%','(':'(',')':')','^':'pw','²':'sq'};
    var v=/^\d$/.test(k)?k:m[k];if(!v)return;e.preventDefault();if(v==='esc')return show(false);press(v)});
  /* Après chaque affichage de l'appli */
  try{var pv=window.rvHook;window.rvHook=function(){try{if(pv)pv.apply(this,arguments)}finally{try{sync()}catch(e){}}}}catch(e){}
  try{window.TLL_EN=window.TLL_EN||{};var en={"Calculatrice":"Calculator","Historique":"History","Réduire":"Minimise","Fermer":"Close","Copier":"Copy","Insérer":"Insert","Effacer":"Clear",
    "Agrandir ou réduire":"Resize","Case choisie":"Selected box","Touche une case, puis « Insérer »":"Tap a box, then “Insert”","Aucun calcul pour l’instant.":"No calculations yet.",
    "Calcul impossible":"Cannot calculate","Curseur à gauche":"Cursor left","Curseur à droite":"Cursor right","Résultat inséré":"Result inserted","Résultat copié":"Result copied","Touche d’abord la case à remplir, puis « Insérer ».":"First tap the box to fill, then “Insert”.",
    "Racine carrée":"Square root","Au carré":"Squared","Puissance":"Power","Fraction":"Fraction","Fraction ou décimal":"Fraction or decimal","Montant":"Amount","Libellé":"Label"};
    for(var k2 in en)if(!TLL_EN[k2])TLL_EN[k2]=en[k2]}catch(e){}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync);else setTimeout(sync,0);
})();
