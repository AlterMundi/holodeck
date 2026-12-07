import assert from 'node:assert/strict';
import {once} from 'node:events';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import WebSocket from 'ws';
import {Document,NodeIO} from '@gltf-transform/core';
import {createHolodeck} from '../src/server.mjs';
import {createMoiaShip} from '../src/moia-ship-space.mjs';
import {RoomStore} from '../src/room-store.mjs';
import {houseId} from '../src/houses.mjs';
import {PRIVATE_FITTINGS,splitWalkIn} from '../src/moia-ship-parts.mjs';
import {WALK_IN_PARTS} from '../src/moia-ship-layout.mjs';

const kitDir=new URL('../runtime/moia-trek/',import.meta.url);
const installed=existsSync(new URL('moia-v10.glb',kitDir))&&existsSync(new URL('ship.glb',kitDir));
const skip=!installed&&'Moia Trek v10 handoff not installed in runtime/moia-trek';
const BASIC_CATALOG='https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json';
const glbJson=bytes=>{const b=Buffer.from(bytes);return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());};
const names=bytes=>new Set(glbJson(bytes).nodes.map(node=>node.name));
const PRIVATE_NAMES=/^(stations|chairs|lamps|cabin_doors)\.|^collider_table$|^anchor_(command|map|viewport|station_|surface_|door_)/;

// A small frame with the v10 structure: shell, hall with fittings and one
// piece of private furniture, an instanced station, colliders and anchors.
async function syntheticFrame(){
  const document=new Document(),buffer=document.createBuffer();
  const material=document.createMaterial('Moia Surface');
  const box=([x0,y0,z0],[x1,y1,z1])=>{
    const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
    const f=[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,3,2,6,3,6,7,0,3,7,0,7,4,1,5,6,1,6,2];
    return {p:p.flat(),f};
  };
  const mesh=(name,...boxes)=>{
    const positions=[],indices=[];
    for(const {p,f} of boxes){const base=positions.length/3;positions.push(...p);indices.push(...f.map(i=>i+base));}
    const primitive=document.createPrimitive().setMaterial(material)
      .setAttribute('POSITION',document.createAccessor().setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer))
      .setIndices(document.createAccessor().setType('SCALAR').setArray(new Uint16Array(indices)).setBuffer(buffer));
    return document.createMesh(name).addPrimitive(primitive);
  };
  const node=(name,extras,children=[],meshValue)=>{const n=document.createNode(name);if(extras)n.setExtras(extras);if(meshValue)n.setMesh(meshValue);for(const c of children)n.addChild(c);return n;};
  const anchors=['ground','floor','hatch','threshold','ramp_foot','command','map','station_0','surface_0','door_cabin_l']
    .map(name=>node('anchor_'+name,{localAnchor:'anchor_'+name}));
  const floor=box([-5,1.5,-5],[5,1.65,5]),table=box([-1,1.4,-1],[1,2.4,1]),lounge=box([-5,1.65,1],[-4,2.5,3]);
  const root=node('moia_v10',{part_id:'moia_v10'},[...anchors,
    node('bridge.lod0',{role:'bridge',lod:0},[
      node('bridge_fittings.lod0',null,[],mesh('fittings',floor,table,lounge)),
      node('bridge_vault.lod0',null,[],mesh('vault',box([-6,1.6,-6],[6,8,6]))),
      node('stations.lod0',{instanced:true},[node('stations.lod0.instances',null,[],mesh('station',box([-.7,0,-.5],[.7,1,.1])))]),
    ]),
    node('colliders',{role:'collision'},[
      node('collider_floor',{collider:true},[],mesh('cf',floor)),
      node('collider_table',{collider:true},[],mesh('ct',table)),
    ]),
    node('exterior.lod0',{role:'exterior',lod:0},[node('exterior_shell.lod0',null,[],mesh('shell',box([-15,1.2,-6],[10,9,6])))]),
  ]);
  document.createScene().addChild(root);
  return Buffer.from(await new NodeIO().writeBinary(document));
}

