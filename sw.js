// Asks the site for the newest copy of every file; falls back to the saved copy when offline.
const C='velvet-otter';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('t'))return;const key=u.origin+u.pathname;
  e.respondWith((async()=>{const c=await caches.open(C);try{const r=await fetch(u.href,{cache:'no-cache'});if(r.ok)e.waitUntil(c.put(key,r.clone()));return r}catch(x){const s=await c.match(key);if(s)return s;throw x}})())});
