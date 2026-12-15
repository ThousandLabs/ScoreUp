/* =====================================================================
   ScoreUp — calculatrice flottante (option « Calculatrice » dans Réglages › Outils de révision).
   • Une languette sur le bord droit de l'écran ouvre la fenêtre ; on peut faire glisser la languette
     vers le haut ou le bas.
   • La fenêtre se déplace par sa barre de titre et se redimensionne librement par le coin en bas à
     droite (taille libre, entre un minimum et la taille de l'écran) ; les touches et le texte suivent.
   • « Réduire » range la fenêtre dans la languette sans perdre le calcul en cours.
   • « Insérer » écrit le résultat dans la dernière case touchée (tableau, montant, réponse) sans
     ouvrir le clavier du téléphone ; « Copier » le met dans le presse-papiers.
   • Calcul sûr (pas d'eval) : + − × ÷, parenthèses, virgule, pourcentage (200 + 10 % = 220).
   • Historique des 10 derniers résultats ; position, taille et historique gardés sur l'appareil.
   • Curseur : toucher la ligne de calcul place le curseur à cet endroit (flèches pour l'ajuster) ; les
     touches écrivent et effacent au curseur. Un opérateur seul à la fin est ignoré (3 × 3 + = 9).
   • Sur ordinateur : chiffres, opérateurs, flèches, Entrée, Retour arrière, Suppr et Échap au clavier, quand aucune
     case n'est en cours de saisie.
   ===================================================================== */
