import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {ATELIER_FOYER,PERILLAS_ROOM} from '../src/house-review-rooms.mjs';
import {RESIDENCE_PORTALS,residencePortalReturn,residenceHouseDoor} from '../src/residence-portals.mjs';
import {COMPAII_HOUSE} from '../src/interior-art.mjs';
import {RoomStore} from '../src/room-store.mjs';
import {createHolodeck} from '../src/server.mjs';

for(const [residence,retired] of [[false,false],[true,false],[true,true]])test(
  retired?'retiring the Residencia removes its visits and keeps generated topic rooms':
    `Perillas opens from ${residence?'the Residencia':'the legacy foyer'} with Home authorization`,async t=>{
  const stateDir=mkdtempSync(join(tmpdir(),'perillas-'));
  const resource='a'.repeat(32),origin='https://world.test';
  new RoomStore(join(stateDir,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[{
    id:COMPAII_HOUSE,owner:'dm:being:v1:2wG9cFk2YwACrjlcc6JFGux_lcGN_thQ5lq4WdDefKU',
    revision:1,parcel:'parcel-west-1',facade:{title:'House',color:'#4a746f',width:3.15,depth:1.5,height:2.65},
  }]});
  let grant=true,homeReads=0;
  const guests=['human:visitor'];
  const matter='test-matter',lab='compaii-lab',topic='b'.repeat(64);
  const roomDefinition=(id,entry,links=[])=>({id,house:COMPAII_HOUSE,title:id,entry,level:0,guests,
    links:links.map(to=>({kind:'door',to}))});
  if(residence)new RoomStore(join(stateDir,'spaces')).save({schema:'holodeck.spaces/v1',
    positions:[{actor:guests[0],space:retired?PERILLAS_ROOM:ATELIER_FOYER,at:Date.now()}]});
  const runtime=await createHolodeck({stateDir,publicOrigin:origin,perillasArtifact:resource,retireResidence:retired,
    releaseControllerRef:guests[0],
    resolveHouseHome:async({owner,actor})=>{
      assert.equal(actor.id,guests[0]);
      return {owner,homeRef:'home:'+resource,surface:'publications',resource,request:async path=>{
        // Home authorizes this viewer for the house but not for its publication surface.
        if(path==='resources/'+resource)return Response.json({ref:resource});
        assert.equal(path,'daimon-app.json');
        homeReads++;
        return new Response(null,{status:403});
      }};
    },
    nativeFactory:()=>({availability:async()=>({available:true}),topicRoom:async(actor,ref)=>({
      schema:'holodeck.topic-room/v1',actorRef:actor.ref,room:ref,title:'Project',general:false,
    })}),
    ...(residence?{worldTerrain:'toroidal-terrain@1',matterCollection:{room:matter,
      projects:[{id:'fixture',resources:['c'.repeat(32)]}]}}:{}),
    interiorSpaces:residence?[roomDefinition(ATELIER_FOYER,true,[matter,lab]),
      roomDefinition(matter,false,[ATELIER_FOYER]),roomDefinition(lab,false,[ATELIER_FOYER])]:
      [roomDefinition(ATELIER_FOYER,true)],
    identityResolver:async()=>({id:guests[0],ref:guests[0],kind:'human',rights:['observe']}),
    collectionSourceRequest:async(url,options)=>{
      assert.equal(url.href,origin+'/works/'+resource+'/current/laboratorio.html');
      assert.equal(options.method,'HEAD');
      assert.deepEqual(options.headers,{Cookie:'__Host-home=visitor'});
      assert.equal(options.redirect,'error');
      return new Response(null,{status:grant?200:404,headers:{'Content-Type':'text/html; charset=utf-8'}});
    },
  });
  const listener=runtime.app.listen(0,'127.0.0.1');
  await once(listener,'listening');
  t.after(async()=>{
    runtime.close();
    listener.closeAllConnections();
    await new Promise(resolve=>listener.close(resolve));
    await rm(stateDir,{recursive:true,force:true});
  });
  const base='http://127.0.0.1:'+listener.address().port+'/';
  const entry=await fetch(base,{headers:{Accept:'application/json'}});
  const headers={Cookie:entry.headers.get('set-cookie').split(';')[0]+'; __Host-home=visitor; unrelated=private',
    Origin:origin,'Content-Type':'application/json'};
  const launch=()=>fetch(base+'api/space/perillas',{headers});
  const move=(from,to)=>fetch(base+'api/space',{headers,method:'POST',body:JSON.stringify({from,to,live:1})});
  assert.equal((await launch()).status,404);
  if(retired){
    const outside=await fetch(base+'api/space?live=1',{headers}).then(response=>response.json());
    assert.equal(outside.id,'outside');
    assert.equal(outside.residenceRetired,true);
    assert.equal(outside.avatarPosePresence,true);
    assert.deepEqual(outside.entrances,[]);
    assert.equal((await fetch(base+'api/places/'+COMPAII_HOUSE,{headers})).status,404);
    assert.equal((await fetch(base+'assets/residencia/residencia.glb',{headers})).status,404);
    assert.equal((await fetch(base+'api/space/scene?room='+matter,{headers})).status,404);
    assert.equal((await move('outside',matter)).status,409);
    assert.equal((await fetch(base+'api/space/scene?room='+PERILLAS_ROOM,{headers})).status,404);
    const {destinations}=await fetch(base+'api/space/destinations',{headers}).then(response=>response.json());
    assert.ok(destinations.some(item=>item.id==='terrain:arrival'));
    assert.ok(destinations.every(item=>item.house!==COMPAII_HOUSE));
    assert.equal((await move('outside',PERILLAS_ROOM)).status,409);
    const visit=await fetch(base+'api/topic-space',{headers,method:'POST',body:JSON.stringify({from:'outside',topic})});
    assert.equal(visit.status,200);
    assert.equal((await visit.json()).topic,topic);
    return;
  }
  let reached;
  if(residence){
    const outside=await fetch(base+'api/space?live=1',{headers}).then(response=>response.json());
    assert.equal(outside.id,'outside','old saved foyer location recovers into the public world');
    assert.equal(outside.orchestrationBridge,true);
    assert.equal(outside.residenceHome,true);
    assert.equal((await fetch(base+'api/space/home/surface',{headers})).status,403);
    assert.equal(homeReads,1,'the hall delegates the same actor to Home');
    assert.deepEqual(outside.entrances.map(({id,portal})=>[id,portal]),[
      [matter,'camara-07'],['compaii-character-studio','camara-08'],[lab,'camara-06'],[PERILLAS_ROOM,'camara-09'],
    ]);
    const destinations=await fetch(base+'api/space/destinations',{headers}).then(response=>response.json());
    assert.ok(destinations.destinations.some(item=>item.to===PERILLAS_ROOM));
    assert.ok(destinations.destinations.every(item=>item.to!==ATELIER_FOYER));
    assert.equal((await fetch(base+'api/space/scene?room='+ATELIER_FOYER,{headers})).status,404);
    const matterScene=await fetch(base+'api/space/scene?room='+matter,{headers});
    assert.equal(matterScene.status,200);
    assert.equal((await matterScene.json()).id,matter);
    const started=await fetch(base+'api/topic-space',{headers,method:'POST',
      body:JSON.stringify({from:'outside',topic,hall:true})});
    assert.equal(started.status,200);
    const visit=await started.json();
    assert.equal(visit.returnTo,'outside');
    assert.deepEqual(visit.exteriorDoor,residenceHouseDoor());
    assert.equal((await move(visit.id,'outside')).status,200);
    reached=await move('outside',PERILLAS_ROOM);
  }else{
    const entered=await move('outside',ATELIER_FOYER);
    assert.equal(entered.status,200);
    assert.ok((await entered.json()).exits.some(exit=>exit.to===PERILLAS_ROOM&&exit.title==='Perillas'));
    reached=await move(ATELIER_FOYER,PERILLAS_ROOM);
  }
  assert.equal(reached.status,200);
  const room=await reached.json();
  assert.equal(room.perillasStation,true);
  assert.match(room.scene.markup,/id="perillas-station"/);
  assert.deepEqual(room.exits.map(exit=>exit.to),residence?[]:[ATELIER_FOYER]);
  if(residence){
    assert.deepEqual(room.exteriorDoor,residencePortalReturn(RESIDENCE_PORTALS.find(portal=>portal.role==='perillas')));
    assert.match(room.scene.markup,/id="house-exit"/);
  }
  const allowed=await launch();
  assert.equal(allowed.status,200);
  assert.equal(allowed.headers.get('cache-control'),'private, no-store');
  assert.deepEqual(await allowed.json(),{href:'/view/'+resource+'?display=work'});
  grant=false;
  assert.equal((await launch()).status,404);
  assert.equal((await move(PERILLAS_ROOM,residence?'outside':ATELIER_FOYER)).status,200);
  assert.equal((await launch()).status,404);
});
