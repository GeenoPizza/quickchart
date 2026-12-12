const CACHE = "qcd-v2.7";
const FILES = ["./","index.html","manifest.webmanifest","favicon.svg","icon-192.png","icon-512.png",
  "vendor/vexflow-min.js","vendor/html2canvas.min.js","vendor/jspdf.umd.min.js","vendor/inter.woff2"];
self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// HTML aggiornato dalla rete, con fallback offline. Gli asset statici restano cache-first.
self.addEventListener("fetch", e=>{
  const req = e.request;
  if(req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isHTML = req.mode === "navigate" || new URL(req.url).pathname.endsWith("/index.html");
  if(isHTML){
    e.respondWith(fetch(req).then(r=>{
      if(r && r.ok){ const cp = r.clone(); caches.open(CACHE).then(c=>c.put(req, cp)); }
      return r;
    }).catch(()=>caches.match(req, {ignoreSearch:true}).then(hit=>hit || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch:true}).then(hit=>{
    if(hit) return hit;
    return fetch(req).then(r=>{
      if(r && r.ok){ const cp = r.clone(); caches.open(CACHE).then(c=>c.put(req, cp)); }
      return r;
    });
  }));
});
