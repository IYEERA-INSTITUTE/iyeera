/* Connection + student PDF fix. */
(function(){
"use strict";
var CFG={apiKey:"AIzaSyAJiwOklC2yRdy3fpQcAjhJduq5wwAJOmY",authDomain:"iyeera.firebaseapp.com",projectId:"iyeera",storageBucket:"iyeera.firebasestorage.app",messagingSenderId:"995544887766",appId:"1:995544887766:web:ddb0a07e1f9dcdcfb07e4d"};
var ready=false;
function students(){try{return (typeof DB!=='undefined'&&DB.students&&DB.students.length)||0;}catch(e){return 0;}}
function ensureCol(){return (typeof SY!=='undefined'&&SY.col)||null;}
function norm(v){return String(v==null?'':v).trim().toLowerCase();}
function attach(){var col=ensureCol();if(!col)return;if(typeof SY!=='undefined'&&SY._fixListening)return;if(typeof SY!=='undefined')SY._fixListening=true;var session=null;try{session=JSON.parse(sessionStorage.getItem('iyeera_session')||'null');}catch(e){}var q=session&&session.role==='student'?col.where(firebase.firestore.FieldPath.documentId(),'in',['main','zatt_'+session.id]):col.doc('main');window._fixVersion=4;if(!window.__syncStarted){window.__syncStarted=true;try{if(typeof SY!=='undefined')SY.started=true;}catch(e){}}try{q.get({source:'server'}).then(function(snap){try{onSnap(snap);}catch(e){}}).catch(function(){});}catch(e){}try{q.onSnapshot({includeMetadataChanges:true},function(snap){try{onSnap(snap);}catch(e){}},function(){});}catch(e){}}
window.ensureServer=async function(){try{if(typeof SY!=='undefined'&&!SY.col&&SY.connect)await SY.connect();}catch(e){}attach();return ensureCol();};
function mimeByExt(n){n=String(n||'').toLowerCase();if(n.endsWith('.pdf'))return'application/pdf';if(n.endsWith('.png'))return'image/png';if(n.endsWith('.jpg')||n.endsWith('.jpeg'))return'image/jpeg';if(n.endsWith('.gif'))return'image/gif';if(n.endsWith('.webp'))return'image/webp';if(n.endsWith('.mp4'))return'video/mp4';return'application/octet-stream';}
function b64ToBlob(b64,mime){var bin=atob(b64);var arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return new Blob([arr],{type:mime||'application/octet-stream'});}
window.fetchChunks=async function(f){var col=ensureCol();if(!col)col=await window.ensureServer();if(!col||!f||!f.id)return null;var snap=await col.where(firebase.firestore.FieldPath.documentId(),'>=','zfile_'+f.id+'_').where(firebase.firestore.FieldPath.documentId(),'<','zfile_'+f.id+'_\uf8ff').get();var parts=[];snap.forEach(function(d){var m=/_(\d+)$/.exec(d.id);if(m)parts[+m[1]]=(d.data()||{}).d||'';});var b64=parts.join('');return b64||null;};
window.openFile=async function(f){try{if(!f)return false;var url=f.url||f.dataUrl||'';if(!url&&f.id){var b64=await window.fetchChunks(f);if(b64){var blob=b64ToBlob(b64,f.mime||mimeByExt(f.name));url=URL.createObjectURL(blob);}}if(!url)return false;var w=window.open(url,'_blank');if(!w){var a=document.createElement('a');a.href=url;a.download=f.name||'file';document.body.appendChild(a);a.click();a.remove();}return true;}catch(e){return false;}};
attach();
setInterval(function(){attach();},3000);
})();
/* Compatibility */
(function(){if(window.__compatFix)return;window.__compatFix=true;
try{if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return d>0?this.reduce(function(a,v){return a.concat(Array.isArray(v)?v.flat(d-1):v);},[]):this.slice();};}catch(e){}
try{if(!Object.fromEntries)Object.fromEntries=function(e){var o={};e.forEach(function(p){o[p[0]]=p[1];});return o;};}catch(e){}
try{if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(b);};}catch(e){}
try{if(!window.queueMicrotask)window.queueMicrotask=function(cb){Promise.resolve().then(cb);};}catch(e){}
try{if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++)this.append(arguments[i]);};}catch(e){}
})();
/* Login role tabs */
(function(){var s=document.createElement('style');s.textContent='.login-roles,.role-tabs{display:grid!important;grid-template-columns:repeat(2,1fr)!important;gap:8px!important}.login-roles button,.role-tabs button{width:100%!important}';document.head.appendChild(s);})();
/* Final unified login */
(function(){
var FIELD={admin:['admins','admin','users','staff'],teacher:['teachers','teacher'],student:['students','student'],parent:['parents','parent']};
function norm(v){return String(v==null?'':v).trim().toLowerCase();}
function normRole(r){r=norm(r);if(r==='students'||r==='learner')r='student';if(r==='teachers'||r==='tutor')r='teacher';if(r==='parents'||r==='guardian')r='parent';if(r==='administrator'||r==='admins')r='admin';return r;}
function acctId(a){return norm(a&&(a.id||a.admNo||a.admissionNo||a.studentId||a.teacherId||a.parentId||a.username||a.email||a.phone||a.mobile));}
function vals(a,role){var seen=new Set(),out=[];function add(x){if(!x||typeof x!=='object')return;var k=acctId(x);if(k){if(seen.has(k))return;seen.add(k);}out.push(x);}if(Array.isArray(a))a.forEach(add);else if(a&&typeof a==='object')Object.values(a).forEach(add);return out;}
function pools(want){var out=[];var sources=[];try{if(typeof DB!=='undefined')sources.push(DB);}catch(e){}try{if(typeof SY!=='undefined')sources.push(SY);}catch(e){}sources.forEach(function(src){FIELD[want].forEach(function(k){vals(src&&src[k],want).forEach(function(a){out.push(a);});});});return out;}
async function matches(a,role,id,pw){
if(!a)return false;
var idOk=[a.id,a.admNo,a.admissionNo,a.studentId,a.teacherId,a.parentId,a.username,a.email,a.phone,a.mobile].some(function(v){return v!=null&&norm(v)===norm(id);});
if(!idOk)return false;
var s=a.pwS,p=a.pwP;
try{
if(s&&p&&typeof hpw==='function'){
var h=await hpw(s+pw);
return h===p;
}
}catch(e){}
var stored=a.password||a.pass||a.pwd||a.pin;
return stored!=null&&String(stored)===String(pw);
}
function enter(a,role){try{UI.role=role;UI.user=acctId(a);UI.view=role==='admin'?'dash':role;render();}catch(e){}}
var fails={};
async function verifyLogin(id,password,role){
var want=normRole(role);
var order=want?[want]:['admin','teacher','student','parent'];
for(var ri=0;ri<order.length;ri++){
var r=order[ri];
var arr=pools(r);
for(var i=0;i<arr.length;i++){
if(await matches(arr[i],r,id,password)){enter(arr[i],r);return true;}
}
}
fails[norm(id)]=(fails[norm(id)]||0)+1;
return false;
}
window.verifyLogin=verifyLogin;
window.doLogin=async function(id,password,role){var ok=await verifyLogin(id,password,role);if(!ok)throw new Error('Invalid ID or password');return ok;};
})();
