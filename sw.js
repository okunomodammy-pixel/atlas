// One canonical document, bounded assets, and updates that switch themselves on.
const C = "mma-e2bb3a4f91";
const PAGE = "9567447a0557903a33765cce124275769ea0e3c8a06b9d29b1cbfe543089c38b";
const DIGESTS = {"manifest.webmanifest":"5d152f0ed95038d95a66e302acdb93c80a58b0dc69e54bb220f31323129c1cd2","icon-192.png":"bcfa27b969e72a1eef87d0a4ec975be725c09989288f1fcf918966ee45a3a083","icon-512.png":"ea648aec46cdb05bb2afe31ea0a2f0bf0f3f333fdcc1f0d47e1ed21bf549a1e9","history.json":"50f05616bf0c12224047f7275f3123ee60be59cb08648fa57bd4f21f286d04cd"};
const PREFIX = "atlas:" + self.registration.scope;
const CACHE = PREFIX + C;
const INDEX = new URL("index.html", self.registration.scope).href;
const ASSETS = ["manifest.webmanifest", "icon-192.png", "icon-512.png", "history.json"].map(p=>new URL(p,self.registration.scope).href);
// An older worker stays in charge until every page is closed, and forcing it out can leave a refresh hanging.
// So once a new version is checked and saved, its files also replace the ones the older worker opens:
// the next refresh is the new version, whichever worker answers, and nobody has to press anything.
async function replaceOlder() {
  const fresh=await caches.open(CACHE);
  for(const name of await caches.keys()) {
    if(!name.startsWith(PREFIX) || name===CACHE)continue;
    const older=await caches.open(name);if(!await older.match(INDEX))continue;
    for(const url of [...ASSETS,INDEX])await older.put(url,await fresh.match(url));
  }
}
self.addEventListener("install",e=>e.waitUntil((async()=>{
  try {
    const response=await fetch(new Request(INDEX,{cache:"reload"}));
    if(!response.ok)throw new Error("Atlas download failed");
    const hash=await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer());
    const version=[...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,"0")).join("");
    if(version!==PAGE)throw new Error("The site is still publishing; retry later");
    const cache=await caches.open(CACHE);await cache.put(INDEX,response);
    for(const url of ASSETS) {
      const asset=await fetch(new Request(url,{cache:"reload"}));if(!asset.ok)throw new Error("An install asset is missing");
      const bytes=await crypto.subtle.digest("SHA-256",await asset.clone().arrayBuffer());
      const digest=[...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,"0")).join("");
      if(digest!==DIGESTS[url.split("/").pop()])throw new Error("An install asset is still publishing");
      await cache.put(url,asset);
    }
    await replaceOlder();
  } catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const name of await caches.keys()) {
    if(name.startsWith(PREFIX) && name!==CACHE)await caches.delete(name);
    else if(/^mma-/.test(name) && await (await caches.open(name)).match(INDEX))await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener("message",e=>{
  if(e.data?.type==="ATLAS_APPLY_UPDATE")self.skipWaiting();
  if(e.data?.type==="ATLAS_STATUS")e.waitUntil((async()=>{
    const cache=await caches.open(CACHE);e.ports[0]?.postMessage({ready:!!(await cache.match(INDEX)),version:C});
  })());
});
self.addEventListener("fetch",e=>{
  const request=e.request,url=new URL(request.url);
  if(request.method!=="GET" || url.origin!==self.location.origin)return;
  if(request.mode==="navigate" || url.pathname===new URL(INDEX).pathname) {
    e.respondWith((async()=>{
      const saved=await (await caches.open(CACHE)).match(INDEX);if(saved)return saved;
      try{return await fetch(request);}catch(error){return new Response("The offline copy is unavailable. Reconnect and save the atlas again.",{status:503,headers:{"Content-Type":"text/plain"}});}
    })());return;
  }
  const asset=ASSETS.find(a=>new URL(a).pathname===url.pathname);
  if(asset)e.respondWith((async()=>{
    const saved=await (await caches.open(CACHE)).match(asset);if(saved)return saved;
    try{return await fetch(request);}catch(error){return new Response("Unavailable offline",{status:503});}
  })());
});
