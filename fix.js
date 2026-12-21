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
