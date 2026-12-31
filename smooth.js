/* IYEERA smooth motion layer v1 — additive only.
   Fixes: Developer dashboard old-tile flash (pre-theme + reserved Monitor
   space before monitor.js runs), More/menu list floating animated design,
   smooth bottom-bar scroll hide/show, gentle view-change transition.
   Login/ID/password/data untouched. Rollback: remove loader in snow.js. */
(function(){
'use strict';
if(window.__iyeeraSmooth)return;window.__iyeeraSmooth=1;
var CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function sessRole(){try{var s=JSON.parse(localStorage.getItem('iyeera.sess')||'null');return s&&s.role?s.role:''}catch(e){return ''}}
if(sessRole()==='developer')document.body.classList.add('devPre');

var css=document.createElement('style');css.id='iyeera-smooth';
css.textContent=
/* --- Developer pre-theme: same neumorphic look BEFORE monitor.js adds
       .monTheme, so the old tab/tile design never flashes on load --- */
'body.devPre #view .tiles{gap:14px}'+
'body.devPre #view .tile,body.devPre #view .card{background:#f5f4f2;border:0;border-radius:24px;box-shadow:9px 9px 20px #d8d5d2,-9px -9px 20px #ffffff}'+
'body.devPre #view .tile{padding:16px;min-height:118px;justify-content:center}'+
'body.devPre #view .tile b{font-size:40px;font-weight:800;letter-spacing:-1.5px;font-variant-numeric:tabular-nums}'+
'body.devPre #view .tile span{font-size:12px;font-weight:700;color:#57534e}'+
'#monDash{animation:smFade .5s cubic-bezier(.22,1,.36,1) both}'+
'@keyframes smFade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'+

/* --- Bottom bar: buttery hide/show, GPU transform only --- */
'.tabs{transition:transform .48s cubic-bezier(.22,1,.36,1)!important;will-change:transform;transform:translate3d(0,0,0)}'+
'body.navhide .tabs{transform:translate3d(0,calc(100% + 14px),0)}'+
'.tabs button{transition:transform .3s cubic-bezier(.34,1.56,.64,1),background-color .25s ease,color .25s ease!important}'+
'.tabs button svg{transition:transform .35s cubic-bezier(.34,1.56,.64,1)}'+
'.tabs button:active svg{transform:scale(.86)}'+

/* --- More sheet + menu lists: floating animated cards, not plain list --- */
'#modal .scrim{-webkit-backdrop-filter:blur(7px) saturate(1.3);backdrop-filter:blur(7px) saturate(1.3)}'+
'#modal .modal{box-shadow:0 -14px 50px rgba(60,40,10,.28)}'+
'#modal .modal .stack{gap:10px!important}'+
'#modal .modal .stack .btn.line{position:relative;justify-content:flex-start;gap:13px;min-height:58px;padding:13px 42px 13px 14px;border:1px solid rgba(255,255,255,.75);border-radius:18px;background:linear-gradient(135deg,rgba(255,253,248,.96),rgba(255,244,226,.9));box-shadow:0 8px 22px rgba(120,72,10,.13),inset 0 1px 0 #fff;font-weight:650;animation:smFloatIn .55s cubic-bezier(.22,1,.36,1) both;transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s ease,background-color .25s ease}'+
'#modal .modal .stack .btn.line::after{content:"›";position:absolute;right:16px;top:50%;transform:translateY(-52%);font-size:24px;font-weight:400;color:#d97706;transition:transform .3s cubic-bezier(.34,1.56,.64,1)}'+
'#modal .modal .stack .btn.line svg{width:38px;height:38px;padding:9px;border-radius:13px;background:linear-gradient(145deg,#fff7ed,#ffedd5);color:#ea580c;box-shadow:inset 0 1px 0 #fff,0 4px 12px rgba(234,88,12,.16);flex:none}'+
'#modal .modal .stack .btn.line:nth-child(1){animation-delay:40ms}#modal .modal .stack .btn.line:nth-child(2){animation-delay:95ms}#modal .modal .stack .btn.line:nth-child(3){animation-delay:150ms}#modal .modal .stack .btn.line:nth-child(4){animation-delay:205ms}#modal .modal .stack .btn.line:nth-child(5){animation-delay:260ms}#modal .modal .stack .btn.line:nth-child(6){animation-delay:315ms}#modal .modal .stack .btn.line:nth-child(7){animation-delay:370ms}#modal .modal .stack .btn.line:nth-child(8){animation-delay:425ms}#modal .modal .stack .btn.line:nth-child(n+9){animation-delay:470ms}'+
'@keyframes smFloatIn{from{opacity:0;transform:translateY(20px) scale(.97)}to{opacity:1;transform:none}}'+
'@media(hover:hover){#modal .modal .stack .btn.line:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(120,72,10,.18),inset 0 1px 0 #fff}#modal .modal .stack .btn.line:hover::after{transform:translate(3px,-52%)}}'+
'#modal .modal .stack .btn.line:active{transform:scale(.975)}'+
/* account menu extra stagger */
'.acct.open .acctmenu button:nth-of-type(3){animation-delay:180ms}.acct.open .acctmenu button:nth-of-type(4){animation-delay:240ms}'+
/* gentle card/tile press everywhere, all logins */
'.card{transition:box-shadow .35s ease}'+
'@media(prefers-reduced-motion:reduce){#monDash,#modal .modal .stack .btn.line{animation:none}.tabs,.tabs button,.tabs button svg{transition:none!important}}';
document.head.appendChild(css);

/* Reserve Monitor space + pre-theme the moment Developer dashboard tiles
   appear, so nothing jumps when monitor.js fills live data. */
function reserve(){
  if(sessRole()!=='developer')return;
  document.body.classList.add('devPre');
  var view=document.getElementById('view');if(!view)return;
  var tiles=view.querySelector('.tiles');if(!tiles)return;
  var onDash=false;try{onDash=typeof UI!=='undefined'&&UI.view==='dashboard'}catch(e){}
  if(!onDash)return;
  if(!document.getElementById('monDash')){
    var sec=document.createElement('section');sec.id='monDash';
    sec.innerHTML='<div class="monDashHead"><h3>Monitor</h3><p>Live server usage · Developer only</p></div><div class="monGrid" id="monGrid"><div class="monTile wide"><div class="monLab"><span>Loading live data…</span></div></div></div>';
    tiles.parentNode.insertBefore(sec,tiles.nextSibling);
  }
}

/* Smooth view-change transition: only when the selected tab actually
   changes, never on background data re-renders. */
var lastNav='';
function navKey(){
  var a=document.querySelector('.tabs button[aria-current="page"],.side button[aria-current="page"]');
  return a?(a.getAttribute('data-v')||a.textContent.trim()):'';
}
function onAppChange(){
  reserve();
  var k=navKey();if(!k||k===lastNav)return;
  var first=!lastNav;lastNav=k;
  if(first||CALM)return;
  var view=document.getElementById('view');if(!view||!view.animate)return;
  view.animate(
    [{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
    {duration:420,easing:'cubic-bezier(.22,1,.36,1)'});
}
var app=document.getElementById('app');
if(app&&window.MutationObserver){
  new MutationObserver(function(){requestAnimationFrame(onAppChange)})
    .observe(app,{childList:true});
}
reserve();setTimeout(reserve,300);setTimeout(reserve,900);

/* Bottom-bar hide/show with hysteresis: accumulate scroll distance so
   small iPhone jitter never flips it; runs after the app's own handler
   and sets the final, smoothed state. */
var lastY=window.scrollY||0,acc=0,ticking=false;
function onScroll(){
  ticking=false;
  var y=window.scrollY||0,dy=y-lastY;lastY=y;
  if(y<70){acc=0;document.body.classList.remove('navhide');return}
  if((dy>0&&acc<0)||(dy<0&&acc>0))acc=0;
  acc+=dy;
  if(acc>46){document.body.classList.add('navhide');acc=0}
  else if(acc<-26){document.body.classList.remove('navhide');acc=0}
}
window.addEventListener('scroll',function(){
  if(!ticking){ticking=true;requestAnimationFrame(onScroll)}
},{passive:true});
})();
