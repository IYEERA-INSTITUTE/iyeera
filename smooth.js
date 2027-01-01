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

/* --- Bottom bar v3: premium dock, About us orange glow restored (Boss).
       Soft glass, one integrated bar, gentle active pill, buttery
       hide/show (GPU transform+opacity only). --- */
'@media(max-width:820px){'+
'.tabs{left:12px!important;right:12px!important;bottom:calc(10px + env(safe-area-inset-bottom,0px))!important;border:1px solid rgba(255,255,255,.72)!important;border-radius:24px;background:rgba(255,253,248,.84)!important;-webkit-backdrop-filter:blur(20px) saturate(1.45);backdrop-filter:blur(20px) saturate(1.45);box-shadow:0 14px 34px rgba(92,54,4,.16),0 3px 10px rgba(92,54,4,.08),inset 0 1px 0 rgba(255,255,255,.9);padding:6px!important;gap:2px;transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .35s ease!important;will-change:transform,opacity;transform:translate3d(0,0,0)}'+
'body.navhide .tabs{transform:translate3d(0,calc(100% + 28px),0);opacity:0;pointer-events:none}'+
'.tabs button{border-radius:17px!important;min-height:52px;padding:6px 2px!important;color:#8a7a63!important;background:transparent!important;box-shadow:none!important;animation:none!important;transition:transform .32s cubic-bezier(.34,1.4,.64,1),background-color .28s ease,color .28s ease!important}'+
'.tabs button svg{width:21px;height:21px;transition:transform .35s cubic-bezier(.34,1.4,.64,1)}'+
'.tabs button[aria-current="page"]{color:#9a4a08!important;background:linear-gradient(145deg,rgba(255,237,213,.95),rgba(255,247,237,.85))!important;box-shadow:inset 0 1px 0 #fff,0 4px 12px rgba(217,119,6,.12)!important;font-weight:700}'+
'.tabs button.abt,.tabs button.abt[aria-current="page"]{color:#fff!important;background:linear-gradient(145deg,#f7a832,#f29a1f)!important;font-weight:700;animation:abtGlow 1.8s ease-in-out infinite!important}'+
'@keyframes abtGlow{0%,100%{box-shadow:0 0 6px rgba(242,154,31,.85);transform:scale(1)}50%{box-shadow:0 0 18px 4px rgba(242,154,31,.95);transform:scale(1.06)}}'+
'.tabs button.abt svg{color:#fff}'+
'.tabs button:active{transform:scale(.94)}'+
'.tabs button:active svg{transform:scale(.88)}'+
/* Scroll-end: shell 120px + view 104px stacked = huge empty gap (Boss screenshot). One clearance only: dock top (76px+safe) + 16px neat gap. */
'.shell{padding-bottom:0}#view{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))}'+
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

'/* Dashboard cards: interactive like professional apps */'+
'.tile.tileGo{cursor:pointer;position:relative;transition:transform .32s cubic-bezier(.34,1.4,.64,1),box-shadow .32s ease!important;-webkit-tap-highlight-color:transparent}'+
'.tile.tileGo::after{content:"›";position:absolute;top:12px;right:16px;font-size:22px;line-height:1;color:#c7b299;transition:transform .3s cubic-bezier(.34,1.4,.64,1),color .25s ease}'+
'@media(hover:hover){.tile.tileGo:hover{transform:translateY(-3px)}.tile.tileGo:hover::after{transform:translateX(3px);color:#ea580c}}'+
'.tile.tileGo:active{transform:scale(.965)}'+
'.tile.tileGo:focus-visible{outline:2px solid #ea580c;outline-offset:3px}'+
'.liveCard{margin-top:14px;background:linear-gradient(145deg,#fffaf2,#fff3e2);border:1px solid rgba(255,255,255,.8);border-radius:24px;padding:18px;box-shadow:9px 9px 20px #d8d5d2,-9px -9px 20px #ffffff;animation:smFade .5s cubic-bezier(.22,1,.36,1) both}'+
'.liveHead{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#9a4a08}'+
'.liveDot{width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.5);animation:livePulse 1.8s infinite}'+
'.liveDot.next{background:#f59e0b;animation:none;box-shadow:none}'+
'@keyframes livePulse{70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}'+
'.liveSub{font-size:24px;font-weight:800;letter-spacing:-.5px;margin:8px 0 2px;color:#1c1917}'+
'.liveMeta{font-size:13px;color:#78716c;line-height:1.55}'+
'.liveBar{height:7px;border-radius:99px;background:#fde8cf;overflow:hidden;margin:14px 0 6px}.liveBar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#fb923c,#ea580c);transition:width 1s cubic-bezier(.22,1,.36,1)}'+
'.liveRow{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:10px}.liveLeft{font-size:12px;font-weight:700;color:#9a4a08}'+
'.liveBtn{border:0;cursor:pointer;font:inherit;font-size:13px;font-weight:800;color:#fff;background:linear-gradient(145deg,#fb923c,#ea580c);border-radius:999px;padding:10px 20px;text-decoration:none;box-shadow:0 8px 18px rgba(234,88,12,.28);transition:transform .3s cubic-bezier(.34,1.4,.64,1)}'+
'.liveBtn:active{transform:scale(.94)}'+
'@media(prefers-reduced-motion:reduce){#monDash,#modal .modal .stack .btn.line,.tabs button.abt{animation:none!important}.tabs button.abt{box-shadow:0 0 10px rgba(242,154,31,.8)!important}.tabs,.tabs button,.tabs button svg,.seg .segPill{transition:none!important}}';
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
/* Dashboard interactive cards + live class detail.
   Tiles navigate like professional apps (tap, chevron, press feel,
   keyboard). Live card reads timetable/online from DB read-only:
   live now with elapsed progress + Join, else next class today. */
