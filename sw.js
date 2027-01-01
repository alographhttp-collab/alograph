const prefix='alograph:'+self.registration.scope+':', version='29', key=prefix+version;
const files=['studio.js','studio.css','images/tool0.webp','images/tool1.webp','images/tool2.webp','demo.mp4','index.html','style.css','app.js','content.js','manifest.webmanifest','font/vazir.woff2','palette.svg','post.svg','brief.txt',...['logo.webp','silk.webp','medal.webp','icon-192.png','icon-512.png','apple.png',...Array.from({length:6},(_,i)=>`work${i+1}.webp`)].map(x=>'images/'+x)];
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const path=req.url.split(/[?#]/)[0].slice(self.registration.scope.length)||'index.html';if(!files.includes(path))return;
 event.respondWith((async()=>{const cache=await caches.open(key);try{const r=await fetch(req,{cache:'no-cache'});if(r.status===200)await cache.put(path,r.clone()).catch(()=>{});return r}catch{return await cache.match(path)||Response.error()}})());
});
