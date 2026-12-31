import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import express from 'express';
import {selectTotaTable,totaTableHandler,totaActorRef} from '../src/tota-table.mjs';

const SPATIAL='https://altermundi.github.io/proyeccion/catalogs/spatial-hud/1.0';

test('Tota table forwards the visitor identity and confirmed typed actions', async () => {
  const seen=[];
  const app=http.createServer((req,res)=>{
    let body='';req.on('data',c=>body+=c);req.on('end',()=>{
      seen.push({url:req.url,auth:req.headers.authorization,actor:req.headers['x-daimon-actor'],body:body&&JSON.parse(body)});
      res.setHeader('Content-Type','application/json');
      if(req.url.startsWith('/actions/'))return res.end(JSON.stringify({ok:true,revision:'m.2',result:{t:2}}));
      if(req.url.includes('surface'))return res.end(JSON.stringify({ref:'match:main',revision:'m.1',messages:[
        {version:'1.0',createSurface:{surfaceId:'tota',catalogId:SPATIAL,components:[{id:'new',component:'HudButton',label:'vs simple',disabled:false},{id:'t',component:'HudText',text:'Tota'}]}}]}));
      res.end(JSON.stringify({ref:'match:main',type:'tota.match',revision:'m.1',data:{}}));
    });
  });
  await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const dir=mkdtempSync(join(tmpdir(),'tota-'));writeFileSync(join(dir,'token'),'t'.repeat(40));
  const installation=selectTotaTable({base:'http://127.0.0.1:'+app.address().port+'/',tokenFile:join(dir,'token')});
  const host=express();host.use(express.json());
  host.use((req,_res,next)=>{req.actor={id:'human:telegram:7',ref:'human:telegram:7',rights:req.headers['x-rights'].split(',')};next();});
  const handler=totaTableHandler({installation});
  host.get('/api/space/tota/:operation',handler);host.post('/api/space/tota/:operation',handler);
  const server=host.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
  const base='http://127.0.0.1:'+server.address().port+'/api/space/tota/';
  try{
    const read=await fetch(base+'resource',{headers:{'x-rights':'observe'}});
    assert.equal((await read.json()).revision,'m.1');
    const payload=async rights=>(await fetch(base+'surface',{headers:{'x-rights':rights}})).json();
    assert.equal((await payload('observe')).watching,true);assert.equal((await payload('observe,edit')).watching,false);
    const surface=async rights=>(await payload(rights)).messages[0].createSurface.components;
    assert.deepEqual((await surface('observe')).map(c=>c.disabled),[true,undefined],'a watcher sees the controls off');
    assert.deepEqual((await surface('observe,edit')).map(c=>c.disabled),[false,undefined]);
    const action={name:'tota.turn',expectedRevision:'m.1',idempotencyKey:'k',args:{action:'wait'}};
    const denied=await fetch(base+'action',{method:'POST',headers:{'x-rights':'observe','Content-Type':'application/json'},body:JSON.stringify(action)});
    assert.equal(denied.status,403);
    const bad=await fetch(base+'action',{method:'POST',headers:{'x-rights':'observe,edit','Content-Type':'application/json'},body:JSON.stringify({...action,name:'tota.cheat'})});
    assert.equal(bad.status,400);
    const ok=await fetch(base+'action',{method:'POST',headers:{'x-rights':'observe,edit','Content-Type':'application/json'},body:JSON.stringify(action)});
    assert.deepEqual(await ok.json(),{ok:true,revision:'m.2',result:{t:2}});
    const posted=seen.find(s=>s.url==='/actions/tota.turn');
    assert.equal(posted.actor,'human:telegram:7');
    assert.equal(posted.auth,'Bearer '+'t'.repeat(40));
    assert.deepEqual(posted.body,{target:'match:main',expectedRevision:'m.1',idempotencyKey:'k',args:{action:'wait'}});
    assert.equal(seen.filter(s=>s.url.startsWith('/actions/')).length,1,'denied and invalid actions never reach Tota');
  }finally{server.close();app.close();}
  assert.equal(totaActorRef({id:'local-1-2'}),'local:local-1-2');
  assert.throws(()=>selectTotaTable({base:'http://example.com/',tokenFile:'/x'}));
});

test('Tota board art streams through the table by allow-listed name', async () => {
  const {createHash}=await import('node:crypto');
  const bytes=Buffer.alloc(300000,7);bytes.write('glTF');
  const etag='"'+createHash('sha256').update(bytes).digest('hex')+'"';
  const asked=[];
  const app=http.createServer((req,res)=>{
    asked.push({url:req.url,actor:req.headers['x-daimon-actor'],tag:req.headers['if-none-match']});
    if(req.url!=='/assets/tower.glb'){res.writeHead(404,{'Content-Type':'application/json'});return res.end('{}');}
    if(req.headers['if-none-match']===etag){res.writeHead(304,{ETag:etag});return res.end();}
    res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':bytes.length,ETag:etag});
    // Arrives in pieces: the table forwards it without holding the whole file.
    res.write(bytes.subarray(0,100000));setTimeout(()=>res.end(bytes.subarray(100000)),20);
  });
  await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const dir=mkdtempSync(join(tmpdir(),'tota-'));writeFileSync(join(dir,'token'),'t'.repeat(40));
  const installation=selectTotaTable({base:'http://127.0.0.1:'+app.address().port+'/',tokenFile:join(dir,'token')});
  const host=express();
  host.use((req,_res,next)=>{req.actor={id:'human:telegram:7',ref:'human:telegram:7',rights:req.headers['x-rights'].split(',')};next();});
  const handler=totaTableHandler({installation});
  host.get('/api/space/tota/asset/:name',handler);
  const server=host.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
  const base='http://127.0.0.1:'+server.address().port+'/api/space/tota/asset/';
  try{
    const got=await fetch(base+'tower.glb',{headers:{'x-rights':'observe'}});
    assert.equal(got.status,200);
    assert.equal(got.headers.get('content-type'),'model/gltf-binary');
    assert.equal(got.headers.get('etag'),etag);
    assert.match(got.headers.get('cache-control'),/no-cache/);
    assert.ok(Buffer.from(await got.arrayBuffer()).equals(bytes));
    assert.equal((await fetch(base+'tower.glb',{headers:{'x-rights':'observe','If-None-Match':etag}})).status,304);
    const head=await fetch(base+'tower.glb',{method:'HEAD',headers:{'x-rights':'observe'}});
    assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
    assert.equal((await fetch(base+'secrets.json',{headers:{'x-rights':'observe'}})).status,404);
    assert.equal((await fetch(base+'tower.glb',{headers:{'x-rights':'none'}})).status,403);
    assert.ok(asked.every(a=>a.url==='/assets/tower.glb'&&a.actor==='human:telegram:7'),'only allow-listed names reach Tota, as the visitor');
  }finally{server.close();app.close();}
});