test('the walk-in split keeps the hall public and the Bridge furniture private',async()=>{
  const bytes=await syntheticFrame();
  const parts=await splitWalkIn(bytes);
  assert.deepEqual(Object.keys(parts).sort(),[WALK_IN_PARTS.bridge,WALK_IN_PARTS.shell].sort());
  const shell=names(parts[WALK_IN_PARTS.shell]),bridge=names(parts[WALK_IN_PARTS.bridge]);
  for(const name of shell)assert.ok(!PRIVATE_NAMES.test(name),'public part carries '+name);
  for(const name of ['exterior_shell.lod0','bridge_vault.lod0','bridge_fittings.lod0','collider_floor','anchor_hatch','anchor_ramp_foot'])
    assert.ok(shell.has(name),'public part lacks '+name);
  for(const name of ['stations.lod0','collider_table','anchor_command','anchor_map','anchor_station_0','anchor_door_cabin_l','bridge_fittings.lod0'])
    assert.ok(bridge.has(name),'private part lacks '+name);
  for(const name of ['exterior_shell.lod0','bridge_vault.lod0','collider_floor','anchor_hatch'])
    assert.ok(!bridge.has(name),'private part carries '+name);
  // The fittings mesh is divided by component: the floor slab stays public,
  // the table and the lounge go to the private part.
  const triangles=bytes=>{const json=glbJson(bytes);const mesh=json.nodes.find(n=>n.name==='bridge_fittings.lod0').mesh;
    return json.accessors[json.meshes[mesh].primitives[0].indices].count/3;};
  assert.equal(triangles(parts[WALK_IN_PARTS.shell]),12);
  assert.equal(triangles(parts[WALK_IN_PARTS.bridge]),24);
  const again=await splitWalkIn(bytes);
  for(const name of Object.keys(parts))assert.ok(parts[name].equals(again[name]),name+' is not deterministic');
  assert.deepEqual(PRIVATE_FITTINGS.map(zone=>zone.name),['map table','command console','lounge']);
});

test('the selected v10 frame splits into the hull and hall and the private Bridge',{skip},async()=>{
  const source=readFileSync(new URL('moia-v10.glb',kitDir));
  const parts=await splitWalkIn(source);
  const shell=glbJson(parts[WALK_IN_PARTS.shell]),bridge=glbJson(parts[WALK_IN_PARTS.bridge]);
  const shellNames=new Set(shell.nodes.map(n=>n.name)),bridgeNames=new Set(bridge.nodes.map(n=>n.name));
  for(const name of shellNames)assert.ok(!PRIVATE_NAMES.test(name),'public part carries '+name);
  assert.deepEqual([...shellNames].filter(name=>name.startsWith('anchor_')).sort(),
    ['anchor_floor','anchor_ground','anchor_hatch','anchor_ramp_foot','anchor_threshold']);
  assert.deepEqual([...shellNames].filter(name=>name.startsWith('collider_')).sort(),
    ['collider_dais_1','collider_dais_2','collider_floor','collider_jamb_l','collider_jamb_r','collider_leg_0','collider_leg_1',
      'collider_leg_2','collider_leg_3','collider_leg_4','collider_leg_5','collider_partition_l','collider_partition_r',
      'collider_pit_floor','collider_ramp','collider_walls']);
  for(const name of ['exterior.lod0','exterior.lod1','bridge_vault.lod0','bridge_vault.lod1','bridge_fittings.lod0','bridge_fittings.lod1'])
    assert.ok(shellNames.has(name),name);
  assert.deepEqual([...bridgeNames].filter(name=>name.startsWith('collider_')),['collider_table']);
  for(const name of ['stations.lod0','stations.lod1','chairs.lod0','lamps.lod1','cabin_doors.lod0','bridge_fittings.lod0','anchor_command','anchor_map'])
    assert.ok(bridgeNames.has(name),name);
  for(const name of bridgeNames)assert.ok(!/^(exterior|bridge_vault|anchor_(hatch|ramp_foot|ground|floor|threshold)$)/.test(name),'private part carries '+name);
  // The private part names the public materials and carries no textures.
  assert.equal(bridge.images,undefined);
  assert.ok(bridge.materials.every(material=>material.extras?.moiaSharedMaterial===true));
  const again=await splitWalkIn(source);
  for(const name of Object.keys(parts))assert.ok(parts[name].equals(again[name]),name+' is not deterministic');
});

