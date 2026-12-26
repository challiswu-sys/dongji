const cacheName='dongji-ui-health-3';
const assets=['./','./index.html','./ui.css','./app.js','./parse.js','./health-parse.js','./followup.js','./voice.js','./mark.svg','./manifest.json','./icon-192.png','./icon-512.png','./touch.png'];
const urls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  for(const url of urls){
    const res=await fetch(url,{cache:'reload'});
    if(!res.ok||res.redirected||(!url.endsWith('/')&&!url.endsWith('.html')&&res.headers.get('content-type')?.includes('text/html')))throw Error('Missing asset');
    await cache.put(url,res);
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if((key==='dongji-v1'||key.startsWith('dongji-ui-'))&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.mode==='navigate')url.search='';
  if(event.request.method!=='GET'||!urls.has(url.href))return;
  event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(url.href))||fetch(event.request)));
});
