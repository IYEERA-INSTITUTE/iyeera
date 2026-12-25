/* IYEERA service worker: lets the app open instantly and work offline.
   v16 cache bust (2026-12-21): laptops kept showing 'Still connecting'
   from stale cached files, so our own files are now network-first.
   Change CACHE whenever you upload a new version of index.html. */
const CACHE='iyeera-v129';
const SHELL=['./','./index.html','./fix.js?v=21','./snow.js?v=3','./inbox.js?v=1','./firebase-config.js?v=2','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'no-store'}).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // App pages and our own files: try the network first (bypassing the
  // HTTP cache) so updates arrive, fall back to the saved copy offline.
  if(req.mode==='navigate'||url.origin===location.origin){
    e.respondWith(fetch(req.url,{cache:'no-store'}).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy));return r;}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./index.html'):Response.error()))));
    return;
  }
  // Fonts: save after first use.
  if(url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(CACHE).then(c=>c.match(req).then(hit=>hit||fetch(req).then(r=>{c.put(req,r.clone());return r;}).catch(()=>hit))));
    return;
  }
  // Everything else (maps, databases, live links) goes straight to the network.
});
