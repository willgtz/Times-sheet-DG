// Keeps the app opening with no signal. The newest page is used when it arrives within 4 seconds.
const C='time-clock-1',FILES=['./','jspdf.umd.min.js','xlsx.full.min.js','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  const page=r.mode==='navigate',k=page?'./':r;
  const net=()=>fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(k,y)))}return x});
  e.respondWith(caches.match(k).then(hit=>{
    if(!hit)return net();
    if(!page)return hit;
    return Promise.race([net().then(x=>x.ok?x:hit),new Promise(ok=>setTimeout(ok,4000,hit))]).catch(()=>hit);
  }));
});
