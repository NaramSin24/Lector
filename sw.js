const V='lector-v6',CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const BASE=['./','index.html','manifest.webmanifest','holy-192.png','apple-touch-icon.png','holy-512.png','raul.webp',CDN+'pdf.js/3.11.174/pdf.min.js',CDN+'pdf.js/3.11.174/pdf.worker.min.js',CDN+'pdf-lib/1.17.1/pdf-lib.min.js',CDN+'jszip/3.10.1/jszip.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('lector-')&&n!==V).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method==='POST'&&new URL(r.url).pathname.endsWith('/compartir')){
    e.respondWith((async()=>{
      const d=await r.formData(),c=await caches.open('compartido');let i=0;
      for(const f of d.getAll('archivos'))await c.put('archivo-'+i++,new Response(f,{headers:{'content-type':f.type,'x-nombre':encodeURIComponent(f.name)}}));
      return Response.redirect('./?compartido',303);
    })());return;
  }
  if(r.method!=='GET')return;
  e.respondWith((new URL(r.url).origin===location.origin?fetch(r.url,{cache:'no-cache'}):fetch(r)).then(n=>{if(n.ok){const k=n.clone();caches.open(V).then(c=>c.put(r,k))}return n}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
