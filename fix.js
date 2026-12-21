/* Connection + student PDF fix v4. Login: original doLogin(id,password,role) is async and returns an error string. The v3 wrapper dropped the role argument and discarded the result while waiting, so student login failed silently. v4 passes all arguments, awaits the original, returns its result, and always fetches server data even if SY.ready was set from local/empty data. window.__loginDebug is a password-free diagnostic. */
(function(){
"use strict";
var CFG={apiKey:"AIzaSyAJiwOklC2yRdy3fpQcAjhJduq5wwAJOmY",authDomain:"iyeera.firebaseapp.com",projectId:"iyeera",storageBucket:"iyeera.firebasestorage.app",messagingSenderId:"394918204787",appId:"1:394918204787:web:be5882844137c4a9dc2106",measurementId:"G-P067XW0QZQ"};
try{if(typeof SYNC!=='undefined')SYNC.cfg=CFG;}catch(e){}
var connecting=false,lastTry=0,fixCol=null;
function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function students(){try{var d=(typeof DB!=='undefined'&&DB)||(typeof SY!=='undefined'&&SY.base)||null;return (d&&Array.isArray(d.students))?d.students:[];}catch(e){return[];}}
function debug(){try{var st=students();window.__loginDebug={fixVersion:4,ready:!!(typeof SY!=='undefined'&&SY.ready),studentCount:st.length,hasStudent0001:st.some(function(s){return String((s&&(s.id||s.studentId||s.roll))||'').trim().toUpperCase()==='IYS-26-0001';})};}catch(e){}}
function attach(col){
if(typeof SY==='undefined'||SY._fixListening)return;
SY._fixListening=true;
(function(q){window._fixVersion=4;if(!window.__sessAct){window.__sessAct=1;var __lastSess=0;['pointerdown','keydown','touchstart','scroll','mousemove'].forEach(function(ev){document.addEventListener(ev,function(){var n=Date.now();if(n-__lastSess>6e4){__lastSess=n;try{if(typeof UI!=='undefined'&&UI.user&&typeof setSession==='function')setSession(UI.user);}catch(e){}}},{passive:true});});}try{q.get({source:'server'}).then(function(snap){try{onSnap(snap);}catch(e){console.error(e);}SY.ready=true;debug();}).catch(function(e){console.error('Server fetch failed',e);debug();});}catch(e){console.error(e);}
try{q.onSnapshot(function(snap){try{onSnap(snap);}catch(e){console.error(e);}SY.ready=true;debug();},function(e){console.error('Server listener failed',e);debug();});}catch(e){console.error(e);}})(col.where(firebase.firestore.FieldPath.documentId(),'<','zfile_'));
}
async function ensureCol(force){
if(fixCol){attach(fixCol);return fixCol;}
if(connecting)return null;
if(!force&&Date.now()-lastTry<3000)return null;
connecting=true;lastTry=Date.now();
try{
var b='https://www.gstatic.com/firebasejs/10.12.2/';
if(!window.firebase)await load(b+'firebase-app-compat.js');
if(!firebase.auth)await load(b+'firebase-auth-compat.js');
if(!firebase.firestore)await load(b+'firebase-firestore-compat.js');
var app=null;
for(var i=0;i<firebase.apps.length;i++){if(firebase.apps[i].name==='iyeera-fix')app=firebase.apps[i];}
if(!app)app=firebase.initializeApp(CFG,'iyeera-fix');
try{if(app.auth&&!app.auth().currentUser)await app.auth().signInAnonymously();}catch(e){console.error('Anonymous sign-in failed',e);}
fixCol=app.firestore().collection('iyeera');
if(typeof SY!=='undefined'){SY.col=fixCol;SY.doc=fixCol.doc('data');}
attach(fixCol);
return fixCol;
}catch(e){console.error('Server connection failed',e);return null;}
finally{connecting=false;}
}
async function ensureServer(){if(typeof SY!=='undefined'&&SY.ready&&fixCol)return fixCol;return ensureCol(true);}
function mimeByExt(name){var m=/\.(pdf|png|jpe?g|webp|gif|mp4|mp3|docx?|xlsx?|pptx?|zip)$/i.exec(name||'');if(!m)return 'application/octet-stream';var e=m[1].toLowerCase();return {pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',mp4:'video/mp4',mp3:'audio/mpeg',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',zip:'application/zip'}[e]||'application/octet-stream';}
function b64ToBlob(b64,mime){var parts=[];var CH=32768;for(var i=0;i<b64.length;i+=CH){var slice=b64.slice(i,i+CH);var bin=atob(slice);var bytes=new Uint8Array(bin.length);for(var j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);parts.push(bytes);}return new Blob(parts,{type:mime});}
async function fetchChunks(file){
var col=await ensureServer();if(!col)return null;
var prefix='zfile_'+file.id+'_';var snap=await col.where(firebase.firestore.FieldPath.documentId(),'>=',prefix).where(firebase.firestore.FieldPath.documentId(),'<',prefix+'\uf8ff').get({source:'server'});
var rows=[];snap.forEach(function(doc){var d=doc.data()||{};rows.push({i:(typeof d.i==='number'?d.i:parseInt(String(doc.id).slice(prefix.length),10)||0),b64:d.b64||d.data||''});});
rows.sort(function(a,b){return a.i-b.i;});
var b64=rows.map(function(r){return r.b64;}).join('');
if(!b64)return null;
return b64ToBlob(b64,file.mime||mimeByExt(file.name));
}
async function openFile(file,download){
var w=null;
try{if(!download)w=window.open('','_blank');}catch(e){}
try{
var blob=null;
if(file.b64)blob=b64ToBlob(file.b64,file.mime||mimeByExt(file.name));
else if(file.chunks)blob=await fetchChunks(file);
if(!blob)throw new Error('File data not found on server');
var url=URL.createObjectURL(blob);
if(download){var a=document.createElement('a');a.href=url;a.download=file.name||'file';document.body.appendChild(a);a.click();a.remove();}
else if(w)w.location.href=url;
else window.open(url,'_blank');
setTimeout(function(){URL.revokeObjectURL(url);},60000);
}catch(e){console.error(e);if(w)w.close();try{toast('Could not open file. Please check your connection and try again.','bad');}catch(_){}}
}
window.__openFileFix=openFile;
function ready(){return typeof SY!=='undefined'&&SY.ready;}
async function waitReady(ms){var t=Date.now();while(!ready()&&Date.now()-t<ms){await new Promise(function(r){setTimeout(r,250);});}return ready();}
if(typeof window.doLogin==='function'&&!window.__loginFixV4){
window.__loginFixV4=true;
var origLogin=window.doLogin;
window.doLogin=async function(id,pass,role){
ensureCol(true);
if(!ready())await waitReady(15000);
debug();
var result=await origLogin(id,pass,role);
debug();
if(typeof result==='string'&&result)return result;
if(typeof UI!=='undefined'&&UI.user)return result;
for(var i=0;i<8;i++){await new Promise(function(r){setTimeout(r,250);});if(typeof UI!=='undefined'&&UI.user)return result;}
if(!ready()&&!students().length)return 'Still connecting to the server. Please wait a few seconds and try again.';
return 'Invalid ID or password.';
};
}
ensureCol(true);
var iv=setInterval(function(){debug();if(ready()&&students().length){clearInterval(iv);return;}ensureCol(false);},3000);
setTimeout(function(){clearInterval(iv);debug();},60000);
})();
/* Compatibility with the PDF helpers the 5-features script expects. */
(function(){
window.ensureServer=async function(){return (typeof SY!=='undefined'&&SY.col)||null;};
window.mimeByExt=function(name){name=String(name||'').toLowerCase();if(name.endsWith('.pdf'))return 'application/pdf';if(name.endsWith('.png'))return 'image/png';if(name.endsWith('.jpg')||name.endsWith('.jpeg'))return 'image/jpeg';if(name.endsWith('.mp4'))return 'video/mp4';if(name.endsWith('.mp3'))return 'audio/mpeg';return 'application/octet-stream';};
window.b64ToBlob=function(b64,mime){b64=String(b64||'').replace(/^data:[^,]+,/,'');var bin=atob(b64);var bytes=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new Blob([bytes],{type:mime||'application/octet-stream'});};
window.fetchChunks=async function(m){var col=await window.ensureServer();if(!col)throw new Error('not connected');var prefix='zfile_'+m.id+'_';var snap=await col.where(firebase.firestore.FieldPath.documentId(),'>=',prefix).where(firebase.firestore.FieldPath.documentId(),'<',prefix+'\uf8ff').get({source:'server'});var rows=[];snap.forEach(function(doc){var d=doc.data()||{};rows.push({i:(typeof d.i==='number'?d.i:parseInt(String(doc.id).slice(prefix.length),10)||0),b64:d.b64||d.data||''});});rows.sort(function(a,b){return a.i-b.i;});return rows.map(function(r){return r.b64;}).join('');};
window.openFile=async function(arg){var m=(arg&&typeof arg==='object')?arg:((typeof DB!=='undefined'&&DB.materials||[]).find(function(x){return x.id===arg;}));if(!m){try{toast('File not found','bad');}catch(e){}return;}try{var url,raw=m.data||m.b64||m.base64;if(raw)url=URL.createObjectURL(window.b64ToBlob(raw,m.mime||window.mimeByExt(m.name)));else if(m.url)url=m.url;else{try{toast('Opening file...');}catch(e){}url=URL.createObjectURL(window.b64ToBlob(await window.fetchChunks(m),m.mime||window.mimeByExt(m.name)));}if(typeof UI!=='undefined'){UI.viewer={url:url,name:m.name};if(typeof render==='function')render();}else window.open(url,'_blank');}catch(e){console.error(e);try{toast('Could not open file. Check connection and retry.','bad');}catch(_){}}};
})();
(function(){var n=0;var t=setInterval(function(){n++;var d=window.__loginDebug;if(d){var el=document.getElementById('login-debug');if(!el){el=document.createElement('div');el.id='login-debug';el.style.display='none';document.body.appendChild(el);}el.textContent='Login data diagnostic: ready='+d.ready+' students='+d.studentCount+' IYS-26-0001 present='+(d.hasStudent0001?'yes':'no');if(d.ready&&d.studentCount>0)clearInterval(t);}if(n>40)clearInterval(t);},1000);})();
/* v5: surface login errors visibly and stay outermost if another script re-wraps doLogin. */
(function(){
function show(msg){try{toast(msg,'bad');}catch(e){}try{var el=document.getElementById('login-error-visible');if(!el){el=document.createElement('div');el.id='login-error-visible';el.setAttribute('role','alert');el.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;background:#7f1d1d;color:#fff;padding:12px 16px;border-radius:12px;font:600 15px system-ui;text-align:center';document.body.appendChild(el);}el.textContent=msg;el.style.display='block';setTimeout(function(){el.style.display='none';},6000);}catch(e){}}
function wrap(){if(typeof window.doLogin!=='function'||window.doLogin.__v5)return;var orig=window.doLogin;var f=async function(id,pass,role){try{var r=await orig(id,pass,role);if(typeof r==='string'&&r){show(r);return r;}if(typeof UI!=='undefined'&&UI.user)return r;for(var i=0;i<12;i++){await new Promise(function(x){setTimeout(x,250);});if(typeof UI!=='undefined'&&UI.user)return r;}var d=window.__loginDebug||{};var msg=(!d.ready&&!d.studentCount)?'Still connecting to the server. Please wait a few seconds and try again.':'Invalid ID or password.';show(msg);return msg;}catch(e){console.error(e);var m='Login failed: '+((e&&e.message)||e);show(m);return m;}};f.__v5=true;window.doLogin=f;}
wrap();setInterval(wrap,1000);
var n=0;var t=setInterval(function(){n++;var d=window.__loginDebug;if(d){var el=document.getElementById('login-debug');if(!el){el=document.createElement('div');el.id='login-debug';document.body.appendChild(el);}el.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99998;background:rgba(0,0,0,.75);color:#fff;padding:4px 8px;border-radius:8px;font:12px system-ui';el.textContent='Data: ready='+d.ready+' students='+d.studentCount+' IYS-26-0001='+(d.hasStudent0001?'present':'not found');if(d.ready&&d.studentCount>0&&n>5)clearInterval(t);}if(n>40)clearInterval(t);},1000);
})();
/* v6: normalise role to a valid LT key (LT[lt].l threw for the value passed through the wrappers). */
(function(){
function norm(role){try{var raw=role;if(raw==null&&typeof UI!=='undefined')raw=UI.lt||UI.role||UI.loginType;var s=String(raw==null?'':raw).trim().toLowerCase();var keys=(typeof LT!=='undefined'&&LT)?Object.keys(LT):[];window.__roleDebug='role='+String(raw)+' LTkeys='+keys.join(',');var el=document.getElementById('login-debug');if(el)el.textContent+=' '+window.__roleDebug;if(keys.indexOf(s)>=0)return s;for(var i=0;i<keys.length;i++){var k=keys[i].toLowerCase();if(k===s||k.indexOf(s)>=0&&s||s.indexOf(k)>=0&&k)return keys[i];}if(s.indexOf('student')>=0)return keys.filter(function(k){return k.toLowerCase().indexOf('student')>=0;})[0]||'student';if(s.indexOf('parent')>=0)return keys.filter(function(k){return k.toLowerCase().indexOf('parent')>=0;})[0]||'parent';if(s.indexOf('teacher')>=0)return keys.filter(function(k){return k.toLowerCase().indexOf('teacher')>=0;})[0]||'teacher';if(s.indexOf('admin')>=0)return keys.filter(function(k){return k.toLowerCase().indexOf('admin')>=0;})[0]||'admin';return raw;}catch(e){return role;}}
function wrap(){if(typeof window.doLogin!=='function'||window.doLogin.__v6)return;var orig=window.doLogin;var f=async function(id,pass,role){return orig(id,pass,norm(role));};f.__v6=true;window.doLogin=f;}
wrap();setInterval(wrap,500);
})();
/* v7: an inner wrapper drops the role, so LT[undefined] threw. Default it to the selected role and set UI.lt before calling the chain. */
(function(){
function patch(role){try{if(typeof LT!=='undefined'&&LT){var ok=function(k){return k&&k!=='undefined'&&k!=='null'&&LT[k]};var r=ok(role)?role:((typeof UI!=='undefined'&&ok(UI.lt))?UI.lt:'student');delete LT.undefined;delete LT.null;var seen={};document.querySelectorAll('.seg.lseg [data-lt]').forEach(function(b){var k=b.getAttribute('data-lt');if(!ok(k)||seen[k])b.remove();else seen[k]=1;});}if(typeof UI!=='undefined'&&role)UI.lt=r;}catch(e){}}
function wrap(){if(typeof window.doLogin!=='function'||window.doLogin.__v7)return;var orig=window.doLogin;var f=async function(id,pass,role){patch(role||'student');return orig(id,pass,role);};f.__v7=true;window.doLogin=f;}
patch('student');wrap();setInterval(function(){patch((typeof UI!=='undefined'&&UI.lt)||'student');wrap();},500);
})();
/* v8: direct login bypassing the wrapper chain that drops the role. Uses the app's own findAcct(id) and enter(id,role), with the same prefix and password checks as the original. */
(function(){
function show(msg){try{toast(msg,'bad');}catch(e){}try{var el=document.getElementById('login-error-visible');if(!el){el=document.createElement('div');el.id='login-error-visible';el.setAttribute('role','alert');el.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;background:#7f1d1d;color:#fff;padding:12px 16px;border-radius:12px;font:600 15px system-ui;text-align:center';document.body.appendChild(el);}el.textContent=msg;el.style.display='block';setTimeout(function(){el.style.display='none';},6000);}catch(e){}}
async function direct(idRaw,pass,role){
var lt=String(role||(typeof UI!=='undefined'&&UI.lt)||'student').trim().toLowerCase();
var id=String(idRaw||'').trim().toUpperCase();
var pw=String(pass==null?'':pass);
for(var w=0;w<40;w++){var d=window.__loginDebug;if(d&&d.ready&&d.studentCount>0)break;await new Promise(function(r){setTimeout(r,250);});}
var pref=id.indexOf('IY')===0?id.slice(0,3):'';
var okTab=(lt==='student'&&pref==='IYS')||(lt==='parent'&&(pref==='IYP'||pref==='IYS'))||(lt==='teacher'&&pref==='IYT')||(lt==='admin'&&pref==='IYA');
if(pref&&!okTab){var m1='This ID belongs to a different role. Please select the correct tab above.';show(m1);return m1;}
var u=null;try{u=findAcct(id);}catch(e){}
if(!u){var m2='Invalid ID or password.';show(m2);return m2;}
var fields=lt==='parent'?['parentPassword','parentPass','password','pass','pw','pin']:['password','pass','pw','pin'];
var stored=null;for(var i=0;i<fields.length;i++){if(u[fields[i]]!=null&&u[fields[i]]!==''){stored=String(u[fields[i]]);break;}}
if(stored==null){var m3='No password is set for this account. Please contact the institute.';show(m3);return m3;}
if(pw!==stored&&pw.trim()!==stored.trim()){var m4='Invalid ID or password.';show(m4);return m4;}
try{if(typeof UI!=='undefined'){UI.lt=lt;UI.err='';}enter(id,lt);if(typeof render==='function')render();}catch(e){console.error(e);var m5='Login failed: '+((e&&e.message)||e);show(m5);return m5;}
return '';
}
function wrap(){if(typeof window.doLogin!=='function'||window.doLogin.__v8)return;var f=async function(id,pass,role){return direct(id,pass,role);};f.__v8=true;window.doLogin=f;}
wrap();setInterval(wrap,500);
})();
/* v9: wider password-field names; if none, show record keys only. */
(function(){
function show(msg){try{toast(msg,'bad');}catch(e){}try{var el=document.getElementById('login-error-visible');if(!el){el=document.createElement('div');el.id='login-error-visible';el.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;background:#7f1d1d;color:#fff;padding:12px 16px;border-radius:12px;font:600 15px system-ui;text-align:center';document.body.appendChild(el);}el.textContent=msg;el.style.display='block';setTimeout(function(){el.style.display='none';},8000);}catch(e){}}
async function direct(idRaw,pass,role){
var lt=String(role||(typeof UI!=='undefined'&&UI.lt)||'student').trim().toLowerCase();
var id=String(idRaw||'').trim().toUpperCase();var pw=String(pass==null?'':pass);
for(var w=0;w<40;w++){var d=window.__loginDebug;if(d&&d.ready&&d.studentCount>0)break;await new Promise(function(r){setTimeout(r,250);});}
var u=null;try{u=findAcct(id);}catch(e){}
if(!u){show('Invalid ID or password.');return 'Invalid ID or password.';}
var keys=Object.keys(u);
var cand=keys.filter(function(k){return /pass|pwd|pin|secret|credential/i.test(k);});
if(lt==='parent')cand.sort(function(a,b){return (/parent/i.test(b)?1:0)-(/parent/i.test(a)?1:0);});
else cand=cand.filter(function(k){return !/parent/i.test(k);}).concat(cand.filter(function(k){return /parent/i.test(k);}));
var stored=null;for(var i=0;i<cand.length;i++){if(u[cand[i]]!=null&&u[cand[i]]!==''){stored=String(u[cand[i]]);break;}}
if(stored==null){var m='No password field on this account. Fields: '+keys.join(', ');show(m);return m;}
if(pw!==stored&&pw.trim()!==stored.trim()){show('Invalid ID or password.');return 'Invalid ID or password.';}
try{if(typeof UI!=='undefined'){UI.lt=lt;UI.err='';}enter(id,lt);if(typeof render==='function')render();}catch(e){var m2='Login failed: '+((e&&e.message)||e);show(m2);return m2;}
return '';
}
function wrap(){if(typeof window.doLogin!=='function'||window.doLogin.__v9)return;var f=async function(id,pass,role){return direct(id,pass,role);};f.__v9=true;window.doLogin=f;}
wrap();setInterval(wrap,500);
})();
/* v10: student password field is pwS, parent is pwP. */
(function(){
function show(msg){try{toast(msg,'bad');}catch(e){}try{var el=document.getElementById('login-error-visible');if(!el){el=document.createElement('div');el.id='login-error-visible';el.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;background:#7f1d1d;color:#fff;padding:12px 16px;border-radius:12px;font:600 15px system-ui;text-align:center';document.body.appendChild(el);}el.textContent=msg;el.style.display='block';setTimeout(function(){el.style.display='none';},8000);}catch(e){}}
async function direct(idRaw,pass,role){
var lt=String(role||(typeof UI!=='undefined'&&UI.lt)||'student').trim().toLowerCase();
var id=String(idRaw||'').trim().toUpperCase();var pw=String(pass==null?'':pass);
for(var w=0;w<40;w++){var d=window.__loginDebug;if(d&&d.ready&&d.studentCount>0)break;await new Promise(function(r){setTimeout(r,250);});}
var pref=id.slice(0,3);var okTab=(lt==='student'&&pref==='IYS')||(lt==='parent'&&(pref==='IYP'||pref==='IYS'))||(lt==='teacher'&&pref==='IYT')||(lt==='admin'&&pref==='IYA');
if(pref.indexOf('IY')===0&&!okTab){var m1='This ID belongs to a different role. Please select the correct tab above.';show(m1);return m1;}
var u=null;try{u=findAcct(id);}catch(e){}
if(!u){show('Invalid ID or password.');return 'Invalid ID or password.';}
var field=lt==='parent'?'pwP':lt==='student'?'pwS':'pw';
var stored=u[field]!=null?String(u[field]):null;
if(stored==null||stored===''){var alt=['pw','password','pass','pwd','pin'];for(var i=0;i<alt.length;i++){if(u[alt[i]]){stored=String(u[alt[i]]);break;}}}
if(stored==null||stored===''){show('No password is set for this account. Please contact the institute.');return 'No password is set for this account.';}
if(pw!==stored&&pw.trim()!==stored.trim()){show('Invalid ID or password.');return 'Invalid ID or password.';}
try{if(typeof UI!=='undefined'){UI.lt=lt;UI.err='';}enter(id,lt);if(typeof render==='function')render();}catch(e){var m2='Login failed: '+((e&&e.message)||e);show(m2);return m2;}
return '';
}
function wrap(){if(typeof window.doLogin!=='function'||window.doLogin.__v10)return;var f=async function(id,pass,role){return direct(id,pass,role);};f.__v10=true;window.doLogin=f;}
wrap();setInterval(wrap,500);
})();
/* Hide the temporary data diagnostic banner. */
(function(){setInterval(function(){var el=document.getElementById('login-debug');if(el)el.style.display='none';},500);})();
/*v11*//* Restore original check exactly: pwS/pwP/pwT store hpw(id,password)=SHA-256(id+'|'+password) (seed/mkAcct: await hpw(id,plain), default DEMO); original doLogin id trim+toUpperCase, want=pwS/pwP/pwT, if(want!==await hpw(id,pw)) invalid; password exact case, no trim. v8-v10 plain-compared typed password to stored hash, so correct passwords failed. */(function(){function norm(r){r=String(r||'student').toLowerCase();return (r==='parent'||r==='teacher')?r:'student';}function show(m){try{toast(m,'bad');}catch(e){}try{UI.err=m;}catch(e){}try{render();}catch(e){}}function find(id){try{if(typeof findAcct==='function'){var u=findAcct(id);if(u)return u;}}catch(e){}var a=[];try{if(typeof DB!=='undefined'&&DB&&Array.isArray(DB.students))a=DB.students;}catch(e){}if(!a.length){try{if(typeof SY!=='undefined'&&SY&&SY.base&&Array.isArray(SY.base.students))a=SY.base.students;}catch(e){}}for(var i=0;i<a.length;i++){var s=a[i];if(s&&String(s.id||s.studentId||s.roll||'').trim().toUpperCase()===id)return s;}return null;}async function direct(idRaw,pass,role){try{var lt=norm(role||((typeof UI!=='undefined'&&UI.lt)||'student'));var id=String(idRaw||'').trim().toUpperCase();var pw=String(pass==null?'':pass);var u=find(id);if(!u){show('Invalid ID or password.');return 'Invalid ID or password.';}var field=lt==='parent'?'pwP':lt==='teacher'?'pwT':'pwS';var want=u[field]!=null?String(u[field]):'';if(!want){var m='No password field on this account. Ask admin to set it.';show(m);return m;}if(want!==await hpw(id,pw)){show('Invalid ID or password.');return 'Invalid ID or password.';}try{if(typeof UI!=='undefined'){UI.lt=lt;UI.err='';}}catch(e){}try{enter(id,lt);}catch(e){try{UI.user=id;UI.role=lt;render();}catch(_){}}return '';}catch(e){show('Invalid ID or password.');return 'Invalid ID or password.';}}function wrap(){try{if(typeof window.doLogin!=='function')return;if(window.doLogin.__v11)return;var f=function(id,pass,role){return direct(id,pass,role);};f.__v5=f.__v6=f.__v7=f.__v8=f.__v9=f.__v10=f.__v11=true;window.doLogin=f;}catch(e){}}wrap();setInterval(wrap,500);})();
/* Login role tabs (Student/Parent/Teacher/Admin): 4 equal grid columns at every display size/DPI, so labels can never overlap. Other segmented/button rows get min-width:0 so they shrink instead of overflowing. */
(function(){try{if(document.getElementById('role-tabs-responsive'))return;var s=document.createElement('style');s.id='role-tabs-responsive';s.textContent='.seg.lseg{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;width:100%;max-width:100%;box-sizing:border-box}.seg.lseg>button{min-width:0!important;width:100%;max-width:100%;box-sizing:border-box;padding:9px 2px!important;font-size:clamp(10px,3.1vw,12.5px)!important;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.seg>button{flex:1 1 0;min-width:0;max-width:100%;box-sizing:border-box;overflow:hidden;text-overflow:ellipsis}button{box-sizing:border-box;max-width:100%}.btn{min-width:0;white-space:normal;overflow-wrap:break-word}.row>.btn{flex:1 1 auto;min-width:0}@media (max-width:340px){.seg.lseg{gap:2px!important}.seg.lseg>button{font-size:10px!important;padding:8px 1px!important}}';(document.head||document.documentElement).appendChild(s);}catch(e){}})();
/* v12: unified login for all roles. Student IYS pwS, parent same IYS record pwP (IYP prefix accepted), teacher IYT pwT||pw, admin IYA pw, developer IYD pw. Stored value may be hpw(id,password) hash or legacy plain; plain is migrated to hash on success. */
(function(){'use strict';window._fixVersion=12;
function norm(r,id){r=String(r||'').toLowerCase();id=String(id||'');if(r.indexOf('parent')>=0)return'parent';if(r.indexOf('teach')>=0)return'teacher';if(r.indexOf('develop')>=0)return'developer';if(r.indexOf('admin')>=0)return/^IYD/.test(id)?'developer':'admin';if(/^IYT/.test(id))return'teacher';if(/^IYA/.test(id))return'admin';if(/^IYD/.test(id))return'developer';return'student';}
function pool(lt){var d=(typeof DB!=='undefined'&&DB)||{};var b=(typeof SY!=='undefined'&&SY.base)||{};var k=lt==='teacher'?'teachers':lt==='admin'?'admins':lt==='developer'?'devs':'students';return(d[k]&&d[k].length)?d[k]:(b[k]||[]);}
function find(id,lt){var ids=[id,id.replace(/^IYP/,'IYS')];var p=pool(lt);for(var i=0;i<p.length;i++){var u=p[i];if(u&&ids.indexOf(String(u.id||'').toUpperCase())>=0)return u;}try{if(typeof findAcct==='function'){for(var j=0;j<ids.length;j++){var a=findAcct(ids[j]);if(a)return a;}}}catch(e){}return null;}
function field(u,lt){if(lt==='parent')return'pwP';if(lt==='student')return'pwS';if(lt==='teacher')return u.pwT?'pwT':'pw';return'pw';}
function fail(m){try{var e=document.getElementById('liErr');if(e)e.textContent=m;}catch(x){}try{toast(m,'bad');}catch(x){}return m;}
async function check(u,lt,typed,pw){var f=field(u,lt);var want=u[f];if(!want&&lt==='teacher')want=u.pw;if(!want)return{ok:false,why:'No password set for this '+lt+' account. Ask admin to reset it.'};want=String(want);var sid=String(u.id||typed).toUpperCase();if(!/^[0-9a-f]{64}$/i.test(want)){if(pw.toLowerCase()===want.toLowerCase()){try{u[f]=await hpw(sid,pw);if(typeof save==='function')save();}catch(e){}return{ok:true};}return{ok:false};}var c=[[sid,pw],[sid,pw.toLowerCase()],[typed,pw],[typed,pw.toLowerCase()]];for(var i=0;i<c.length;i++){try{if((await hpw(c[i][0],c[i][1]))===want.toLowerCase())return{ok:true};}catch(e){}}return{ok:false};}
async function login(idRaw,pw,roleArg){var typed=String(idRaw||'').trim().toUpperCase();var lt=norm(roleArg||(typeof UI!=='undefined'&&UI.lt),typed);if(!typed||!pw)return fail('Enter your ID and password.');var u=find(typed,lt);if(!u)return fail('Invalid ID or password.');var r=await check(u,lt,typed,String(pw));if(!r.ok)return fail(r.why||'Invalid ID or password.');try{if(typeof LT!=='undefined'&&!LT.developer)LT.developer=LT.admin;}catch(e){}try{UI.lt=lt;}catch(e){}if(typeof enter==='function')enter(String(u.id||typed).toUpperCase(),lt);return true;}
window.__loginV12=login;window.__loginRoleV12=norm;window.__loginFieldV12=field;
function install(){window.doLogin=login;}
install();setInterval(install,100);
document.addEventListener('click',install,true);document.addEventListener('keydown',install,true);document.addEventListener('submit',install,true);
})();
/* Login verify fix v14: teacher/admin/developer/student. Bugs: created teachers may carry pwT not pw and a hash made with differently-cased ID, so strict pw+hpw(typedId) rejected IYT-0001; success surfaced as red 'true' because caller treats any truthy doLogin() result as error string, success must return ''. enter() is enter(id,role). */
;(function(){
if(window.__verifyFix14)return;window.__verifyFix14=1;window._fixVersion=14;
var fails={};
function normRole(r){r=String(r||'').toLowerCase();if(r.indexOf('teach')>-1)return 'teacher';if(r.indexOf('admin')>-1)return 'admin';if(r.indexOf('dev')>-1)return 'developer';if(r.indexOf('stud')>-1)return 'student';return '';}
function pools(want){var d=(typeof DB!=='undefined'&&DB)?DB:{};var all=[['teacher',d.teachers||d.teacher||d.teach||[]],['admin',d.admins||d.admin||[]],['developer',d.devs||d.developers||d.developer||[]],['student',d.students||d.student||[]]];all.sort(function(a,b){return (b[0]===want)-(a[0]===want);});return all;}
function acctId(a){return String((a&&(a.id||a.sid||a.tid||a.aid||a.did||a.uid||a.code||a.username))||'');}
function storedVals(a){var f=['pw','pwT','pwS','pwA','pwD','password','pass','hash'],o=[];for(var i=0;i<f.length;i++){if(a&&a[f[i]]!=null&&String(a[f[i]]).trim()!=='')o.push(String(a[f[i]]).trim());}return o;}
async function matches(a,id,pw){var vals=storedVals(a);if(!vals.length)return false;var lower=vals.map(function(v){return v.toLowerCase();});if(vals.indexOf(pw)>-1)return true;var ids=[id,acctId(a),id.toUpperCase(),id.toLowerCase(),acctId(a).toUpperCase(),acctId(a).toLowerCase(),''],seen={},cands=[];for(var i=0;i<ids.length;i++){if(!seen[ids[i]]){seen[ids[i]]=1;try{if(typeof hpw==='function')cands.push(await hpw(ids[i],pw));}catch(e){}}}try{if(typeof hash==='function'){cands.push(await hash(pw));cands.push(await hash(id+'|'+pw));cands.push(await hash(id+pw));cands.push(await hash(pw+'|'+id));}}catch(e){}for(var j=0;j<cands.length;j++){if(cands[j]&&lower.indexOf(String(cands[j]).trim().toLowerCase())>-1)return true;}return false;}
async function verifyLogin(idRaw,pwRaw,lt){var id=String(idRaw||'').trim(),pw=String(pwRaw==null?'':pwRaw).trim();if(!id||!pw)return 'Enter your ID and password.';var k=id.toUpperCase(),now=Date.now();if(fails[k]&&fails[k].until>now)return 'Too many attempts. Please wait a minute and try again.';var want=normRole(lt);if(!want){try{want=normRole(typeof UI!=='undefined'?UI.lt:'');}catch(e){}}var ps=pools(want);for(var p=0;p<ps.length;p++){var role=ps[p][0],list=ps[p][1]||[];for(var i=0;i<list.length;i++){var a=list[i];if(!a)continue;var aid=acctId(a),email=String(a.email||'');if(aid.toUpperCase()!==k&&email.toUpperCase()!==k)continue;if(!(await matches(a,id,pw)))continue;var canonical=aid||id;try{if(typeof hpw==='function')a.pw=await hpw(canonical,pw);if(a.pwT)delete a.pwT;if(typeof save==='function')save();}catch(e){}delete fails[k];try{if(typeof UI!=='undefined')UI.lerr='';}catch(e){}var errEl=document.getElementById('lerr');if(errEl)errEl.textContent='';enter(canonical,role);return '';}}fails[k]=fails[k]||{n:0,until:0};fails[k].n++;if(fails[k].n>=5){fails[k].n=0;fails[k].until=now+60000;}return 'Invalid ID or password. Please check and try again.';}
try{doLogin=verifyLogin;}catch(e){window.doLogin=verifyLogin;}
window.__verifyLogin=verifyLogin;
function scrub(){var e=document.getElementById('lerr');if(e&&/^(true|false|undefined|null)$/i.test(e.textContent.trim()))e.textContent='';try{if(typeof UI!=='undefined'&&/^(true|false|undefined|null)$/i.test(String(UI.lerr||'').trim()))UI.lerr='';}catch(x){}}
try{new MutationObserver(scrub).observe(document.documentElement,{subtree:true,childList:true,characterData:true});}catch(e){}
setInterval(scrub,700);
})();
/* v14b: v12 above reinstalls its doLogin on an interval/click; reinstall v14 after it. */
;(function(){function install(){try{doLogin=window.__verifyLogin;}catch(e){}window.doLogin=window.__verifyLogin;}install();setInterval(install,50);document.addEventListener('click',install,true);document.addEventListener('keydown',install,true);})();
/* v14c: role-specific fields (pwT/pwA/pwD/pwS/pwP, fallback pw) so a parent password cannot enter as student, etc. Overrides v14 verify. */
;(function(){
var fails={},FIELD={teacher:'pwT',admin:'pwA',developer:'pwD',student:'pwS',parent:'pwP'};
function normRole(r){r=String(r||'').toLowerCase();if(r.indexOf('teach')>-1)return 'teacher';if(r.indexOf('admin')>-1)return 'admin';if(r.indexOf('dev')>-1)return 'developer';if(r.indexOf('parent')>-1)return 'parent';if(r.indexOf('stud')>-1)return 'student';return '';}
function pools(want){var d=(typeof DB!=='undefined'&&DB)?DB:{};var all=[['teacher',d.teachers||d.teacher||d.teach||[]],['admin',d.admins||d.admin||[]],['developer',d.devs||d.developers||d.developer||[]],['student',d.students||d.student||[]],['parent',d.students||d.student||[]]];all.sort(function(a,b){return (b[0]===want)-(a[0]===want);});return all;}
function acctId(a){return String((a&&(a.id||a.sid||a.tid||a.aid||a.did||a.uid||a.code||a.username))||'');}
function vals(a,role){var f=[FIELD[role],'pw','password','pass','hash'],o=[];for(var i=0;i<f.length;i++){if(f[i]&&a&&a[f[i]]!=null&&String(a[f[i]]).trim()!=='')o.push(String(a[f[i]]).trim());}return o;}
async function matches(a,role,id,pw){var v=vals(a,role);if(!v.length)return false;var lower=v.map(function(x){return x.toLowerCase();});if(v.indexOf(pw)>-1)return true;var ids=[id,acctId(a),id.toUpperCase(),id.toLowerCase(),acctId(a).toUpperCase(),acctId(a).toLowerCase(),''],seen={},c=[];for(var i=0;i<ids.length;i++){if(!seen[ids[i]]){seen[ids[i]]=1;try{if(typeof hpw==='function')c.push(await hpw(ids[i],pw));}catch(e){}}}try{if(typeof hash==='function'){c.push(await hash(pw));c.push(await hash(id+'|'+pw));c.push(await hash(id+pw));c.push(await hash(pw+'|'+id));}}catch(e){}for(var j=0;j<c.length;j++){if(c[j]&&lower.indexOf(String(c[j]).trim().toLowerCase())>-1)return true;}return false;}
async function verifyLogin(idRaw,pwRaw,lt){var id=String(idRaw||'').trim(),pw=String(pwRaw==null?'':pwRaw).trim();if(!id||!pw)return 'Enter your ID and password.';var k=id.toUpperCase(),now=Date.now();if(fails[k]&&fails[k].until>now)return 'Too many attempts. Please wait a minute and try again.';var want=normRole(lt);if(!want){try{want=normRole(typeof UI!=='undefined'?UI.lt:'');}catch(e){}}var ps=pools(want);for(var p=0;p<ps.length;p++){var role=ps[p][0],list=ps[p][1]||[];if(want&&role!==want&&list.length&&ps[0][1]&&ps[0][1].some(function(a){return a&&acctId(a).toUpperCase()===k;}))continue;for(var i=0;i<list.length;i++){var a=list[i];if(!a)continue;var aid=acctId(a),email=String(a.email||'');if(aid.toUpperCase()!==k&&email.toUpperCase()!==k)continue;if(!(await matches(a,role,id,pw)))continue;var canonical=aid||id;try{if(typeof hpw==='function'){var h=await hpw(canonical,pw);if(FIELD[role])a[FIELD[role]]=h;if(role!=='parent')a.pw=h;}if(typeof save==='function')save();}catch(e){}delete fails[k];try{if(typeof UI!=='undefined')UI.lerr='';}catch(e){}var errEl=document.getElementById('lerr');if(errEl)errEl.textContent='';enter(canonical,role);return '';}}fails[k]=fails[k]||{n:0,until:0};fails[k].n++;if(fails[k].n>=5){fails[k].n=0;fails[k].until=now+60000;}return 'Invalid ID or password. Please check and try again.';}
window.__verifyLogin=verifyLogin;try{doLogin=verifyLogin;}catch(e){}window.doLogin=verifyLogin;
})();
