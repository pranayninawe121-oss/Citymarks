// Online: always the newest files. Offline: the saved copy.
const V='citymarks-10',FILES=['./','index.html','app.js','data.js','now.js','osm.js','tz.js','cities.csv','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^(city-bingo|citymarks)-/.test(x)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),own=u.origin===location.origin;if(r.method!=='GET'||!(own||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  const saved=()=>caches.match(r,{ignoreSearch:true}),keep=x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(V).then(s=>s.put(r,c)))}return x};
  if(!own||/\.(csv|png)$/.test(u.pathname)){e.respondWith(saved().then(h=>h||fetch(r).then(keep)));return}
  e.respondWith((async()=>{const net=fetch(r,{cache:'no-cache'}).then(keep);net.catch(()=>{});
    const slow=new Promise(d=>setTimeout(d,5000)).then(saved);try{return await Promise.race([net,slow.then(h=>h||net)])}catch{return await saved()||Response.error()}})())});
