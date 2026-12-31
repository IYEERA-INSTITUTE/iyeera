/* IYEERA Inbox v6 - additive only. Does not touch login, password, ID verification, hashing, main data schema, backup merge, or existing save/sync. Reads signed-in role/user from app state (read-only) and data copy from local storage. Automatic messages go ONLY to student+parent of the ticked/matching standard, for every standard. Manual messages live in a separate Firestore document (zzinbox_v1), which main sync excludes (docIds < zfile_). Push FCM is NOT wired yet: no VAPID key / sender backend in repo, so only permission prompt + in-app inbox are provided. No notification toggle. */
(function(){
'use strict';if(window.__iyeeraInbox)return;window.__iyeeraInbox=1;
var FILTERS=[['all','All'],['announcement','Announcements'],['material','Materials'],['class','Classes'],['report','Reports']];
var BASE_CLASSES=['8th Standard','9th Standard','10th Standard','11th Standard'];
var BASE_SUBJECTS=['Maths','Science','English','Social Science','Physics','Chemistry','Biology'];
var state={filter:'all',manual:[],dev:[],devLoaded:false,manualLoaded:false,open:false,lastUserKey:'',dbCache:null,dbAt:0};
function gUI(){try{return UI}catch(e){return null}}
function gDB(){try{if(typeof DB!=='undefined'&&DB)return DB}catch(e){}var now=Date.now();if(state.dbCache&&now-state.dbAt<2000)return state.dbCache;try{var raw=localStorage.getItem('iyeera-portal-v1');state.dbCache=raw?JSON.parse(raw):null;state.dbAt=now;return state.dbCache}catch(e){return null}}
function role(){var u=gUI();return u?String(u.role||''):''}
function user(){var u=gUI();return u?(u.user||null):null}
function signedIn(){return !!user()}
function userKey(){var u=user();return u?String(u.id||u.uid||u.name||role()):''}
function myCls(){var u=user(),db=gDB();if(u){if(u.cls||u.class)return String(u.cls||u.class);if(u.childCls)return String(u.childCls);if(db&&u.studentId){var s=(db.students||[]).filter(function(x){return x&&(x.id===u.studentId||x.uid===u.studentId)})[0];if(s&&(s.cls||s.class))return String(s.cls||s.class)}}return ''}
function inboxCol(){try{var sy=null;try{sy=SY}catch(e){}if(sy&&sy.col)return sy.col;if(!window.firebase||!firebase.firestore)return null;var app=firebase.apps&&firebase.apps.length?firebase.app():firebase.initializeApp(window.IYEERA_FIREBASE);return firebase.firestore(app).collection('iyeera')}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function allClasses(){return BASE_CLASSES.slice()}
function allSubjects(){var db=gDB(),seen={},out=[];var list=(db&&Array.isArray(db.subjects)&&db.subjects.length)?db.subjects:BASE_SUBJECTS;list.forEach(function(x){x=String(x||'').trim();if(x&&!seen[x]){seen[x]=1;out.push(x)}});return out.length?out:BASE_SUBJECTS.slice()}
function clsNum(c){var m=/(\d+)/.exec(String(c||''));return m?+m[1]:0}
function pairParts(pair){var i=String(pair||'').indexOf('|');return i<0?{cls:String(pair||''),subject:''}:{cls:String(pair).slice(0,i),subject:String(pair).slice(i+1)}}
function pairLabel(m){if(m&&Array.isArray(m.pairs)&&m.pairs.length)return m.pairs.map(function(pair){var q=pairParts(pair);return q.cls+(q.subject==='*'?' · All subjects':q.subject?' · '+q.subject:'')}).join(', ');return (m&&m.classes&&m.classes.length)?m.classes.join(', '):'All'}
function teacherHasPair(pair){var u=user();if(!u)return false;var q=pairParts(pair);var subs=Array.isArray(u.subjects)&&u.subjects.length?u.subjects:(u.subject?[u.subject]:[]);if(u.assign&&typeof u.assign==='object'){if(q.subject==='*')return subs.some(function(x){return Array.isArray(u.assign[x])&&u.assign[x].some(function(c){return clsNum(c)===clsNum(q.cls)})});return Array.isArray(u.assign[q.subject])&&u.assign[q.subject].some(function(c){return clsNum(c)===clsNum(q.cls)})}if(q.subject!=='*'&&subs.indexOf(q.subject)<0)return false;return Array.isArray(u.classes)&&u.classes.some(function(c){return clsNum(c)===clsNum(q.cls)})}
function tsOf(o){var t=o&&(o.ts||o.time||o.createdAt||o.date);var n=typeof t==='number'?t:Date.parse(t||'');return isNaN(n)?0:n}
function fmtTime(t){if(!t)return'';try{return new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(e){return''}}
function readSet(){try{return JSON.parse(localStorage.getItem('iyeera.inbox.read.'+userKey())||'[]')}catch(e){return[]}}
function markRead(id){try{var r=readSet();if(r.indexOf(id)<0){r.push(id);localStorage.setItem('iyeera.inbox.read.'+userKey(),JSON.stringify(r.slice(-500)))}}catch(e){}updateBadge()}
function dismissedSet(){try{var d=JSON.parse(localStorage.getItem('iyeera.inbox.dismissed.'+userKey())||'[]');return Array.isArray(d)?d:[]}catch(e){return[]}} function saveDismissed(d){try{localStorage.setItem('iyeera.inbox.dismissed.'+userKey(),JSON.stringify(d.slice(-500)))}catch(e){}} function syncClearAll(){var b=document.getElementById('ibx-clearall');if(b)b.hidden=!document.getElementById('ibx-grid')||!messages().length} function clearOne(id,card){if(!id)return;var d=dismissedSet();if(d.indexOf(id)<0){d.push(id);saveDismissed(d)}updateBadge();syncClearAll();if(card&&card.parentNode&&!card.dataset.clearing){card.dataset.clearing='1';card.classList.remove('ibx-swiping');card.style.height=card.offsetHeight+'px';card.style.overflow='hidden';requestAnimationFrame(function(){card.style.transition='transform .28s cubic-bezier(.22,1,.36,1),opacity .24s ease,height .28s cubic-bezier(.22,1,.36,1),padding .28s ease,margin .28s ease';card.style.transform='translateX(-72px) scale(.98)';card.style.opacity='0';card.style.height='0px';card.style.paddingTop='0px';card.style.paddingBottom='0px';card.style.marginTop='0px';card.style.marginBottom='0px'});setTimeout(function(){if(card.parentNode)card.remove();var g=document.getElementById('ibx-grid');if(g&&!g.querySelector('.ibx-card'))renderCards();syncClearAll()},310)}else if(!card)renderCards()} function clearAll(){var list=messages();if(!list.length){toast('Inbox already clear');syncClearAll();return}var d=dismissedSet();list.forEach(function(m){if(d.indexOf(m.id)<0)d.push(m.id)});saveDismissed(d);updateBadge();var g=document.getElementById('ibx-grid'),cards=g?g.querySelectorAll('.ibx-card[data-ibx-id]'):[];if(cards.length){cards.forEach(function(card,i){card.style.height=card.offsetHeight+'px';card.style.overflow='hidden';requestAnimationFrame(function(){var dl=Math.min(i*35,210);card.style.transition='transform .28s cubic-bezier(.22,1,.36,1) '+dl+'ms,opacity .24s ease '+dl+'ms,height .28s cubic-bezier(.22,1,.36,1) '+dl+'ms,padding .28s ease '+dl+'ms,margin .28s ease '+dl+'ms';card.style.transform='translateX(-72px) scale(.98)';card.style.opacity='0';card.style.height='0px';card.style.paddingTop='0px';card.style.paddingBottom='0px';card.style.marginTop='0px';card.style.marginBottom='0px'})});setTimeout(function(){renderCards();syncClearAll()},560)}else{renderCards();syncClearAll()}toast('Inbox cleared')} function bindSwipe(grid){grid.querySelectorAll('.ibx-card[data-ibx-id]').forEach(function(card){if(String(card.getAttribute('data-ibx-id')).indexOf('mon-')===0)return;var sx=0,sy=0,dx=0,dy=0,on=false,active=false;card.addEventListener('pointerdown',function(ev){if(ev.target.closest('button,a,input,select,textarea'))return;sx=ev.clientX;sy=ev.clientY;dx=0;dy=0;on=true;active=false;try{card.setPointerCapture(ev.pointerId)}catch(e){}});card.addEventListener('pointermove',function(ev){if(!on)return;dx=ev.clientX-sx;dy=ev.clientY-sy;if(!active){if(dx>-10||Math.abs(dx)<Math.abs(dy)*1.2)return;active=true;card.classList.add('ibx-swiping')}card.style.transform='translateX('+Math.min(0,dx)+'px)';card.style.opacity=String(Math.max(.35,1+dx/320))});function end(){if(!on)return;on=false;if(!active)return;active=false;card.classList.remove('ibx-swiping');if(dx<-Math.min(90,card.offsetWidth*.35)){clearOne(card.getAttribute('data-ibx-id'),card)}else{card.style.transition='transform .2s ease,opacity .2s ease';card.style.transform='';card.style.opacity=''}}card.addEventListener('pointerup',end);card.addEventListener('pointercancel',end)})} function logoSrc(){var img=document.querySelector('img[src*="logo"],img[src*="icon-192"],img[alt*="IYEERA" i]');return img?img.getAttribute('src'):'icon-192.png'}
function derived(){var db=gDB(),r=role(),out=[];var sp=(r==='student'||r==='parent');
if(r==='developer'&&db){var idTs=function(id){var m=/(\d{12,})/.exec(String(id||''));return m?+m[1]:0};
(db.materials||[]).forEach(function(m){if(m)out.push({id:'mat-'+(m.id||tsOf(m)),type:'material',title:m.title||m.name||'Study material',body:(m.subject?m.subject+' - ':'')+'New study material is ready.',cls:m.cls||'',ts:idTs(m.id)||tsOf(m),action:'Open',view:'Materials'})});
(db.online||[]).forEach(function(c){if(c)out.push({id:'oc-'+(c.id||tsOf(c)),type:'class',title:c.title||c.subject||'Online class',body:(c.subject?c.subject+' - ':'')+'Online class '+(c.date||'')+' '+(c.time||'')+'.',cls:c.cls||'',ts:idTs(c.id)||tsOf(c),action:'Join',link:c.link||c.url||''})});
(db.notices||[]).forEach(function(a){if(a)out.push({id:'ann-'+(a.id||tsOf(a)),type:'announcement',title:a.title||'Announcement',body:a.text||a.body||a.msg||'',cls:a.to||'All',ts:idTs(a.id)||tsOf(a),action:'View',view:'Notices'})});}
if(db&&sp&&myCls()){
(db.announcements||[]).forEach(function(a){var list=a&&(a.classes&&a.classes.length?a.classes:(a.cls?[a.cls]:[]));if(a&&list.indexOf(myCls())>=0)out.push({id:'ann-'+(a.id||tsOf(a)),type:'announcement',title:a.title||'Announcement',body:a.body||a.msg||'',cls:list.join(', '),ts:tsOf(a),action:'View',view:'Notices'})});
(db.materials||[]).forEach(function(m){if(m&&m.cls&&m.cls===myCls())out.push({id:'mat-'+(m.id||tsOf(m)),type:'material',title:m.title||m.name||'Study material',body:(m.subject?m.subject+' - ':'')+'New study material is ready.',cls:m.cls,ts:tsOf(m),action:'Open',view:'Materials'})});
(db.onlineClasses||[]).forEach(function(c){if(c&&c.cls&&c.cls===myCls())out.push({id:'oc-'+(c.id||tsOf(c)),type:'class',title:c.title||c.subject||'Online class',body:'Your online class is scheduled'+(c.when?' for '+c.when:'')+'.',cls:c.cls,ts:tsOf(c),action:'Join',link:c.link||c.url||''})});}
return out}
function manualForMe(){var r=role();return state.manual.filter(function(m){if(!m)return false;var a=m.audience||'student-parent';var ok=(r==='developer')||(a==='everyone'&&(r==='student'||r==='parent'||r==='teacher'))||(a==='teacher'&&r==='teacher')||((a==='student'||a==='student-only')&&r==='student')||((a==='parent'||a==='parent-only')&&r==='parent')||(a==='student-parent'&&(r==='student'||r==='parent'));if(!ok)return false;if(Array.isArray(m.pairs)&&m.pairs.length){if(r==='student'||r==='parent')return m.pairs.some(function(pair){return clsNum(pairParts(pair).cls)===clsNum(myCls())});if(r==='teacher')return m.pairs.some(function(pair){return teacherHasPair(pair)});return true}if((r==='student'||r==='parent')&&m.classes&&m.classes.length&&!m.classes.some(function(c){return clsNum(c)===clsNum(myCls())}))return false;return true}).map(function(m){return{id:'man-'+m.id,type:'announcement',title:m.title||'Message',body:m.body||'',cls:pairLabel(m),ts:m.ts||0,action:m.link?'Open':'View',link:m.link||''}})}
function devForMe(){if(role()!=='developer')return[];return state.dev.filter(Boolean).map(function(m){return{id:'dev-'+m.id,type:m.type||'announcement',title:m.title||'Message',body:m.body||'',cls:'',ts:m.ts||0,action:'View'}})}
function messages(){var d=dismissedSet();return derived().concat(manualForMe()).concat(devForMe()).filter(function(m){return d.indexOf(m.id)<0}).sort(function(a,b){return b.ts-a.ts})}
function unreadCount(){var r=readSet();return messages().filter(function(m){return r.indexOf(m.id)<0}).length}
function typeLabel(t){return{announcement:'Announcement',material:'Material',class:'Class',report:'Report'}[t]||'Message'}
function css(){if(document.getElementById('iyeera-inbox-css'))return;var s=document.createElement('style');s.id='iyeera-inbox-css';
s.textContent=".ibx-btn{position:fixed;right:14px;bottom:92px;z-index:99980;border:0;background:#f97316;color:#fff;font-weight:800;font-size:14px;border-radius:99px;padding:12px 18px;box-shadow:0 10px 26px rgba(249,115,22,.4);cursor:pointer;font-family:inherit}@media(min-width:900px){.ibx-btn{bottom:22px;right:22px}}"
+".ibx-badge{position:absolute;top:-6px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#c2410c;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff8ec}"
+".ibx-wrap{position:fixed;inset:0;z-index:99990;background:#fff8ec;overflow-y:auto;-webkit-overflow-scrolling:touch;animation:ibxIn .28s ease both;font-family:inherit}.ibx-in{max-width:1080px;margin:0 auto;padding:14px 14px 90px}"
+".ibx-head{display:flex;align-items:center;gap:12px;padding:6px 2px 12px}.ibx-head img{width:52px;height:52px;object-fit:contain;border-radius:12px;background:#fff;box-shadow:0 2px 10px rgba(180,90,0,.15)}.ibx-head h2{margin:0;font-size:22px;color:#5b2d00}.ibx-head p{margin:2px 0 0;font-size:13px;color:#9a6a35}.ibx-close{margin-left:auto;border:1px solid #f3d9b8;background:#fff;color:#9a4a00;border-radius:99px;padding:8px 16px;font-weight:700;cursor:pointer}"
+".ibx-tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 12px;scrollbar-width:none}.ibx-tab{flex:0 0 auto;border:1px solid #f3d9b8;background:#fff;color:#8a4b12;border-radius:99px;padding:7px 15px;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s}.ibx-tab.on{background:#f97316;border-color:#f97316;color:#fff;box-shadow:0 4px 14px rgba(249,115,22,.35)}"
+".ibx-grid{display:grid;grid-template-columns:1fr;gap:10px}@media(min-width:900px){.ibx-grid{grid-template-columns:1fr 1fr}.ibx-in{padding:22px 22px 60px}}"
+".ibx-card{background:#fff;border:1px solid #f6e3c8;border-radius:16px;padding:13px 14px;box-shadow:0 2px 8px rgba(180,90,0,.06);opacity:0;transform:translateY(14px);transition:opacity .45s ease,transform .45s ease}.ibx-card.show{opacity:1;transform:none}"
+".ibx-top{display:flex;align-items:center;gap:8px;font-size:11px;color:#b07a3f;flex-wrap:wrap}.ibx-type{background:#fff1de;color:#c2570a;font-weight:800;border-radius:99px;padding:3px 9px;text-transform:uppercase;letter-spacing:.04em}.ibx-cls{background:#fdf6e9;border:1px solid #f3d9b8;color:#8a4b12;font-weight:700;border-radius:99px;padding:2px 8px}.ibx-dot{width:9px;height:9px;border-radius:99px;background:#f97316;margin-left:auto;flex:0 0 auto}"
+".ibx-card h3{margin:8px 0 4px;font-size:15px;color:#4a2703;line-height:1.35}.ibx-card p{margin:0;font-size:13px;color:#7a5a38;line-height:1.5;white-space:pre-wrap;word-break:break-word}.ibx-act{margin-top:10px;border:0;background:#f97316;color:#fff;font-weight:800;font-size:13px;border-radius:99px;padding:8px 18px;cursor:pointer}"
+".ibx-empty{grid-column:1/-1;text-align:center;color:#9a6a35;background:#fff;border:1px dashed #f3d9b8;border-radius:16px;padding:26px 16px;font-size:14px}.ibx-note{margin-top:14px;font-size:12px;color:#b07a3f;text-align:center;line-height:1.6}.ibx-sec{margin:20px 2px 10px;font-size:16px;color:#5b2d00}"
+".ibx-form{background:#fff;border:1px solid #f6e3c8;border-radius:16px;padding:14px;display:grid;gap:10px}.ibx-form label{font-size:12px;font-weight:800;color:#8a4b12;display:grid;gap:5px}.ibx-form input,.ibx-form select,.ibx-form textarea{border:1px solid #f3d9b8;border-radius:10px;padding:10px;font-size:14px;background:#fffdf8;color:#4a2703;width:100%;box-sizing:border-box}"
+".ibx-checks{display:flex;flex-wrap:wrap;gap:8px}.ibx-checks label{display:flex;align-items:center;gap:6px;background:#fff8ec;border:1px solid #f3d9b8;border-radius:99px;padding:6px 12px}.ibx-checks input{width:auto}.ibx-send{border:0;background:#f97316;color:#fff;font-weight:800;border-radius:99px;padding:12px;font-size:15px;cursor:pointer}"
+".ibx-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#5b2d00;color:#fff;border-radius:99px;padding:11px 20px;font-size:14px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90vw;text-align:center}"
+".ibx-prompt{position:fixed;left:12px;right:12px;bottom:150px;z-index:99995;max-width:430px;margin:0 auto;background:#fff;border:1px solid #f3d9b8;border-radius:18px;padding:16px;box-shadow:0 14px 40px rgba(120,60,0,.25);animation:ibxIn .3s ease both}@media(min-width:900px){.ibx-prompt{left:auto;right:22px;bottom:84px}}"
+".ibx-prompt h3{margin:0 0 6px;font-size:16px;color:#4a2703}.ibx-prompt p{margin:0;font-size:13px;color:#7a5a38;line-height:1.55}.ibx-prow{display:flex;gap:8px;margin-top:12px}.ibx-prow button{flex:1;border-radius:99px;padding:10px;font-weight:800;cursor:pointer}.ibx-allow{border:0;background:#f97316;color:#fff}.ibx-later{border:1px solid #f3d9b8;background:#fff;color:#8a4b12}"
+"@keyframes ibxIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.ibx-wrap,.ibx-prompt{animation:none}.ibx-card{transition:none;opacity:1;transform:none}}";
s.textContent+=".ibx-clsblock{margin-top:10px}.ibx-clsblock>b{display:block;font-size:13px;color:#5b2d00;margin-bottom:6px}.ibx-pair-note{font-size:11px;font-weight:600;color:#9a6a35;margin-top:8px;line-height:1.5}.ibx-card{touch-action:pan-y}.ibx-card.ibx-swiping{transition:none!important}.ibx-clear{margin-left:auto;border:1px solid #f3d9b8;background:#fff8ec;color:#9a4a00;border-radius:99px;padding:5px 11px;font-weight:800;font-size:11px;cursor:pointer;flex:0 0 auto;min-height:28px;font-family:inherit}.ibx-dot+.ibx-clear{margin-left:0}.ibx-clearall{margin-left:auto;border:1px solid #f3d9b8;background:#fff;color:#c2410c;border-radius:99px;padding:8px 14px;font-weight:800;font-size:13px;cursor:pointer;flex:0 0 auto;font-family:inherit;box-shadow:0 2px 10px rgba(180,90,0,.10)}.ibx-clearall+.ibx-close{margin-left:0}.ibx-clearall[hidden]{display:none}";document.head.appendChild(s)}
function toast(msg){var t=document.createElement('div');t.className='ibx-toast';t.textContent=msg;document.body.appendChild(t);setTimeout(function(){t.remove()},3600)}
function cardHtml(m,i){var unread=readSet().indexOf(m.id)<0;return '<article class="ibx-card" data-ibx-id="'+esc(m.id)+'" style="transition-delay:'+Math.min(i*70,560)+'ms"><div class="ibx-top"><span class="ibx-type">'+esc(typeLabel(m.type))+(m.sample?' - Sample':'')+'</span>'+(m.cls?'<span class="ibx-cls">'+esc(m.cls)+'</span>':'')+'<span>'+esc(fmtTime(m.ts))+'</span>'+(unread?'<span class="ibx-dot" title="Unread"></span>':'')+(String(m.id).indexOf('mon-')===0?'':'<button type="button" class="ibx-clear" data-ibx-clear="'+esc(m.id)+'" aria-label="Clear this message">Clear</button>')+'</div><h3>'+esc(m.title)+'</h3><p>'+esc(m.body)+'</p><button class="ibx-act" data-ibx-act="'+esc(m.id)+'">'+esc(m.action||'View')+'</button></article>'}
function renderCards(){var grid=document.getElementById('ibx-grid');if(!grid)return;var list=messages().filter(function(m){return state.filter==='all'||m.type===state.filter});
if(!list.length){grid.innerHTML='<div class="ibx-empty">'+(state.filter==='report'?'Weekly reports will appear here. Report content will be added after the institute confirms the design and data.':'No messages here yet. New updates will appear in your inbox.')+'</div>'}else grid.innerHTML=list.map(cardHtml).join('');
var cards=grid.querySelectorAll('.ibx-card');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}})},{threshold:.08});cards.forEach(function(c){io.observe(c)})}else cards.forEach(function(c){c.classList.add('show')});
grid.querySelectorAll('[data-ibx-act]').forEach(function(b){b.addEventListener('click',function(){openMessage(b.getAttribute('data-ibx-act'))})});grid.querySelectorAll('[data-ibx-clear]').forEach(function(b){b.addEventListener('click',function(ev){ev.stopPropagation();clearOne(b.getAttribute('data-ibx-clear'),b.closest('.ibx-card'))})});bindSwipe(grid);syncClearAll()}
function openMessage(id){var m=messages().filter(function(x){return x.id===id})[0];markRead(id);renderCards();if(!m||m.sample)return;if(m.link&&/^https:\/\//i.test(m.link)){window.open(m.link,'_blank','noopener');return}if(m.view){closeInbox();var btns=document.querySelectorAll('button,a');for(var i=0;i<btns.length;i++){if((btns[i].textContent||'').trim().toLowerCase().indexOf(m.view.toLowerCase())>=0&&!btns[i].closest('#ibx-wrap')){btns[i].click();break}}}}
function notifGuideHtml(){if(role()==='developer'||role()==='admin')return '';if(!('Notification' in window))return '<p class="ibx-note">Notifications are not supported in this browser. Inbox messages will still appear here.</p>';if(Notification.permission==='denied')return '<p class="ibx-note"><b>Turn on notifications:</b> open your browser or phone Settings, choose this app / site, allow Notifications, then reopen the app. On iPhone, notifications work only from the Home Screen app. Inbox messages work here even without notification permission.</p>';if(Notification.permission==='granted')return '<p class="ibx-note">Notifications are allowed on this device. Inbox messages always appear here.</p>';return '<p class="ibx-note">Allow notifications to get alerts on this device. On iPhone, add the app to the Home Screen first. Inbox messages work here even without permission.</p>'}
function adminFormHtml(){var subs=allSubjects();return '<form class="ibx-form" id="ibx-form"><label>Send to<select id="ibx-aud"><option value="everyone">Everyone</option><option value="student-parent">Student + Parent</option><option value="student-only">Student only</option><option value="parent-only">Parent only</option><option value="teacher">Teacher only</option><option value="student">Student</option><option value="parent">Parent</option></select></label><div><span style="font-size:12px;font-weight:800;color:#8a4b12">Subjects for each class (tick per class; leave all unticked for all classes and subjects)</span>'+allClasses().map(function(c){return '<div class="ibx-clsblock"><b>'+esc(c)+'</b><span class="ibx-checks">'+'<label><input type="checkbox" class="ibx-pairbox" value="'+esc(c)+'|*">All subjects</label>'+subs.map(function(x){return '<label><input type="checkbox" class="ibx-pairbox" value="'+esc(c)+'|'+esc(x)+'">'+esc(x)+'</label>'}).join('')+'</span></div>'}).join('')+'<p class="ibx-pair-note">Example: tick 9th Standard Maths only, and the message goes only for 9th Standard Maths. Teachers receive it only if that class and subject is assigned to them.</p></div><label>Title<input id="ibx-title" maxlength="120" required placeholder="Message title"></label><label>Message<textarea id="ibx-body" rows="4" maxlength="1000" required placeholder="Write the message"></textarea></label><label>Link (optional)<input id="ibx-link" type="url" placeholder="https://..."></label><button class="ibx-send" type="submit">Send inbox message</button></form>'}
function monitorHtml(){var list=state.manual.slice().sort(function(a,b){return(b.ts||0)-(a.ts||0)});if(!list.length)return '<h3 class="ibx-sec">Sent messages (monitor)</h3><div class="ibx-empty">No manual inbox messages sent yet.</div>';return '<h3 class="ibx-sec">Sent messages (monitor)</h3><div class="ibx-grid">'+list.map(function(m,i){return cardHtml({id:'mon-'+m.id,type:'announcement',title:m.title||'Message',body:(m.body||'')+' [To: '+(m.audience||'')+', '+pairLabel(m)+']',cls:pairLabel(m),ts:m.ts||0,action:'View'},i)}).join('')+'</div>'}
function openInbox(){css();closeInbox();state.open=true;var isAdmin=role()==='admin',isDev=role()==='developer';var w=document.createElement('div');w.className='ibx-wrap';w.id='ibx-wrap';
w.innerHTML='<div class="ibx-in"><div class="ibx-head"><img src="'+esc(logoSrc())+'" alt="IYEERA"><div><h2>'+(isAdmin?'Send inbox message':'Inbox')+'</h2><p>'+(isAdmin?'Send a message to everyone, teachers, students or parents':'Your messages and updates · Swipe left or tap Clear')+'</p></div><button class="ibx-clearall" id="ibx-clearall" type="button">Clear all</button><button class="ibx-close" id="ibx-close">Close</button></div>'
+(isAdmin?adminFormHtml()+monitorHtml():'<div class="ibx-tabs" role="tablist">'+FILTERS.map(function(f){return '<button class="ibx-tab'+(state.filter===f[0]?' on':'')+'" data-ibx-filter="'+f[0]+'" role="tab">'+f[1]+'</button>'}).join('')+'</div><div class="ibx-grid" id="ibx-grid"></div>'+notifGuideHtml()+(isDev?'<h3 class="ibx-sec">Monitor / send</h3>'+adminFormHtml()+monitorHtml():''))
+'</div>';
document.body.appendChild(w);document.body.style.overflow='hidden';document.getElementById('ibx-close').addEventListener('click',closeInbox);var ca=document.getElementById('ibx-clearall');if(ca)ca.addEventListener('click',clearAll);syncClearAll();
var form=document.getElementById('ibx-form');if(form)form.addEventListener('submit',sendManual);
if(!isAdmin){w.querySelectorAll('[data-ibx-filter]').forEach(function(b){b.addEventListener('click',function(){state.filter=b.getAttribute('data-ibx-filter');w.querySelectorAll('.ibx-tab').forEach(function(x){x.classList.toggle('on',x===b)});renderCards()})});renderCards()}
w.querySelectorAll('.ibx-card').forEach(function(c){c.classList.add('show')})}
function closeInbox(){var w=document.getElementById('ibx-wrap');if(w)w.remove();document.body.style.overflow='';state.open=false}
function sendManual(ev){ev.preventDefault();var col=inboxCol();var title=document.getElementById('ibx-title').value.trim();var body=document.getElementById('ibx-body').value.trim();var link=document.getElementById('ibx-link').value.trim();
if(link&&!/^https:\/\//i.test(link)){toast('Link must start with https://');return}
if(!col){toast('Not connected yet. Please wait and try again.');return}
var pairs=[];document.querySelectorAll('.ibx-pairbox:checked').forEach(function(c){pairs.push(c.value)});var classes=[];pairs.forEach(function(pair){var c=pairParts(pair).cls;if(classes.indexOf(c)<0)classes.push(c)});
var msg={id:'m'+Date.now().toString(36)+(function(){var b=new Uint32Array(2);crypto.getRandomValues(b);return b[0].toString(36)+b[1].toString(36)})(),title:title,body:body,link:link,audience:document.getElementById('ibx-aud').value,classes:classes,pairs:pairs,ts:Date.now()};
var btn=ev.target.querySelector('.ibx-send');btn.disabled=true;btn.textContent='Sending...';
try{var ref=col.doc('zzinbox_v1');var write=(window.firebase&&firebase.firestore&&firebase.firestore.FieldValue)?ref.set({messages:firebase.firestore.FieldValue.arrayUnion(msg)},{merge:true}):ref.get().then(function(d){var arr=(d.exists&&d.data().messages)||[];arr.push(msg);return ref.set({messages:arr.slice(-200)})});
write.then(function(){var done=function(m){toast(m);setTimeout(openInbox,600)};if(window.IYEERA_PUSH_NOTIFY){window.IYEERA_PUSH_NOTIFY('inbox',msg.id).then(function(){done('Inbox message + notification sent')}).catch(function(){done('Inbox message sent')})}else done('Inbox message sent')}).catch(function(){btn.disabled=false;btn.textContent='Send inbox message';toast('Could not send. Please check connection and try again.')})}catch(e){btn.disabled=false;btn.textContent='Send inbox message';toast('Could not send. Please try again.')}}
function listenDev(){if(state.devLoaded||role()!=='developer')return;var col=inboxCol();if(!col)return;state.devLoaded=true;try{col.doc('zzdevinbox_v1').onSnapshot(function(d){state.dev=(d.exists&&Array.isArray(d.data().messages))?d.data().messages:[];updateBadge();if(state.open)renderCards()},function(){state.devLoaded=false})}catch(e){state.devLoaded=false}}
function listenManual(){listenDev();if(state.manualLoaded)return;var col=inboxCol();if(!col)return;state.manualLoaded=true;try{col.doc('zzinbox_v1').onSnapshot(function(d){state.manual=(d.exists&&Array.isArray(d.data().messages))?d.data().messages:[];updateBadge();if(state.open)renderCards()},function(){state.manualLoaded=false})}catch(e){state.manualLoaded=false}}
function updateBadge(){var b=document.getElementById('ibx-nav-btn');if(!b)return;var n=0;if(role()!=='admin'){try{n=unreadCount()}catch(e){}}var txt=n>0?(n>99?'99+':String(n)):'';var s=b.querySelector('.ibx-badge');if(!txt){if(s)s.remove();return}if(!s){s=document.createElement('span');s.className='ibx-badge';b.appendChild(s)}if(s.textContent!==txt)s.textContent=txt}
function ensureButton(){css();window.__ibxOpen=openInbox;var existing=document.getElementById('ibx-nav-btn');if(!signedIn()){if(existing)existing.remove();closeInbox();state.lastUserKey='';return}var key=userKey()+':'+role();if(existing&&state.lastUserKey===key){updateBadge();return}if(existing)existing.remove();state.lastUserKey=key;var isAdmin=role()==='admin';var btn=document.createElement('button');btn.id='ibx-nav-btn';btn.type='button';btn.className='ibx-btn';btn.innerHTML='<span aria-hidden="true">&#9993;</span> '+(isAdmin?'Inbox message':'Inbox');btn.setAttribute('aria-label',isAdmin?'Send inbox message':'Open inbox');btn.addEventListener('click',openInbox);document.body.appendChild(btn);updateBadge();maybePrompt()}
function maybePrompt(){if(role()==='admin'||role()==='developer'||!role())return;if(!('Notification' in window)||Notification.permission!=='default')return;var k='iyeera.inbox.notifAsked.'+userKey();try{if(localStorage.getItem(k))return}catch(e){}if(document.getElementById('ibx-prompt'))return;var p=document.createElement('div');p.className='ibx-prompt';p.id='ibx-prompt';p.innerHTML='<h3>Turn on notifications?</h3><p>Get alerts for announcements, study materials and class links. On iPhone, notifications work only from the Home Screen app. Your inbox works even without permission.</p><div class="ibx-prow"><button class="ibx-later" id="ibx-notif-later">Later</button><button class="ibx-allow" id="ibx-notif-allow">Allow</button></div>';document.body.appendChild(p);
function done(){try{localStorage.setItem(k,'1')}catch(e){}p.remove()}
document.getElementById('ibx-notif-later').addEventListener('click',done);
document.getElementById('ibx-notif-allow').addEventListener('click',function(){done();try{Notification.requestPermission().then(function(res){if(res==='granted')toast('Notifications allowed on this device');else if(res==='denied')toast('Notifications are blocked. Open Settings for this app / site and allow Notifications.')})}catch(e){}})}
function tick(){try{listenManual();ensureButton()}catch(e){}}
setInterval(tick,1200);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
/* Logo + standard format fix */
try{var __ibxSt=document.createElement('style');__ibxSt.textContent='.ibx-head img{width:auto;max-width:130px;height:52px;object-fit:contain}';document.head.appendChild(__ibxSt);setInterval(function(){var seen={};document.querySelectorAll('.ibx-clsbox').forEach(function(c){var v=c.value;var m=v.match(/^(\d{1,2}(?:st|nd|rd|th))$/i);if(m)c.value=m[1].toLowerCase()+' Standard';if(seen[c.value]){var l=c.closest('label');if(l)l.remove()}else seen[c.value]=1})},700);}catch(e){}
/* Top-right round Inbox button beside ID button, plain, no glow, only after login, with unread count badge */
try{setInterval(function(){try{
var u=null;try{u=UI&&UI.user}catch(e){}
var b=document.getElementById('ibx-nav-btn');
var acct=document.querySelector('button[aria-label="Account menu"]');
if(!acct){var btns=document.querySelectorAll('button');for(var i=0;i<btns.length;i++){if(/^IY[A-Z]-\d+$/.test((btns[i].textContent||'').trim())){acct=btns[i];break}}}
if(!u||!acct){if(b)b.style.display='none';return}
if(!b)return;
var about=null,all=document.querySelectorAll('button,a');for(var j=0;j<all.length;j++){if((all[j].textContent||'').trim().toLowerCase()==='about us'){about=all[j];break}}
var col='#f97316';try{if(about){var bg=getComputedStyle(about).backgroundColor;if(bg&&bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent')col=bg}}catch(e){}
var badge=b.querySelector('.ibx-badge');
if(b.getAttribute('data-ibx-top')!=='1'){b.setAttribute('data-ibx-top','1');b.innerHTML='<span aria-hidden="true" style="font-size:19px;line-height:1">\u2709</span>';if(badge)b.appendChild(badge)}
var r=acct.getBoundingClientRect();
acct.style.borderRadius='999px';acct.style.boxShadow='none';
b.style.cssText='position:fixed;top:'+Math.max(6,r.top+(r.height-40)/2)+'px;right:'+Math.max(6,window.innerWidth-r.left+8)+'px;z-index:900;width:40px;height:40px;border-radius:50%;border:0;background:'+col+';color:#fff;box-shadow:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;margin:0;font-family:inherit';
var bd=b.querySelector('.ibx-badge');
if(bd){if(!bd.textContent||bd.textContent==='0'){bd.remove()}else{bd.style.cssText='position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#c2410c;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:none'}}
}catch(e){}},86400000);}catch(e){}/*stable header owns position*/
/* White buttons with orange ring, person ID button, monitor guard, FCM client (activates when window.IYEERA_VAPID is set) */
try{setInterval(function(){try{
var u=null,role='';try{u=UI&&UI.user;role=UI&&UI.role}catch(e){}
var b=document.getElementById('ibx-nav-btn');
var acct=document.querySelector('button[aria-label="Account menu"]');
if(!acct){var btns=document.querySelectorAll('button');for(var i=0;i<btns.length;i++){if(/^IY[A-Z]-\d+$/.test((btns[i].textContent||'').trim())){acct=btns[i];break}}}
if(role!=='admin'&&role!=='developer'){var f=document.getElementById('ibx-form');if(f)f.remove();document.querySelectorAll('.ibx-sec').forEach(function(s){s.remove()})}
if(!u||!acct){if(b)b.style.display='none';return}
var ring='width:40px;height:40px;border-radius:50%;border:2px solid #f97316;background:#fff;color:#f97316;box-shadow:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:0 0 auto';
if(acct.getAttribute('data-ibx-person')!=='1'||!/svg/i.test(acct.innerHTML)){acct.setAttribute('data-ibx-person','1');acct.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>'}
acct.style.cssText=ring+';position:relative;z-index:901';
if(!b)return;
var r=acct.getBoundingClientRect();
b.style.cssText='position:fixed;top:'+Math.max(6,r.top)+'px;right:'+Math.max(6,window.innerWidth-r.left+8)+'px;z-index:900;'+ring+';margin:0;font-family:inherit';
var bd=b.querySelector('.ibx-badge');if(bd&&(!bd.textContent||bd.textContent==='0'))bd.remove();
}catch(e){}},86400000);}catch(e){}
try{(function(){var done=false;
function saveToken(tok){try{var u=UI&&UI.user;if(!u||!tok)return;var col=null;try{col=SY&&SY.col}catch(e){}if(!col&&window.firebase&&firebase.firestore){var app=firebase.apps.length?firebase.app():firebase.initializeApp(window.IYEERA_FIREBASE);col=firebase.firestore(app).collection('iyeera')}if(!col)return;var rec={token:tok,uid:String(u.id||u.uid||''),role:String(UI.role||''),cls:String(u.cls||u.class||''),ts:Date.now()};col.doc('zztokens_v1').set({tokens:firebase.firestore.FieldValue.arrayUnion(rec)},{merge:true}).catch(function(){})}catch(e){}}
function init(){if(done)return;try{if(!window.IYEERA_VAPID)return;if(!window.UI||!UI.user)return;if(!('Notification' in window)||Notification.permission!=='granted')return;if(!window.firebase)return;if(!firebase.messaging){var s=document.createElement('script');s.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js';s.onload=function(){setTimeout(init,300)};document.head.appendChild(s);return}done=true;navigator.serviceWorker.register('firebase-messaging-sw.js').then(function(reg){var app=firebase.apps.length?firebase.app():firebase.initializeApp(window.IYEERA_FIREBASE);var msg=firebase.messaging(app);msg.getToken({vapidKey:window.IYEERA_VAPID,serviceWorkerRegistration:reg}).then(saveToken).catch(function(){});msg.onMessage(function(p){var n=(p&&p.notification)||{};reg.showNotification(n.title||'IYEERA',{body:n.body||'You have a new inbox message.',icon:'icon-192.png'}).catch(function(){})})}).catch(function(){done=false})}catch(e){done=false}}
setInterval(init,3000);})();}catch(e){}
/* Final top button style: white, orange ring, no glow, hidden on splash/login */
try{setInterval(function(){try{
var b=document.getElementById('ibx-nav-btn');if(!b)return;
var u=null;try{u=UI&&UI.user}catch(e){}
var splash=document.querySelector('#splash,.splash,[class*="splash" i]');
var splashOn=splash&&splash.offsetParent!==null&&getComputedStyle(splash).display!=='none'&&getComputedStyle(splash).visibility!=='hidden';
if(!u||splashOn){b.style.display='none';return}
b.style.background='#fff';b.style.color='#f97316';b.style.border='2px solid #f97316';b.style.boxShadow='none';b.style.borderRadius='50%';
var acct=document.querySelector('button[aria-label="Account menu"]');if(acct){acct.style.background='#fff';acct.style.color='#f97316';acct.style.border='2px solid #f97316';acct.style.boxShadow='none';acct.style.borderRadius='50%'}
}catch(e){}},86400000);}catch(e){}
/* Boss rule: first time inside the installed app on each device, ask notification Allow. Every device, every signed-in role. Login untouched. */
try{(function(){var KEY='iyeera.notif.deviceAsked.v1';var tries=0;
function show(){try{
if(!('Notification' in window))return;
if(Notification.permission!=='default')return;
try{if(localStorage.getItem(KEY))return}catch(e){}
var u=null;try{u=UI&&UI.user}catch(e){}
if(!u){if(++tries<40)setTimeout(show,1000);return}
var splash=document.querySelector('#splash,.splash,[class*="splash" i]');
if(splash&&splash.offsetParent!==null&&getComputedStyle(splash).display!=='none'){if(++tries<40)setTimeout(show,1000);return}
if(document.getElementById('ibx-device-prompt'))return;
var p=document.createElement('div');p.id='ibx-device-prompt';p.setAttribute('role','dialog');
p.style.cssText='position:fixed;left:16px;right:16px;bottom:92px;z-index:100000;background:#fff8f0;border:2px solid #f97316;border-radius:18px;padding:16px;box-shadow:none;font-family:inherit;color:#431407;max-width:460px;margin:0 auto';
p.innerHTML='<div style="font-weight:800;font-size:17px;margin-bottom:6px">Turn on notifications</div><div style="font-size:14px;line-height:1.45;margin-bottom:12px">Allow notifications so class, material and institute updates reach this device. On iPhone, open IYEERA from the Home Screen app.</div>';
var row=document.createElement('div');row.style.cssText='display:flex;gap:10px;justify-content:flex-end';
var later=document.createElement('button');later.textContent='Later';later.style.cssText='border:1px solid #fdba74;background:#fff;color:#9a3412;border-radius:999px;padding:9px 18px;font-weight:700';
var allow=document.createElement('button');allow.textContent='Allow';allow.style.cssText='border:1px solid #f97316;background:#f97316;color:#fff;border-radius:999px;padding:9px 22px;font-weight:800';
function done(){try{localStorage.setItem(KEY,'1')}catch(e){}p.remove()}
later.onclick=done;
allow.onclick=function(){done();try{Notification.requestPermission()}catch(e){}};
row.appendChild(later);row.appendChild(allow);p.appendChild(row);document.body.appendChild(p);
}catch(e){}}
setTimeout(show,2500);})();}catch(e){}
/* Stable Inbox button (in header flow, no timer) + card redirects */
(function(){
try{
var st=document.createElement('style');st.id='ibx-stable-fix';
st.textContent=[
'body.ibx-hide #ibx-nav-btn{display:none!important;visibility:hidden!important}',
'#ibx-nav-btn{position:relative!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;transform:none!important;animation:none!important;transition:none!important;width:44px!important;height:44px!important;min-width:44px!important;padding:0!important;margin:0 8px 0 0!important;flex:0 0 auto!important;border-radius:50%!important;background:#fff!important;border:1px solid #eadbc8!important;color:#7a5a3a!important;box-shadow:0 2px 8px rgba(90,60,20,.12)!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:0!important;font-size:0!important;z-index:auto!important}',
'#ibx-nav-btn svg{width:20px!important;height:20px!important;stroke:#7a5a3a!important;fill:none!important}',
'#ibx-nav-btn .ibx-badge{position:absolute!important;top:-4px!important;right:-4px!important;background:#d64545!important;color:#fff!important;border:2px solid #fff!important}',
'button[aria-label="Account menu"]{background:#fff!important;border:1px solid #eadbc8!important;color:#7a5a3a!important;box-shadow:0 2px 8px rgba(90,60,20,.12)!important;border-radius:50%!important;animation:none!important;transition:none!important}',
'button[aria-label="Account menu"] svg{stroke:#7a5a3a!important;fill:none!important}','button[aria-label="Account menu"]{width:44px!important;height:44px!important;min-width:44px!important;padding:0!important;margin:0!important;flex:0 0 auto!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:0!important;font-size:0!important}','button[aria-label="Account menu"] span,button[aria-label="Account menu"] .chev{display:none!important}','button[aria-label="Account menu"] svg{width:20px!important;height:20px!important;flex:0 0 auto!important}','.bar{position:sticky!important;top:env(safe-area-inset-top,0px)!important;z-index:30!important}','#ibx-refresh-btn{position:relative!important;width:44px!important;height:44px!important;min-width:44px!important;padding:0!important;margin:0 8px 0 0!important;flex:0 0 auto!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:50%!important;background:#fff!important;border:1px solid #ead9bd!important;color:#7a5a3a!important;box-shadow:0 2px 10px rgba(180,90,0,.10)!important;cursor:pointer!important}','body.ibx-hide #ibx-refresh-btn{display:none!important}','#ibx-refresh-btn.ibx-spinning svg{animation:ibxSpin .7s linear infinite}','@keyframes ibxSpin{to{transform:rotate(360deg)}}'
].join('\n');
(document.head||document.documentElement).appendChild(st);
function vis(el){if(!el)return false;var r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.opacity!=='0'}
function blocked(){
var bar=document.querySelector('.bar');if(!bar||!vis(bar))return true;
var p=document.querySelectorAll('input[type="password"]');
for(var i=0;i<p.length;i++){if(vis(p[i]))return true}
try{if(!UI||!UI.user)return true}catch(e){return true}
return false;
}
function apply(){
var b=document.getElementById('ibx-nav-btn');
var a=document.querySelector('button[aria-label="Account menu"]');if(!b)b=window.__ibxBtn;if(b)window.__ibxBtn=b;
if(blocked()||!a||!vis(a)){if(document.body)document.body.classList.add('ibx-hide');return}
if(document.body)document.body.classList.remove('ibx-hide');
if(!b)return;
if(!a.__personPlain){a.__personPlain=1;var __id=(a.textContent||'').trim();if(__id)a.title=__id;a.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#7a5a3a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.4-3.4 4-5 7-5s5.6 1.6 7 5"/></svg>'}if(!window.__ibxRefresh){var rb=document.createElement('button');rb.id='ibx-refresh-btn';rb.type='button';rb.setAttribute('aria-label','Refresh');rb.title='Refresh';rb.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#7a5a3a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 3v4h-4"/></svg>';rb.addEventListener('click',function(){if(rb.classList.contains('ibx-spinning'))return;rb.classList.add('ibx-spinning');setTimeout(function(){location.reload()},350)});window.__ibxRefresh=rb}if(!b.__ibxPlain){b.__ibxPlain=1;b.setAttribute('aria-label','Inbox');b.title='Inbox';var badge=b.querySelector('.ibx-badge');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#7a5a3a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';if(badge)b.appendChild(badge)}
['position','top','right','bottom','left','transform','width','height'].forEach(function(k){b.style.removeProperty(k)});
if(a.parentNode&&(b.parentNode!==a.parentNode||b.nextSibling!==a)){a.parentNode.insertBefore(b,a);var rb2=window.__ibxRefresh;if(rb2&&b.parentNode&&(rb2.parentNode!==b.parentNode||rb2.nextSibling!==b))b.parentNode.insertBefore(rb2,b)}
}
apply();
try{new MutationObserver(function(){var a=document.querySelector('button[aria-label="Account menu"]'),b=document.getElementById('ibx-nav-btn'),bar=document.querySelector('.bar');var hide=!bar||bar.offsetHeight===0||!a;if(hide){if(!document.body.classList.contains('ibx-hide'))apply();return}if(!b||!a.__personPlain||!b.__ibxPlain||b.parentNode!==a.parentNode||b.nextSibling!==a||!window.__ibxRefresh||window.__ibxRefresh.parentNode!==b.parentNode||window.__ibxRefresh.nextSibling!==b||document.body.classList.contains('ibx-hide'))apply();}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
function findNav(labels){
var els=document.querySelectorAll('button,a,[role="button"]');
for(var j=0;j<labels.length;j++){
for(var i=0;i<els.length;i++){
var el=els[i];if(el.closest&&el.closest('#ibx-page,#ibx-overlay,.ibx-wrap'))continue;
if(el.id==='ibx-nav-btn')continue;
var t=(el.textContent||'').trim().replace(/\s+/g,' ');
if((t===labels[j]||t.indexOf(labels[j])===0)&&vis(el))return el;
}}
return null;
}
function go(labels){
var el=findNav(labels);if(el){el.click();window.scrollTo(0,0);return true}
var more=findNav(['More']);
if(more){more.click();setTimeout(function(){var e2=findNav(labels);if(e2){e2.click();window.scrollTo(0,0)}},400);return true}
return false;
}
document.addEventListener('click',function(ev){
var btn=ev.target&&ev.target.closest?ev.target.closest('[data-ibx-act]'):null;
if(!btn)return;
var act=btn.getAttribute('data-ibx-act');
if(act==='link')return;
var card=btn.closest('[data-ibx-id]');
var id=card?card.getAttribute('data-ibx-id'):'';
var label=(btn.textContent||'').trim();
var type='';
if(id.indexOf('ann')>-1||label==='View')type='ann';
else if(id.indexOf('mat')>-1||label==='Open')type='mat';
else if(id.indexOf('class')>-1||label==='Join')type='class';
else if(id.indexOf('report')>-1)type='report';
if(!type||type==='report')return;
ev.preventDefault();ev.stopPropagation();
var anchor=card?card.querySelector('a[href^="http"]'):null;
var close=document.querySelector('button[aria-label="Close inbox"]');
if(close)close.click();
if(type==='mat'&&anchor){window.open(anchor.href,'_blank','noopener');return}
setTimeout(function(){
if(type==='ann')go(['Announcements','Notices']);
else if(type==='mat')go(['Study Material','Study Materials','Materials','Classes']);
else if(type==='class')go(['Online Class','Online Classes','Classes','Sessions']);
},60);
},true);
}catch(e){}
})();
/* Close Inbox overlay before card redirect; report card stays safe */
window.addEventListener('click',function(ev){
var btn=ev.target&&ev.target.closest?ev.target.closest('[data-ibx-act]'):null;
if(!btn)return;
var card=btn.closest('[data-ibx-id]');
var id=card?card.getAttribute('data-ibx-id'):'';
if(id.indexOf('rep')>-1||id.indexOf('report')>-1){ev.preventDefault();ev.stopPropagation();return}
var act=btn.getAttribute('data-ibx-act');
if(act==='link')return;
var els=document.querySelectorAll('button');
for(var i=0;i<els.length;i++){if((els[i].textContent||'').trim()==='Close'){els[i].click();break}}
},true);
window.addEventListener('click',function(ev){
var btn=ev.target&&ev.target.closest?ev.target.closest('[data-ibx-act]'):null;
if(!btn||btn.getAttribute('data-ibx-act')==='link')return;
var els=document.querySelectorAll('button');
for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if((els[i].textContent||'').trim()==='Close'&&r.width>0&&r.height>0){els[i].click();break}}
},true);
window.addEventListener('click',function(ev){
var btn=ev.target&&ev.target.closest?ev.target.closest('[data-ibx-act]'):null;
if(!btn||btn.getAttribute('data-ibx-act')==='link')return;
var card=btn.closest('[data-ibx-id]');
var id=card?card.getAttribute('data-ibx-id'):'';
if(id.indexOf('rep')>-1||id.indexOf('report')>-1)return;
var node=btn;
while(node&&node!==document.body){
node=node.parentElement;
if(!node)break;
var els=node.querySelectorAll?node.querySelectorAll('button'):[];
for(var i=0;i<els.length;i++){
if((els[i].textContent||'').trim()==='Close'){
els[i].click();
node.style.setProperty('display','none','important');
return;
}}}
},true);
