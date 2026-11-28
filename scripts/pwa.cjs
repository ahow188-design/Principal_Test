function normalizeBase(value = '/') {
  const base = '/' + String(value).split('/').filter(Boolean).join('/') + '/';
  const normalized = base === '//' ? '/' : base;
  if (!/^\/(?:[A-Za-z0-9._~-]+\/)*$/.test(normalized) || normalized.split('/').some(p => p === '.' || p === '..')) throw new Error('BASE_PATH must be a safe URL path, such as /Principal/');
  return normalized;
}
function createWorker(baseValue, files, digest) {
  const base=normalizeBase(baseValue);
  const prefix='principal-quest:'+encodeURIComponent(base)+':';
  const urls=[...new Set([base,...files.map(f=>base+f)])];
  return `const BASE=${JSON.stringify(base)};const PREFIX=${JSON.stringify(prefix)};const CACHE=PREFIX+${JSON.stringify(digest)};const URLS=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(BASE))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const cached=await c.match(e.request,{ignoreVary:true});if(cached)return cached;
  try{return await fetch(e.request);}catch(error){
   if(e.request.mode==='navigate'){const shell=await c.match(BASE+'index.html');if(shell)return shell;}
   return Response.error();
  }
 }));
});`;
}
module.exports={normalizeBase,createWorker};