test('the ship audience is the selected human and the owning daimon',{skip},async()=>{
  const ownerRef='dm:being:v1:'+'d'.repeat(43);
  const ship=await createMoiaShip({selection:{actorRef:'human:moia',parcel:'parcel-east-3'},toroidal:true,
    route:path=>'/'+path,occupied:()=>false,directory:kitDir,ownerRef});
  const human={id:'human:moia',ref:'human:moia',kind:'human',rights:['observe']};
  const daimon={id:ownerRef,ref:ownerRef,kind:'daimon',rights:['observe']};
  const guest={id:'human:guest',ref:'human:guest',kind:'human',rights:['observe']};
  const otherDaimon={id:'dm:being:v1:'+'e'.repeat(43),ref:'dm:being:v1:'+'e'.repeat(43),kind:'daimon',rights:['observe']};
  for(const actor of [human,daimon])assert.ok(ship.allows(actor)&&ship.descriptor('outside',actor).bridge);
  for(const actor of [guest,otherDaimon]){
    assert.ok(!ship.allows(actor)&&ship.observes(actor));
    const view=ship.descriptor('outside',actor);
    assert.deepEqual(Object.keys(view).sort(),['bounds','edition','origin','part','path','scene']);
    assert.equal(ship.descriptor('moia-cabina',actor),null);
    assert.ok(ship.asset('10.0.0-walk-in.1',WALK_IN_PARTS.shell,actor));
    for(const file of [WALK_IN_PARTS.bridge,WALK_IN_PARTS.crew,'kit.json','placement.json','ship.glb','moia-v10.glb'])
      assert.equal(ship.asset('10.0.0-walk-in.1',file,actor),null,file);
  }
  assert.equal(ship.descriptor('outside',{...guest,rights:[]}),null);
  assert.equal(ship.asset('10.0.0-walk-in.1',WALK_IN_PARTS.shell,{...guest,rights:[]}),null);
  const view=ship.descriptor('outside',human);
  assert.equal(view.stations.length,6);
  assert.equal(view.doors.length,2);
  // Each station display faces the hall centre.
  for(const station of view.stations){
    const x=station.x-ship.origin.x,z=station.z-ship.origin.z,yaw=station.yaw*Math.PI/180;
    assert.ok(Math.sin(yaw)*-x+Math.cos(yaw)*-z>0);
  }
  // Arrival at the ramp foot, facing the open mouth.
  assert.equal(ship.arrival.yaw,0);
  assert.ok(ship.arrival.z<ship.origin.z-14&&ship.arrival.lookAt.z>ship.arrival.z);
});

