import {readFileSync} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';

// The Tota table mounts one installed Tota app (Daimon App Contract v0).
// Tota owns the match, its rules, validation and receipts; Holodeck supplies
// the authenticated visitor as the acting identity and projects the result.
const SPATIAL='https://altermundi.github.io/proyeccion/catalogs/spatial-hud/1.0';
const RESOURCE='match:main';
const ACTIONS=new Set(['tota.new','tota.turn','tota.advance']);
const reference=value=>typeof value==='string'&&value.length>0&&value.length<=200&&!/[\u0000-\u001f\u007f]/.test(value);

export function selectTotaTable(selection){
  if(selection==null)return null;
  if(typeof selection!=='object'||Object.keys(selection).sort().join(',')!=='base,tokenFile'||
     typeof selection.base!=='string'||!/^http:\/\/127\.0\.0\.1:[0-9]{1,5}\/$/.test(selection.base)||
     typeof selection.tokenFile!=='string'||!selection.tokenFile.startsWith('/'))
    throw Error('Select one loopback Tota installation and its service token file');
  const token=readFileSync(selection.tokenFile,'utf8').trim();
  if(token.length<32)throw Error('The Tota service token is too short');
  return {base:new URL(selection.base),token};
}

export function totaActorRef(actor){
  const id=String(actor?.ref??actor?.id??'');
  if(/^(human:[a-z]+:[0-9]{1,20}|dm:being:v1:[A-Za-z0-9_-]{43})$/.test(id))return id;
  return 'local:'+id.toLowerCase().replace(/[^a-z0-9-]/g,'-').slice(0,40);
}

async function jsonBody(response){
  if(!response.headers.get('content-type')?.startsWith('application/json'))throw Error('Tota response');
  const text=await response.text();
  if(text.length>1024*1024)throw Error('Tota response size');
  return JSON.parse(text);
}

export function totaTableHandler({installation,stillHere=async()=>true}){
  return async(req,res)=>{
    const fail=(status,reason='unavailable')=>res.status(status).json({ok:false,reason});
    res.set('Cache-Control','private, no-store');
    if(!installation)return fail(404,'invalid');
    if(!req.actor?.rights?.includes('observe'))return fail(403,'forbidden');
    const {operation}=req.params, stream=operation==='events';
    const controller=new AbortController();
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(stream?120000:8000)]);
    const close=()=>controller.abort();
    res.once('close',close);
    const request=(path,{method='GET',body}={})=>fetch(new URL(path,installation.base),{method,signal,redirect:'error',
      headers:{Authorization:'Bearer '+installation.token,'X-Daimon-Actor':totaActorRef(req.actor),...(body?{'Content-Type':'application/json'}:{})},
      ...(body?{body:JSON.stringify(body)}:{})});
    try{
      let upstream;
      if(req.method==='GET'&&operation==='surface')
        upstream=await request('surfaces/tota?'+new URLSearchParams({ref:RESOURCE,catalog:SPATIAL}));
      else if(req.method==='GET'&&operation==='resource')upstream=await request('resources/'+encodeURIComponent(RESOURCE));
      else if(req.method==='GET'&&stream)upstream=await request('events?'+new URLSearchParams({ref:RESOURCE}));
      else if(req.method==='POST'&&operation==='action'){
        const {name,expectedRevision,idempotencyKey,args}=req.body??{};
        if(!ACTIONS.has(name)||!reference(expectedRevision)||!reference(idempotencyKey)||!args||typeof args!=='object'||Array.isArray(args))
          return fail(400,'invalid');
        if(!req.actor.rights.includes('edit'))return fail(403,'forbidden');
        if(!await stillHere(req))return fail(403,'forbidden');
        upstream=await request('actions/'+encodeURIComponent(name),{method:'POST',body:{target:RESOURCE,expectedRevision,idempotencyKey,args}});
      }else return fail(404,'invalid');
      if(stream){
        if(!upstream.ok||!upstream.body||!upstream.headers.get('content-type')?.startsWith('text/event-stream'))throw Error('Tota events');
        res.set('Content-Type','text/event-stream').flushHeaders();
        await pipeline(Readable.fromWeb(upstream.body),res,{signal});
        return;
      }
      const payload=await jsonBody(upstream);
      if([400,401,403,404,406,409].includes(upstream.status))
        return res.status(upstream.status).json({ok:false,reason:['stale','invalid','forbidden'].includes(payload.reason)?payload.reason:'invalid',
          ...(typeof payload.message==='string'?{message:payload.message.slice(0,200)}:{})});
      if(!upstream.ok)throw Error('Tota unavailable');
      if(operation==='surface'){
        const create=payload.messages?.[0]?.createSurface;
        if(payload.ref!==RESOURCE||!reference(payload.revision)||!Array.isArray(payload.messages)||payload.messages.length>32||
           create?.catalogId!==SPATIAL||create.surfaceId!=='tota'||payload.messages.some(m=>m?.version!=='1.0'||Object.keys(m).length!==2))
          throw Error('Tota surface');
      }
      if(operation==='resource'&&(payload.ref!==RESOURCE||payload.type!=='tota.match'||!reference(payload.revision)))throw Error('Tota resource');
      if(operation==='action'&&(payload.ok!==true||!reference(payload.revision)))throw Error('Tota receipt');
      return res.json(payload);
    }catch{
      if(!res.headersSent)return fail(503);
      if(!res.writableEnded)res.end();
    }finally{res.off('close',close);controller.abort();}
  };
}
