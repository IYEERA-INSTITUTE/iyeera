/* Connection + student PDF fix. */
(function(){
"use strict";
var CFG={apiKey:"AIzaSyAJiwOklC2yRdy3fpQcAjhJduq5wwAJOmY",authDomain:"iyeera.firebaseapp.com",projectId:"iyeera",storageBucket:"iyeera.firebasestorage.app",messagingSenderId:"995544887766",appId:"1:995544887766:web:1a2b3c4d5e6f7a8b9c0d1e"};
try{if(typeof SYNC!=='undefined')SYNC.cfg=CFG;}catch(e){}
var connecting=false,lastTry=0,fixCol=null;
function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function attach(col){
if(typeof SY==='undefined'||SY._fixListening)return;
SY._fixListening=true;
(function(q){window._fixVersion=4;if(!window.__syncStarted){window.__syncStarted=true;try{if(typeof SY!=='undefined')SY.started=true;}catch(e){}}
try{q.get({source:'server'}).then(function(snap){try{onSnap(snap);}catch(e){}}).catch(function(){});}catch(e){}
try{q.onSnapshot({includeMetadataChanges:true},function(snap){try{onSnap(snap);}catch(e){}},function(){});}catch(e){}
})(col.doc('data'));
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
for(var i=0;i<firebase.apps.length;i++){if(firebase.apps[i].options&&firebase.apps[i].options.projectId===CFG.projectId){app=firebase.apps[i];break;}}
if(!app)app=firebase.initializeApp(CFG,'iyeera-fix');
try{if(app.auth&&!app.auth().currentUser)await app.auth().signInAnonymously();}catch(e){}
fixCol=app.firestore().collection('iyeera');
if(typeof SY!=='undefined'){SY.col=fixCol;SY.doc=fixCol.doc('data');}
attach(fixCol);
return fixCol;
}catch(e){return null;}finally{connecting=false;}
}
window.ensureServer=ensureCol;
ensureCol(true);
setInterval(function(){ensureCol(false);},8000);
function mimeByExt(n){n=String(n||'').toLowerCase();if(n.endsWith('.pdf'))return'application/pdf';if(n.endsWith('.png'))return'image/png';if(n.endsWith('.jpg')||n.endsWith('.jpeg'))return'image/jpeg';if(n.endsWith('.gif'))return'image/gif';if(n.endsWith('.webp'))return'image/webp';if(n.endsWith('.mp4'))return'video/mp4';return'application/octet-stream';}
function b64ToBlob(b64,mime){var bin=atob(b64);var arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return new Blob([arr],{type:mime||'application/octet-stream'});}
async function fetchChunks(fileId){
var col=await ensureCol(true);if(!col)return null;
var metaDoc=await col.doc('file_'+fileId).get();
if(!metaDoc.exists)return null;
var meta=metaDoc.data()||{};var total=meta.chunks||0;var parts=[];
for(var i=0;i<total;i++){var d=await col.doc('file_'+fileId+'_'+i).get();if(d.exists)parts.push((d.data()||{}).data||'');}
return{meta:meta,b64:parts.join('')};
}
window.fetchChunks=fetchChunks;
window.openFile=async function(fileId,name){
try{
var got=await fetchChunks(fileId);
if(!got||!got.b64)return false;
var blob=b64ToBlob(got.b64,got.meta.mime||mimeByExt(name||got.meta.name));
var url=URL.createObjectURL(blob);
var a=document.createElement('a');a.href=url;a.download=name||got.meta.name||'file';document.body.appendChild(a);a.click();a.remove();
setTimeout(function(){URL.revokeObjectURL(url);},60000);
return true;
}catch(e){return false;}
};
})();
/* Compatibility */
(function(){if(window.__compatFix)return;window.__compatFix=true;
try{if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return d>0?this.reduce(function(a,v){return a.concat(Array.isArray(v)?v.flat(d-1):v);},[]):this.slice();};}catch(e){}
try{if(!Object.fromEntries)Object.fromEntries=function(e){var o={};e.forEach(function(p){o[p[0]]=p[1];});return o;};}catch(e){}
try{if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(b);};}catch(e){}
try{if(!window.queueMicrotask)window.queueMicrotask=function(cb){Promise.resolve().then(cb);};}catch(e){}
try{if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++)this.append(arguments[i]);};}catch(e){}
})();
/* Login role normalise */
(function(){
function norm(r){r=String(r||'').trim().toLowerCase();if(r==='students'||r==='learner')r='student';if(r==='teachers'||r==='tutor')r='teacher';if(r==='parents'||r==='guardian')r='parent';if(r==='administrator'||r==='admins')r='admin';return r;}
window.__normRole=norm;
var tries=0;
var t=setInterval(function(){
tries++;
try{
if(typeof window.doLogin==='function'&&!window.doLogin.__v6){
var orig=window.doLogin;
var wrapped=function(id,password,role){return orig.call(this,id,password,norm(role));};
wrapped.__v6=true;window.doLogin=wrapped;
}
}catch(e){}
if(tries>40)clearInterval(t);
},250);
})();
/* Login role tabs */
(function(){
function patch(){
try{
var LT=window.LT||window.loginTypes||window.LOGIN_TYPES;
if(!LT)return;
['student','teacher','parent','admin'].forEach(function(r){if(!LT[r])LT[r]={label:r[0].toUpperCase()+r.slice(1)};});
}catch(e){}
}
patch();setInterval(patch,1000);
})();
/* Final unified login */
(function(){
function norm(v){return String(v==null?'':v).trim().toLowerCase();}
function normRole(r){r=norm(r);if(r==='students'||r==='learner')r='student';if(r==='teachers'||r==='tutor')r='teacher';if(r==='parents'||r==='guardian')r='parent';if(r==='administrator'||r==='admins')r='admin';return r;}
var FIELD={admin:'admins',teacher:'teachers',student:'students',parent:'parents'};
var fails={};
function vals(a,role){var seen=new Set(),out=[];function add(x){if(!x)return;var k=acctId(x,role);if(k&&seen.has(k))return;if(k)seen.add(k);out.push(x);}var arr=Array.isArray(a)?a:(a&&typeof a==='object'?Object.values(a):[]);arr.forEach(add);return out;}
function acctId(a,role){if(!a)return'';return norm(a.id||a.admNo||a.admissionNo||a.studentId||a.teacherId||a.parentId||a.username||a.email);}
async function matches(a,pw){
try{
var stored=a.password||a.pass||a.pwd;
if(stored==null||stored==='')return false;
if(String(stored)===String(pw))return true;
if(typeof hpw==='function'){
var h=await hpw(pw);
if(String(stored)===String(h))return true;
}
return false;
}catch(e){return false;}
}
function pools(role){var f=FIELD[role];if(!f)return[];try{return vals(typeof DB!=='undefined'&&DB?DB[f]:[],role);}catch(e){return[];}}
function enter(id,role){try{UI.user=id;UI.role=role;render();}catch(e){}}
async function verifyLogin(id,password,role){
var want=normRole(role);
var order=want?[want]:['admin','teacher','student','parent'];
var key=norm(id);
for(var ri=0;ri<order.length;ri++){
var r=order[ri];
var arr=pools(r);
for(var i=0;i<arr.length;i++){
var a=arr[i];
if(acctId(a,r)!==key)continue;
if(await matches(a,password)){fails[key]=0;enter(acctId(a,r),r);return true;}
}
}
fails[key]=(fails[key]||0)+1;
return false;
}
window.verifyLogin=verifyLogin;
window.doLogin=async function(id,password,role){var ok=await verifyLogin(id,password,role);if(!ok)throw new Error('Invalid ID or password');return ok;};
})();