test('every admitted visitor walks through the public ship; only its audience sees the Bridge',{skip},async t=>{
  const owner='human:moia-owner',guest='human:moia-guest',topic='a'.repeat(64);
  const stateDir=mkdtempSync(join(tmpdir(),'moia-walk-in-'));
  // CompAII's retired Residencia keeps its house record; the ship stands on its lot.
  const being='dm:being:v1:2wG9cFk2YwACrjlcc6JFGux_lcGN_thQ5lq4WdDefKU',house=houseId(being),matter='matter-room';
  new RoomStore(join(stateDir,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[
    {id:house,owner:being,parcel:'parcel-west-1',revision:1,facade:{title:'Casa',color:'#4a746f',width:3,depth:1.5,height:2.5}}]});
  const homeReads=[];
  const runtime=await createHolodeck({stateDir,publicOrigin:'https://world.test',worldTerrain:'toroidal-terrain@1',retireResidence:true,
    interiorSpaces:[{id:matter,house,title:'Materia',entry:true,level:0,guests:[owner],links:[]}],
    matterCollection:{room:matter,projects:[{id:'fixture',resources:['a'.repeat(32)]}]},
    moiaShip:{actorRef:owner,parcel:'parcel-east-3'},moiaShipParcel:'parcel-west-1',releaseControllerRef:owner,
    worldSocketBeingRef:being,
    // The owning daimon's Home answers as Home would: only the ship's human reads it.
    resolveHouseHome:Object.assign(async({owner:requested,actor})=>requested!==being?null:{
      owner:being,homeRef:'home:'+'c'.repeat(32),resource:'pair-home',surface:'house-publications',
      request:async path=>{
        homeReads.push([actor.id,path.split('?')[0]]);
        if(actor.id!==owner)return Response.json({ok:false,reason:'forbidden'},{status:403});
        if(path==='daimon-app.json')return Response.json({dac:'0',id:'home',
          projections:{surface:[{id:'house-publications',catalogs:[BASIC_CATALOG]}]},actions:[]});
        return Response.json({ref:'pair-home',revision:'r1',messages:[{version:'1.0',createSurface:{surfaceId:'home',catalogId:BASIC_CATALOG}}]});
      }},{supportsOwner:candidate=>candidate===being}),
    identityResolver:async req=>{
      const cookie=req.headers.cookie??'';
      const id=cookie.includes('as=owner')?owner:cookie.includes('as=daimon')?being:cookie.includes('as=guest')?guest:null;
      return id&&{id,ref:id,kind:id===being?'daimon':'human',rights:['observe']};
    },
    nativeFactory:()=>({availability:async()=>({available:true}),topicRoom:async(actor,ref,includeProjects)=>{
      if(actor.ref!==owner)throw Object.assign(Error('Unavailable'),{code:'topic-room-unavailable'});
      return {schema:'holodeck.topic-room/v1',actorRef:actor.ref,room:ref,title:'Proyecto privado',general:false,
        ...(includeProjects?{projects:{repositories:[]},work:{execution:'idle',question:false,result:false}}:{})};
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
  const request=(headers,path,body)=>fetch(base+'api/'+path,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined});
  const own=await login('owner'),peer=await login('daimon'),other=await login('guest');
  const parts=await splitWalkIn(readFileSync(new URL('moia-v10.glb',kitDir)));

  // The archived room stays closed to the old invitee, house owner and ordinary visitor.
  for(const headers of [own,peer,other]){
    const archivedVisit=await (await request(headers,'space?live=1')).json();
    assert.ok(!archivedVisit.entrances.some(entrance=>entrance.id===matter));
    const {destinations}=await (await request(headers,'space/destinations')).json();
    assert.ok(!destinations.some(place=>place.to===matter));
    assert.equal((await request(headers,'space/scene?room='+matter)).status,404);
    assert.equal((await request(headers,'space',{from:'outside',to:matter,live:1})).status,409);
  }

  // The guest: public hull, hall and colliders; nothing of the Bridge.
  const seen=await (await request(other,'space?live=1')).json();
  assert.equal(seen.id,'outside');
  assert.deepEqual(Object.keys(seen.moiaShip).sort(),['bounds','edition','origin','part','path','scene']);
  assert.equal(seen.moiaShip.part,WALK_IN_PARTS.shell);
  assert.equal(seen.orchestrationBridge,undefined);
  const text=JSON.stringify(seen);
  for(const secret of ['bridge.glb','crew.glb','kit.json','stations','doors','pilot','command','Proyecto privado',topic])
    assert.ok(!text.includes(secret),'guest space mentions '+secret);
  assert.ok(!(seen.entrances??[]).some(entrance=>/moia/.test(entrance.id)),'the ship has no entry action');
  const path=seen.moiaShip.path.replace(/^\//,'');
  const asset=(headers,file)=>fetch(base+path+file,{headers});
  const shell=await asset(other,WALK_IN_PARTS.shell);
  assert.equal(shell.status,200);
  assert.ok(Buffer.from(await shell.arrayBuffer()).equals(parts[WALK_IN_PARTS.shell]));
  assert.equal((await asset(other,'basis_transcoder.wasm')).status,200);
  const guestPlaces=await (await request(other,'space/destinations')).json();
  const ramp=guestPlaces.destinations.find(place=>place.id==='moia-trek');
  assert.equal(ramp?.to,'outside');
  assert.equal(ramp.iconRole,'ship');
  const icon=await fetch(base+ramp.icon.replace(/^\//,''),{headers:other});
  assert.equal(icon.status,200);
  assert.equal(Buffer.from(await icon.arrayBuffer()).toString('ascii',0,4),'glTF');
  const guestLaunch=await (await request(other,'space?live=1&lugar=moia-trek')).json();
  const jump={from:'outside',to:'outside',node:'moia-trek',live:1};
  assert.equal((await request({},'space/destinations')).status,401);
  assert.equal((await request({'Content-Type':'application/json'},'space/jump',jump)).status,401);
  const jumped=await request(other,'space/jump',jump);
  assert.equal(jumped.status,200);
  assert.deepEqual(await jumped.json(),{id:'outside',actorRef:guest,arrival:guestLaunch.entryArrival});
  for(const file of [WALK_IN_PARTS.bridge,WALK_IN_PARTS.crew,'kit.json','placement.json','ship.glb','moia-v10.glb','exterior.glb','interior.glb'])
    assert.equal((await asset(other,file)).status,404,file);
  assert.equal((await request(other,'bridge-project?room='+topic)).status,404);
  assert.equal((await request(other,'topic-space',{from:'outside',door:0,topic})).status,409);
  assert.equal((await request(other,'space/scene?room=moia-cabina')).status,404);
  // The shared exterior world document carries no ship content for anyone:
  // the hull, hall and colliders come from the gated public part.
  const world=new WebSocket(base.replace('http:','ws:')+'world','networked-dom-v0.2.1',{headers:{Cookie:other.Cookie,Origin:'https://world.test'}});
  const frames=[];world.on('message',data=>frames.push(Buffer.from(data).toString('latin1')));
  try{await once(world,'message');await new Promise(resolve=>setTimeout(resolve,500));}finally{world.terminate();}
  const worldText=frames.join('\n');
  assert.ok(worldText.includes('workshop'),'the world snapshot arrived');
  for(const secret of ['moia','Moia','walk-in.glb','bridge.glb',topic])assert.ok(!worldText.includes(secret),'world document mentions '+secret);

  // The owner: the same public part plus the Bridge, its stations, doors and the Pilot.
  const mine=await (await request(own,'space?live=1')).json();
  assert.equal(mine.moiaShip.part,WALK_IN_PARTS.shell);
  assert.equal(mine.moiaShip.bridge.part,WALK_IN_PARTS.bridge);
  assert.equal(mine.moiaShip.stations.length,6);
  assert.equal(mine.moiaShip.doors.length,2);
  assert.equal(mine.orchestrationBridge,true);
  const daimonView=await (await request(peer,'space?live=1')).json();
  assert.deepEqual(daimonView.moiaShip,mine.moiaShip);
  assert.equal(daimonView.orchestrationBridge,true);
  assert.equal((await asset(peer,WALK_IN_PARTS.bridge)).status,200);
  assert.equal((await request(peer,'bridge-project?room='+topic)).status,404,'topic access still requires native authorization');
  const bridge=await asset(own,WALK_IN_PARTS.bridge);
  assert.equal(bridge.status,200);
  assert.ok(Buffer.from(await bridge.arrayBuffer()).equals(parts[WALK_IN_PARTS.bridge]));
  for(const file of [WALK_IN_PARTS.crew,'kit.json','placement.json'])assert.equal((await asset(own,file)).status,200,file);
  for(const file of ['ship.glb','moia-v10.glb'])assert.equal((await asset(own,file)).status,404,file);
  const places=await (await request(own,'space/destinations')).json();
  assert.ok(places.destinations.some(place=>place.id==='moia-trek'));
  const direct=await (await request(own,'space?live=1&lugar=moia-trek')).json();
  assert.equal(direct.id,'outside');
  assert.equal(direct.entryArrival.yaw,0);
  assert.deepEqual(guestLaunch.entryArrival,direct.entryArrival);

  // A cabin door leads to the authorized topic cabin; the return lands at that
  // door inside the Bridge, in the exterior, facing into the hall.
  const entered=await request(own,'topic-space',{from:'outside',door:1,topic});
  assert.equal(entered.status,200);
  const cabin=await entered.json();
  assert.equal(cabin.topic,topic);
  assert.equal(cabin.returnTo,'outside');
  assert.equal(cabin.moiaShip.scene,'cabina');
  assert.ok(cabin.exitDoor&&cabin.entryLanding);
  // The cabin mounts the owning daimon's Home for the ship's human.
  assert.equal(mine.homeSurface,undefined);
  assert.equal(cabin.homeSurface,true);
  const mounted=await request(own,'space/home/surface');
  assert.equal(mounted.status,200);
  assert.deepEqual((await mounted.json()).messages,[{version:'1.0',createSurface:{surfaceId:'home',catalogId:BASIC_CATALOG}}]);
  assert.ok(homeReads.some(([id,path])=>id===owner&&path==='surfaces/house-publications'));
  assert.equal((await request(other,'space/home/surface')).status,404);
  const lining=cabin.moiaShip.enclosure;
  assert.match(lining,/^cabin-shell-[a-f0-9]{12}\.glb$/);
  assert.equal(mine.moiaShip.enclosure,undefined);
  assert.equal((await asset(other,lining)).status,404);
  assert.equal((await asset(peer,lining)).status,404);
  const fetchedLining=await asset(own,lining);
  assert.equal(fetchedLining.status,200);
  assert.ok(Buffer.from(await fetchedLining.arrayBuffer()).equals(
    readFileSync(new URL('../art/moia-cabin/enclosure.glb',import.meta.url))));
  const back=await request(own,'space',{from:cabin.id,to:'outside',live:1});
  assert.equal(back.status,200);
  const returned=await back.json();
  assert.equal(returned.id,'outside');
  assert.equal(returned.arrival.yaw,270);
  assert.ok(returned.arrival.lookAt.x<returned.arrival.x,'the landing looks into the hall');
  assert.ok(Math.abs(returned.arrival.x-(mine.moiaShip.origin.x+3.85))<.01);
  assert.ok(Math.abs(returned.arrival.z-mine.moiaShip.origin.z)<.01);
  assert.equal(returned.moiaShip.bridge.part,WALK_IN_PARTS.bridge);
  assert.equal((await asset(own,lining)).status,404);
  // A topic opened elsewhere is an ordinary topic room, not a ship cabin.
  const ordinary=await (await request(own,'topic-space',{from:'outside',topic})).json();
  assert.equal(ordinary.moiaShip,undefined);
  assert.equal(ordinary.homeSurface,undefined);
});
