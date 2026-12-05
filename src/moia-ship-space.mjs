import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {NodeIO} from '@gltf-transform/core';
import {TOROIDAL_HOUSE_PLOTS,toroidalParcelPoint} from './toroidal-terrain.mjs';
import {splitShip} from './moia-ship-parts.mjs';

const titles={ante:'Antesala',bridge:'Puente',cabina:'Cabina'};
const id=name=>'moia-'+name;
const roomNames=new Map(Object.keys(titles).map(name=>[id(name),name]));
const house='house-'+createHash('sha256').update('holodeck:moia-trek').digest('hex');
const revision='1.1.0-integration.1';
const previewRevision='walkthrough-preview.3';
const previewHash='f446d02b3a68db4f03afd963b1ec0574139d5a92b79d3e935beb9c476d9e8593';
const files={
  'ship.glb':['model/gltf-binary',1567748,'806a0db066b1379706a1e6a716973977083b4fa4c456b2e700e760c100b1ceb2'],
  'kit.json':['application/json',64038,'f515903387609e786ea5962b21b4564300a6a570ad35800529e0d24f89099993'],
  'placement.json':['application/json',8512,'86212c04a9bb9ae81fca3bebad2bb14cd13ad010a1258ee75e616266b6ac28e9'],
};
const basis={
  'basis_transcoder.js':['application/javascript',100_000],
  'basis_transcoder.wasm':['application/wasm',1_000_000],
};
const heading=([x,,z])=>(Math.atan2(x,z)*180/Math.PI+360)%360;
const point=([x,y,z],yaw)=>({x,y,z,yaw});

async function readAssets(directory){
  const entries=await Promise.all(Object.entries({...files,...basis}).map(async ([name,[type,size,digest]])=>{
    const bytes=await readFile(new URL(name,directory));
    if(digest?(bytes.length!==size||createHash('sha256').update(bytes).digest('hex')!==digest):
      (!bytes.length||bytes.length>size))throw Error('Moia Trek asset differs from its selected edition: '+name);
    return [name,{type,bytes}];
  }));
  return new Map(entries);
}

function obstacle(x,y,z,width,height,depth){
  return `<m-cube x="${x}" y="${y}" z="${z}" width="${width}" height="${height}" depth="${depth}" opacity="0" cast-shadows="false"></m-cube>`;
}

function floorBounds(kit,profile,name){
  const floor=kit.fixtures[profile.scenes[name].fixture].placements.filter(part=>part.asset==='floor_linear');
  return [0,2].map(axis=>{
    const values=floor.map(part=>part.position[axis]);
    return [Math.min(...values)-1.2,Math.max(...values)+1.2];
  });
}

function collision([[west,east],[south,north]]){
  const width=east-west,depth=north-south,x=(west+east)/2,z=(south+north)/2;
  const wall=.16, height=3.2, half=wall/2;
  const boundaries=[
    obstacle(west-half,height/2,z,wall,height,depth+2*wall),
    obstacle(east+half,height/2,z,wall,height,depth+2*wall),
    obstacle(x,height/2,south-half,width,height,wall),
    obstacle(x,height/2,north+half,width,height,wall),
  ];
  return obstacle(x,-.09,z,width,.18,depth)+boundaries.join('');
}

