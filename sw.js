const cacheName='jarvis-shell-@version';
self.addEventListener('install',e=>e.waitUntil((async()=>{let cache=await caches.open(cacheName);await cache.addAll(['/','/tracker.js']);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('jarvis-shell-')&&key!==cacheName)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 if(url.pathname==='/'||url.pathname==='/index.html'){
  e.respondWith(fetch(e.request).then(async r=>{if(!r.ok)throw Error();return r}).catch(()=>caches.match('/')));return
 }
 if(url.pathname.startsWith('/assets/')||url.pathname==='/tracker.js')e.respondWith((async()=>{
  const cache=await caches.open(cacheName),hit=await cache.match(e.request);if(hit)return hit;
  const response=await fetch(e.request);
  if(response.ok)try{await cache.put(e.request,response.clone())}catch{}
  return response
 })())
});
