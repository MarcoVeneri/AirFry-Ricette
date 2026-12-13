const CACHE="airfry-studio-v16-flow-png";
const scope=new URL(self.registration.scope);
const HOME=new URL("trace-ui-v4.html",scope).href;
const shellPaths=new Set(["","index.html","trace-ui-v2.html","trace-ui-v3.html","trace-ui-v4.html"].map(p=>new URL(p,scope).pathname));
const CORE=["./studio.css?v=10","./studio-recipes.js?v=10","./studio.js?v=14","./manifest.webmanifest?v=15","./recipes.json","./flow-icon-180.png","./flow-icon-192.png","./flow-icon-512.png","./ciambelle-prima.webp","./ciambelle-dopo.webp"];
async function freshHome(){
 const res=await fetch(HOME,{cache:"no-store"});
 if(!res.ok||!(await res.clone().text()).includes('name="trace-ui-build" content="6"'))throw Error("New shell not deployed");
 return res;
}
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.put(HOME,await freshHome());
 await Promise.allSettled(CORE.map(async p=>{const u=new URL(p,scope);const r=await fetch(u,{cache:"reload"});if(r.ok)await c.put(u,r)}));
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(n=>n.startsWith("airfry-studio-")&&n!==CACHE).map(n=>caches.delete(n)));
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 if(req.mode==="navigate"){
  if(!shellPaths.has(u.pathname))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await freshHome();await c.put(HOME,r.clone());return r}catch(err){return await c.match(HOME)||Response.error()}})());return;
 }
 e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(req);if(cached)return cached;const r=await fetch(req);if(r.ok)await c.put(req,r.clone());return r})());
});