export async function createMoiaShip({selection,toroidal,occupied,route,directory,walkthroughPreview=false}){
  if(!selection)return null;
  const {actorRef,parcel}=selection;
  const plot=TOROIDAL_HOUSE_PLOTS.find(value=>value.id===parcel);
  if(Object.keys(selection).sort().join(',')!=='actorRef,parcel'||!/^human:[A-Za-z0-9:_-]{1,130}$/.test(actorRef)||
    !toroidal||!plot||parcel==='parcel-west-1'||occupied(parcel))
    throw Error('Select a free parcel and the existing Moia Trek visitor');
  const assets=await readAssets(directory);
  let walkthroughStations;
  if(walkthroughPreview){
    const bytes=await readFile(new URL('walkthrough.glb',directory));
    if(bytes.length!==677672||createHash('sha256').update(bytes).digest('hex')!==previewHash)
      throw Error('Moia Trek walkthrough differs from its selected preview');
    const {json}=await new NodeIO().binaryToJSON(bytes);
    walkthroughStations=Array.from({length:6},(_,index)=>{
      const anchor=json.nodes.find(node=>node.name==='anchor_surface_'+index);
      const [x,y,z]=anchor.translation;
      const [,rotationY,,rotationW]=anchor.rotation;
      // Surface anchors face the station. Turn the control toward the player and clear the screen.
      const yaw=2*Math.atan2(rotationY,rotationW)+Math.PI;
      return {x:x+.035*Math.sin(yaw),y,z:z+.035*Math.cos(yaw),yaw:yaw*180/Math.PI};
    });
    assets.set('walkthrough.glb',{type:'model/gltf-binary',bytes});
  }
  for(const [name,bytes] of Object.entries(await splitShip(assets.get('ship.glb').bytes)))
    assets.set(name,{type:'model/gltf-binary',bytes});
  const kit=JSON.parse(assets.get('kit.json').bytes);
  const profile=JSON.parse(assets.get('placement.json').bytes);
  const rooms=[...roomNames].map(([room,name])=>({
    id:room,house,title:titles[name],level:0,entry:name==='ante',guests:[actorRef],
    links:profile.portals.filter(portal=>portal.from!=='exterior'&&[portal.from,portal.destination].includes(name))
      .map(portal=>({kind:'door',to:id(portal.from===name?portal.destination:portal.from)})),
  }));
  const path=route('api/space/moia-trek/'+revision+'/');
  const origin=toroidalParcelPoint({x:plot.x,y:.09,z:plot.z});
  const hatch=profile.portals.find(portal=>portal.from==='exterior');
  const outside=(coords,yaw)=>toroidalParcelPoint(point([plot.x+coords[0],.09+coords[1],plot.z+coords[2]],yaw));
  const walkthroughDoors=walkthroughPreview?[-1,1].map(side=>({
    x:side*7.35,y:2.32,z:0,yaw:-side*90,
    arrival:outside([side*6.15,1.05,0],-side*90),
  })):null;
  const allows=actor=>actor?.id===actorRef&&actor.rights?.includes('observe')===true&&!occupied(parcel);
  const returnDoor=point(hatch.return.plane,heading(hatch.return.forward));
  const stations=kit.fixtures.bridge.placements.filter(part=>part.asset==='station_physical').map(({position:[x,y,z]})=>
    ({x,y:y+kit.hardware.station_physical.anchors.anchor_surface[1]+.24,z,yaw:x<0?90:-90}));
  const bounds=Object.fromEntries(Object.keys(titles).map(name=>[name,floorBounds(kit,profile,name)]));
  const markup=new Map([...roomNames].map(([room,name])=>[room,`<m-group id="${room}">${collision(bounds[name])}</m-group>`]));
  const entrance=outside(hatch.plane.at,heading(hatch.plane.forward));
  const [ramp]=profile.walkWaypoints.exterior;
  const approach=ramp.map((value,axis)=>value+.2*(hatch.plane.at[axis]-value));
  const exteriorDoor={...outside(hatch.return.feet,180),lookAt:outside(ramp,180)};
  return {
    house,rooms,allows,origin,exteriorDoor,entry:id('ante'),bridge:id('bridge'),cabin:id('cabina'),walkthroughPreview,walkthroughDoors,
    entrance:{id:id('ante'),title:'Moia Trek',door:entrance},
    arrival:{...outside(walkthroughPreview?[0,.24,-17.85]:approach,0),lookAt:entrance},
    markup,
    asset(version,file){
      if(walkthroughPreview&&version===previewRevision&&(file==='walkthrough.glb'||Object.hasOwn(basis,file)))return assets.get(file);
      return version===revision&&file!=='walkthrough.glb'&&assets.get(file);
    },
    descriptor(room){
      if(room==='outside'&&walkthroughPreview)return {path:route('api/space/moia-trek/'+previewRevision+'/'),scene:'walkthrough',origin,
        doors:walkthroughDoors.map(({x,y,z,yaw})=>({x,y,z,yaw})),stations:walkthroughStations};
      if(room==='outside')return {path,scene:'exterior',origin};
      const scene=roomNames.get(room)??'cabina';
      return {path,scene,bounds:bounds[scene],
        resume:{...point(profile.scenes[scene].entryFeet,0),doorway:true},
        ...(room===id('bridge')?{stations}:{})};
    },
    topicExit:point(profile.portals.find(edge=>edge.destination==='cabina').return.plane,180),
    topicReturn:point(profile.scenes.bridge.cabinApproachFeet,-90),
    topicArrival:point(profile.scenes.cabina.entryFeet,0),
    layoutView(room){
      const name=roomNames.get(room);
      if(name==='ante')return {exitDoor:returnDoor,entryLanding:{...point(hatch.arriveFeet,0),doorway:true},exteriorDoor};
      return {};
    },
    passage(from,to){
      const name=roomNames.get(from),destination=roomNames.get(to);
      const portal=profile.portals.find(edge=>
        edge.from===name&&edge.destination===destination||edge.from===destination&&edge.destination===name);
      if(portal.from===name)return {door:point(portal.plane.at,heading(portal.plane.forward)),
        landing:point(portal.return.feet,portal.return.yawRad*180/Math.PI)};
      return {door:point(portal.return.plane,heading(portal.return.forward)),
        landing:point(portal.arriveFeet,portal.arriveYawRad*180/Math.PI)};
    },
  };
}
