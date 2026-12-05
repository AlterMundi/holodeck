// Service worker that keeps Holodeck artwork across visits and releases.
//
// Public world assets are listed with their content hashes in
// asset-manifest.json. A stored copy whose hash still matches is used without
// any network request; a release only downloads files whose hash changed.
// Gated or viewer-specific bytes (the private ship, house art, personal
// avatars) are never served from the copy until the receiver confirms, after
// its usual access checks, that the visitor may still read that exact version
// (304). A refusal removes the copy. Pages, API state and live connections are
// never handled here. Any failure falls back to the ordinary network request.
//
// The worker program is kept as text so bundling (identifier compaction and
// keepNames helpers) cannot change it. It must not use outer bindings.
const WORKER_PROGRAM=String.raw`function holodeckAssetWorker(self,{basePath,cacheName,cachePrefix,revalidated,maxIdleMs,manifestTtlMs}){
  const origin=self.location.origin;
  const scope=new URL(basePath,origin).pathname;
  const prefixes=revalidated.map(path=>scope+path);
  const usageKey=origin+scope+'asset-worker/usage';
  let manifest=null,manifestAt=0,manifestLoading=null,disabled=false;
  let usage=null,usageDirty=false,usageTimer=null;

  const hex=async buffer=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))]
    .map(byte=>byte.toString(16).padStart(2,'0')).join('');
  const handled=url=>url.origin===origin&&prefixes.some(prefix=>url.pathname.startsWith(prefix));

  async function loadUsage(cache){
    if(usage)return usage;
    try{usage=new Map(Object.entries(await (await cache.match(usageKey))?.json()??{}));}
    catch{usage=new Map();}
    return usage;
  }
  function touch(key){
    usage?.set(key,Date.now());
    usageDirty=true;
    if(usageTimer)return;
    usageTimer=setTimeout(async()=>{
      usageTimer=null;
      if(!usageDirty||!usage)return;
      usageDirty=false;
      try{
        const cache=await caches.open(cacheName);
        await cache.put(usageKey,new Response(JSON.stringify(Object.fromEntries(usage)),
          {headers:{'Content-Type':'application/json'}}));
      }catch{}
    },5000);
  }

  async function disable(){
    disabled=true;
    try{await caches.delete(cacheName);}catch{}
    try{await self.registration.unregister();}catch{}
  }

  async function loadManifest(){
    if(manifest&&Date.now()-manifestAt<manifestTtlMs)return manifest;
    manifestLoading??=(async()=>{
      try{
        const response=await fetch(scope+'asset-manifest.json',{cache:'no-store',credentials:'same-origin',redirect:'error'});
        // A receiver without the manifest no longer selects this worker.
        if(response.status===404||response.status===410){await disable();return null;}
        if(!response.ok)return manifest;
        const body=await response.json();
        if(body?.schema!=='holodeck.asset-manifest/v1'||!body.assets||typeof body.assets!=='object')return manifest;
        const changed=manifest?.release!==body.release;
        manifest=body;manifestAt=Date.now();
        if(changed)void collect();
        return manifest;
      }catch{return manifest;}
      finally{manifestLoading=null;}
    })();
    return manifestLoading;
  }

  // Drop copies replaced by a release, unknown public files and gated copies
  // not used recently.
  async function collect(){
    try{
      const cache=await caches.open(cacheName);
      const seen=await loadUsage(cache);
      const now=Date.now();
      for(const request of await cache.keys()){
        if(request.url===usageKey)continue;
        const url=new URL(request.url);
        const held=await cache.match(request);
        const hash=held?.headers.get('x-holodeck-sha256');
        const expected=manifest?.assets?.[url.pathname];
        const stale=hash?expected!==hash:now-(seen.get(request.url)??0)>maxIdleMs;
        if(stale){await cache.delete(request);seen.delete(request.url);usageDirty=true;}
      }
      touch(usageKey);
    }catch{}
  }

  async function keep(cache,key,url,response,headers){
    const body=headers.body??await response.arrayBuffer();
    const stored=new Headers(response.headers);
    for(const name of ['content-encoding','content-length','set-cookie'])stored.delete(name);
    if(headers.hash)stored.set('x-holodeck-sha256',headers.hash);
    const copy=new Response(body,{status:200,statusText:'OK',headers:stored});
    // One copy per file: an older versioned URL of the same path is replaced.
    for(const request of await cache.keys()){
      const other=new URL(request.url);
      if(other.pathname===url.pathname&&request.url!==key)await cache.delete(request);
    }
    await cache.put(key,copy.clone());
    touch(key);
    return copy;
  }

  async function answer(request){
    const url=new URL(request.url);
    const key=url.href;
    const cache=await caches.open(cacheName);
    await loadUsage(cache);
    const [held,list]=await Promise.all([cache.match(key),loadManifest()]);
    if(disabled)return fetch(request);
    const expected=list?.assets?.[url.pathname];
    if(expected&&held&&held.headers.get('x-holodeck-sha256')===expected){touch(key);return held;}
    const tag=!expected&&held?.headers.get('etag');
    const response=await fetch(url.href,{credentials:'same-origin',redirect:'error',cache:'no-store',
      headers:tag?{'x-holodeck-etag':tag}:{}});
    if(response.status===304&&held){touch(key);return held;}
    if([401,403,404,410].includes(response.status)){
      await cache.delete(key);usage?.delete(key);usageDirty=true;
      return response;
    }
    if(response.status!==200||/no-store/.test(response.headers.get('cache-control')??''))return response;
    if(expected){
      const body=await response.clone().arrayBuffer();
      if(await hex(body)!==expected)return response;
      return keep(cache,key,url,response,{hash:expected,body});
    }
    if(!response.headers.get('etag'))return response;
    return keep(cache,key,url,response,{});
  }

  self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
  self.addEventListener('activate',event=>event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith(cachePrefix)&&name!==cacheName)await caches.delete(name);
    await self.clients.claim();
  })()));
  self.addEventListener('fetch',event=>{
    const request=event.request;
    // A new page may follow a release: read the manifest again before its assets.
    if(request.mode==='navigate'){manifestAt=0;return;}
    if(disabled||request.method!=='GET'||request.headers.has('range'))return;
    if(!handled(new URL(request.url)))return;
    event.respondWith(answer(request).catch(()=>fetch(request)));
  });
}`;

export const ASSET_CACHE_PREFIX='holodeck-assets-';
export const ASSET_WORKER_REVALIDATED=Object.freeze(['assets/','client/','api/space/moia-trek/','api/space/exteriors/',
  'api/space/art/','api/space/character-model/','api/appearance/']);

export function assetWorkerSource({basePath}){
  const config={basePath,cacheName:ASSET_CACHE_PREFIX+'v1',cachePrefix:ASSET_CACHE_PREFIX,
    revalidated:ASSET_WORKER_REVALIDATED,maxIdleMs:30*24*60*60*1000,manifestTtlMs:60*1000};
  return '('+WORKER_PROGRAM+')(self,'+JSON.stringify(config)+');\n';
}