(function(){
  var K='su_calc',ST={x:null,y:null,w:280,h:420,open:false,fy:55,hist:[]};
  try{var s=JSON.parse(localStorage.getItem(K)||'null');if(s&&typeof s==='object')for(var k in ST)if(s[k]!==undefined)ST[k]=s[k]}catch(e){}
  if(!Array.isArray(ST.hist))ST.hist=[];
  function sv(){try{localStorage.setItem(K,JSON.stringify(ST))}catch(e){}}
  var EXP='',CUR=0,RES=null,ERR=false,JUST=false,TGT=null,W=null,FAB=null;
  function T(s){try{return (window.TLL&&TLL.lang()==='en'&&TLL.tr)?TLL.tr(s):s}catch(e){return s}}

  /* ---------- Icônes au trait ---------- */
  var I={
    calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h4"/>',
    min:'<path d="M5 12h14"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
    hist:'<path d="M3 12a9 9 0 1 0 9-9 9.8 9.8 0 0 0-6.7 2.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    ins:'<path d="M9 10 4 15l5 5"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>',
    back:'<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><path d="m18 9-6 6M12 9l6 6"/>',
    lt:'<path d="m15 18-6-6 6-6"/>',rt:'<path d="m9 18 6-6-6-6"/>',
    grip:'<path d="M21 15 15 21M21 9 9 21"/>'};
  function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>'}

  /* ---------- Calcul (analyseur sans eval) ---------- */
  function toks(s){var t=[],i=0,m;s=s.replace(/\s| | /g,'');
    while(i<s.length){var c=s[i];
      if((m=/^(\d+(?:[.,]\d*)?|[.,]\d+)/.exec(s.slice(i)))){t.push({n:parseFloat(m[1].replace(',','.'))});i+=m[1].length;continue}
      if('+-−'.indexOf(c)>=0){t.push(c==='+'?'+':'-');i++;continue}
      if('*×x'.indexOf(c)>=0){t.push('*');i++;continue}
      if('/÷:'.indexOf(c)>=0){t.push('/');i++;continue}
      if('()%'.indexOf(c)>=0){t.push(c);i++;continue}
      throw 0}
    return t}
  function calc(s){s=String(s).replace(/[\s\u00a0\u202f]+$/,'').replace(/[+\-−*×\/÷:(]+$/,'');var t=toks(s),p=0;
    function pk(){return t[p]}
    function prim(){var x=t[p++];
      if(x==='-')return {v:-prim().v};if(x==='+')return prim();
      if(x==='('){var r=add();if(t[p]===')')p++;return post({v:r})}
      if(x&&typeof x==='object')return post({v:x.n});throw 0}
    function post(o){while(pk()==='%'){p++;o={v:o.v/100,pc:true}}return o}
    function mul(){var a=prim();while(pk()==='*'||pk()==='/'){var op=t[p++],b=prim();a={v:op==='*'?a.v*b.v:a.v/b.v}}return a}
    function add(){var a=mul().v;while(pk()==='+'||pk()==='-'){var op=t[p++],b=mul(),v=b.pc?a*b.v:b.v;a=op==='+'?a+v:a-v}return a}
    if(!t.length)throw 0;var r=add();while(t[p]===')')p++;if(p<t.length||!isFinite(r))throw 0;
    return Math.round(r*1e10)/1e10}
  /* Affichage : 1 250 000,5 */
  function fmt(n){if(n==null)return '';var neg=n<0,a=Math.abs(n),s=(Math.abs(a)>=1e15||(a!==0&&a<1e-9))?a.toExponential(6):String(a);
    if(s.indexOf('e')<0){var p=s.split('.');s=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(p[1]?','+p[1]:'')}
    return (neg?'−':'')+s}
  /* Valeur à insérer dans une case : sans espaces, virgule décimale */
  function raw(n){return String(n).replace('.',',').replace('-','-')}
  function pretty(e){return e.replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−').replace(/\./g,',')}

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
  function tLbl(){var b=W&&W.querySelector('.scins'),l=W&&W.querySelector('.sctg');if(!b)return;var e=tgt();b.disabled=!e;
    if(l)l.textContent=e?T('Case choisie')+(TGT.ph?' : '+T(TGT.ph):''):T('Touche une case, puis « Insérer »')}

  /* ---------- Fenêtre ---------- */
  var KEYS=[['C','cl','fn'],['(','(','fn'],[')',')','fn'],['÷','/','op'],
            ['7','7'],['8','8'],['9','9'],['×','*','op'],
            ['4','4'],['5','5'],['6','6'],['−','-','op'],
            ['1','1'],['2','2'],['3','3'],['+','+','op'],
            ['%','%','fn'],['0','0'],[',',',' ],['=','=','eq']];
  function css(){if(document.getElementById('sucalc-css'))return;var st=document.createElement('style');st.id='sucalc-css';st.textContent=
   '.sucalc,.sucfab{font-family:inherit;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}'+
   '.sucfab{position:fixed;right:0;z-index:96;width:40px;height:48px;border:1px solid var(--bd,#d3d9e2);border-right:0;border-radius:14px 0 0 14px;background:var(--ac,#2447c9);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.18);padding:0;cursor:pointer;transform:translateY(-50%)}'+
   '.sucfab svg,.sucalc svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
   '.sucfab.has::after{content:"";position:absolute;top:7px;left:7px;width:7px;height:7px;border-radius:50%;background:#fff}'+
   '.sucalc{--k:1;position:fixed;z-index:97;display:flex;flex-direction:column;background:var(--cd,#fff);color:var(--tx,#14181f);border:1px solid var(--bd,#d3d9e2);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);overflow:hidden;min-width:220px;min-height:300px}'+
   '.sucalc .sch{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 12px;background:var(--ac,#2447c9);color:#fff;cursor:move;flex:none}'+
   '.sucalc .sch b{flex:1;font-size:14px;display:flex;align-items:center;gap:6px}.sucalc .sch b svg{width:18px;height:18px}'+
   '.sucalc .sch button{background:transparent;border:0;color:#fff;width:34px;height:34px;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}'+
   '.sucalc .sch button:active,.sucalc .sch button.on{background:rgba(255,255,255,.2)}'+
   '.sucalc .scd{padding:calc(6px*var(--k)) 12px calc(4px*var(--k));text-align:right;flex:none;min-width:0}'+'.sucalc .scl{display:flex;align-items:center;gap:4px}.sucalc .scl .sce{flex:1;min-width:0}'+'.sucalc .scar{flex:none;width:calc(30px*var(--k));height:calc(30px*var(--k));border:1px solid var(--bd,#d3d9e2);border-radius:8px;background:var(--bg,#f1f3f6);color:var(--tx,#14181f);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}.sucalc .scar svg{width:calc(16px*var(--k));height:calc(16px*var(--k))}.sucalc .scar[hidden]{display:none}'+'.sucalc .sce span{display:inline-block;padding:2px 0;cursor:text}.sucalc .sce .scc{display:inline-block;width:2px;height:1.15em;margin:0 -1px;vertical-align:middle;background:var(--ac,#2447c9);animation:scblink 1s steps(1) infinite}'+'@keyframes scblink{50%{opacity:0}}'+
   '.sucalc .sce{font-size:calc(19px*var(--k));color:var(--tx,#14181f);min-height:1.5em;overflow-x:auto;white-space:nowrap;scrollbar-width:none;touch-action:pan-x;text-align:right}.sucalc .sce.dn{color:var(--mu,#5d6675);font-size:calc(15px*var(--k))}'+
   '.sucalc .scr{font-size:calc(30px*var(--k));font-weight:700;min-height:1.25em;overflow-x:auto;white-space:nowrap;scrollbar-width:none;font-variant-numeric:tabular-nums}'+
   '.sucalc .scr.err{color:var(--ko,#b42318);font-size:calc(18px*var(--k))}'+
   '.sucalc .sca{display:flex;gap:6px;padding:0 8px 6px;flex:none}.sucalc .sca button{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;min-height:calc(34px*var(--k));border-radius:10px;border:1px solid var(--bd,#d3d9e2);background:var(--bg,#f1f3f6);color:var(--tx,#14181f);font:inherit;font-size:calc(13px*var(--k));font-weight:600;cursor:pointer;padding:0 6px}'+
   '.sucalc .sca button svg{width:calc(16px*var(--k));height:calc(16px*var(--k))}.sucalc .sca .scins{background:var(--ok,#17794a);border-color:var(--ok,#17794a);color:#fff}.sucalc .sca button:disabled{opacity:.45;cursor:default}'+
   '.sucalc .sctg{font-size:calc(11.5px*var(--k));color:var(--mu,#5d6675);padding:0 12px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none}'+
   '.sucalc .sck{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:6px;padding:0 8px 8px;min-height:0}'+
   '.sucalc .sck button{border:0;border-radius:12px;background:var(--bg,#f1f3f6);color:var(--tx,#14181f);font:inherit;font-size:calc(20px*var(--k));font-weight:600;cursor:pointer;min-height:0;padding:0;display:flex;align-items:center;justify-content:center}'+
   '.sucalc .sck button:active{filter:brightness(.88)}.sucalc .sck .op{color:var(--ac,#2447c9);font-size:calc(23px*var(--k))}.sucalc .sck .fn{color:var(--mu,#5d6675)}'+
   '.sucalc .sck .eq{background:var(--ac,#2447c9);color:#fff}.sucalc .sck .bk svg{width:calc(22px*var(--k));height:calc(22px*var(--k))}'+
   '.sucalc .sch2{flex:1;overflow:auto;padding:0 8px 8px;min-height:0}.sucalc .sch2 button{display:block;width:100%;text-align:right;border:0;border-bottom:1px solid var(--bd,#d3d9e2);background:transparent;color:var(--tx,#14181f);font:inherit;padding:8px 6px;cursor:pointer}'+
   '.sucalc .sch2 small{display:block;color:var(--mu,#5d6675);font-size:calc(12px*var(--k))}.sucalc .sch2 b{font-size:calc(17px*var(--k))}.sucalc .sch2 p{color:var(--mu,#5d6675);text-align:center;font-size:13px}'+
   '.sucalc .scz{position:absolute;right:0;bottom:0;width:30px;height:30px;cursor:nwse-resize;color:var(--mu,#5d6675);display:flex;align-items:flex-end;justify-content:flex-end;padding:3px}.sucalc .scz svg{width:18px;height:18px}'+
   '.sucflash{outline:3px solid var(--ok,#17794a)!important;outline-offset:1px;transition:outline-color .6s}'+
   '@media print{.sucalc,.sucfab{display:none!important}}';
   document.head.appendChild(st)}

  var HV=false;
  function body(){if(HV){var h=ST.hist.length?ST.hist.map(function(x,i){return "<button type='button' data-h='"+i+"'><small>"+esc(pretty(x.e))+" =</small><b>"+esc(fmt(x.r))+"</b></button>"}).join(''):"<p>"+T('Aucun calcul pour l’instant.')+"</p>";
      return "<div class='sch2'>"+h+"</div>"}
    return "<div class='sck'>"+KEYS.map(function(k){var v=k[1];if(k[0]==='C')return "<button type='button' class='fn' data-k='cl' aria-label='"+T('Effacer')+"'>"+(EXP&&!JUST?ic('back'):'C')+"</button>";
      return "<button type='button' class='"+(k[2]||'')+"' data-k='"+v+"'>"+k[0]+"</button>"}).join('')+"</div>"}
  function esc(s){return String(s).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]})}
  function draw(){if(!W)return;W.querySelector('.scbd').innerHTML=body();W.querySelector('.schb').classList.toggle('on',HV);
    var cl=W.querySelector("[data-k='cl']");if(cl){cl.className=(EXP&&!JUST)?'fn bk':'fn'}disp()}
  function disp(){if(!W)return;var e=W.querySelector('.sce'),r=W.querySelector('.scr');
    if(CUR>EXP.length)CUR=EXP.length;if(CUR<0)CUR=0;var pe=pretty(EXP),hc='';
    for(var i=0;i<=pe.length;i++){if(!JUST&&i===CUR)hc+="<i class='scc'></i>";if(i<pe.length)hc+="<span data-i='"+i+"'>"+esc(pe[i])+"</span>"}
    e.innerHTML=JUST?esc(pe)+' =':hc;e.classList.toggle('dn',JUST);
    W.querySelectorAll('.scar').forEach(function(b){b.hidden=JUST||!EXP});
    var v=null;if(!JUST&&EXP){try{v=calc(EXP)}catch(x){v=null}}
    if(ERR){r.textContent=T('Calcul impossible');r.className='scr err'}else{r.className='scr';r.textContent=JUST?fmt(RES):(v!==null&&/[+\-*\/%()]/.test(EXP.replace(/^-/,''))?fmt(v):(EXP?pretty(EXP):'0'))}
    var cc=e.querySelector('.scc');if(cc&&cc.scrollIntoView&&CUR<EXP.length){var er=e.getBoundingClientRect(),xr=cc.getBoundingClientRect();if(xr.left<er.left+8||xr.right>er.right-8)e.scrollLeft+=xr.left-er.left-er.width/2}else e.scrollLeft=e.scrollWidth;r.scrollLeft=r.scrollWidth;
    var cur=cv();W.querySelector('.sccp').disabled=W.querySelector('.scins').disabled=cur===null;if(cur!==null)tLbl();
    if(FAB)FAB.classList.toggle('has',!!EXP&&!ST.open)}
  /* Valeur actuelle à copier / insérer : le résultat, sinon le calcul en cours s'il est complet */
  function cv(){if(JUST&&RES!==null)return RES;if(!EXP)return null;try{return calc(EXP)}catch(x){return null}}

  /* Les touches écrivent à l'endroit du curseur (CUR) */
  function bef(){return EXP.slice(0,CUR)}function aft(){return EXP.slice(CUR)}
  function put(t){EXP=bef()+t+aft();CUR+=t.length}
  function press(k){ERR=false;
    if(k==='lt'){if(CUR>0)CUR--;return draw()}
    if(k==='rt'){if(CUR<EXP.length)CUR++;return draw()}
    if(k==='home'){CUR=0;return draw()}if(k==='end'){CUR=EXP.length;return draw()}
    if(k==='cl'){if(JUST||!EXP){EXP='';CUR=0;RES=null;JUST=false}else if(CUR>0){EXP=EXP.slice(0,CUR-1)+aft();CUR--}return draw()}
    if(k==='del'){if(!JUST&&CUR<EXP.length)EXP=bef()+EXP.slice(CUR+1);return draw()}
    if(k==='ac'){EXP='';CUR=0;RES=null;JUST=false;return draw()}
    if(k==='='){if(!EXP)return;try{var r=calc(EXP);RES=r;JUST=true;var ce=EXP.replace(/[+\-*\/(]+$/,'');ST.hist.unshift({e:ce,r:r});ST.hist=ST.hist.slice(0,10);sv()}catch(x){ERR=true}return draw()}
    if(JUST){JUST=false;EXP=('+-*/%'.indexOf(k)>=0)?String(RES):'';CUR=EXP.length}
    var b=bef(),last=b.slice(-1),nx=aft().charAt(0);
    if(EXP.length>80&&k!=='=')return;
    if('+-*/'.indexOf(k)>=0){
      if(!b&&k!=='-'){if(!EXP)put('0');else return draw()}
      else if('+-*/'.indexOf(last)>=0&&!(k==='-'&&'*/'.indexOf(last)>=0)){EXP=EXP.slice(0,CUR-1)+aft();CUR--}
      if('+-*/'.indexOf(nx)>=0)EXP=bef()+EXP.slice(CUR+1);
      put(k);return draw()}
    if(k===','){var l=(b.match(/[\d.]*$/)||[''])[0],r2=(aft().match(/^[\d.]*/)||[''])[0];if((l+r2).indexOf('.')>=0)return;put(/\d$/.test(b)?'.':'0.');return draw()}
    if(k==='%'){if(!/[\d)]$/.test(b))return;put('%');return draw()}
    if(k==='('){put((/[\d)%]$/.test(b)?'*':'')+'(');return draw()}
    if(k===')'){if(!/[\d)%]$/.test(b))return;put(')');return draw()}
    if(/^\d$/.test(k)){put((/[)%]$/.test(b)?'*':'')+k);return draw()}}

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

  /* Taille et position bornées à l'écran */
  function vw(){return window.innerWidth||document.documentElement.clientWidth}function vh(){return window.innerHeight||document.documentElement.clientHeight}
  function fit(){if(!W)return;var mw=Math.max(220,vw()-8),mh=Math.max(300,vh()-8);
    ST.w=Math.min(Math.max(ST.w,220),mw);ST.h=Math.min(Math.max(ST.h,300),mh);
    if(ST.x===null){ST.x=vw()-ST.w-48;ST.y=Math.max(8,(vh()-ST.h)/2)}
    ST.x=Math.min(Math.max(ST.x,4),vw()-ST.w-4);ST.y=Math.min(Math.max(ST.y,4),vh()-ST.h-4);
    W.style.left=ST.x+'px';W.style.top=ST.y+'px';W.style.width=ST.w+'px';W.style.height=ST.h+'px';
    W.style.setProperty('--k',Math.max(.8,Math.min(2.6,Math.min(ST.w/280,ST.h/420))).toFixed(3))}

  /* Glisser (déplacer, redimensionner, languette) avec la souris, le doigt ou le stylet du tableau */
  function drag(el,move,end){el.addEventListener('pointerdown',function(e){if(e.button>0)return;if(e.target.closest&&e.target.closest('.sch button'))return;e.preventDefault();var x0=e.clientX,y0=e.clientY,mv=false;
    try{el.setPointerCapture(e.pointerId)}catch(x){}var s=move(null);
    function m(ev){var dx=ev.clientX-x0,dy=ev.clientY-y0;if(Math.abs(dx)+Math.abs(dy)>4)mv=true;if(mv)move(s,dx,dy)}
    function u(){el.removeEventListener('pointermove',m);el.removeEventListener('pointerup',u);el.removeEventListener('pointercancel',u);sv();if(end)end(mv)}
    el.addEventListener('pointermove',m);el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u)})}

  function build(){css();W=document.createElement('div');W.className='sucalc';W.setAttribute('data-noic','');W.setAttribute('role','dialog');W.setAttribute('aria-label',T('Calculatrice'));
    W.innerHTML="<div class='sch'><b>"+ic('calc')+T('Calculatrice')+"</b><button type='button' class='schb' title='"+T('Historique')+"' aria-label='"+T('Historique')+"'>"+ic('hist')+"</button><button type='button' class='scmn' title='"+T('Réduire')+"' aria-label='"+T('Réduire')+"'>"+ic('min')+"</button><button type='button' class='scx' title='"+T('Fermer')+"' aria-label='"+T('Fermer')+"'>"+ic('x')+"</button></div>"+
      "<div class='scd'><div class='scl'><button type='button' class='scar' data-k='lt' title='"+T('Curseur à gauche')+"' aria-label='"+T('Curseur à gauche')+"'>"+ic('lt')+"</button><div class='sce'></div><button type='button' class='scar' data-k='rt' title='"+T('Curseur à droite')+"' aria-label='"+T('Curseur à droite')+"'>"+ic('rt')+"</button></div><div class='scr' aria-live='polite'>0</div></div>"+
      "<div class='sca'><button type='button' class='sccp'>"+ic('copy')+T('Copier')+"</button><button type='button' class='scins'>"+ic('ins')+T('Insérer')+"</button></div><div class='sctg'></div>"+
      "<div class='scbd' style='flex:1;display:flex;flex-direction:column;min-height:0'></div><div class='scz' title='"+T('Agrandir ou réduire')+"'>"+ic('grip')+"</div>";
    document.body.appendChild(W);
    /* Toucher la calculatrice ne vole pas la case en cours et ferme le clavier du téléphone */
    W.addEventListener('pointerdown',function(e){var a=document.activeElement;if(!(e.target.closest&&e.target.closest('.sch2')))e.preventDefault();if(a&&okField(a))try{a.blur()}catch(x){}});
    W.addEventListener('click',function(e){var ex=e.target.closest&&e.target.closest('.sce');if(ex){if(!EXP)return;if(JUST){JUST=false;RES=null}var sp=e.target.closest('span[data-i]');if(sp){var rc=sp.getBoundingClientRect(),i=+sp.getAttribute('data-i');CUR=e.clientX<rc.left+rc.width/2?i:i+1}else{var ss=ex.querySelectorAll('span[data-i]'),f=ss[0];CUR=(f&&e.clientX<f.getBoundingClientRect().left)?0:EXP.length}return draw()}
      var b=e.target.closest&&e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-k'))return press(b.getAttribute('data-k'));
      if(b.hasAttribute('data-h')){var h=ST.hist[+b.getAttribute('data-h')];if(h){EXP=String(h.r);CUR=EXP.length;JUST=false;RES=null;HV=false;draw()}return}
      if(b.classList.contains('schb')){HV=!HV;return draw()}
      if(b.classList.contains('scmn'))return show(false);
      if(b.classList.contains('scx')){EXP='';CUR=0;RES=null;JUST=false;HV=false;return show(false)}
      if(b.classList.contains('sccp'))return copy();
      if(b.classList.contains('scins'))return insert()});
    /* Appui long sur C : tout effacer */
    var lt=null;W.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest("[data-k='cl']"))lt=setTimeout(function(){lt=null;press('ac')},550)});
    ['pointerup','pointercancel','pointerleave'].forEach(function(n){W.addEventListener(n,function(){if(lt){clearTimeout(lt);lt=null}})});
    drag(W.querySelector('.sch'),function(s,dx,dy){if(!s)return {x:ST.x,y:ST.y};ST.x=s.x+dx;ST.y=s.y+dy;fit()});
    drag(W.querySelector('.scz'),function(s,dx,dy){if(!s)return {w:ST.w,h:ST.h};ST.w=s.w+dx;ST.h=s.h+dy;fit()});
    fit();draw()}
  function buildFab(){css();FAB=document.createElement('button');FAB.type='button';FAB.className='sucfab';FAB.setAttribute('data-noic','');FAB.setAttribute('aria-label',T('Calculatrice'));FAB.title=T('Calculatrice');FAB.innerHTML=ic('calc');
    FAB.style.top=ST.fy+'%';document.body.appendChild(FAB);
    FAB.addEventListener('click',function(e){if(e.detail===0)show(!ST.open)});
    FAB.addEventListener('pointerdown',function(){var a=document.activeElement;if(a&&okField(a))try{a.blur()}catch(x){}});
    drag(FAB,function(s,dx,dy){if(!s)return {y:ST.fy};ST.fy=Math.min(90,Math.max(10,s.y+dy/vh()*100));FAB.style.top=ST.fy+'%'},function(mv){if(!mv)show(!ST.open)})}
  function show(on){ST.open=!!on;sv();if(on){if(!W)build();W.style.display='flex';fit();draw();tLbl()}else if(W)W.style.display='none';if(FAB)FAB.classList.toggle('has',!!EXP&&!ST.open)}

  /* Activée ? (option des outils de révision ; cachée sur l'écran d'activation et l'accueil de départ) */
  function on(){try{return !!(window.DB&&DB.opt&&DB.opt.calc)&&!!document.querySelector('#app')&&!document.querySelector('#app .gt,#app .wl')}catch(e){return false}}
  function sync(){var o=on();if(o&&!FAB)buildFab();if(FAB)FAB.style.display=o?'flex':'none';if(!o){if(W)W.style.display='none'}else if(ST.open)show(true);if(W&&ST.open&&o)tLbl()}
  window.SUCALC={sync:sync,open:function(){show(true)},calc:calc};
  addEventListener('resize',function(){if(W&&ST.open)fit()});
  /* Clavier de l'ordinateur, seulement quand aucune case n'est en cours de saisie */
  document.addEventListener('keydown',function(e){if(!W||!ST.open||W.style.display==='none'||e.ctrlKey||e.metaKey||e.altKey)return;var a=document.activeElement;
    if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable))return;
    var k=e.key,m={'ArrowLeft':'lt','ArrowRight':'rt','Home':'home','End':'end','Enter':'=','=':'=','Backspace':'cl','Delete':'del','Escape':'esc','.':',',',':',','x':'*','X':'*','*':'*','/':'/','+':'+','-':'-','%':'%','(':'(',')':')'};
    var v=/^\d$/.test(k)?k:m[k];if(!v)return;e.preventDefault();if(v==='esc')return show(false);press(v)});
  /* Après chaque affichage de l'appli */
  try{var pv=window.rvHook;window.rvHook=function(){try{if(pv)pv.apply(this,arguments)}finally{try{sync()}catch(e){}}}}catch(e){}
  try{window.TLL_EN=window.TLL_EN||{};var en={"Calculatrice":"Calculator","Historique":"History","Réduire":"Minimise","Fermer":"Close","Copier":"Copy","Insérer":"Insert","Effacer":"Clear",
    "Agrandir ou réduire":"Resize","Case choisie":"Selected box","Touche une case, puis « Insérer »":"Tap a box, then “Insert”","Aucun calcul pour l’instant.":"No calculations yet.",
    "Calcul impossible":"Cannot calculate","Curseur à gauche":"Cursor left","Curseur à droite":"Cursor right","Résultat inséré":"Result inserted","Résultat copié":"Result copied","Touche d’abord la case à remplir, puis « Insérer ».":"First tap the box to fill, then “Insert”.","Montant":"Amount","Libellé":"Label"};
    for(var k2 in en)if(!TLL_EN[k2])TLL_EN[k2]=en[k2]}catch(e){}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync);else setTimeout(sync,0);
})();
