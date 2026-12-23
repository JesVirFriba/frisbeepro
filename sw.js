// FrisbeePro service worker: verkko ensin, välimuisti varalla (toimii offline, mutta uusi versio latautuu aina kun verkko on).
const CACHE='fp-shell-v2';
const SHELL=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==self.location.origin)return;     // GitHub API (Gist-synkronointi) ei kulje tämän kautta
  // Sivu tallennetaan aina samalla nimellä, joten offline-kopio on aina viimeksi ladattu versio eikä kopioita kerry (?v=...).
  const page=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname), key=page?'./index.html':r;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(function(res){
    if(res&&res.ok&&(page||!u.search)){const cp=res.clone();caches.open(CACHE).then(function(c){c.put(key,cp);});}
    return res;
  }).catch(function(){return caches.match(key,{ignoreSearch:true}).then(function(m){return m||caches.match('./index.html');});}));
});
