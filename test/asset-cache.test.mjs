import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import express from 'express';
import {get} from 'node:http';
import {IMMUTABLE,REVALIDATE,assetManifest,cachePolicy,publicAssetHandler,publicAssetIndex} from '../src/asset-cache.mjs';
import {ASSET_WORKER_REVALIDATED,assetWorkerSource} from '../src/asset-worker.mjs';

// A browser revalidating its own cached copy sends If-None-Match without
// the no-cache request header that fetch() adds to script-supplied validators.
const revalidate=(url,tag)=>new Promise((resolve,reject)=>
  get(url,{headers:{'If-None-Match':tag}},response=>{response.resume();resolve(response.statusCode);}).on('error',reject));

async function serve(app){
  const server=app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  return {base:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(resolve=>server.close(resolve))};
}

test('pages and API state are never stored while artwork revalidates by content',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'holodeck-assets-'));
  try{
    mkdirSync(join(dir,'models'));
    writeFileSync(join(dir,'models','tree.glb'),'tree-v1');
    const index=publicAssetIndex(dir,'/holodeck/assets/');
    const hash=createHash('sha256').update('tree-v1').digest('hex');
    assert.equal(index.get('/holodeck/assets/models/tree.glb').sha256,hash);
    const app=express();
    app.use(cachePolicy({revalidated:ASSET_WORKER_REVALIDATED.map(path=>'/holodeck/'+path)}));
    app.get('/holodeck/api/space',(_req,res)=>res.json({ok:true}));
    app.get('/holodeck/api/space/moia-trek/r/exterior.glb',(_req,res)=>res.type('model/gltf-binary').send(Buffer.from('hull')));
    app.use(publicAssetHandler(index));
    const {base,close}=await serve(app);
    try{
      const state=await fetch(base+'/holodeck/api/space');
      assert.equal(state.headers.get('cache-control'),'no-store');
      const first=await fetch(base+'/holodeck/assets/models/tree.glb');
      assert.equal(first.headers.get('cache-control'),REVALIDATE);
      assert.equal(first.headers.get('etag'),'"'+hash+'"');
      assert.equal(await first.text(),'tree-v1');
      assert.equal(await revalidate(base+'/holodeck/assets/models/tree.glb','"'+hash+'"'),304);
      assert.equal(await revalidate(base+'/holodeck/assets/models/tree.glb','"stale"'),200);
      // The asset worker cannot send If-None-Match without the browser marking
      // the request uncacheable, so it names its copy in its own header.
      const gated=await fetch(base+'/holodeck/api/space/moia-trek/r/exterior.glb');
      assert.equal(gated.headers.get('cache-control'),REVALIDATE);
      const tag=gated.headers.get('etag');
      const held=await fetch(base+'/holodeck/api/space/moia-trek/r/exterior.glb',
        {headers:{'x-holodeck-etag':tag,'Cache-Control':'no-cache',Pragma:'no-cache'}});
      assert.equal(held.status,304);
    }finally{await close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('the manifest lists only hashes and the worker source is self-contained',()=>{
  const manifest=assetManifest({release:'abc',publicAssets:new Map([['/holodeck/assets/a.glb',{sha256:'1'.repeat(64)}]]),
    clientFiles:[['/holodeck/client/client.js','2'.repeat(64)]]});
  assert.deepEqual(manifest,{schema:'holodeck.asset-manifest/v1',release:'abc',
    assets:{'/holodeck/assets/a.glb':'1'.repeat(64),'/holodeck/client/client.js':'2'.repeat(64)}});
  const source=assetWorkerSource({basePath:'/holodeck/'});
  const listeners={};
  new Function('self',source)({location:{origin:'https://example.test'},addEventListener:(type,fn)=>{listeners[type]=fn;}});
  assert.deepEqual(Object.keys(listeners).sort(),['activate','fetch','install']);
  assert.match(IMMUTABLE,/immutable/);
});
