/* IYEERA snowfall effect (isolated, easy rollback: remove snow.js + its script tag in index.html).
   Adapted from Boss-supplied snow-overlay.html: grain/clump/mist sprites, gold star twinkles,
   height-map snow bank, finger/mouse wipe with splash. Adapted safely for the app:
   falling snow sits in the background (behind tabs/cards/buttons, pointer-events:none),
   deposit only on the login box top edge and the bottom bar top edge.
   Developer toggle: System settings (Developer only), Snowfall effect On/Off,
   persisted via cfg fx.snow (global) + localStorage fallback. Default ON. */
(function(){
'use strict';
if(window.__iyeeraSnow)return;window.__iyeeraSnow=1;
var LS='iyeera.snow.v1',CELL=4;
var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function cfgSnow(){try{if(typeof cfg==='function'){var c=cfg();if(c&&c.fx&&(c.fx.snow===0||c.fx.snow===1))return c.fx.snow===1;}}catch(e){}return null;}
function readOn(){var c=cfgSnow();if(c!==null)return c;try{var v=localStorage.getItem(LS);if(v!==null)return v==='1';}catch(e){}return true;}
var enabled=readOn(),raf=0,lastT=0,W=0,H=0,dpr=1,flakes=[],stars=[],splash=[],banks={},surfCache=null,surfAt=0,lastCheck=0,motionAsked=false,lastShake=0,lastAcc=null;
var style=document.createElement('style');
style.textContent='#snowFall,#snowBank{position:fixed;inset:0;width:100%;height:100%;pointer-events:none!important;border:0;margin:0;padding:0}'
+'#snowFall{z-index:1}#snowBank{z-index:26}.lcard{position:relative;z-index:2}'
+'#snowToggleCard .snowPill{border:0;cursor:pointer;font:inherit;font-weight:800;border-radius:999px;padding:8px 18px;min-width:76px}'
+'#snowToggleCard .snowPill[aria-checked="true"]{background:#1d9d63;color:#fff}'
+'#snowToggleCard .snowPill[aria-checked="false"]{background:#e3e6ea;color:#555}';
document.head.appendChild(style);
function mkCanvas(id){var c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');return c;}
var fall=mkCanvas('snowFall'),bank=mkCanvas('snowBank');
var fx=fall.getContext('2d'),bx=bank.getContext('2d');
function sprite(size,draw){var c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);return c;}
var grain=sprite(96,function(g,s){var r=s/2,gr=g.createRadialGradient(r,r,0,r,r,r);
gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.95)');
gr.addColorStop(.82,'rgba(238,244,252,.75)');gr.addColorStop(.94,'rgba(150,168,196,.45)');gr.addColorStop(1,'rgba(150,168,196,0)');
g.fillStyle=gr;g.beginPath();g.arc(r,r,r,0,7);g.fill();});
var mist=sprite(64,function(g,s){var r=s/2,gr=g.createRadialGradient(r,r,0,r,r,r);
gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');
g.fillStyle=gr;g.beginPath();g.arc(r,r,r,0,7);g.fill();});
var clumps=[];
for(var ci=0;ci<4;ci++)(function(seed){clumps.push(sprite(96,function(g,s){
var r=s/2;g.fillStyle='rgba(255,255,255,.96)';g.shadowColor='rgba(120,140,170,.45)';g.shadowBlur=5;
for(var i=0;i<7;i++){var a=seed+i*2.4,d=(i?r*.42:0),rr=r*(i?.34:.5);
g.beginPath();g.arc(r+Math.cos(a)*d,r+Math.sin(a)*d*.7,rr,0,7);g.fill();}}));})(ci*1.7);
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function resize(){
W=window.innerWidth;H=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,1.5);
[fall,bank].forEach(function(c){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);});
fx.setTransform(dpr,0,0,dpr,0,0);bx.setTransform(dpr,0,0,dpr,0,0);
var n=Math.round(clamp(W*H/11000,45,W<600?95:165)*(reduced?.4:1));
flakes=[];for(var i=0;i<n;i++)flakes.push(newFlake(true));
stars=[];for(var j=0;j<7;j++)stars.push({x:Math.random()*W,y:Math.random()*H*.6,r:3+Math.random()*5,p:Math.random()*7});
}
function newFlake(anyY){var z=Math.pow(Math.random(),1.7);
return{x:Math.random()*W,y:anyY?Math.random()*H:-12,z:z,s:2+z*5,vy:(22+z*55)*(reduced?.6:1),ph:Math.random()*7,sw:8+z*22,cl:Math.random()<.16};}
function surf(el,key,max){var r=el.getBoundingClientRect(),rad=parseFloat(getComputedStyle(el).borderTopLeftRadius)||16,inset=rad*.55+5;return{key:key,el:el,r:r,rad:rad,inset:inset,x0:r.left+inset,x1:r.right-inset,max:max,alpha:1};}
function tabsSurf(){
/* Anchor snow to the dock's ACTUAL top edge (premium dock floats
   10px+safe-area above the bottom). Old code forced top=H-height
   (flush-bar maths), so the snow line floated below/through the
   dock and stayed floating mid-screen after the dock hid. Now it
   follows the real rect during hide/show and fades with the dock. */
var tb=null;document.querySelectorAll('.tabs').forEach(function(el){var q=el.getBoundingClientRect();if(q.width>80&&q.height>20&&q.top>H*.5)tb=el;});
if(!tb)return null;
var r=tb.getBoundingClientRect();
if(r.top>=H-2||r.bottom<=0)return null;
var op=parseFloat(getComputedStyle(tb).opacity);
if(!(op>0.04))return null;
var ts=surf(tb,'tabs',6);ts.alpha=clamp(op,0,1);return ts;}
function surfaces(){
var now=performance.now(),out=[];
if(surfCache&&now-surfAt<250){out=surfCache.slice();}
else{var lc=document.querySelector('.lcard');
if(lc){var r=lc.getBoundingClientRect();if(r.width>80&&r.bottom>0&&r.top<H){out.push(surf(lc,'login',15));var btns=lc.querySelectorAll('button');for(var i=0;i<btns.length;i++)if((btns[i].textContent||'').trim()==='Log in'&&btns[i].getBoundingClientRect().width>80)out.push(surf(btns[i],'loginBtn',9));}}
surfCache=out;surfAt=now;}
var ts=tabsSurf();if(ts)out.push(ts);
return out;}
function bankFor(s){
var n=Math.max(2,Math.ceil((s.x1-s.x0)/CELL)),b=banks[s.key];
if(!b||b.h.length!==n){var h=[];for(var i=0;i<n;i++)h.push(s.max*.62*(0.88+0.12*Math.sin(i*.16+s.max)));
b=banks[s.key]={h:h,cool:0};}
return b;}
function growBank(s,b,dt,t){
if(t<b.cool)return;
for(var i=0;i<b.h.length;i++){var cap=s.key==='tabs'?6:s.max*(0.88+0.12*Math.sin(i*.16+t*.00015));
if(b.h[i]<cap)b.h[i]=Math.min(cap,b.h[i]+dt*.55);}
for(var j=1;j<b.h.length;j++){var d=b.h[j]-b.h[j-1];
if(Math.abs(d)>2.4){var m=(b.h[j]+b.h[j-1])/2;b.h[j]=m+d*.25;b.h[j-1]=m-d*.25;}}}
function drawBank(s,b){
var r=s.r,n=b.h.length;if(!b.h.some(function(v){return v>.4;}))return;bx.globalAlpha=(s.alpha==null?1:s.alpha);var pts=[],wdt=s.x1-s.x0;for(var i=0;i<n;i++){var x=s.x0+i*CELL,t=n>1?i/(n-1):0,e=Math.min(1,Math.min(t,1-t)*wdt/64);e=e*e*(3-2*e);var dEnd=s.inset+Math.min(x-s.x0,s.x1-x),base=r.top;if(dEnd<s.rad)base=r.top+s.rad-Math.sqrt(Math.max(0,s.rad*s.rad-(s.rad-dEnd)*(s.rad-dEnd)));pts.push({x:x,base:base,y:base-b.h[i]*e});}bx.save();bx.shadowColor='rgba(95,115,150,.35)';bx.shadowBlur=5;bx.shadowOffsetY=1;var gr=bx.createLinearGradient(0,r.top-s.max-3,0,r.top+3);gr.addColorStop(0,'#ffffff');gr.addColorStop(.65,'#f2f7fc');gr.addColorStop(1,'#d9e4f0');bx.fillStyle=gr;bx.beginPath();bx.moveTo(pts[0].x,pts[0].base+2);bx.lineTo(pts[0].x,pts[0].y);for(var j=1;j<n-1;j++){var mx=(pts[j].x+pts[j+1].x)/2,my=(pts[j].y+pts[j+1].y)/2;bx.quadraticCurveTo(pts[j].x,pts[j].y,mx,my);}bx.lineTo(pts[n-1].x,pts[n-1].y);bx.lineTo(pts[n-1].x,pts[n-1].base+2);for(var k=n-1;k>=0;k--)bx.lineTo(pts[k].x,pts[k].base+2);bx.closePath();bx.fill();bx.restore();bx.save();bx.strokeStyle='rgba(150,170,198,.35)';bx.lineWidth=1;bx.beginPath();bx.moveTo(pts[0].x,pts[0].base+1.5);for(var m=1;m<n;m++)bx.lineTo(pts[m].x,pts[m].base+1.5);bx.stroke();bx.restore();bx.globalAlpha=1;if(false){
bx.save();bx.shadowColor='rgba(95,115,150,.38)';bx.shadowBlur=6;bx.shadowOffsetY=1;
var gr=bx.createLinearGradient(0,r.top-s.max-4,0,r.top+4);
gr.addColorStop(0,'#ffffff');gr.addColorStop(.7,'#f4f8fd');gr.addColorStop(1,'#dde7f3');
bx.fillStyle=gr;bx.beginPath();bx.moveTo(r.left-2,r.top+3);
for(var i=0;i<b.h.length;i++)bx.lineTo(r.left+i*CELL,r.top-b.h[i]);
bx.lineTo(r.right+2,r.top+3);bx.closePath();bx.fill();bx.restore();
for(var k=0;s.key!=='tabs'&&k<b.h.length;k+=3){if(b.h[k]<3)continue;var sz=7+b.h[k]*.9;
bx.globalAlpha=.85;bx.drawImage(clumps[k%4],r.left+k*CELL-sz/2,r.top-b.h[k]-sz*.55,sz,sz);}
bx.globalAlpha=1;bx.fillStyle='rgba(255,255,255,.9)';
for(var p=0;p<b.h.length;p+=2){if(b.h[p]<2)continue;
bx.fillRect(r.left+p*CELL+((p*37)%3),r.top-b.h[p]+1+((p*53)%4),1.4,1.4);}}}
function splashAt(x,y,n){
for(var i=0;i<n;i++)splash.push({x:x,y:y,vx:(Math.random()-.5)*130,vy:-30-Math.random()*90,
s:3+Math.random()*7,life:1,cl:Math.random()<.25});
if(splash.length>140)splash.splice(0,splash.length-140);}
function wipeAt(x,y){
var hit=false;
surfaces().forEach(function(s){var r=s.r;
if(x<s.x0-24||x>s.x1+24||y<r.top-s.max-26||y>r.top+16)return;
var b=bankFor(s),brush=clamp(W*.09,34,52),removed=0;
for(var i=0;i<b.h.length;i++){var cx=s.x0+i*CELL,d=Math.abs(cx-x)/brush;
if(d<1){var cut=b.h[i]*Math.min(1,(1-d)*2);removed+=cut;b.h[i]=Math.max(0,b.h[i]-cut);}}
if(removed>.5){hit=true;b.cool=performance.now()+1800;splashAt(x,Math.min(y,r.top-2),7);}});
return hit;}
function clearAll(){Object.keys(banks).forEach(function(k){
banks[k].h=banks[k].h.map(function(){return 0;});banks[k].cool=performance.now()+1800;});
surfaces().forEach(function(s){splashAt(s.r.left+s.r.width/2,s.r.top-4,16);});}
function placeFall(){
var login=document.querySelector('.lcard'),bg=document.getElementById('bgfx');var pk=login?'login':(bg&&!bg.hidden?'bg':'body');if(pk===placeFall._k&&fall.parentNode&&bank.parentNode===document.body)return;placeFall._k=pk;
if(login){if(fall.parentNode!==document.body)document.body.appendChild(fall);fall.style.zIndex='1';}
else if(bg&&!bg.hidden){if(fall.parentNode!==bg)bg.appendChild(fall);fall.style.zIndex='3';}
else{if(fall.parentNode!==document.body)document.body.appendChild(fall);fall.style.zIndex='0';}
if(bank.parentNode!==document.body)document.body.appendChild(bank);}
function frame(t){
if(!enabled)return;
raf=requestAnimationFrame(frame);
var dt=Math.min(.05,(t-lastT)/1000||.016);lastT=t;
if(t-lastCheck>500){lastCheck=t;placeFall();}
fx.clearRect(0,0,W,H);bx.clearRect(0,0,W,H);
stars.forEach(function(st){var a=.25+.55*Math.abs(Math.sin(t*.001+st.p));
fx.save();fx.globalAlpha=a;fx.fillStyle='#ffe3a6';fx.shadowColor='rgba(255,205,120,.8)';fx.shadowBlur=6;
fx.beginPath();fx.moveTo(st.x,st.y-st.r);fx.quadraticCurveTo(st.x,st.y,st.x+st.r,st.y);
fx.quadraticCurveTo(st.x,st.y,st.x,st.y+st.r);fx.quadraticCurveTo(st.x,st.y,st.x-st.r,st.y);
fx.quadraticCurveTo(st.x,st.y,st.x,st.y-st.r);fx.fill();fx.restore();});
flakes.forEach(function(f,i){
f.y+=f.vy*dt;f.ph+=dt*1.4;var x=f.x+Math.sin(f.ph)*f.sw*.35;
if(f.y>H+14)flakes[i]=newFlake(false);
fx.globalAlpha=.6+f.z*.4;var sz=f.s*3.4;
fx.drawImage(f.cl?clumps[i%4]:grain,x-sz/2,f.y-sz/2,sz,sz);});
fx.globalAlpha=1;
surfaces().forEach(function(s){var b=bankFor(s);growBank(s,b,dt,t);drawBank(s,b);});
splash=splash.filter(function(p){p.life-=dt*1.5;if(p.life<=0)return false;
p.vy+=320*dt;p.vx*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;
bx.globalAlpha=Math.max(0,p.life)*.9;
bx.drawImage(p.cl?clumps[0]:mist,p.x-p.s,p.y-p.s,p.s*2,p.s*2);return true;});
bx.globalAlpha=1;}
function start(){placeFall();fall.style.display='';bank.style.display='';
if(!raf){lastT=performance.now();raf=requestAnimationFrame(frame);}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;
fx.clearRect(0,0,W,H);bx.clearRect(0,0,W,H);
fall.style.display='none';bank.style.display='none';}
function apply(on){enabled=on;if(on)start();else stop();syncToggle();}
function persist(on){try{localStorage.setItem(LS,on?'1':'0');}catch(e){}
try{if(typeof setCfg==='function')setCfg('fx.snow',on?1:0);}catch(e){}}
function askMotion(){if(motionAsked)return;motionAsked=true;
try{if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==='function')
DeviceMotionEvent.requestPermission().catch(function(){});}catch(e){}}
var wiping=false,lastPos=null;
window.addEventListener('pointerdown',function(e){
if(!enabled)return;if(e.target&&e.target.closest&&e.target.closest('button,a,input,select,textarea,label,.tabs,.bar,header,[role=button]'))return;if(wipeAt(e.clientX,e.clientY)){wiping=true;lastPos={x:e.clientX,y:e.clientY};askMotion();}},{passive:true});
window.addEventListener('pointermove',function(e){
if(!enabled||!wiping)return;
var steps=Math.max(1,Math.round(Math.hypot(e.clientX-lastPos.x,e.clientY-lastPos.y)/14));
for(var i=1;i<=steps;i++)wipeAt(lastPos.x+(e.clientX-lastPos.x)*i/steps,lastPos.y+(e.clientY-lastPos.y)*i/steps);
lastPos={x:e.clientX,y:e.clientY};},{passive:true});
['pointerup','pointercancel'].forEach(function(ev){
window.addEventListener(ev,function(){wiping=false;},{passive:true});});
window.addEventListener('devicemotion',function(e){
if(!enabled||!e.accelerationIncludingGravity)return;
var a=e.accelerationIncludingGravity,now=performance.now();
if(lastAcc){var d=Math.abs(a.x-lastAcc.x)+Math.abs(a.y-lastAcc.y)+Math.abs(a.z-lastAcc.z);
if(d>26&&now-lastShake>1600){lastShake=now;clearAll();}}
lastAcc={x:a.x||0,y:a.y||0,z:a.z||0};},{passive:true});
document.addEventListener('visibilitychange',function(){
if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}
else if(enabled)start();});
window.addEventListener('scroll',function(){surfCache=null;},{passive:true,capture:true});var rzT=0;window.addEventListener('resize',function(){
clearTimeout(rzT);rzT=setTimeout(resize,180);},{passive:true});
function isDeveloper(){try{return typeof UI!=='undefined'&&UI.role==='developer';}catch(e){return false;}}
function syncToggle(){var btn=document.querySelector('#snowToggleCard .snowPill');
if(btn){btn.setAttribute('aria-checked',enabled?'true':'false');btn.textContent=enabled?'On':'Off';}}
function injectToggle(){
if(!isDeveloper()){var old=document.getElementById('snowToggleCard');if(old)old.remove();return;}
if(document.getElementById('snowToggleCard')){syncToggle();return;}
var heads=document.querySelectorAll('h1,h2,h3,.setg'),anchor=null,intro=null;
heads.forEach(function(h){var tx=(h.textContent||'').trim();
if(tx==='Modules'&&!anchor)anchor=h.closest('.card')||h;});
if(!anchor){var ps=document.querySelectorAll('p,div');
for(var i=0;i<ps.length;i++){if((ps[i].textContent||'').indexOf('Developer controls')===0&&ps[i].children.length===0){intro=ps[i];break;}}}
if(!anchor&&!intro)return;
var card=document.createElement('div');card.className='card';card.id='snowToggleCard';
card.innerHTML='<div style="display:flex;align-items:center;gap:12px;justify-content:space-between">'
+'<div><div style="font-weight:800;font-size:16px">Snowfall effect</div>'
+'<div style="opacity:.72;font-size:13px;margin-top:2px">Seasonal snow for all roles (Student, Teacher, Parent, Admin, Developer). Wipe the snow on the login box / bottom bar, or shake the phone lightly to clear it.</div></div>'
+'<button type="button" class="snowPill" role="switch" aria-label="Snowfall effect">On</button></div>';
if(anchor)anchor.parentNode.insertBefore(card,anchor);
else intro.parentNode.insertBefore(card,intro.nextSibling);
card.querySelector('.snowPill').addEventListener('click',function(){
askMotion();var on=!enabled;persist(on);apply(on);});
syncToggle();}
setInterval(function(){
injectToggle();
var c=cfgSnow();if(c!==null&&c!==enabled)apply(c);},900);
window.SnowEffect={on:function(){persist(true);apply(true);},
off:function(){persist(false);apply(false);},
isOn:function(){return enabled;}};
resize();placeFall();
if(enabled)start();else stop();
injectToggle();
})();
/* Inbox loader v4 */
try{window.__iyeeraInbox=0;var __ibxS=document.createElement('script');__ibxS.src='inbox.js?v=4';document.body.appendChild(__ibxS);}catch(e){}
/* Inbox loader v5 */
try{setTimeout(function(){window.__iyeeraInbox=0;var __ibx5=document.createElement('script');__ibx5.src='inbox.js?v=5';document.body.appendChild(__ibx5);},400);}catch(e){}
/* Inbox loader v6 */
try{setTimeout(function(){window.__iyeeraInbox=0;var b=document.getElementById('ibx-nav-btn');if(b)b.remove();var __ibx6=document.createElement('script');__ibx6.src='inbox.js?v=6';document.body.appendChild(__ibx6);},900);}catch(e){}
/* Inbox loader v7 */
try{setTimeout(function(){window.__iyeeraInbox=0;var b=document.getElementById('ibx-nav-btn');if(b)b.remove();var __ibx7=document.createElement('script');__ibx7.src='inbox.js?v=7';document.body.appendChild(__ibx7);},1400);}catch(e){}
/* Inbox loader v8 */
try{setTimeout(function(){window.__iyeeraInbox=0;var b=document.getElementById('ibx-nav-btn');if(b)b.remove();var __ibx8=document.createElement('script');__ibx8.src='inbox.js?v=8';document.body.appendChild(__ibx8);},2000);}catch(e){}
/* Inbox loader v9 */
try{setTimeout(function(){window.__iyeeraInbox=0;var b=document.getElementById('ibx-nav-btn');if(b)b.remove();var __ibx9=document.createElement('script');__ibx9.src='inbox.js?v=9';document.body.appendChild(__ibx9);},2600);}catch(e){}
/* Inbox loader v10 */
try{setTimeout(function(){window.__iyeeraInbox=0;var b=document.getElementById('ibx-nav-btn');if(b)b.remove();var __ibx10=document.createElement('script');__ibx10.src='inbox.js?v=10';document.body.appendChild(__ibx10);},3200);}catch(e){}
/* Inbox loader v11 */
try{setTimeout(function(){window.__iyeeraInbox=0;var b=document.getElementById('ibx-nav-btn');if(b)b.remove();var __ibx11=document.createElement('script');__ibx11.src='inbox.js?v=17';document.body.appendChild(__ibx11);},3800);}catch(e){}

