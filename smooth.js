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

/* --- Bottom bar v2: premium dock, no cheap orange block/glow.
       Soft glass, one integrated bar, gentle active pill, buttery
       hide/show (GPU transform+opacity only). --- */
'@media(max-width:820px){'+
'.tabs{left:12px!important;right:12px!important;bottom:calc(10px + env(safe-area-inset-bottom,0px))!important;border:1px solid rgba(255,255,255,.72)!important;border-radius:24px;background:rgba(255,253,248,.84)!important;-webkit-backdrop-filter:blur(20px) saturate(1.45);backdrop-filter:blur(20px) saturate(1.45);box-shadow:0 14px 34px rgba(92,54,4,.16),0 3px 10px rgba(92,54,4,.08),inset 0 1px 0 rgba(255,255,255,.9);padding:6px!important;gap:2px;transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .35s ease!important;will-change:transform,opacity;transform:translate3d(0,0,0)}'+
'body.navhide .tabs{transform:translate3d(0,calc(100% + 28px),0);opacity:0;pointer-events:none}'+
'.tabs button{border-radius:17px!important;min-height:52px;padding:6px 2px!important;color:#8a7a63!important;background:transparent!important;box-shadow:none!important;animation:none!important;transition:transform .32s cubic-bezier(.34,1.4,.64,1),background-color .28s ease,color .28s ease!important}'+
'.tabs button svg{width:21px;height:21px;transition:transform .35s cubic-bezier(.34,1.4,.64,1)}'+
'.tabs button[aria-current="page"]{color:#9a4a08!important;background:linear-gradient(145deg,rgba(255,237,213,.95),rgba(255,247,237,.85))!important;box-shadow:inset 0 1px 0 #fff,0 4px 12px rgba(217,119,6,.12)!important;font-weight:700}'+
'.tabs button.abt,.tabs button.abt[aria-current="page"]{animation:none!important;box-shadow:none!important}'+
'.tabs button.abt:not([aria-current="page"]){color:#8a7a63!important;background:transparent!important;font-weight:500}'+
'.tabs button.abt svg{color:#d97706}'+
'.tabs button:active{transform:scale(.94)}'+
'.tabs button:active svg{transform:scale(.88)}'+
'#view{padding-bottom:104px}'+
'}'+
'@media(min-width:821px){.tabs{transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .35s ease!important;will-change:transform,opacity;transform:translate3d(0,0,0)}body.navhide .tabs{transform:translate3d(0,calc(100% + 28px),0);opacity:0;pointer-events:none}}'+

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
/* Stable svh: Safari bar shrink must not resize login mid-scroll. */
'body{min-height:100svh!important}.login{min-height:calc(100svh - 40px - env(safe-area-inset-top,0px))!important}'+
'.modal{max-height:calc(100svh - 32px)!important}.side{max-height:calc(100svh - 84px - env(safe-area-inset-top,0px))!important}'+
'#bgfx{height:100lvh!important}'+
/* Sliding seg-tab pill: glides and settles on selected button. */
'.seg{position:relative!important}.seg button{position:relative;z-index:1}'+
'.seg .segPill{position:absolute;top:3px;left:0;height:calc(100% - 6px);border-radius:9px;background:var(--surface,#fff);box-shadow:0 1px 3px rgba(60,40,10,.15);pointer-events:none;will-change:transform,width;transition:transform .42s cubic-bezier(.3,1.25,.4,1),width .42s cubic-bezier(.3,1.25,.4,1)}'+
'.seg.segPillOn button[aria-pressed="true"]{background:transparent!important;box-shadow:none!important}'+
'@media(prefers-reduced-motion:reduce){#monDash,#modal .modal .stack .btn.line{animation:none}.tabs,.tabs button,.tabs button svg,.seg .segPill{transition:none!important}}';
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

/* Sliding seg-tab pill. App re-renders on tap, so remember the pill's
   last position per tab-group and glide from there to the new button:
   natural move + settle, no mid-way jump. */
var segLast={},segScanQueued=false;
function segKey(seg){return Array.prototype.map.call(seg.querySelectorAll('button'),function(b){return b.textContent.trim()}).join('|')}
function placePill(seg,animate){
  var btn=seg.querySelector('button[aria-pressed="true"]');if(!btn)return;
  var pill=seg.querySelector('.segPill');
  if(!pill){pill=document.createElement('span');pill.className='segPill';pill.setAttribute('aria-hidden','true');seg.insertBefore(pill,seg.firstChild);seg.classList.add('segPillOn')}
  var x=btn.offsetLeft,w=btn.offsetWidth,key=segKey(seg),prev=segLast[key];
  if(animate&&prev&&(prev.x!==x||prev.w!==w)&&!CALM){
    pill.style.transition='none';
    pill.style.width=prev.w+'px';pill.style.transform='translate3d('+prev.x+'px,0,0)';
    void pill.offsetWidth;
    pill.style.transition='';
  }else if(!animate||CALM){pill.style.transition='none'}
  pill.style.width=w+'px';pill.style.transform='translate3d('+x+'px,0,0)';
  if(!animate||CALM)requestAnimationFrame(function(){pill.style.transition=''});
  segLast[key]={x:x,w:w};
}
function scanSegs(animate){
  segScanQueued=false;
  Array.prototype.forEach.call(document.querySelectorAll('.seg'),function(seg){placePill(seg,animate)});
}
function queueSegs(animate){
  if(segScanQueued)return;segScanQueued=true;
  requestAnimationFrame(function(){scanSegs(animate)});
}
scanSegs(false);
document.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('.seg button'))queueSegs(true);
},true);
if(window.MutationObserver){
  new MutationObserver(function(){queueSegs(true)})
    .observe(document.body,{childList:true,subtree:true});
}
var segRz=0;window.addEventListener('resize',function(){
  clearTimeout(segRz);segRz=setTimeout(function(){scanSegs(false)},120);
},{passive:true});
})();
