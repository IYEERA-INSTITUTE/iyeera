/* Layout + compatibility only.
   Login, sync and PDF handling stay in index.html (original login restored).
   Do NOT add login/sync wrappers here: they broke every role on 21 Dec 2026. */
(function(){if(window.__compatFix)return;window.__compatFix=1;
try{if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return d<1?this.slice():this.reduce(function(a,v){return a.concat(Array.isArray(v)?v.flat(d-1):v)},[])};}catch(e){}
try{if(!Object.fromEntries)Object.fromEntries=function(it){var o={};it.forEach(function(p){o[p[0]]=p[1]});return o};}catch(e){}
try{if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(b)};}catch(e){}
try{if(!window.queueMicrotask)window.queueMicrotask=function(f){Promise.resolve().then(f)};}catch(e){}
try{if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++)this.append(arguments[i])};}catch(e){}
})();
/* Login role tabs layout */
(function(){var s=document.createElement('style');s.textContent='.ltabs{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}.ltab{white-space:normal!important;word-break:break-word!important;text-align:center!important;padding:11px 6px!important;line-height:1.25!important;min-height:44px!important}';document.head.appendChild(s);})();
/* Dark mode contrast font, background and card colours only.
   Scoped to html[data-theme=dark]; no login/password code or fields are touched. */