/* Notification permission prompt loader v1 (additive, UI only; Blaze push on hold) */
try{setTimeout(function(){var __ntf1=document.createElement('script');__ntf1.src='notification.js?v=3';document.body.appendChild(__ntf1);},900);}catch(e){}

/* Push registration loader v1 (additive, testOnly; login/ID untouched) */
try{setTimeout(function(){var __pc=document.createElement('script');__pc.src='push-config.js?v=2';__pc.onload=function(){var __pj=document.createElement('script');__pj.src='push.js?v=2';document.body.appendChild(__pj);};document.body.appendChild(__pc);},1200);}catch(e){}
/* Auto push message-ID verification loader v3 (additive) */
try{setTimeout(function(){var __pc3=document.createElement('script');__pc3.src='push-config.js?v=2';__pc3.onload=function(){var __pj3=document.createElement('script');__pj3.src='push.js?v=4';document.body.appendChild(__pj3);};document.body.appendChild(__pc3);},1500);}catch(e){}
try{setTimeout(function(){window.__iyeeraInbox=0;var b=document.getElementById('ibx-nav-btn');if(b)b.remove();var __ibx19=document.createElement('script');__ibx19.src='inbox.js?v=21';document.body.appendChild(__ibx19);},4400);}catch(e){}

/* Smooth motion layer + Developer Monitor: load IMMEDIATELY (no delay)
   so the old tile design never flashes before the Monitor theme. */
try{var __sm=document.createElement('script');__sm.src='smooth.js?v=4';document.body.appendChild(__sm);}catch(e){}
try{var __mon=document.createElement('script');__mon.src='monitor.js?v=5';document.body.appendChild(__mon);}catch(e){}
