// Có mạng thì lấy bản mới nhất, mất mạng (hoặc quá chậm) thì dùng bản đã lưu.
const CACHE="cnhta-v3";
const FILES=["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable.png","apple-touch-icon.png","content/B1/unit-01.json","content/collocations-b1.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("cnhta-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
if(r.method!=="GET"||!u.href.startsWith(self.registration.scope))return;
const key=r.mode==="navigate"?"./":r;
const net=fetch(r.url,{cache:"no-cache"}).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(key,res.clone())}return res});
e.waitUntil(net.catch(()=>{}));
e.respondWith((async()=>{const hit=await caches.match(key,{cacheName:CACHE,ignoreSearch:true});if(!hit)return net;
const slow=new Promise(ok=>setTimeout(()=>ok(hit),4000));
return Promise.race([net.then(res=>res.ok?res:hit,()=>hit),slow])})())});
