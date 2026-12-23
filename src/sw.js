// Nejdřív vždy síť, uložená kopie jen když není internet. Díky tomu jde sám hrát i offline.
const C='ostrov-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL(self.registration.scope).pathname;
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(base)||/^(nozky|test)\//.test(u.pathname.slice(base.length)))return;
  const key=u.origin+u.pathname;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(k=>k.put(key,c))}return r}).catch(()=>caches.open(C).then(k=>k.match(key)).then(r=>r||Response.error())))});
