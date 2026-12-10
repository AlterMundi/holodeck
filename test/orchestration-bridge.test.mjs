import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {createHolodeck} from '../src/server.mjs';
import {RoomStore} from '../src/room-store.mjs';
import {ATELIER_FOYER} from '../src/house-review-rooms.mjs';
import {houseId} from '../src/houses.mjs';

test('the bridge shows authorized project status and remains the return location',async t=>{
  const owner='dm:being:v1:'+'x'.repeat(43),house=houseId(owner);
  const paired='human:paired',guest='human:guest',room='a'.repeat(64);
  const project='12345678-1234-1234-1234-123456789012',repository='22345678-1234-1234-1234-123456789012';
  const stateDir=mkdtempSync(join(tmpdir(),'orchestration-bridge-'));
  new RoomStore(join(stateDir,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[{
    id:house,owner,revision:1,parcel:'parcel-west-1',facade:{title:'Home',color:'#4a746f',width:3.15,depth:1.5,height:2.65}}]});
  const runtime=await createHolodeck({stateDir,releaseControllerRef:paired,publicOrigin:'https://world.test',
    interiorSpaces:[{id:ATELIER_FOYER,house,title:'Bridge',entry:true,level:0,guests:[paired,guest],links:[]}],
    identityResolver:async req=>{
      const id=req.headers.cookie?.includes('as=paired')?paired:req.headers.cookie?.includes('as=guest')?guest:null;
      return id&&{id,ref:id,kind:'human',rights:['observe']};
    },
    nativeFactory:()=>({availability:async()=>({available:true}),topicRoom:async(actor,ref,includeProjects)=>{
      assert.equal(actor.ref,paired);
      return {schema:'holodeck.topic-room/v1',actorRef:actor.ref,room:ref,title:'Example project',general:false,
        ...(includeProjects?{projects:{repositories:[{project,repository,label:'Example repository',commit:'b'.repeat(40)}]},
          work:{execution:'working',question:false,result:true}}:{})};
    }}),
  });
  const listener=runtime.app.listen(0,'127.0.0.1');
  await once(listener,'listening');
  t.after(async()=>{runtime.close();listener.closeAllConnections();
    await new Promise(resolve=>listener.close(resolve));rmSync(stateDir,{recursive:true,force:true});});
  const base='http://127.0.0.1:'+listener.address().port+'/';
  const login=async user=>{
    const cookie='as='+user,entry=await fetch(base,{headers:{Cookie:cookie}});
    await entry.text();
    return {Cookie:cookie+'; '+entry.headers.get('set-cookie').split(';')[0],Origin:'https://world.test','Content-Type':'application/json'};
  };
  const request=(headers,path,body)=>fetch(base+'api/'+path,{headers,
    method:body?'POST':'GET',body:body?JSON.stringify(body):undefined});
  const own=await login('paired'),other=await login('guest'),read='bridge-project?room='+room;
  assert.equal((await request(own,read)).status,404);
  const enter=await request(own,'space',{from:'outside',to:ATELIER_FOYER,live:1});
  assert.equal(enter.status,200);
  assert.equal((await enter.json()).orchestrationBridge,true);
  const visit=await request(other,'space',{from:'outside',to:ATELIER_FOYER,live:1});
  assert.equal(visit.status,200);
  assert.equal((await visit.json()).orchestrationBridge,undefined);
  assert.equal((await request(other,read)).status,404);
  const response=await request(own,read);
  assert.equal(response.status,200);
  assert.match(response.headers.get('cache-control'),/no-store/);
  assert.deepEqual(await response.json(),{repositories:[{project,label:'Example repository'}],
    work:{execution:'working',question:false,result:true}});
  const destination=await request(own,'topic-space',{from:ATELIER_FOYER,topic:room});
  assert.equal(destination.status,200);
  const placed=await destination.json();
  assert.equal(placed.returnTo,ATELIER_FOYER);
  assert.equal(placed.orchestrationBridge,undefined);
  assert.equal((await request(own,read)).status,404);
  const returned=await request(own,'space',{from:placed.id,to:ATELIER_FOYER,live:1});
  assert.equal(returned.status,200);
  assert.equal((await returned.json()).orchestrationBridge,true);
});

