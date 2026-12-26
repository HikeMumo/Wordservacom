const CACHE_NAME='worldserva-offline-v2';
const APP_SHELL=['/','/manifest.webmanifest','/worldserva-app-icon.svg'];
const STATIC_DESTINATIONS=new Set(['script','style','image','font']);

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache=>cache.addAll(APP_SHELL))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith('worldserva-')&&key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET') return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin) return;

  // Keep the app's main document available offline, while refreshing the
  // saved copy whenever a network response is available.
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      try{
        const response=await fetch(request);
        if(response&&response.ok) await cache.put('/',response.clone());
        return response;
      }catch(error){
        return (await cache.match(request)) || (await cache.match('/')) ||
          new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#080808"><title>WorldServa</title><body style="margin:0;background:#080808;color:#d6c29a;font:16px Arial,sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center"><main><h1>WorldServa</h1><p>You are offline. Reconnect to load your saved WorldServa experience.</p></main></body>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
      }
    })());
    return;
  }

  // Cache app assets for offline launch. Never cache API, authentication,
  // messaging, or other data requests.
  if(STATIC_DESTINATIONS.has(request.destination)||url.pathname==='/manifest.webmanifest'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      const cached=await cache.match(request);
      const network=fetch(request).then(response=>{
        if(response&&response.ok) cache.put(request,response.clone());
        return response;
      });
      if(cached){
        event.waitUntil(network.catch(()=>{}));
        return cached;
      }
      try{return await network;}catch(error){return new Response('',{status:504,statusText:'Offline asset unavailable'});}
    })());
  }
});

self.addEventListener('message',event=>{
  if(event.data&&event.data.type==='WORLDSERVA_SKIP_WAITING') self.skipWaiting();
});
