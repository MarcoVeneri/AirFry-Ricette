const CACHE="airfry-studio-v11-trace";
const CORE=["./","./index.html","./studio.css?v=10","./trace-ui.css?v=1","./studio-recipes.js?v=10","./studio.js?v=10","./manifest.webmanifest?v=10","./recipes.json","./icon-180.png","./icon-192.png","./icon-512.png","./ciambelle-prima.webp","./ciambelle-dopo.webp"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith("airfry-studio-")&&n!==CACHE).map(n=>caches.delete(n)));await self.clients.claim();})()));
self.addEventListener("fetch",e=>{
 const req=e.request;const u=new URL(req.url),scope=new URL(self.registration.scope);if(req.method!=="GET"||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 if(req.mode==="navigate"){
  const c=caches.open(CACHE); const live=c.then(async cache=>{const res=await fetch(req,{cache:"no-cache"});if(!res.ok)throw Error("HTTP "+res.status);await cache.put("./index.html",res.clone());return res;}); e.waitUntil(live.then(()=>{},()=>{})); e.respondWith(live.catch(async()=>await (await c).match("./index.html")||Response.error()));
  return;
 }
 e.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{});}return res;})));
});
