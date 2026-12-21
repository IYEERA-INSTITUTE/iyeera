/* Connection + student PDF fix. index.html had the wrong Firebase project (iyeera-27a99); the real project is iyeera. Anonymous sign-in failure must not block Firestore; open PDFs from stored data/chunks even if SYNC.on/SY.ready is false. */
(function(){
"use strict";
var CFG={apiKey:"AIzaSyAJiwOklC2yRdy3fpQcAjhJduq5wwAJOmY",authDomain:"iyeera.firebaseapp.com",projectId:"iyeera",storageBucket:"iyeera.firebasestorage.app",messagingSenderId:"394918204787",appId:"1:394918204787:web:be5882844137c4a9dc2106"};
try{if(typeof SYNC!=='undefined')SYNC.cfg=CFG;}catch(e){}
var connecting=false,lastTry=0,fixCol=null;
function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function attach(col){
if(typeof SY==='undefined'||SY.ready||SY._fixListening)return;
SY._fixListening=true;
(function(q){window._fixVersion=3;try{q.get({source:'server'}).then(function(s){if(!SY.ready)onSnap(s);}).catch(function(){});}catch(e){}return q;})(col.where(firebase.firestore.FieldPath.documentId(),'<','zfile_')).onSnapshot(function(snap){try{onSnap(snap);}catch(e){console.error(e);}},function(e){console.error(e);SY._fixListening=false;SY.ready=false;setTimeout(function(){ensureCol(true);},5000);});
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
for(var i=0;i<firebase.apps.length;i++){if(firebase.apps[i].options&&firebase.apps[i].options.projectId==='iyeera')app=firebase.apps[i];}
if(!app)app=firebase.initializeApp(CFG,'iyeera-fix');
try{if(app.auth&&!app.auth().currentUser)await app.auth().signInAnonymously();}catch(e){console.warn('Anonymous sign-in failed; connecting directly',e&&e.code||e);}
fixCol=app.firestore().collection('iyeera');
if(typeof SY!=='undefined'){SY.col=fixCol;SY.doc=fixCol.doc('data');}
attach(fixCol);
return fixCol;
}catch(e){console.error('Server connection failed',e);return null;}
finally{connecting=false;}
}
window.ensureServer=ensureCol;
function mimeByExt(name){var n=String(name||'').toLowerCase();if(n.endsWith('.pdf'))return 'application/pdf';if(n.endsWith('.png'))return 'image/png';if(n.endsWith('.jpg')||n.endsWith('.jpeg'))return 'image/jpeg';return 'application/octet-stream';}
function b64ToBlob(b64,mime){var bin=atob(String(b64||''));var bytes=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new Blob([bytes],{type:mime||'application/pdf'});}
window.mimeByExt=mimeByExt;window.b64ToBlob=b64ToBlob;
window.fetchChunks=async function(m){var col=await ensureCol(true);if(!col)throw new Error('Could not connect to the server. Check your internet and try again.');var parts=[],n=(m&&m.chunks)||1;for(var i=0;i<n;i++){var d=await col.doc('zfile_'+m.fid+'_'+i).get();if(!d.exists)throw new Error('File data is missing on the server');parts.push((d.data()||{}).b64||'');}return parts.join('');};
window.openFile=async function(arg){
var m=(arg&&typeof arg==='object')?arg:((typeof DB!=='undefined'&&DB.materials)||[]).find(function(x){return String(x.id)===String(arg);});
if(!m){toast('File not found','bad');return;}
try{
var url=null,raw=m.data||m.b64||m.base64;
if(raw){var b64=String(raw).indexOf(',')>=0?String(raw).split(',').pop():String(raw);url=URL.createObjectURL(b64ToBlob(b64,m.mime||mimeByExt(m.name)));}
else if(m.url){url=m.url;}
else{toast('Opening '+m.name);url=URL.createObjectURL(b64ToBlob(await window.fetchChunks(m),m.mime||mimeByExt(m.name)));}
UI.viewer={url:url,name:m.name};render();
}catch(e){console.error(e);toast((e&&e.message)||'Could not open file','bad');}
};
var origLogin=window.doLogin;
if(typeof origLogin==='function'){
window.doLogin=function(id,pass){
var noCache=!(typeof DB!=='undefined'&&DB.students&&DB.students.length);
if(typeof SYNC!=='undefined'&&SYNC.on&&typeof SY!=='undefined'&&!SY.ready&&noCache){
toast('Connecting to the institute server');
ensureCol(true);
var tries=0,iv=setInterval(function(){tries++;if(SY.ready){clearInterval(iv);origLogin(id,pass);}else if(tries>=60){clearInterval(iv);toast('Still connecting to the institute server. Check your internet and try again.','bad');}else if(tries%4===0){ensureCol(true);}},1000);
return;
}
return origLogin(id,pass);
};
}
ensureCol();
setInterval(function(){if(typeof SY!=='undefined'&&!SY.ready)ensureCol();},5000);
window.addEventListener('online',function(){ensureCol(true);});
})();