(function(){if(window.__darkContrastFix)return;window.__darkContrastFix=1;var s=document.createElement('style');s.id='dark-contrast-fix';s.textContent=[
':root[data-theme=dark]{color-scheme:dark;--bg:#12100b;--surface:#201b13;--ink:#faf3e2;--ink2:#e9dcc2;--muted:#c9b99b;--line:#51432e;--line2:#372e20;--brand:#f0a832;--brand-ink:#211806;--brand-deep:#ffbe55;--brand-soft:#3e2d10;--brand-wash:#2b2110;--good:#63d98c;--good-soft:#15351f;--warn:#ffc24d;--warn-soft:#3d2e0d;--bad:#ff9484;--bad-soft:#3e1c16}',
'html[data-theme=dark] body{background:var(--bg)!important;color:var(--ink)!important}',
'html[data-theme=dark] h1,html[data-theme=dark] h2,html[data-theme=dark] h3,html[data-theme=dark] h4,html[data-theme=dark] h5,html[data-theme=dark] h6{color:var(--ink)}',
'html[data-theme=dark] .muted,html[data-theme=dark] .sub,html[data-theme=dark] .hint,html[data-theme=dark] .small,html[data-theme=dark] .lbl{color:var(--muted)!important}',
'html[data-theme=dark] .card,html[data-theme=dark] .tile,html[data-theme=dark] .glass,html[data-theme=dark] .modal,html[data-theme=dark] .sheet,html[data-theme=dark] .drawer,html[data-theme=dark] .dropdown,html[data-theme=dark] .menu,html[data-theme=dark] .popover,html[data-theme=dark] .side,html[data-theme=dark] .tabs,html[data-theme=dark] .seg,html[data-theme=dark] .topbar,html[data-theme=dark] .appbar,html[data-theme=dark] .navbar,html[data-theme=dark] .tabbar{background-color:var(--surface)!important;color:var(--ink)!important;border-color:var(--line)!important}',
'html[data-theme=dark] .chip,html[data-theme=dark] .btn.plain{background-color:var(--surface);color:var(--ink);border-color:var(--line)}',
'html[data-theme=dark] .btn{background-color:var(--brand);color:var(--brand-ink)}',
'html[data-theme=dark] .btn.ghost{background-color:var(--brand-soft);color:var(--brand-deep);border-color:var(--line)}',
'html[data-theme=dark] .btn.dark,html[data-theme=dark] .pill.ink,html[data-theme=dark] .chip[aria-pressed=true],html[data-theme=dark] .role,html[data-theme=dark] .seg button.on,html[data-theme=dark] .tabs a.active{background-color:var(--ink);color:#1b160e!important}',
'html[data-theme=dark] .pill.good{color:var(--good)}html[data-theme=dark] .pill.warn{color:var(--warn)}html[data-theme=dark] .pill.bad{color:var(--bad)}html[data-theme=dark] .pill.brand{color:var(--brand-deep)}',
'html[data-theme=dark] .side a,html[data-theme=dark] .tabs a{color:var(--ink2)}',
'html[data-theme=dark] .side a.active,html[data-theme=dark] .avatar{background-color:var(--brand-soft);color:var(--brand-deep)}',
'html[data-theme=dark] a{color:var(--brand-deep)}html[data-theme=dark] .side a,html[data-theme=dark] .tabs a{color:var(--ink2)}',
'html[data-theme=dark] .inp:not([type=password]),html[data-theme=dark] select,html[data-theme=dark] textarea,html[data-theme=dark] input:not([type=password]):not([type=checkbox]):not([type=radio]):not([type=hidden]){background-color:#17130d!important;color:var(--ink)!important;border-color:var(--line)!important}',
'html[data-theme=dark] .inp:not([type=password])::placeholder,html[data-theme=dark] textarea::placeholder{color:var(--muted);opacity:1}',
'html[data-theme=dark] th{background-color:var(--brand-wash)!important;color:var(--ink)!important;border-color:var(--line)!important}',
'html[data-theme=dark] td{color:var(--ink);border-color:var(--line2)!important}',
'html[data-theme=dark] tr:hover td{background-color:#282116}',
'html[data-theme=dark] [style*="background:#fff"],html[data-theme=dark] [style*="background: #fff"],html[data-theme=dark] [style*="background:#ffffff"],html[data-theme=dark] [style*="background: #ffffff"],html[data-theme=dark] [style*="background:white"],html[data-theme=dark] [style*="background: white"],html[data-theme=dark] [style*="background:#faf7f0"],html[data-theme=dark] [style*="background: #faf7f0"],html[data-theme=dark] [style*="background:#fbf8f1"],html[data-theme=dark] [style*="background: #fbf8f1"]{background-color:var(--surface)!important;color:var(--ink)!important;border-color:var(--line)!important}',
'html[data-theme=dark] ::selection{background:var(--brand);color:var(--brand-ink)}',
'html[data-theme=dark] :focus-visible{outline-color:var(--brand)}'
].join('');(document.head||document.documentElement).appendChild(s);})();
/* Full-width top bar + Settings font colour (separate light/dark, persisted per mode). Heading/List/Subheading are opt-in ticks; unticked categories keep their old colour. Login/password screens are excluded and untouched. */
(function(){if(window.__iyeeraFontColours)return;window.__iyeeraFontColours=1;
var KEY='iyeera-font-colours-v1';
var DEF={light:{colour:'#1c1a15',heading:false,list:false,subheading:false},dark:{colour:'#f5f2ea',heading:false,list:false,subheading:false}};
function clone(o){return JSON.parse(JSON.stringify(o));}
function load(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');if(!v||typeof v!=='object')return clone(DEF);['light','dark'].forEach(function(m){v[m]=Object.assign({},DEF[m],v[m]||{});if(!/^#[0-9a-f]{6}$/i.test(v[m].colour))v[m].colour=DEF[m].colour;['heading','list','subheading'].forEach(function(c){v[m][c]=!!v[m][c];});});return v;}catch(e){return clone(DEF);}}
var state=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
var SEL={list:['.item .t','.item','li','.list-item','.row','td','.tile b','.tile'],subheading:['h3','h4','h5','h6','.ph p','.item .d','.tile span','.mut','.muted','.lbl','.d','.sub','.subtitle','.subheading','small'],heading:['h1','h2','.ph h1','.ph h2','.setg','.heading','.title']};
function apply(){
 var css='.bar{width:calc(100% + 32px)!important;max-width:none!important;margin-left:-16px!important;margin-right:-16px!important;left:0!important;right:0!important;top:0!important;border-radius:0!important;padding-left:max(20px,env(safe-area-inset-left))!important;padding-right:max(20px,env(safe-area-inset-right))!important;box-sizing:border-box!important}';
 css+='.ifc-card{background:var(--card,#fff);border:1px solid var(--line,#e7e2d6);border-radius:18px;padding:16px;margin:0 0 16px;color:var(--ink,#1c1a15)}.ifc-title{font-weight:800;font-size:17px;margin-bottom:4px}.ifc-note{font-size:13px;color:var(--mut,#6f6a5e);line-height:1.45}.ifc-mode{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;padding:12px 0 2px;margin-top:12px;border-top:1px solid var(--line,#e7e2d6)}.ifc-mode-name{font-weight:700;min-width:92px}.ifc-check{display:inline-flex;gap:6px;align-items:center;cursor:pointer;font-size:14px}.ifc-check input[type=color]{width:46px;height:34px;padding:0;border:1px solid var(--line,#e7e2d6);border-radius:8px;background:none;cursor:pointer}.ifc-check input[type=checkbox]{width:18px;height:18px;cursor:pointer}';
 ['light','dark'].forEach(function(m){var scope=(m==='dark')?'html[data-theme="dark"]':'html:not([data-theme="dark"])';['list','subheading','heading'].forEach(function(cat){if(!state[m][cat])return;css+=SEL[cat].map(function(s){return scope+' body:not(:has(input[type="password"])) '+s+':not(.btn):not(.bar *)';}).join(',')+'{color:'+state[m].colour+'!important}';});});
 var el=document.getElementById('iyeera-font-colours-style');if(!el){el=document.createElement('style');el.id='iyeera-font-colours-style';(document.head||document.documentElement).appendChild(el);}if(el.textContent!==css)el.textContent=css;
}
function build(){
 if(document.getElementById('iyeera-font-colours'))return;
 if(document.querySelector('input[type="password"]'))return;
 var heads=document.querySelectorAll('.ph h1,.ph h2,h1,h2,h3,.setg');var anchor=null;
 for(var i=0;i<heads.length;i++){var t=(heads[i].textContent||'').trim();if(t.length<30&&/settings/i.test(t)){anchor=heads[i];break;}}
 if(!anchor)return;
 var panel=document.createElement('section');panel.id='iyeera-font-colours';panel.className='ifc-card';panel.setAttribute('aria-label','Font colour settings');
 panel.innerHTML='<div class="ifc-title">Font colour</div><div class="ifc-note">Choose a colour for light and dark mode separately. Tick Heading, List or Subheading to apply it; unticked items keep their old colour. Your choices are saved for each mode.</div>'+['light','dark'].map(function(m){return '<div class="ifc-mode"><span class="ifc-mode-name">'+(m==='light'?'Light mode':'Dark mode')+'</span><label class="ifc-check">Colour <input type="color" data-ifc-colour="'+m+'" value="'+state[m].colour+'" aria-label="'+m+' mode font colour"></label>'+['heading','list','subheading'].map(function(c){return '<label class="ifc-check"><input type="checkbox" data-ifc-mode="'+m+'" data-ifc-cat="'+c+'"'+(state[m][c]?' checked':'')+'> '+(c==='subheading'?'Subheading':c.charAt(0).toUpperCase()+c.slice(1))+'</label>';}).join('')+'</div>';}).join('');
 panel.addEventListener('input',function(e){var t=e.target;if(t.matches&&t.matches('[data-ifc-colour]')){state[t.getAttribute('data-ifc-colour')].colour=t.value;save();apply();}});
 panel.addEventListener('change',function(e){var t=e.target;if(t.matches&&t.matches('[data-ifc-cat]')){state[t.getAttribute('data-ifc-mode')][t.getAttribute('data-ifc-cat')]=t.checked;save();apply();}});
 var target=(anchor.closest&&anchor.closest('.ph'))||anchor;
 if(target.parentNode)target.parentNode.insertBefore(panel,target.nextSibling);
}
apply();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){apply();build();});else build();
try{var __q=false;new MutationObserver(function(){if(__q)return;__q=true;requestAnimationFrame(function(){__q=false;build();});}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
})();
/* Top tab + card colour match. Settings option sets one colour for the top bar (.bar) and every card, separately for light/dark. Also fixes the font-colour card: it used undefined var(--card,#fff)/var(--mut), so it stayed white with cream dark-mode text. No login ID/password code is touched. */
(function(){if(window.__tabCardColour)return;window.__tabCardColour=1;
var DEF={light:'#fffdf8',dark:'#201b13'},KEY='iyTabCardColours',cur={light:DEF.light,dark:DEF.dark};
try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');if(/^#[0-9a-f]{6}$/i.test(s.light||''))cur.light=s.light;if(/^#[0-9a-f]{6}$/i.test(s.dark||''))cur.dark=s.dark;}catch(e){}
function lum(h){var c=[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)/255;});return .2126*c[0]+.7152*c[1]+.0722*c[2];}
function apply(){var r=document.documentElement,dark=r.getAttribute('data-theme')==='dark',col=dark?cur.dark:cur.light,l=lum(col);if(apply._k===col)return;apply._k=col;r.style.setProperty('--tab-card',col);r.style.setProperty('--surface',col);r.style.setProperty('--card',col);r.style.setProperty('--tab-card-ink',L>.55?'#1c1710':'#f7efe2');r.classList.toggle('iy-card-contrast',(dark&&L>.55)||(!dark&&L<=.55));var l=document.getElementById('iy-tc-light'),d=document.getElementById('iy-tc-dark');if(l&&l.value!==cur.light)l.value=cur.light;if(d&&d.value!==cur.dark)d.value=cur.dark;}
var st=document.createElement('style');st.textContent='.bar,.card,.ifc-card,.ifx-row{background:var(--tab-card)!important}'+'@media(max-width:900px){.bar{background:var(--tab-card)!important}}'+'.ifc-card,.ifc-card .ifc-title,.ifc-mode-name,.ifc-check{color:var(--tab-card-ink)!important}'+'.ifc-note{color:var(--muted)!important}'+'html.iy-card-contrast .bar,html.iy-card-contrast .card,html.iy-card-contrast .ifx-row{color:var(--tab-card-ink)!important}'+'html.iy-card-contrast .card :where(h1,h2,h3,h4,p,label,span,div,b,small,td,th),html.iy-card-contrast .bar :where(span,div,b),html.iy-card-contrast .ifc-note{color:var(--tab-card-ink)!important}'+'#iy-tab-card .iy-tc-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0}'+'#iy-tab-card input[type=color]{width:56px;height:36px;padding:2px;border:1px solid var(--line,#e7ddcd);border-radius:8px;background:transparent;cursor:pointer}'+'#iy-tc-reset{margin-top:6px;padding:8px 12px;border:1px solid var(--line,#e7ddcd);border-radius:8px;background:transparent;color:var(--tab-card-ink);cursor:pointer}';document.head.appendChild(st);
function save(){try{localStorage.setItem(KEY,JSON.stringify(cur));}catch(e){}}
function build(){if(document.getElementById('iy-tab-card'))return;var a=document.querySelector('.ifc-card');if(!a||!a.parentNode)return;var c=document.createElement('div');c.id='iy-tab-card';c.className='ifc-card';c.innerHTML='<div class="ifc-title">Top tab &amp; card colour</div><p class="ifc-note">One matching colour for the top tab/bar and all cards, set separately for light and dark mode.</p><label class="iy-tc-row"><span>Light mode</span><input type="color" id="iy-tc-light" value="'+cur.light+'"></label><label class="iy-tc-row"><span>Dark mode</span><input type="color" id="iy-tc-dark" value="'+cur.dark+'"></label><button type="button" id="iy-tc-reset">Reset to theme colours</button>';a.parentNode.insertBefore(c,a.nextSibling);[['iy-tc-light','light'],['iy-tc-dark','dark']].forEach(function(p){document.getElementById(p[0]).addEventListener('input',function(e){cur[p[1]]=e.target.value;save();apply();});});document.getElementById('iy-tc-reset').addEventListener('click',function(){cur={light:DEF.light,dark:DEF.dark};save();apply();});apply();}
apply();build();
var __q=false;new MutationObserver(function(){if(__q)return;__q=true;requestAnimationFrame(function(){__q=false;apply();build();});}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme'],childList:true,subtree:true});
})();
/* Equal specificity so the top tab/bar also matches in dark mode (overrides the earlier dark .bar rule). */
(function(){var s=document.createElement('style');s.textContent='html[data-theme=dark] .bar,html[data-theme=light] .bar{background:var(--tab-card)!important}';document.head.appendChild(s);})();

