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
/* Dark mode contrast: font, background and card colours only.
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
