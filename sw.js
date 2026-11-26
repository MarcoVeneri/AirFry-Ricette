const CACHE="airfry-studio-v10-fast2";
const CORE=["./","./index.html","./studio.css?v=10","./studio-recipes.js?v=10","./studio.js?v=10","./manifest.webmanifest?v=10","./recipes.json","./icon-180.png","./icon-192.png","./icon-512.png","./ciambelle-prima.webp","./ciambelle-dopo.webp"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith("airfry-studio-")&&n!==CACHE).map(n=>caches.delete(n)));await self.clients.claim();})()));
self.addEventListener("fetch",e=>{
 const req=e.request;if(req.method!=="GET"||new URL(req.url).origin!==location.origin)return;
 if(req.mode==="navigate"){
  const c=caches.open(CACHE); const live=c.then(async cache=>{const res=await fetch(req);if(res.ok)await cache.put("./index.html",res.clone());return res;}); e.waitUntil(live.then(()=>{},()=>{})); e.respondWith(c.then(cache=>cache.match("./index.html")).then(hit=>hit||live));
  return;
 }
 e.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{});}return res;})));
});
