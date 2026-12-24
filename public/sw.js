// App-shell cache only (HTML, JS, CSS, icons). User data lives in IndexedDB and is never fetched or cached here.
const C='coglab-shell-v11';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{
 const c=await caches.open(C),base=self.registration.scope,res=await fetch(base,{cache:'reload'}),html=await res.clone().text();await c.put(base,res);
 // precache every asset the built index.html references (hashed JS/CSS names are unknown at authoring time)
 const urls=[...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>new URL(m[1],base).href).filter(u=>u.startsWith(base));
 for(const u of new Set([...urls,base+'manifest.webmanifest',base+'icon.svg',base+'icon-192.png',base+'icon-512.png',base+'icon-maskable-512.png',base+'apple-touch-icon.png'])){
  try{const r=await fetch(u,{cache:'reload'});if(r.ok)await c.put(u,r);}catch{/* optional asset */}}})());});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// cache-first with background refresh, so a new deploy is picked up on the next load
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C);
  const hit=(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match(self.registration.scope):undefined);
  const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x;}).catch(()=>undefined);
  if(hit){e.waitUntil(net);return hit;}
  return (await net)||Response.error();})());});