test('Bridge project reads answer within their bound and queue for the native lane',async t=>{
  const owner='dm:being:v1:'+'x'.repeat(43),house=houseId(owner),paired='human:paired';
  const slow='a'.repeat(64),healthy='b'.repeat(64);
  const stateDir=mkdtempSync(join(tmpdir(),'orchestration-bridge-bound-'));
  new RoomStore(join(stateDir,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[{
    id:house,owner,revision:1,parcel:'parcel-west-1',facade:{title:'Home',color:'#4a746f',width:3.15,depth:1.5,height:2.65}}]});
  let active=0,most=0,started=0;
  const runtime=await createHolodeck({stateDir,releaseControllerRef:paired,publicOrigin:'https://world.test',bridgeReadBound:200,
    interiorSpaces:[{id:ATELIER_FOYER,house,title:'Bridge',entry:true,level:0,guests:[paired],links:[]}],
    identityResolver:async req=>req.headers.cookie?.includes('as=paired')&&{id:paired,ref:paired,kind:'human',rights:['observe']},
    nativeFactory:()=>({availability:async()=>({available:true}),topicRoom:async(actor,ref,includeProjects)=>{
      const value={schema:'holodeck.topic-room/v1',actorRef:actor.ref,room:ref,title:'Example',general:false,
        ...(includeProjects?{projects:{repositories:[]},work:{execution:'idle',question:false,result:false}}:{})};
      if(!includeProjects)return value;
      started++;active++;most=Math.max(most,active);
      // The native transport settles a stalled read on its own, later than the Bridge bound.
      await new Promise(resolve=>setTimeout(resolve,ref===slow?2000:5));
      active--;
      return value;
    }}),
  });
  const listener=runtime.app.listen(0,'127.0.0.1');
  await once(listener,'listening');
  t.after(async()=>{runtime.close();listener.closeAllConnections();
    await new Promise(resolve=>listener.close(resolve));rmSync(stateDir,{recursive:true,force:true});});
  const base='http://127.0.0.1:'+listener.address().port+'/';
  const entry=await fetch(base,{headers:{Cookie:'as=paired'}});
  await entry.text();
  const headers={Cookie:'as=paired; '+entry.headers.get('set-cookie').split(';')[0],Origin:'https://world.test','Content-Type':'application/json'};
  assert.equal((await fetch(base+'api/space',{method:'POST',headers,body:JSON.stringify({from:'outside',to:ATELIER_FOYER,live:1})})).status,200);
  const read=room=>fetch(base+'api/bridge-project?room='+room,{headers});
  const began=Date.now();
  const stalled=await Promise.all([read(slow),read(slow),read(slow)]);
  assert.deepEqual(stalled.map(response=>response.status),[503,503,503]);
  assert.ok(Date.now()-began<1500,'stalled reads answer within their bound');
  assert.equal(most,2);
  assert.equal(started,2,'the queued read expired without reaching the native lane');
  // Both abandoned native reads still occupy the lane until they settle.
  assert.equal((await read(healthy)).status,503);
  // A queued request whose visitor left never reaches the native lane.
  const left=new AbortController();
  const leaving=fetch(base+'api/bridge-project?room='+'c'.repeat(64),{headers,signal:left.signal}).catch(()=>{});
  await new Promise(resolve=>setTimeout(resolve,50));
  left.abort();
  await leaving;
  await new Promise(resolve=>setTimeout(resolve,2200));
  assert.equal(started,2,'abandoned and expired requests never started a native read');
  const recovered=await read(healthy);
  assert.equal(recovered.status,200);
  assert.deepEqual(await recovered.json(),{repositories:[],work:{execution:'idle',question:false,result:false}});
});
