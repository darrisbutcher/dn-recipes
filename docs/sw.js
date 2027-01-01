/* Keeps a copy of the app's own files so it opens without a connection. Newest version first, the copy if that fails. */
const C='dn-recipes',F=['./','cloud.js','config.js','manifest.webmanifest','share-tech-mono.woff2','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin)return;
  const key=r.mode=='navigate'?'./':r,copy=()=>caches.match(key,{ignoreSearch:true});
  e.respondWith((async()=>{const net=fetch(r.url,{cache:'no-cache'}).then(async x=>{if(x.ok)await(await caches.open(C)).put(key,x.clone());return x});net.catch(()=>{});
    const old=await copy();if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(y=>setTimeout(y,4000,old))])})())});
