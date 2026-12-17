'use strict';
const prefix='smolenka-workshop-',version='1.0.0',bucket=prefix+version;
const entry=new URL('./',self.location).href;
const integrity={"./":"DLvz/vTzlCEEb+8NCbKcgEsRmm/w5/chWY3Xi2hE7UY=","manifest.webmanifest":"04ocC87aQmFLjwZBs9oXYCuJVlEXvsWRm9ck65wrFv8=","icon-192.png":"/dL0Rla/e1JEEc2iI2DWe2C37T3MpdnMQ38OJPYOeJ4=","icon-512.png":"aRrC7RpmjS0ArK5gqeW3UQUvU1Mdw79yatrA1vijt9U="};
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const responses=await Promise.all(Object.entries(integrity).map(async ([name,digest])=>{
  const url=new URL(name,entry).href;
  const r=await fetch(url,{cache:'no-store',integrity:'sha256-'+digest,redirect:'error',credentials:'omit'});
  if(!r.ok)throw Error('Release unavailable');
  return [url,r]
 }));
 const c=await caches.open(bucket);
 await Promise.all(responses.map(([url,r])=>c.put(url,r)));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==bucket).map(k=>caches.delete(k)))
})()));
self.addEventListener('message',e=>{if(e.data==='VERSION?'&&e.source)e.source.postMessage({release:version})});
self.addEventListener('fetch',e=>{
 const request=e.request;
 if(request.method!=='GET'||request.headers.has('authorization'))return;
 const u=new URL(request.url);u.search='';u.hash='';
 if(u.href===entry+'index.html')u.href=entry;
 if(!Object.keys(integrity).some(name=>new URL(name,entry).href===u.href))return;
 e.respondWith(caches.open(bucket).then(async c=>await c.match(u.href)||fetch(request)))
});