/* Pull-to-refresh: pull down from the top of any page to reload fresh data.
   Touch only; ignores form fields and overlays. Login/password untouched. */
(function(){if(window.__pullRefresh)return;window.__pullRefresh=1;
var css='html,body,.screen{overscroll-behavior-y:none}'
+'#ptr{position:fixed;left:50%;top:0;z-index:99999;width:46px;height:46px;margin-left:-23px;border-radius:50%;background:#fff;box-shadow:0 6px 22px rgba(15,30,60,.25),0 1px 4px rgba(15,30,60,.18);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transform:translateY(-64px);will-change:transform,opacity}'
+'#ptr .ptr-arrow{width:20px;height:20px;color:#1a2b4c}'
+'#ptr.ready .ptr-arrow{color:#b8860b}'
+'#ptr .ptr-spin{display:none;width:22px;height:22px;border-radius:50%;border:3px solid rgba(26,43,76,.15);border-top-color:#c9a227;animation:ptrspin .7s linear infinite}'
+'#ptr.refreshing .ptr-arrow{display:none}#ptr.refreshing .ptr-spin{display:block}'
+'@keyframes ptrspin{to{transform:rotate(360deg)}}'
+'@media(prefers-reduced-motion:reduce){#ptr .ptr-spin{animation-duration:1.6s}}';
function init(){
if(document.getElementById('ptr')||!document.body)return;
var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
var el=document.createElement('div');el.id='ptr';el.setAttribute('aria-hidden','true');
el.innerHTML='<svg class="ptr-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v13"/><path d="m6 12 6 6 6-6"/></svg><div class="ptr-spin"></div>';
document.body.appendChild(el);
var startY=0,startX=0,pull=0,tracking=false,refreshing=false,TH=64;
function scroller(t){var n=t;while(n&&n!==document.body){if(n.nodeType===1){var st=getComputedStyle(n);if((st.overflowY==='auto'||st.overflowY==='scroll')&&n.scrollHeight>n.clientHeight+1)return n;}n=n.parentNode;}return document.scrollingElement||document.documentElement;}
function hide(){el.style.transition='transform .28s ease,opacity .28s ease';el.style.transform='translateY(-64px)';el.style.opacity='0';el.classList.remove('ready');pull=0;}
document.addEventListener('touchstart',function(e){
if(refreshing||e.touches.length!==1)return;
var t=e.target;
if(t.closest&&t.closest('input,textarea,select,[contenteditable="true"],.overlay,.modal'))return;
var sc=scroller(t);if(sc&&sc.scrollTop>0)return;
startY=e.touches[0].clientY;startX=e.touches[0].clientX;pull=0;tracking=true;el.style.transition='none';
},{passive:true});
document.addEventListener('touchmove',function(e){
if(!tracking||refreshing||e.touches.length!==1)return;
var dy=e.touches[0].clientY-startY,dx=e.touches[0].clientX-startX;
if(dy<=0||Math.abs(dx)>Math.abs(dy)){if(pull>0)hide();tracking=false;return;}
if(dy<8)return;
e.preventDefault();
pull=Math.min(104,dy*0.52);
el.style.opacity=String(Math.min(1,pull/36));
el.style.transform='translateY('+(-64+pull)+'px)';
var a=el.querySelector('.ptr-arrow');
if(a)a.style.transform='rotate('+Math.min(180,pull/TH*180)+'deg)';
el.classList.toggle('ready',pull>=TH);
},{passive:false});
function end(){
if(!tracking||refreshing)return;tracking=false;
if(pull>=TH){refreshing=true;el.classList.remove('ready');el.classList.add('refreshing');
el.style.transition='transform .25s ease,opacity .25s ease';el.style.opacity='1';
el.style.transform='translateY(16px)';
setTimeout(function(){location.reload();},650);}
else if(pull>0)hide();
}
document.addEventListener('touchend',end,{passive:true});
document.addEventListener('touchcancel',end,{passive:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* v16: 4 top data tiles (2x2), Next class, admin progress monitor, delete/cancel confirm+undo. No login/password code. */
(function(){if(window.__iyeeraV16)return;window.__iyeeraV16=1;
var css=document.createElement('style');css.textContent=
'.tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important}'+'@media(min-width:900px){.tiles{grid-template-columns:repeat(4,minmax(0,1fr))!important}}'+
'.pm16{background:var(--card,#fff);border:1px solid var(--line,#e3e3e3);border-radius:16px;padding:14px 16px;margin:14px 0}'+
'.pm16 h3{margin:0 0 4px;font-size:16px}.pm16 .pm-sub{font-size:12px;opacity:.65;margin-bottom:10px}'+
'.pm16 .pm-row{margin:10px 0}.pm16 .pm-top{display:flex;justify-content:space-between;gap:10px;font-size:13px;margin-bottom:5px}'+
'.pm16 .pm-val{font-weight:700;white-space:nowrap}.pm16 .pm-track{height:12px;border-radius:999px;background:rgba(127,127,127,.22);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(127,127,127,.25)}'+
'.pm16 .pm-fill{height:100%;min-width:12px;border-radius:999px;background:linear-gradient(90deg,#7c5cff,#00b894);transition:width .7s ease}'+
'.pm16 .pm-fill.zero{background:repeating-linear-gradient(45deg,#b8b8c8 0 6px,#d6d6e2 6px 12px)}'+
'.undo16{position:fixed;left:16px;right:16px;bottom:86px;z-index:9999;display:flex;justify-content:space-between;align-items:center;gap:12px;background:#191927;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:14px}'+
'.undo16 button{background:#fff;color:#191927;border:0;border-radius:10px;padding:8px 16px;font-weight:800;cursor:pointer}';
document.head.appendChild(css);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mins(t){var p=String(t||'').split(':');return (+p[0]||0)*60+(+p[1]||0)}
function fmt(t){try{if(typeof t12==='function')return t12(t)}catch(e){}var m=mins(t),h=Math.floor(m/60),mm=m%60,ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+String(mm).padStart(2,'0')+' '+ap}
function nextClass(role){try{var now=new Date(),nowM=now.getHours()*60+now.getMinutes();
for(var off=0;off<8;off++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+off);
var list=(DB.timetable||[]).filter(function(x){if(+x.dow!==d.getDay())return false;
if(role==='student')return x.cls===UI.user.cls;
return x.teacher===UI.user.name||x.teacherId===UI.user.id||x.teacher===UI.user.id}).sort(function(a,b){return mins(a.time)-mins(b.time)});
for(var i=0;i<list.length;i++){var x=list[i],end=mins(x.time)+(+x.dur||60);
if(off===0&&end<=nowM)continue;
var day=off===0?(mins(x.time)<=nowM?'Now':'Today'):off===1?'Tomorrow':['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
return{value:fmt(x.time),sub:(x.subject||'Class')+' \u00b7 '+day+(role==='teacher'&&x.cls?' \u00b7 '+x.cls:'')}}}
}catch(e){}return{value:'\u2014',sub:'No class scheduled'}}
function setTile(t,label,value,sub){var k=t.children;if(k.length>=3){k[0].textContent=label;k[1].textContent=value;k[2].textContent=sub}
else t.innerHTML='<div>'+esc(label)+'</div><div style="font-size:22px;font-weight:800">'+esc(value)+'</div><div>'+esc(sub)+'</div>'}
function bar(label,done,total,suffix){var pct=total>0?Math.max(0,Math.min(100,Math.round(done/total*100))):0;
return '<div class="pm-row"><div class="pm-top"><span>'+esc(label)+'</span><span class="pm-val">'+done+' / '+total+(suffix?' '+esc(suffix):'')+' \u00b7 '+pct+'%</span></div>'+
'<div class="pm-track" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="'+esc(label)+'"><div class="pm-fill'+(pct===0?' zero':'')+'" style="width:'+pct+'%"></div></div></div>'}
function monitor(tiles){var now=new Date(),nowM=now.getHours()*60+now.getMinutes(),today;
try{today=(typeof TODAY!=='undefined')?TODAY:now.toISOString().slice(0,10)}catch(e){today=now.toISOString().slice(0,10)}
var sess=[];try{sess=(typeof todaySessions==='function')?todaySessions():[]}catch(e){}
var classesDone=sess.filter(function(x){return mins(x.time)+(+x.dur||60)<=nowM}).length;
var online=(DB.online||[]).filter(function(x){return x.date===today});
var onlineDone=online.filter(function(x){return mins(x.time)<=nowM}).length;
var att=DB.attendance&&DB.attendance[today]||{};var attVals=Object.values(att);
var present=attVals.filter(function(v){return v==='P'||v==='present'||v===true}).length;
var attTotal=attVals.length||(DB.students||[]).length;
var pastTests=(DB.tests||[]).filter(function(x){return x.date&&x.date<=today});
var marked=pastTests.filter(function(x){return x.marks&&Object.keys(x.marks).length}).length;
var fb=DB.feedback||[];var fbDone=fb.filter(function(x){return x.resolved||x.done||x.status==='resolved'}).length;
var in7=(DB.tests||[]).filter(function(x){var dd=(new Date(x.date)-new Date(today))/864e5;return dd>=0&&dd<=7}).length;
var newFb=fb.filter(function(x){return !(x.resolved||x.done||x.status==='resolved')}).length;
var html='<h3>Progress monitor</h3><div class="pm-sub">Today at a glance \u00b7 Tests in 7 days: '+in7+' \u00b7 New feedback: '+newFb+'</div>'+
bar('Attendance today',present,attTotal,'present')+bar('Classes completed today',classesDone,sess.length,'')+
bar('Online classes started today',onlineDone,online.length,'')+bar('Tests marked',marked,pastTests.length,'')+
bar('Feedback resolved',fbDone,fb.length,'');
var el=document.getElementById('pm16');
if(!el){el=document.createElement('section');el.id='pm16';el.className='pm16';tiles.parentNode.insertBefore(el,tiles.nextSibling)}
if(el.dataset.sig!==html){el.dataset.sig=html;el.innerHTML=html}}
var applying=false;
function apply(){if(applying)return;try{if(typeof UI==='undefined'||typeof DB==='undefined'||!UI.user)return;
var tiles=document.querySelector('#app .tiles');if(!tiles)return;var role=UI.user.role;
if(UI.view!=='home'&&UI.view!=='dashboard')return;applying=true;
if((role==='student'||role==='teacher')&&tiles.children.length===3){var nc=nextClass(role);
var t=tiles.lastElementChild.cloneNode(true);t.removeAttribute('data-act');t.setAttribute('data-nextclass','1');
setTile(t,'Next class',nc.value,nc.sub);tiles.appendChild(t)}
else if((role==='student'||role==='teacher')&&tiles.children.length>=4){var ex=tiles.querySelector('[data-nextclass]');
if(ex){var n2=nextClass(role),sig=n2.value+'|'+n2.sub;if(ex.dataset.sig!==sig){ex.dataset.sig=sig;setTile(ex,'Next class',n2.value,n2.sub)}}}
if(role==='admin'){while(tiles.children.length>4)tiles.removeChild(tiles.lastElementChild);monitor(tiles)}
}catch(e){}finally{applying=false}}
var undoTimer=null;
function showUndo(msg,restore,expire){var old=document.querySelector('.undo16');if(old)old.remove();clearTimeout(undoTimer);
var barEl=document.createElement('div');barEl.className='undo16';
barEl.innerHTML='<span>'+esc(msg)+'</span><button type="button">Undo</button>';document.body.appendChild(barEl);
var done=false;barEl.querySelector('button').onclick=function(){if(done)return;done=true;clearTimeout(undoTimer);barEl.remove();restore()};
undoTimer=setTimeout(function(){if(done)return;done=true;barEl.remove();if(expire)expire()},12000)}
var MAP={delnotice:{key:'notices',label:'announcement',verb:'Delete'},delmat:{key:'materials',label:'material',verb:'Delete'},delon:{key:'online',label:'online class',verb:'Cancel'}};
document.addEventListener('click',function(e){var btn=e.target.closest&&e.target.closest('[data-act]');if(!btn)return;
var m=MAP[btn.getAttribute('data-act')];if(!m)return;
e.preventDefault();e.stopPropagation();
if(!window.confirm(m.verb+' this '+m.label+'?'))return;
try{var arr=DB[m.key]||[],id=btn.getAttribute('data-id');
var idx=arr.findIndex(function(x){return String(x.id)===String(id)});if(idx<0)return;
var item=arr[idx];arr.splice(idx,1);save();render();
showUndo(m.label.charAt(0).toUpperCase()+m.label.slice(1)+' '+(m.verb==='Cancel'?'cancelled':'deleted')+'.',
function(){arr.splice(Math.min(idx,arr.length),0,item);save();render()},
function(){try{if(item.fid){if(typeof delChunks==='function')delChunks(item.fid);
else if(typeof deleteChunks==='function')deleteChunks(item.fid);
else if(typeof delFileChunks==='function')delFileChunks(item.fid)}}catch(err){}});
}catch(err){}},true);
new MutationObserver(function(){requestAnimationFrame(apply)}).observe(document.body,{childList:true,subtree:true});
apply();})();
/*17 Navigation must always open: home tiles were plain divs with no data-act, student Learning had no V entry, parent had no Study material view/nav, and a stuck NAVBUSY made every go tap dead. Fix all roles, never touch login. */
(function(){
function install(){
try{
if(typeof V==='undefined'||typeof NAV==='undefined'||typeof UI==='undefined')return false;
if(window.__navFix17)return true;window.__navFix17=true;
if(V.student&&!V.student.learning&&typeof learningView==='function')V.student.learning=function(){return learningView(UI.user&&UI.user.cls)};
if(V.parent&&!V.parent.material&&typeof matView==='function')V.parent.material=function(){return matView(UI.user)};
if(NAV.parent&&!NAV.parent.some(function(x){return x[0]==='material'}))NAV.parent.splice(2,0,['material','Study material','book']);
var alias={subjects:'material',material:'subjects',plans:'plan',plan:'plans',dashboard:'home',home:'dashboard'};
Object.keys(NAV).forEach(function(role){if(!V[role])V[role]={};NAV[role].forEach(function(item){var v=item[0];if(!V[role][v]){var a=alias[v];if(a&&V[role][a])V[role][v]=V[role][a];else V[role][v]=function(){return (typeof head==='function'?head(item[1]):'')+'<div class="card"><p class="muted">Nothing here yet.</p></div>'}}})});
var MAP={'attendance':'attendance','study material':'material','material':'material','average marks':'marks','marks':'marks','next test':'tests','tests':'tests','next class':'classes','classes':'classes','students':'students','teachers':'teachers','subjects':'subjects','notices':'notices','feedback':'feedback','reports':'reports','learning':'learning','study plan':'plan','locate':'locate','about':'about'};
function tiles(){try{document.querySelectorAll('#app .tiles>.tile').forEach(function(t){var lab=t.querySelector('.tile-label');var v=MAP[lab?lab.textContent.trim().toLowerCase():''];if(v==='plan'&&UI.role==='teacher')v='plans';if(!v||!V[UI.role]||!V[UI.role][v])return;t.setAttribute('data-act','go');t.setAttribute('data-v',v);t.setAttribute('role','button');t.setAttribute('tabindex','0');t.style.cursor='pointer'})}catch(e){}}
tiles();new MutationObserver(function(){requestAnimationFrame(tiles)}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('tile')&&e.target.getAttribute('data-act')==='go'){e.preventDefault();e.target.click()}});
document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('[data-act="go"][data-v]'):null;if(!b)return;var v=b.getAttribute('data-v');setTimeout(function(){try{if(UI.view===v)return;if(typeof GATE!=='undefined'&&GATE[v]&&typeof modOn==='function'&&!modOn(GATE[v]))return;if(/unsaved/i.test(document.body.innerText||''))return;try{NAVBUSY=false}catch(_){}var sh=document.getElementById('sheet');if(sh)sh.innerHTML='';if(typeof setView==='function')setView(v);else if(typeof render==='function'){UI.view=v;render()}}catch(_){}},900)},true);
return true;
}catch(e){return false}
}
if(!install()){var n=0,t=setInterval(function(){if(install()||++n>50)clearInterval(t)},200)}
})();

/*18 Master checkup: reliable delete/remove/cancel + undo for announcement/material/online class.
   Root causes fixed: (1) window.confirm can be suppressed (installed PWA/iframe) so v16 silently
   did nothing; (2) cloud 3-way merge resurrects a deleted row when the sync base is missing/stale.
   Fix: in-app confirm modal, tombstones in DB.tomb that sync and scrub resurrected rows, undo that
   clears the tombstone, role check, audit entry. Login/password/ID/session untouched.
   Also: admin 'Coming next' placeholders are hidden into one collapsed Upcoming section at the
   bottom with a short list. Window-capture runs before the v16 document-capture handler. */
(function(){
if(window.__fx18)return;window.__fx18=true;
var MAP={delnotice:{key:'notices',label:'announcement',verb:'Delete',roles:['admin','developer','teacher']},
 delmat:{key:'materials',label:'study material',verb:'Remove',roles:['teacher','admin','developer']},
 delon:{key:'online',label:'online class',verb:'Cancel',roles:['teacher','admin','developer']}};
function role(){try{return (typeof UI!=='undefined'&&UI&&((UI.user&&UI.user.role)||UI.role))||''}catch(e){return ''}}
function db(){try{return (typeof DB!=='undefined'&&DB)||null}catch(e){return null}}
function doSave(){try{if(typeof save==='function')save()}catch(e){}}
function doRender(){try{if(typeof render==='function')render()}catch(e){}}
function doToast(s){try{if(typeof toast==='function')toast(s)}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function tomb(d,key){if(!d.tomb||typeof d.tomb!=='object')d.tomb={};if(!Array.isArray(d.tomb[key]))d.tomb[key]=[];return d.tomb[key]}
var css=document.createElement('style');css.textContent=
'.fx18-back{position:fixed;inset:0;z-index:99990;background:rgba(10,12,20,.55);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}'+ 
'.fx18-card{background:#fff;color:#141824;max-width:420px;width:100%;border-radius:16px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.35);box-sizing:border-box;overflow-wrap:anywhere}'+ 
'.fx18-card h3{margin:0 0 8px;font-size:18px}.fx18-card p{margin:0 0 16px;line-height:1.45;opacity:.85}'+ 
'.fx18-row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}'+ 
'.fx18-row button{min-height:44px;padding:10px 18px;border-radius:10px;border:1px solid #c9cede;background:#f4f6fb;color:#141824;font-weight:600;cursor:pointer}'+ 
'.fx18-row button.fx18-yes{background:#c62828;border-color:#c62828;color:#fff}'+ 
'.fx18-undo-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));z-index:99991;background:#141824;color:#fff;border-radius:12px;padding:10px 12px 10px 16px;display:flex;gap:14px;align-items:center;max-width:min(94vw,520px);box-sizing:border-box;box-shadow:0 12px 34px rgba(0,0,0,.35)}'+ 
'.fx18-undo-bar button{min-height:40px;padding:8px 16px;border:0;border-radius:9px;background:#ffd54f;color:#141824;font-weight:700;cursor:pointer}'+ 
'.fx18-upcoming{margin:22px 0 8px;border:1px solid rgba(128,138,165,.35);border-radius:14px;padding:12px 16px}'+ 
'.fx18-upcoming summary{cursor:pointer;font-weight:700;min-height:32px}'+ 
'.fx18-upcoming ul{margin:8px 0 4px;padding-left:20px;line-height:1.7;opacity:.85}'+ 
'[data-act=delnotice],[data-act=delmat],[data-act=delon]{position:relative;z-index:2;pointer-events:auto;min-height:36px}'+ 
'@media (prefers-color-scheme:dark){.fx18-card{background:#1c2130;color:#eef1f8}.fx18-row button{background:#262c3f;color:#eef1f8;border-color:#3a4258}.fx18-row button.fx18-yes{background:#c62828;color:#fff}}'+ 
'html[data-theme=dark] .fx18-card{background:#1c2130;color:#eef1f8}';
document.head.appendChild(css);
function confirmBox(title,body,verb,cb){
 var old=document.querySelector('.fx18-back');if(old)old.remove();
 var back=document.createElement('div');back.className='fx18-back';back.setAttribute('role','dialog');back.setAttribute('aria-modal','true');
 back.innerHTML='<div class="fx18-card"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><div class="fx18-row"><button type="button" class="fx18-no">Keep it</button><button type="button" class="fx18-yes">'+esc(verb)+'</button></div></div>';
 document.body.appendChild(back);
 function close(v){document.removeEventListener('keydown',onKey,true);back.remove();cb(v)}
 function onKey(e){if(e.key==='Escape'){e.preventDefault();close(false)}}
 document.addEventListener('keydown',onKey,true);
 back.addEventListener('click',function(e){if(e.target===back)close(false)});
 back.querySelector('.fx18-no').onclick=function(){close(false)};
 back.querySelector('.fx18-yes').onclick=function(){close(true)};
 var no=back.querySelector('.fx18-no');if(no&&no.focus)no.focus();
}
function undoBar(msg,restore,expire){
 var old=document.querySelector('.fx18-undo-bar');if(old)old.remove();
 var bar=document.createElement('div');bar.className='fx18-undo-bar';
 bar.innerHTML='<span>'+esc(msg)+'</span><button type="button" class="fx18-undo">Undo</button>';
 document.body.appendChild(bar);
 var done=false,timer=setTimeout(function(){if(!done){done=true;bar.remove();if(expire)expire()}},12000);
 bar.querySelector('.fx18-undo').onclick=function(){if(done)return;done=true;clearTimeout(timer);bar.remove();restore()};
}
function audit(d,act,id,title){
 try{if(!Array.isArray(d.fxAudit))d.fxAudit=[];d.fxAudit.push({at:new Date().toISOString(),role:role(),act:act,id:String(id),title:String(title||'').slice(0,120)});if(d.fxAudit.length>200)d.fxAudit=d.fxAudit.slice(-200)}catch(e){}
}
window.addEventListener('click',function(e){
 var btn=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!btn)return;
 var act=btn.getAttribute('data-act'),m=MAP[act];if(!m)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 var r=role();
 if(r&&m.roles.indexOf(r)<0){doToast('Only '+m.roles.join(', ')+' can '+m.verb.toLowerCase()+' this '+m.label+'.');return}
 var d=db();if(!d){doToast('Please wait a moment and try again.');return}
 var arr=Array.isArray(d[m.key])?d[m.key]:[],id=btn.getAttribute('data-id');
 var idx=arr.findIndex(function(x){return x&&String(x.id)===String(id)});
 if(idx<0){doToast('This '+m.label+' is already removed.');scrub(true);return}
 var item=arr[idx];
 var name=item.title||item.name||item.subject||item.topic||'';
 confirmBox(m.verb+' this '+m.label+'?',(name?'"'+name+'" ':'')+'will be removed for everyone. You can undo straight after.',m.verb,function(ok){
  if(!ok)return;
  try{
   var cur=Array.isArray(d[m.key])?d[m.key]:[];
   var i2=cur.findIndex(function(x){return x&&String(x.id)===String(id)});
   if(i2>=0)cur.splice(i2,1);
   var tb=tomb(d,m.key);if(tb.indexOf(String(id))<0)tb.push(String(id));
   audit(d,act,id,name);doSave();doRender();
   doToast(m.label.charAt(0).toUpperCase()+m.label.slice(1)+' '+(m.verb==='Cancel'?'cancelled':'removed')+'.');
   undoBar(m.label.charAt(0).toUpperCase()+m.label.slice(1)+' '+(m.verb==='Cancel'?'cancelled':'removed')+'.',function(){
    try{var t2=tomb(d,m.key),ti=t2.indexOf(String(id));if(ti>=0)t2.splice(ti,1);
     var a2=Array.isArray(d[m.key])?d[m.key]:(d[m.key]=[]);
     if(!a2.some(function(x){return x&&String(x.id)===String(id)}))a2.splice(Math.min(idx,a2.length),0,item);
     audit(d,'undo-'+act,id,name);doSave();doRender();doToast('Restored.')}catch(err){doToast('Could not restore. Please refresh.')}},function(){try{if(item.fid&&typeof delChunks==='function')delChunks(item.fid)}catch(e){}});
  }catch(err){doToast('Could not '+m.verb.toLowerCase()+' this '+m.label+'. Please try again.')}
 });
},true);
function scrub(renderIfChanged){
 var d=db();if(!d||!d.tomb)return;
 var changed=false;
 Object.keys(MAP).forEach(function(act){var key=MAP[act].key,tb=(d.tomb&&d.tomb[key])||[];
  if(!tb.length||!Array.isArray(d[key]))return;
  var before=d[key].length;
  d[key]=d[key].filter(function(x){return !(x&&tb.indexOf(String(x.id))>=0)});
  if(d[key].length!==before)changed=true;});
 if(changed){doSave();if(renderIfChanged!==false)doRender()}
}
var upcomingLabels={};
function upcoming(){
 try{
  var r=role();if(r&&r!=='admin'&&r!=='developer')return;
  var root=document.querySelector('main')||document.getElementById('app')||document.body;if(!root)return;
  var found=[];
  root.querySelectorAll('div,section,li,tr,article').forEach(function(el){
   if(el.closest('.fx18-upcoming')||el.hasAttribute('data-fx18-hidden'))return;
   var txt=(el.textContent||'').replace(/\s+/g,' ').trim();
   if(!/coming next|not added yet/i.test(txt))return;
   if(txt.length>220)return;
   if(el.querySelectorAll('button,[data-act]').length>2)return;
   found.push(el);
  });
  found=found.filter(function(el){return !found.some(function(o){return o!==el&&el.contains(o)})});
  found.forEach(function(el){
   var head=el.querySelector('h1,h2,h3,h4,b,strong');
   var label=head?(head.textContent||'').trim():'';
   if(!label||/coming next|not added/i.test(label))label=(el.textContent||'').replace(/coming next|not added yet/gi,'').replace(/\s+/g,' ').trim();
   label=label.slice(0,60);
   if(label)upcomingLabels[label]=true;
   el.setAttribute('data-fx18-hidden','1');el.style.display='none';
  });
  var labels=Object.keys(upcomingLabels);
  var box=root.querySelector('.fx18-upcoming');
  if(!labels.length){if(box)box.remove();return}
  if(!box){box=document.createElement('details');box.className='fx18-upcoming';root.appendChild(box)}
  else if(box.parentNode!==root||root.lastElementChild!==box)root.appendChild(box);
  var html='<summary>Upcoming</summary><ul>'+labels.map(function(l){return '<li>'+esc(l)+'</li>'}).join('')+'</ul>';
  if(box.dataset.sig!==html){var wasOpen=box.open;box.innerHTML=html;box.dataset.sig=html;box.open=wasOpen}
 }catch(e){}
}
function tick(){scrub(true);upcoming()}
setInterval(tick,1200);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
/* v21 Material card: Remove only removes (v18 confirm/undo for delmat), Open only opens. A Remove tap also opened the material: the open fired on pointer/touch/mouse down, Remove was nested inside Open, or a stretched Open overlay covered Remove. Fix all three; login/password untouched. */
(function(){if(window.__matFix)return;window.__matFix=1;var R='[data-act="delmat"],[data-act="removemat"],[data-act="delmaterial"],[data-act="removematerial"]',O='[data-act="openmat"],[data-act="openmaterial"],[data-act="viewmat"]';
function lab(e){return(((e.getAttribute('aria-label')||'')+' '+(e.textContent||'')).trim())}
function rm(t){if(!t||!t.closest)return null;var h=t.closest(R);if(h)return h;var b=t.closest('button,a,[role="button"],[data-act]');if(b&&/^(remove|delete)(\s+material)?$/i.test(lab(b))){var c=b.closest('[class*="card" i],li,article,section,div');if(c&&(c.querySelector(O)||/\bopen\b/i.test(c.textContent||'')))return b}return null}
['pointerdown','touchstart','mousedown'].forEach(function(x){window.addEventListener(x,function(e){if(rm(e.target))e.stopPropagation()},{capture:true,passive:true})});
window.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&rm(e.target))e.stopPropagation()},true);
window.addEventListener('click',function(e){var b=rm(e.target);if(!b)return;e.stopPropagation();if(b.getAttribute('data-act')==='delmat')return;e.preventDefault();e.stopImmediatePropagation();if(!confirm('Remove this material?'))return;var c=b.closest('[class*="card" i],li,article')||b.parentElement;if(!c)return;var d=c.style.display;c.style.display='none';var t=document.createElement('div');t.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:99999;background:#111827;color:#fff;padding:12px 16px;border-radius:12px;display:flex;gap:16px;font:14px system-ui';t.innerHTML='<span>Material removed</span>';var u=document.createElement('button');u.type='button';u.textContent='Undo';u.style.cssText='background:none;border:0;color:#7dd3fc;font-weight:700;cursor:pointer;font:inherit';u.onclick=function(){c.style.display=d;t.remove()};t.appendChild(u);document.body.appendChild(t);setTimeout(function(){t.remove()},8000)},true);
var s=document.createElement('style');s.textContent='[data-iyeera-remove]{position:relative!important;z-index:6!important;pointer-events:auto!important}';(document.head||document.documentElement).appendChild(s);
function isOpen(e){return (e.matches&&e.matches(O))||(/^(A|BUTTON)$/.test(e.tagName)&&/^open(\s+material)?$/i.test(lab(e)))}
function scan(){document.querySelectorAll(R+',button,a,[role="button"]').forEach(function(el){if(rm(el)!==el)return;el.setAttribute('data-iyeera-remove','1');var p=el.parentElement;while(p&&p!==document.body){if(isOpen(p)&&p.parentElement){p.parentElement.insertBefore(el,p.nextSibling);break}p=p.parentElement}})}
var q=false;function queue(){if(q)return;q=true;setTimeout(function(){q=false;scan()},50)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true});})();
/* v22 Live test: Remove on material cards (Tst/test, 10th Standard) did not open the material, but showed 'already removed' with no confirm/undo - the v18 id lookup misses these cards. Fall back after that toast: confirm, remove the card, tombstone the id, offer Undo. Open untouched; login/password untouched. */
(function(){if(window.__matFix2)return;window.__matFix2=1;
function rowOf(btn){var el=btn.parentElement,best=btn.parentElement;while(el&&el!==document.body){var opens=el.querySelectorAll('button,a');var hasOpen=false,removes=0;opens.forEach(function(b){if(/^open$/i.test((b.textContent||'').trim()))hasOpen=true;if(/^remove$/i.test((b.textContent||'').trim()))removes++});if(hasOpen&&removes===1)best=el;if(removes>1)break;el=el.parentElement}return best}
function tombstone(id,add){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);var v=localStorage.getItem(k);if(!v||v.indexOf('"materials"')<0)continue;var db;try{db=JSON.parse(v)}catch(e){continue}if(!db||!Array.isArray(db.materials))continue;db.__deleted=db.__deleted||{};db.__deleted.materials=db.__deleted.materials||[];if(add){if(db.__deleted.materials.map(String).indexOf(String(id))<0)db.__deleted.materials.push(id)}else{db.__deleted.materials=db.__deleted.materials.filter(function(x){return String(x)!==String(id)})}localStorage.setItem(k,JSON.stringify(db))}}catch(e){}}
function fallback(btn){setTimeout(function(){if(!btn.isConnected)return;if(!/already removed/i.test(document.body.innerText||''))return;if(!confirm('Remove this material?'))return;var row=rowOf(btn);var id=btn.getAttribute('data-id');var disp=row?row.style.display:'';if(row)row.style.display='none';if(id)tombstone(id,true);var t=document.createElement('div');t.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:99999;background:#111827;color:#fff;padding:12px 16px;border-radius:12px;display:flex;gap:16px;font:14px system-ui';t.innerHTML='<span>Material removed</span>';var u=document.createElement('button');u.type='button';u.textContent='Undo';u.style.cssText='background:none;border:0;color:#7dd3fc;font-weight:700;cursor:pointer;font:inherit';u.onclick=function(){if(row)row.style.display=disp;if(id)tombstone(id,false);t.remove()};t.appendChild(u);document.body.appendChild(t);setTimeout(function(){t.remove()},8000)},450)}
window.addEventListener('pointerdown',function(e){var b=e.target.closest?e.target.closest('[data-act="delmat"]'):null;if(b)fallback(b)},true);
window.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var b=e.target.closest?e.target.closest('[data-act="delmat"]'):null;if(b)fallback(b)},true);
})();
/* Inbox: single load only (old v1+v4 double-load caused splash glitch) */
(function(){var s=document.createElement('script');s.src='inbox.js?v=11';s.defer=true;document.head.appendChild(s);})(); /* Pull-to-refresh (phone/PWA): top only, session preserved (plain reload, nothing cleared), login untouched. */ (function(){if(window.__iyeeraPtr)return;window.__iyeeraPtr=1;var __os=document.createElement('style');__os.textContent='html,body{overscroll-behavior-y:none!important}';document.head.appendChild(__os);var sy=0,sx=0,dy=0,pulling=false,armed=false,refreshing=false,el=null,txt=null,ico=null;function ensure(){if(el&&el.isConnected)return el;el=document.createElement('div');el.id='iyeera-ptr';el.setAttribute('aria-hidden','true');el.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 76px);transform:translate(-50%,-64px);z-index:40;pointer-events:none;display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:99px;background:var(--surface,#fff);color:var(--ink,#1c1a15);border:1px solid var(--line,#e7e2d6);box-shadow:0 8px 28px rgba(60,40,0,.18);font:700 13px system-ui,sans-serif;opacity:0;will-change:transform,opacity';ico=document.createElement('span');ico.textContent='↓';ico.style.cssText='display:inline-block;transition:transform .18s ease;font-size:15px;line-height:1';txt=document.createElement('span');txt.textContent='Pull to refresh';el.appendChild(ico);el.appendChild(txt);document.body.appendChild(el);return el}function show(y,ready){ensure();var ty=Math.min(72,y*.45);el.style.transition='none';el.style.opacity=String(Math.min(1,ty/36));el.style.transform='translate(-50%,'+(ty-64)+'px)';ico.style.transform=ready?'rotate(180deg)':'rotate(0deg)';txt.textContent=ready?'Release to refresh':'Pull to refresh'}function hide(){if(!el)return;el.style.transition='transform .24s cubic-bezier(.22,1,.36,1),opacity .2s ease';el.style.transform='translate(-50%,-64px)';el.style.opacity='0'}function blocked(t){return !t||!t.closest||t.closest('input,textarea,select,[contenteditable="true"],.ibx-wrap,.modal,.sheet,dialog,[role="dialog"]')}document.addEventListener('touchstart',function(e){if(refreshing||e.touches.length!==1||window.scrollY>0||blocked(e.target)){armed=false;return}armed=true;pulling=false;dy=0;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});document.addEventListener('touchmove',function(e){if(!armed||refreshing||e.touches.length!==1)return;var dx=e.touches[0].clientX-sx;dy=e.touches[0].clientY-sy;if(window.scrollY>0){armed=false;return}if(dy>2&&Math.abs(dx)<=dy*1.2&&e.cancelable)e.preventDefault();if(dy<12||Math.abs(dx)>dy*1.2){if(!pulling&&dy<-8)armed=false;return}pulling=true;show(dy,dy>90)},{passive:false});function end(){if(!armed)return;armed=false;if(pulling&&dy>90&&window.scrollY<=0){refreshing=true;ensure();el.style.transition='transform .18s ease,opacity .18s ease';el.style.opacity='1';el.style.transform='translate(-50%,0)';ico.textContent='↻';ico.style.transform='';txt.textContent='Refreshing…';setTimeout(function(){location.reload()},180)}else hide();pulling=false;dy=0}document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true});})();