var TILE_MAP=[['students','students'],['teachers','teachers'],['attendance','attendance'],['classes live','classes'],['online classes','classes'],['classes today','classes'],['tests','tests'],['feedback','feedback'],['announcements','notices'],['notices','notices']];
function navExists(v){return !!document.querySelector('.tabs button[data-v="'+v+'"],.side button[data-v="'+v+'"]')}
function escH(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function t12f(t){var p=String(t||'').split(':'),h=+p[0]||0,m=p[1]||'00',ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+m+' '+ap}
function tMin(t){var p=String(t||'').split(':');return(+p[0]||0)*60+(+p[1]||0)}
function liveCardHtml(){
  var db;try{db=DB}catch(e){return ''}
  if(!db||!db.timetable)return '';
  var now=new Date(),dow=now.getDay(),mins=now.getHours()*60+now.getMinutes();
  var today=db.timetable.filter(function(x){return x.dow===dow}).sort(function(a,b){return tMin(a.time)-tMin(b.time)});
  var live=null,next=null;
  today.forEach(function(x){var a=tMin(x.time);if(mins>=a&&mins<a+60&&!live)live=x;else if(mins<a&&!next)next=x});
  var x=live||next;
  if(!x)return '<section class="liveCard" id="liveCard"><div class="liveHead"><span class="liveDot next"></span>Classes</div><div class="liveSub">No more classes today</div><div class="liveMeta">Today\'s timetable is complete.</div><div class="liveRow"><span class="liveLeft"></span><button type="button" class="liveBtn" data-act="go" data-v="classes">View classes</button></div></section>';
  var teacher='';try{var t=(db.teachers||[]).find(function(y){return y.id===x.tid});teacher=t?t.name:''}catch(e){}
  var todayStr=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  var on=null;try{on=(db.online||[]).find(function(o){return o.date===todayStr&&o.cls===x.cls&&o.subject===x.subject&&o.link})}catch(e){}
  var a=tMin(x.time),pct=live?Math.min(100,Math.max(2,Math.round((mins-a)/60*100))):0;
  var left=live?Math.max(1,60-(mins-a))+' min left':'Starts in '+(a-mins>=60?Math.floor((a-mins)/60)+' hr '+((a-mins)%60)+' min':(a-mins)+' min');
  var btn=on&&/^https?:\/\//i.test(on.link)?'<a class="liveBtn" href="'+escH(on.link)+'" target="_blank" rel="noopener">Join class</a>':'<button type="button" class="liveBtn" data-act="go" data-v="classes">View classes</button>';
  return '<section class="liveCard" id="liveCard"><div class="liveHead"><span class="liveDot'+(live?'':' next')+'"></span>'+(live?'Live now':'Next class')+'</div>'
    +'<div class="liveSub">'+escH(x.subject)+'</div>'
    +'<div class="liveMeta">'+escH(x.cls)+(teacher?' · '+escH(teacher):'')+'<br>'+t12f(x.time)+' – '+t12f(String(Math.floor((a+60)/60)).padStart(2,'0')+':'+String((a+60)%60).padStart(2,'0'))+(x.mode?' · '+escH(x.mode):'')+'</div>'
    +(live?'<div class="liveBar"><i style="width:'+pct+'%"></i></div>':'')
    +'<div class="liveRow"><span class="liveLeft">'+left+'</span>'+btn+'</div></section>';
}
var dashSig='';
function scanDash(){
  var view=document.getElementById('view');if(!view)return;
  var onDash=false;try{onDash=typeof UI!=='undefined'&&UI.view==='dashboard'}catch(e){}
  if(!onDash)return;
  Array.prototype.forEach.call(view.querySelectorAll('.tiles .tile'),function(tile){
    if(tile.classList.contains('tileGo'))return;
    var label=(tile.querySelector('span')||{}).textContent||'';
    label=label.trim().toLowerCase();
    for(var i=0;i<TILE_MAP.length;i++){
      if(label.indexOf(TILE_MAP[i][0])===0&&navExists(TILE_MAP[i][1])){
        tile.classList.add('tileGo');tile.setAttribute('role','button');tile.setAttribute('tabindex','0');
        tile.setAttribute('data-act','go');tile.setAttribute('data-v',TILE_MAP[i][1]);
        tile.setAttribute('aria-label',label+' — open');
        break;
      }
    }
  });
  var tiles=view.querySelector('.tiles');if(!tiles)return;
  var html=liveCardHtml();if(!html)return;
  var sig=html.replace(/width:\d+%/,'').replace(/\d+ min left/,'');
  var existing=document.getElementById('liveCard');
  if(existing&&sig===dashSig)return;
  dashSig=sig;
  if(existing){existing.outerHTML=html}
  else{tiles.insertAdjacentHTML('afterend',html)}
}
document.addEventListener('keydown',function(e){
  var t=e.target;
  if(t&&t.classList&&t.classList.contains('tileGo')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click()}
});
scanDash();setTimeout(scanDash,400);setInterval(scanDash,30000);
if(window.MutationObserver){
  var dashQ=false;
  new MutationObserver(function(){
    if(dashQ)return;dashQ=true;
    requestAnimationFrame(function(){dashQ=false;scanDash()});
  }).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
}

})();
