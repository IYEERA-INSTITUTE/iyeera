/* IYEERA Developer Monitor v4 — auto-refresh (15s + DB-change + manual Refresh), same theme — live tech data tiles — dashboard front page continuation — Developer only, invisible to all other roles.
   Presence heartbeat + login counters (zzpresence_v1 / zzmonitor_v1).
   Login/ID/password/data untouched. */
(function(){
'use strict';
if(window.__iyeeraMonitor)return;window.__iyeeraMonitor=1;
function col(){try{var sy=null;try{sy=SY}catch(e){}if(sy&&sy.col)return sy.col;if(!window.firebase||!firebase.firestore)return null;var app=firebase.apps&&firebase.apps.length?firebase.app():firebase.initializeApp(window.IYEERA_FIREBASE);return firebase.firestore(app).collection('iyeera')}catch(e){return null}}
function sess(){try{var s=JSON.parse(localStorage.getItem('iyeera.sess')||'null');return s&&s.id?s:null}catch(e){return null}}
function me(){try{if(typeof UI!=='undefined'&&UI.user)return{id:UI.user.id,role:UI.role,name:UI.user.name||'',cls:UI.user.cls||''}}catch(e){}var s=sess();return s?{id:s.id,role:s.role,name:'',cls:''}:null}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var lastBeat=0,lastId='';
function beat(){
 var u=me();if(!u||document.hidden)return;var c=col();if(!c)return;
 var now=Date.now();if(u.id===lastId&&now-lastBeat<150000)return;lastBeat=now;
 var first=u.id!==lastId;lastId=u.id;
 var rec={};rec['u_'+u.id.replace(/[^A-Za-z0-9]/g,'_')]={id:u.id,role:u.role,name:u.name,cls:u.cls,ts:now};
 c.doc('zzpresence_v1').set(rec,{merge:true}).catch(function(){});
 if(first){
  try{if(sessionStorage.getItem('iyeera.mon.login')===u.id+today())return;sessionStorage.setItem('iyeera.mon.login',u.id+today())}catch(e){}
  var inc=firebase.firestore.FieldValue.increment(1),o={};o['logins_'+today()]=inc;o['logins_'+today()+'_'+u.role]=inc;
  o['last_'+today()]=firebase.firestore.FieldValue.arrayUnion({id:u.id,role:u.role,name:u.name,cls:u.cls,ts:now});
  c.doc('zzmonitor_v1').set(o,{merge:true}).catch(function(){});
 }
}
setInterval(beat,30000);setTimeout(beat,2500);
document.addEventListener('visibilitychange',function(){if(!document.hidden){lastBeat=0;beat()}});

/* ---------- Developer dashboard ---------- */
var css=document.createElement('style');css.textContent=
'#monDash{margin-top:14px;font-family:system-ui,-apple-system,sans-serif;color:#1c1917}'+
'.monDashHead{display:flex;justify-content:space-between;align-items:baseline;margin:6px 2px 12px}.monDashHead h3{margin:0;font-size:20px;letter-spacing:-.4px}.monDashHead p{margin:0;color:#78716c;font-size:12px}'+
'#view.monTheme .tiles{gap:14px}'+
'#view.monTheme .tile,#view.monTheme .card{background:#f5f4f2;border:0;border-radius:24px;box-shadow:9px 9px 20px #d8d5d2,-9px -9px 20px #ffffff}'+
'#view.monTheme .tile{padding:16px;min-height:118px;justify-content:center;opacity:0;transform:translateY(16px) scale(.97);animation:monIn .65s cubic-bezier(.2,.9,.25,1.15) forwards}'+
'#view.monTheme .tile:nth-child(2){animation-delay:60ms}#view.monTheme .tile:nth-child(3){animation-delay:120ms}#view.monTheme .tile:nth-child(4){animation-delay:180ms}#view.monTheme .tile:nth-child(5){animation-delay:240ms}#view.monTheme .tile:nth-child(6){animation-delay:300ms}'+
'#view.monTheme .tile b{font-size:40px;font-weight:800;letter-spacing:-1.5px;font-variant-numeric:tabular-nums}'+
'#view.monTheme .tile span{font-size:12px;font-weight:700;color:#57534e}'+'#view.monTheme.monSettled .tile{animation:none;opacity:1;transform:none}'+
'.monGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}'+
'@media(max-width:720px){.monGrid{grid-template-columns:repeat(2,1fr)}}'+
'.monTile{background:#f5f4f2;border-radius:24px;padding:16px;min-height:150px;box-shadow:9px 9px 20px #d8d5d2,-9px -9px 20px #ffffff;opacity:0;transform:translateY(16px) scale(.97);animation:monIn .65s cubic-bezier(.2,.9,.25,1.15) forwards}'+
'@keyframes monIn{to{opacity:1;transform:none}}'+
'.monGrid.settled .monTile{animation:none;opacity:1;transform:none}'+
'.monTile.wide{grid-column:span 2}@media(max-width:720px){.monTile.wide{grid-column:span 2}}'+
'.monRefresh{border:0;cursor:pointer;font:inherit;font-size:12px;font-weight:800;color:#ea580c;background:#f5f4f2;border-radius:999px;padding:8px 16px;box-shadow:5px 5px 12px #d8d5d2,-5px -5px 12px #ffffff;transition:transform .25s cubic-bezier(.2,.9,.3,1.2),box-shadow .25s}.monRefresh:active{transform:scale(.94);box-shadow:inset 4px 4px 9px #d8d5d2,inset -4px -4px 9px #ffffff}.monRefresh.spin{animation:monSpin .7s linear}@keyframes monSpin{to{transform:rotate(360deg)}}'+'.monLab{font-size:12px;font-weight:700;color:#57534e;display:flex;justify-content:space-between}.monLab b{color:#ea580c}'+
'.monBig{font-size:40px;font-weight:800;letter-spacing:-1.5px;margin:8px 0 2px;font-variant-numeric:tabular-nums}'+
'.monSub{font-size:12px;color:#78716c;line-height:1.5}'+
'.monBars{display:flex;align-items:flex-end;gap:7px;height:74px;margin-top:12px}.monBars i{flex:1;border-radius:7px 7px 3px 3px;background:#d6d3d1;min-height:5px;transition:height 1s cubic-bezier(.2,.9,.3,1.2)}.monBars i.hot{background:#f97316}'+
'.monHeat{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:14px}.monHeat i{aspect-ratio:1;border-radius:7px;background:#e7e5e4;box-shadow:inset 2px 2px 5px #d6d3d1,inset -2px -2px 5px #fff}.monHeat i.on{background:#fb923c}.monHeat i.max{background:#ea580c}'+
'.monRow{display:flex;justify-content:space-between;gap:10px;padding:9px 2px;border-bottom:1px solid #e7e5e4;font-size:13px}.monRow:last-child{border:0}'+
'.monDot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#22c55e;margin-right:7px;box-shadow:0 0 0 0 rgba(34,197,94,.5);animation:monPulse 1.8s infinite}'+
'@keyframes monPulse{70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}'+
'.monHBar{display:grid;grid-template-columns:86px 1fr 52px;align-items:center;gap:8px;font-size:11px;color:#57534e;margin-top:7px}.monHBar i{height:9px;border-radius:99px;background:#e7e5e4;box-shadow:inset 2px 2px 5px #d6d3d1,inset -2px -2px 5px #fff;overflow:hidden;display:block}.monHBar i b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#fb923c,#ea580c);transition:width 1s cubic-bezier(.2,.9,.3,1.2)}.monHBar em{font-style:normal;text-align:right;font-weight:800;color:#1c1917;font-variant-numeric:tabular-nums}'+'.monTech{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.85;color:#44403c}.monTech b{color:#ea580c}'+'.monNeedle{transition:transform 1.4s cubic-bezier(.2,.9,.3,1.25);transform-origin:50% 88%}'+
'.monRing{transition:stroke-dashoffset 1.4s cubic-bezier(.2,.9,.3,1)}'+
'@media(prefers-reduced-motion:reduce){.monTile,#view.monTheme .tile{animation:none;opacity:1;transform:none}.monNeedle,.monRing,.monBars i{transition:none}}';
document.head.appendChild(css);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmtB(b){if(b>=1073741824)return(b/1073741824).toFixed(2)+' GB';if(b>=1048576)return(b/1048576).toFixed(1)+' MB';if(b>=1024)return Math.round(b/1024)+' KB';return b+' B'}
function ago(ts){var s=Math.max(0,Math.round((Date.now()-ts)/1000));if(s<60)return'now';if(s<3600)return Math.round(s/60)+' min ago';return Math.round(s/3600)+' hr ago'}
function gauge(pct,label,val,sub){
 var ang=-90+Math.min(100,pct)*1.8;
 return '<div class="monLab"><span>'+label+'</span><b>'+pct.toFixed(1)+'%</b></div>'+
 '<svg viewBox="0 0 120 78" style="width:100%;max-width:170px;display:block;margin:4px auto 0"><path d="M12 68 A52 52 0 0 1 108 68" fill="none" stroke="#e7e5e4" stroke-width="11" stroke-linecap="round"/>'+
 '<path d="M12 68 A52 52 0 0 1 108 68" fill="none" stroke="#f97316" stroke-width="11" stroke-linecap="round" stroke-dasharray="164" stroke-dashoffset="'+(164-Math.min(100,pct)*1.64)+'"/>'+
 '<g class="monNeedle" style="transform:rotate('+ang+'deg)"><line x1="60" y1="68" x2="60" y2="30" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="60" cy="68" r="6" fill="#1c1917"/></svg>'+
 '<div style="text-align:center"><div class="monBig" style="font-size:26px;margin:0">'+val+'</div><div class="monSub">'+sub+'</div></div>';
}
function donut(pct,label,val,sub){
 var c=2*Math.PI*34;
 return '<div class="monLab"><span>'+label+'</span><b>'+Math.round(pct)+'%</b></div>'+
 '<svg viewBox="0 0 90 90" style="width:104px;display:block;margin:8px auto 0"><circle cx="45" cy="45" r="34" fill="none" stroke="#e7e5e4" stroke-width="11"/>'+
 '<circle class="monRing" cx="45" cy="45" r="34" fill="none" stroke="#22c55e" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-Math.min(1,pct/100)))+'" transform="rotate(-90 45 45)"/>'+
 '<text x="45" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#1c1917">'+val+'</text></svg><div class="monSub" style="text-align:center">'+sub+'</div>';
}
function countUps(root){
 root.querySelectorAll('[data-count]').forEach(function(el,i){
  var to=parseFloat(el.getAttribute('data-count')),dec=(el.getAttribute('data-count').split('.')[1]||'').length,suf=el.getAttribute('data-suf')||'',t0=performance.now()+i*90;
  function step(t){var k=Math.min(1,Math.max(0,(t-t0)/950));k=1-Math.pow(1-k,3);el.textContent=(to*k).toFixed(dec)+suf;if(k<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
 });
}
var state={presence:{},mon:{},push:'checking…',pushMs:null},volCache={at:0,rows:[]},monStarted=false,monSettled=false,lastRender=0,lastHealth=0,lastSig='';

function arr(x){return Array.isArray(x)?x:[]}
function dayOff(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function hbars(rows){var mx=Math.max(1,Math.max.apply(null,rows.map(function(r){return r[1]})));return rows.map(function(r){return '<div class="monHBar"><span>'+esc(r[0])+'</span><i><b style="width:'+Math.max(3,r[1]/mx*100)+'%"></b></i><em>'+esc(r[2]!=null?r[2]:r[1])+'</em></div>'}).join('')}
function volumes(db){
 if(Date.now()-volCache.at<15000&&volCache.rows.length)return volCache.rows;
 var keys=[['students','Students'],['teachers','Teachers'],['materials','Materials'],['attendance','Attendance'],['marks','Marks'],['tests','Tests'],['feedback','Feedback'],['notices','Notices'],['online','Online'],['audit','Audit log'],['plans','Plans'],['timetable','Timetable']];
 var rows=keys.map(function(k){var n=0;try{n=JSON.stringify(db[k[0]]||[]).length}catch(e){}return[k[1],n,fmtB(n)]});
 volCache={at:Date.now(),rows:rows};return rows;
}

function dbSig(){try{var db=DB||{};var a=arr(db.audit);return [arr(db.students).length,arr(db.teachers).length,arr(db.admins).length,arr(db.materials).length,arr(db.tests).length,arr(db.notices).length,arr(db.feedback).length,arr(db.attendance).length,arr(db.online).length,a.length,a.length?(a[a.length-1].ts||0):0,Object.keys(db.marks||{}).length].join('|')}catch(e){return ''}}
function checkHealth(){lastHealth=Date.now();var t0=Date.now();fetch('https://iyeera-push.iyeerainstitutebackend.workers.dev/health').then(function(r){state.push=r.ok?'online':'error';state.pushMs=Date.now()-t0;renderMon()}).catch(function(){state.push='offline';state.pushMs=null;renderMon()})}
function refreshMon(manual){lastBeat=0;beat();volCache.at=0;lastSig=dbSig();renderMon();if(manual||Date.now()-lastHealth>60000)checkHealth();var u=document.getElementById('monUpdated');if(u)u.textContent='Updated '+new Date().toLocaleTimeString()+' · auto 15s';}
function renderMon(){
  var grid=document.getElementById('monGrid');if(!grid)return;lastRender=Date.now();
  var db={};try{db=DB||{}}catch(e){}
  var now=Date.now(),people=Object.keys(state.presence).map(function(k){return state.presence[k]}).filter(function(p){return p&&p.id});
  var live=people.filter(function(p){return now-p.ts<300000}).sort(function(a,b){return b.ts-a.ts});
  var seenToday=people.filter(function(p){return new Date(p.ts).toDateString()===new Date().toDateString()});
  var td=today(),logins=state.mon['logins_'+td]||0;
  var roles=['student','parent','teacher','admin'].map(function(r){return[r,state.mon['logins_'+td+'_'+r]||0]});
  var maxRole=Math.max(1,Math.max.apply(null,roles.map(function(r){return r[1]})));
  var mats=db.materials||[],fileBytes=mats.reduce(function(a,m){return a+(m.fsize||0)},0);
  var upToday=mats.filter(function(m){return m.date===td}).reduce(function(a,m){return a+(m.fsize||0)},0);
  var dbBytes=0;try{dbBytes=JSON.stringify(db).length}catch(e){}
  var storage=fileBytes+dbBytes,storagePct=storage/1073741824*100;
  var totalUsers=(db.students||[]).length*2+(db.teachers||[]).length+(db.admins||[]).length;
  var auditToday=(db.audit||[]).filter(function(a){return new Date(a.ts).toDateString()===new Date().toDateString()});
  var hours=new Array(24).fill(0);auditToday.forEach(function(a){hours[new Date(a.ts).getHours()]++});
  var maxH=Math.max(1,Math.max.apply(null,hours));
  var heat=hours.map(function(h){return '<i class="'+(h===maxH&&h>0?'max':h>0?'on':'')+'" title="'+h+'"></i>'}).join('');
  var records=(db.students||[]).length+(db.teachers||[]).length+mats.length+(db.tests||[]).length+(db.notices||[]).length+(db.feedback||[]).length;
  var tiles=[];
  tiles.push('<div class="monTile" style="animation-delay:0ms">'+gauge(storagePct,'Firebase storage · free 1 GB',fmtB(storage),fmtB(1073741824-storage)+' free · data '+fmtB(dbBytes)+' · files now '+fmtB(fileBytes))+'</div>');
  tiles.push('<div class="monTile" style="animation-delay:35ms">'+gauge(0,'R2 file storage · free 10 GB','0 B','10.0 GB free · planned, not connected yet<br>Material files will move here · total planned 11 GB')+'</div>');
  tiles.push('<div class="monTile" style="animation-delay:70ms">'+donut(totalUsers?live.length/totalUsers*100:0,'Live now',live.length,'of '+totalUsers+' accounts · seen today '+seenToday.length)+'</div>');
  tiles.push('<div class="monTile" style="animation-delay:140ms"><div class="monLab"><span>Logins today</span><b>'+td+'</b></div><div class="monBig" data-count="'+logins+'">0</div><div class="monSub">Counting from Monitor start. Each device session once.</div><div class="monBars">'+roles.map(function(r){return '<i class="'+(r[1]===maxRole&&r[1]>0?'hot':'')+'" style="height:'+Math.max(6,r[1]/maxRole*100)+'%"></i>'}).join('')+'</div><div class="monSub">'+roles.map(function(r){return r[0]+' '+r[1]}).join(' · ')+'</div></div>');
  tiles.push('<div class="monTile" style="animation-delay:210ms"><div class="monLab"><span>Upload today</span><b>'+mats.filter(function(m){return m.date===td}).length+' files</b></div><div class="monBig" data-count="'+(upToday/1048576).toFixed(2)+'" data-suf=" MB">0</div><div class="monSub">Material uploaded today. Total files '+mats.length+' · '+fmtB(fileBytes)+'</div></div>');
  tiles.push('<div class="monTile" style="animation-delay:280ms"><div class="monLab"><span>Activity today</span><b>'+auditToday.length+' actions</b></div><div class="monHeat">'+heat+'</div><div class="monSub" style="margin-top:9px">Hour by hour · darker = busier</div></div>');
  tiles.push('<div class="monTile" style="animation-delay:350ms"><div class="monLab"><span>Push server</span><b>'+esc(state.push)+'</b></div><div class="monBig" data-count="'+records+'">0</div><div class="monSub">Records · students '+(db.students||[]).length+' · teachers '+(db.teachers||[]).length+' · tests '+(db.tests||[]).length+'</div></div>');

  /* --- Live tech data tiles (Developer only, counts only — no phone/password/feedback text) --- */
  var attToday=arr(db.attendance).filter(function(r){return r&&r.date===td});
  var attP=0,attA=0;attToday.forEach(function(r){Object.keys(r.marks||{}).forEach(function(k){if(r.marks[k]==='A')attA++;else attP++})});
  var attTot=attP+attA,attPct=attTot?attP/attTot*100:0;
  tiles.push('<div class="monTile" style="animation-delay:385ms">'+donut(attPct,'Attendance today',attTot?Math.round(attPct)+'%':'–',attTot?('Present '+attP+' · Absent '+attA+' · '+attToday.length+' sessions'):'Not marked yet today')+'</div>');
  var clsMap={};arr(db.students).forEach(function(x){var c=String(x.cls||'?');clsMap[c]=(clsMap[c]||0)+1});
  var clsRows=Object.keys(clsMap).sort().map(function(c){return['Class '+c,clsMap[c]]});
  tiles.push('<div class="monTile" style="animation-delay:420ms"><div class="monLab"><span>Class strength</span><b>'+arr(db.students).length+' students</b></div><div style="margin-top:8px">'+(clsRows.length?hbars(clsRows):'<div class="monSub">No students yet.</div>')+'</div><div class="monSub" style="margin-top:9px">Teachers '+arr(db.teachers).length+' · Admins '+arr(db.admins).length+'</div></div>');
  var weekAgo=dayOff(-6),matWeek=mats.filter(function(m){return m.date>=weekAgo}).length;
  var subjSet={};mats.forEach(function(m){if(m.subject)subjSet[m.subject]=1});
  var typeMap={};mats.forEach(function(m){var t=String(m.type||'File');typeMap[t]=(typeMap[t]||0)+1});
  var typeRows=Object.keys(typeMap).sort(function(a,b){return typeMap[b]-typeMap[a]}).slice(0,4).map(function(t){return[t,typeMap[t]]});
  tiles.push('<div class="monTile" style="animation-delay:455ms"><div class="monLab"><span>Material library</span><b>'+matWeek+' this week</b></div><div class="monBig" data-count="'+mats.length+'">0</div><div class="monSub">'+Object.keys(subjSet).length+' subjects · '+fmtB(fileBytes)+' files</div>'+(typeRows.length?hbars(typeRows):'')+'</div>');
  var tests=arr(db.tests),testsWeek=tests.filter(function(t){return t.date>=td&&t.date<=dayOff(7)}).length;
  var marksEntries=0;Object.keys(db.marks||{}).forEach(function(k){marksEntries+=Object.keys(db.marks[k]||{}).length});
  tiles.push('<div class="monTile" style="animation-delay:490ms"><div class="monLab"><span>Tests &amp; marks</span><b>'+testsWeek+' next 7 days</b></div><div class="monBig" data-count="'+tests.length+'">0</div><div class="monSub">Published '+tests.filter(function(t){return t.published}).length+' · Marks entries '+marksEntries+'</div></div>');
  var online=arr(db.online),onToday=online.filter(function(o){return o.date===td}).length,onAhead=online.filter(function(o){return o.date>=td}).length;
  var ttToday=arr(db.timetable).filter(function(x){return x.dow===new Date().getDay()}).length;
  tiles.push('<div class="monTile" style="animation-delay:525ms"><div class="monLab"><span>Classes</span><b>'+onToday+' online today</b></div><div class="monBig" data-count="'+onAhead+'">0</div><div class="monSub">Online ahead · Timetable today '+ttToday+' · Recordings '+online.filter(function(o){return o.recording}).length+'</div></div>');
  var fb=arr(db.feedback),fbNew=fb.filter(function(f){return f.status==='New'}).length,notices=arr(db.notices);
  tiles.push('<div class="monTile" style="animation-delay:560ms"><div class="monLab"><span>Feedback &amp; notices</span><b>'+fbNew+' new</b></div><div class="monBig" data-count="'+fb.length+'">0</div><div class="monSub">Feedback total · Notices '+notices.length+(notices.length?' · Latest '+esc(notices.slice().sort(function(a,b){return a.date<b.date?1:-1})[0].date||''):'')+'</div></div>');
  var login7=[];for(var di=6;di>=0;di--){var dd=dayOff(-di);login7.push([dd.slice(5),state.mon['logins_'+dd]||0])}
  var peakH=hours.indexOf(maxH);
  tiles.push('<div class="monTile" style="animation-delay:595ms"><div class="monLab"><span>Logins · 7 days</span><b>peak '+(maxH>0?peakH+':00':'–')+'</b></div><div class="monBars">'+login7.map(function(r){var mx7=Math.max(1,Math.max.apply(null,login7.map(function(x){return x[1]})));return '<i class="'+(r[1]===mx7&&r[1]>0?'hot':'')+'" style="height:'+Math.max(6,r[1]/mx7*100)+'%"></i>'}).join('')+'</div><div class="monSub">'+login7.map(function(r){return r[0]+' '+r[1]}).join(' · ')+'</div></div>');
  var planTopics=0,planDone=0;Object.keys(db.plans||{}).forEach(function(k){arr((db.plans[k]||{}).topics).forEach(function(t){planTopics++;if(t.status==='Done')planDone++})});
  tiles.push('<div class="monTile" style="animation-delay:630ms">'+donut(planTopics?planDone/planTopics*100:0,'Syllabus progress',planTopics?Math.round(planDone/planTopics*100)+'%':'–',planDone+' of '+planTopics+' topics done')+'</div>');
  tiles.push('<div class="monTile wide" style="animation-delay:665ms"><div class="monLab"><span>Data volume by collection</span><b>'+fmtB(dbBytes)+' total data</b></div><div style="margin-top:6px">'+hbars(volumes(db))+'</div><div class="monSub" style="margin-top:9px">Live size in Firestore data (material files separate: '+fmtB(fileBytes)+')</div></div>');
  var lastAudit=arr(db.audit).length?Math.max.apply(null,arr(db.audit).map(function(a){return a.ts||0})):0;
  var conn=(navigator.connection&&(navigator.connection.effectiveType||''))||'';
  var plat=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
  tiles.push('<div class="monTile wide" style="animation-delay:700ms"><div class="monLab"><span>System health</span><b>'+(navigator.onLine?'online':'offline')+'</b></div><div class="monTech" style="margin-top:8px">push-server <b>'+esc(state.push)+'</b>'+(state.pushMs!=null?' · <b>'+state.pushMs+' ms</b>':'')+' · cache <b>iyeera-v150</b><br>records <b>'+records+'</b> · audit today <b>'+auditToday.length+'</b> · last change <b>'+(lastAudit?ago(lastAudit):'–')+'</b><br>device <b>'+esc(plat)+'</b> · screen <b>'+screen.width+'×'+screen.height+'</b>'+(conn?' · network <b>'+esc(conn)+'</b>':'')+'<br>updated <b>'+new Date().toLocaleTimeString()+'</b> · auto-refresh 15s · Developer only</div></div>');
  tiles.push('<div class="monTile wide" style="animation-delay:420ms"><div class="monLab"><span>Live users</span><b>'+live.length+' online</b></div>'+
   (live.length?live.slice(0,20).map(function(p){return '<div class="monRow"><span><span class="monDot"></span><b>'+esc(p.name||p.id)+'</b> <span style="color:#78716c">'+esc(p.id)+'</span></span><span style="color:#78716c">'+esc(p.role)+(p.cls?' · Class '+esc(p.cls):'')+' · '+ago(p.ts)+'</span></div>'}).join(''):'<div class="monSub" style="margin-top:12px">No one live right now. Users appear here within a minute of opening the app.</div>')+'</div>');
  var last=(state.mon['last_'+td]||[]).slice().sort(function(a,b){return b.ts-a.ts});
  tiles.push('<div class="monTile" style="animation-delay:490ms"><div class="monLab"><span>Latest logins</span><b>today</b></div>'+
   (last.length?last.slice(0,6).map(function(p){return '<div class="monRow"><span><b>'+esc(p.name||p.id)+'</b></span><span style="color:#78716c">'+esc(p.role)+' · '+ago(p.ts)+'</span></div>'}).join(''):'<div class="monSub" style="margin-top:12px">No new login counted yet today.</div>')+'</div>');
  tiles.push('<div class="monTile wide" style="animation-delay:560ms"><div class="monLab"><span>Free limits</span><b>Firebase Spark</b></div><div class="monSub" style="margin-top:10px;line-height:1.9">Firebase storage 1 GB · R2 file storage 10 GB planned (not connected yet) · Reads 50,000/day · Writes 20,000/day · Deletes 20,000/day<br>Push (Cloudflare) 100,000 requests/day · FCM no per-message limit<br>Exact read/write counts live in Firebase Console; this page shows real app-side usage.</div></div>');
  grid.innerHTML=tiles.join('');if(monSettled){grid.classList.add('settled');grid.querySelectorAll('[data-count]').forEach(function(el){el.textContent=el.getAttribute('data-count')+(el.getAttribute('data-suf')||'')})}else{countUps(grid);setTimeout(function(){monSettled=true;var g=document.getElementById('monGrid');if(g)g.classList.add('settled')},1600)}
}
function startMon(){
 if(monStarted)return;
 var c=col();if(!c)return; /* Firebase not ready yet: retry on next ensureDash tick, never stuck */
 monStarted=true;
 c.doc('zzpresence_v1').onSnapshot(function(d){state.presence=d.exists?d.data():{};renderMon()},function(){monStarted=false});
 c.doc('zzmonitor_v1').onSnapshot(function(d){state.mon=d.exists?d.data():{};renderMon()},function(){monStarted=false});
 checkHealth();
}
function ensureDash(){
 var u=me(),view=document.getElementById('view');
 var onDash=false;try{onDash=typeof UI!=='undefined'&&UI.view==='dashboard'}catch(e){}
 if(!u||u.role!=='developer'||!view||!onDash){
  var old=document.getElementById('monDash');if(old)old.remove();
  if(view)view.classList.remove('monTheme');
  return;
 }
 var tiles=view.querySelector('.tiles');if(!tiles)return;
 view.classList.add('monTheme');if(monSettled)view.classList.add('monSettled');
 if(!document.getElementById('monDash')){
  var sec=document.createElement('section');sec.id='monDash';
  sec.innerHTML='<div class="monDashHead"><h3>Monitor</h3><p id="monUpdated">Live server usage · Developer only</p><button type="button" class="monRefresh" id="monRefreshBtn" aria-label="Refresh monitor data">↻ Refresh</button></div><div class="monGrid" id="monGrid"><div class="monTile wide"><div class="monLab"><span>Loading live data…</span></div></div></div>';
  tiles.parentNode.insertBefore(sec,tiles.nextSibling);
  var rb=document.getElementById('monRefreshBtn');if(rb)rb.addEventListener('click',function(){rb.classList.remove('spin');void rb.offsetWidth;rb.classList.add('spin');refreshMon(true)});
  refreshMon(false);
 }
 startMon();
 if(!document.hidden){
  var sig=dbSig();
  if(sig!==lastSig){lastSig=sig;renderMon()}
  else if(Date.now()-lastRender>=15000){renderMon();var u2=document.getElementById('monUpdated');if(u2)u2.textContent='Updated '+new Date().toLocaleTimeString()+' · auto 15s';if(Date.now()-lastHealth>60000)checkHealth()}
 }
}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&document.getElementById('monDash'))refreshMon(false)});
setInterval(ensureDash,700);setTimeout(ensureDash,500);
})();
