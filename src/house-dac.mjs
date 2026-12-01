import {createHash} from 'node:crypto';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';

export const spatialCatalog='https://altermundi.github.io/proyeccion/catalogs/spatial-hud/1.0';
const basicCatalog='https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json';
const reference=value=>typeof value==='string'&&value.length>0&&value.length<=256&&
  !/[\u0000-\u001f\u007f]/.test(value)&&value!=='.'&&value!=='..';

async function jsonBody(response){
  if(!response.body||!response.headers.get('content-type')?.startsWith('application/json'))throw Error('DAC response');
  const reader=response.body.getReader(), chunks=[];
  let size=0;
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>512*1024)throw Error('DAC response size');
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }finally{void reader.cancel().catch(()=>{});}
}

// Home supplies the selected installation and an actor-bound transport. The
// world client supplies neither a network destination nor an actor assertion.
export function houseDacHandler({currentHouse,resolveHome,stillHere,streams}){
  return async (req,res)=>{
    const fail=(status,reason='unavailable')=>res.status(status).json({ok:false,reason});
    res.set('Cache-Control','private, no-store');
    const house=currentHouse(req.actor);
    if(!house||!resolveHome)return fail(404);
    const stream=req.params.operation==='events';
    const controller=new AbortController();
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(stream?25000:5000)]);
    const close=()=>controller.abort();
    res.once('close',close);
    try{
      const home=await resolveHome({owner:house.owner,actor:req.actor,cookie:req.headers.cookie,signal});
      if(!home||home.owner!==house.owner||!/^home:[a-f0-9]{32}$/.test(home.homeRef)||
        !reference(home.resource)||!reference(home.surface)||typeof home.request!=='function')return fail(404);
      const request=(path,options)=>home.request(path,{...options,signal});
      const found=await request('daimon-app.json');
      if([401,403,404].includes(found.status))return fail(found.status);
      if(!found.ok)throw Error('DAC manifest');
      const manifest=await jsonBody(found);
      const projection=manifest.projections?.surface?.find(item=>item.id===home.surface);
      const catalog=[basicCatalog,spatialCatalog].find(id=>projection?.catalogs?.includes(id));
      if(manifest.dac!=='0'||!reference(manifest.id)||!catalog)return fail(406);
      const mount=createHash('sha256').update(JSON.stringify([house.id,home.homeRef,home.resource,home.surface,manifest.id,catalog])).digest('hex');
      const {operation}=req.params;
      const query=new URLSearchParams({ref:home.resource,catalog});
      let upstream;
      if(req.method==='GET'&&operation==='surface'){
        upstream=await request('surfaces/'+encodeURIComponent(home.surface)+'?'+query);
      }else if(req.method==='GET'&&stream){
        upstream=await request('events?'+new URLSearchParams({ref:home.resource}));
      }else if(req.method==='POST'&&operation==='action'){
        const {name,expectedRevision,idempotencyKey,args}=req.body??{};
        if(req.body?.mount!==mount)return res.status(409).json({ok:false,reason:'stale'});
        if(!reference(name)||!reference(expectedRevision)||!reference(idempotencyKey)||!args||
          typeof args!=='object'||Array.isArray(args)||!manifest.actions?.some(action=>action.name===name))
          return res.status(400).json({ok:false,reason:'invalid'});
        if(!await stillHere(req,house))return fail(403);
        upstream=await request('actions/'+encodeURIComponent(name),{method:'POST',
          body:{target:home.resource,expectedRevision,idempotencyKey,args}});
      }else return fail(404);
      if(!await stillHere(req,house))return fail(403);
      if([400,401,403,404,406,409].includes(upstream.status)){
        if(upstream.status===409){
          const body=await jsonBody(upstream);
          return res.status(409).json({ok:false,reason:body.reason==='stale'?'stale':'invalid'});
        }
        return res.status(upstream.status).json({ok:false,reason:upstream.status<404&&upstream.status>400?'forbidden':'invalid'});
      }
      if(!upstream.ok)throw Error('DAC unavailable');
      if(stream){
        if(!upstream.body||!upstream.headers.get('content-type')?.startsWith('text/event-stream'))throw Error('DAC events');
        streams.set(res,{actor:req.actor.id,house:house.id,close});
        res.set('Content-Type','text/event-stream').flushHeaders();
        await pipeline(Readable.fromWeb(upstream.body),res,{signal});
        return;
      }
      const payload=await jsonBody(upstream);
      if(!await stillHere(req,house))return fail(403);
      if(operation==='action'){
        if(payload.ok!==true||!reference(payload.revision))throw Error('DAC receipt');
        return res.json({ok:true,revision:payload.revision});
      }
      const {ref,revision,messages}=payload;
      const create=messages?.[0]?.createSurface;
      if(ref!==home.resource||!reference(revision)||!Array.isArray(messages)||messages.length>128||
        create?.catalogId!==catalog||!reference(create.surfaceId)||
        messages.some((message,index)=>{
          const update=index===0?message?.createSurface:message?.updateComponents??message?.updateDataModel;
          return message?.version!=='1.0'||Object.keys(message).length!==2||update?.surfaceId!==create.surfaceId;
        }))throw Error('DAC surface');
      return res.json({ref,revision,messages,mount});
    }catch{
      if(!res.headersSent)return res.status(503).json({ok:false,reason:'unavailable'});
      if(!res.writableEnded)res.end();
    }finally{streams.delete(res);res.off('close',close);controller.abort();}
  };
}
