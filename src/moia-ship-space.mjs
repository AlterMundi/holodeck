import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {brotliDecompressSync} from 'node:zlib';
import {TOROIDAL_HOUSE_PLOTS,toroidalParcelPoint} from './toroidal-terrain.mjs';
import {crewPart,splitWalkIn} from './moia-ship-parts.mjs';
import {frameFootprint} from './moia-frame-footprint.mjs';
import {WALK_IN_PARTS,shipPlacements} from './moia-ship-layout.mjs';

// Moia Trek v10 is the selected design: its open mouth leads straight into
// the hall, and the hall is the Bridge. The ship stands in the ordinary
// exterior: every admitted visitor sees and walks through the hull and hall,
// while the Bridge's contents are projected only to the ship's own audience.
const house='house-'+createHash('sha256').update('holodeck:moia-trek').digest('hex');
const cabin='moia-cabina';
const WALK_IN={file:'moia-v10.glb',size:878712,sha256:'863ac18adaf3426792ed831fa556f433a1cd44fa90c7b31a1875ca0b79a4283b'};
const cabinShellDigest='8c1a81adb34e93678b52ce54098348c2780463c2356ad10238b94b6d0229912e';
const cabinShellFile='cabin-shell-'+cabinShellDigest.slice(0,12)+'.glb';
const revision='10.0.0-walk-in.1';
// The 1.1.0-integration.1 handoff still supplies the Pilot and the topic cabin.
const files={
  'ship.glb':['model/gltf-binary',1567748,'806a0db066b1379706a1e6a716973977083b4fa4c456b2e700e760c100b1ceb2'],
  'kit.json':['application/json',64038,'f515903387609e786ea5962b21b4564300a6a570ad35800529e0d24f89099993'],
  'placement.json':['application/json',8512,'86212c04a9bb9ae81fca3bebad2bb14cd13ad010a1258ee75e616266b6ac28e9'],
  [WALK_IN.file]:['model/gltf-binary',WALK_IN.size,WALK_IN.sha256],
};
const basis={
  'basis_transcoder.js':['application/javascript',100_000],
  'basis_transcoder.wasm':['application/wasm',1_000_000],
};
// Served to every admitted observer: the walk-in hull and hall and the
// Basis transcoder its textures need. Everything else is the ship's audience's.
const PUBLIC_FILES=new Set([WALK_IN_PARTS.shell,...Object.keys(basis)]);
const PRIVATE_FILES=new Set([WALK_IN_PARTS.bridge,WALK_IN_PARTS.crew,'kit.json','placement.json',cabinShellFile]);
// The Pilot hangs above the Command dais between the two command chairs, clear
// of a visitor's head; at full size its cradle would reach through the console
// and the bow window.
const PILOT={lift:1.95,scale:.7};
const heading=([x,,z])=>(Math.atan2(x,z)*180/Math.PI+360)%360;
const point=([x,y,z],yaw)=>({x,y,z,yaw});
const round=value=>Math.round(value*1000)/1000;

async function readAssets(directory){
  const entries=await Promise.all(Object.entries({...files,...basis}).map(async ([name,[type,size,digest]])=>{
    const bytes=await readFile(new URL(name,directory)).catch(async error=>{
      if(error.code!=='ENOENT'||name!=='ship.glb')throw error;
      const packed=await readFile(new URL('ship.glb.br',directory));
      if(packed.length>size)throw Error('Packed Moia Trek kit exceeds its selected size');
      return brotliDecompressSync(packed,{maxOutputLength:size});
    });
    if(digest?(bytes.length!==size||createHash('sha256').update(bytes).digest('hex')!==digest):
      (!bytes.length||bytes.length>size))throw Error('Moia Trek asset differs from its selected edition: '+name);
    return [name,{type,bytes}];
  }));
  const shell=await readFile(new URL('cabin-shell.glb',directory)).catch(error=>{
    if(error.code!=='ENOENT')throw error;
    return readFile(new URL('../art/moia-cabin/enclosure.glb',import.meta.url));
  });
  if(shell.length>128*1024||createHash('sha256').update(shell).digest('hex')!==cabinShellDigest)
    throw Error('Moia Trek cabin shell differs from its selected edition');
  return new Map([...entries,[cabinShellFile,{type:'model/gltf-binary',bytes:shell}]]);
}

const glbJson=bytes=>JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());

// Ship-local anchors (position and yaw in degrees) of the walk-in frame.
function frameAnchors(json){
  return Object.fromEntries(json.nodes.filter(node=>node.name?.startsWith('anchor_')).map(node=>{
    const [,qy,,qw]=node.rotation??[0,0,0,1];
    return [node.name.slice(7),{at:(node.translation??[0,0,0]).map(round),yaw:round(2*Math.atan2(qy,qw)*180/Math.PI)}];
  }));
}

// Ship-local boxes from the frame's own accessor bounds: the hull footprint
// (exterior LOD0 and ramp), the hall (its floor collider up to the vault) and
// the mouth opening between the jamb colliders at the hatch plane.
function frameBounds(json,hatch){
  const box=()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]});
  const grow=(into,from)=>{for(let k=0;k<3;k++){into.min[k]=Math.min(into.min[k],from.min[k]);into.max[k]=Math.max(into.max[k],from.max[k]);}};
  const meshBox=(mesh,offset)=>{const b=box();for(const primitive of json.meshes[mesh].primitives){
    const accessor=json.accessors[primitive.attributes.POSITION];
    grow(b,{min:accessor.min.map((v,k)=>v+offset[k]),max:accessor.max.map((v,k)=>v+offset[k])});}return b;};
  const named=new Map(),hull=box();
  const walk=(index,offset,role)=>{
    const node=json.nodes[index],t=node.translation??[0,0,0],at=offset.map((v,k)=>v+t[k]);
    const r=node.extras?.role&&node.extras?.lod===0?node.extras.role:role;
    if(node.mesh!==undefined){const b=meshBox(node.mesh,at);named.set(node.name,b);if(r==='exterior')grow(hull,b);}
    for(const child of node.children??[])walk(child,at,r);
  };
  for(const scene of json.scenes)for(const index of scene.nodes)walk(index,[0,0,0],null);
  const ramp=named.get('collider_ramp'),floor=named.get('collider_floor');
  const left=named.get('collider_jamb_l'),right=named.get('collider_jamb_r');
  if(!ramp||!floor||!left||!right)throw Error('Moia Trek walk-in frame lacks its floor, ramp or mouth');
  grow(hull,ramp);
  const out=b=>({min:b.min.map(round),max:b.max.map(round)});
  return {hull:out(hull),hall:out({min:floor.min,max:[floor.max[0],hull.max[1],floor.max[2]]}),
    mouth:{x:[round(left.max[0]),round(right.min[0])],y:[round(Math.min(left.min[1],right.min[1])),round(Math.max(left.max[1],right.max[1]))],z:hatch[2]}};
}

// Displays face the hall: flip an anchor's heading when its +Z points away
// from the hall centre.
function facingHall({at:[x,,z],yaw}){
  const radians=yaw*Math.PI/180;
  return Math.sin(radians)*-x+Math.cos(radians)*-z<0?(yaw+180)%360:yaw;
}

export async function createMoiaShip({selection,toroidal,occupied,route,directory,palaceRetired=false,ownerRef=null}){
  if(!selection)return null;
  const {actorRef,parcel}=selection;
  const plot=TOROIDAL_HOUSE_PLOTS.find(value=>value.id===parcel);
  if(Object.keys(selection).sort().join(',')!=='actorRef,parcel'||!/^human:[A-Za-z0-9:_-]{1,130}$/.test(actorRef)||
    !toroidal||!plot||parcel==='parcel-west-1'&&!palaceRetired||occupied(parcel))
    throw Error('Select a free parcel and the existing Moia Trek visitor');
  if(ownerRef!==null&&!/^dm:being:v1:[A-Za-z0-9_-]{43}$/.test(ownerRef))throw Error('Select the owning daimon by its being reference');
  const assets=await readAssets(directory);
  const kit=JSON.parse(assets.get('kit.json').bytes);
  const profile=JSON.parse(assets.get('placement.json').bytes);
  const frame=assets.get(WALK_IN.file).bytes;
  const crewIds=new Set(['pilot','appendage',...shipPlacements(kit,profile,'cabina').map(part=>part.asset)]);
  const [walkIn,crew,footprint]=await Promise.all([splitWalkIn(frame),crewPart(assets.get('ship.glb').bytes,crewIds),frameFootprint(frame)]);
  for(const [name,bytes] of Object.entries(walkIn))assets.set(name,{type:'model/gltf-binary',bytes});
  assets.set(WALK_IN_PARTS.crew,{type:'model/gltf-binary',bytes:crew});
  const json=glbJson(frame),anchors=frameAnchors(json);
  for(const name of ['ground','hatch','threshold','ramp_foot','command','command_surface','map','door_cabin_l','door_cabin_r',
    ...[0,1,2,3,4,5].flatMap(index=>['station_'+index,'surface_'+index])])
    if(!anchors[name])throw Error('Moia Trek walk-in frame lacks anchor_'+name);
  const bounds={...frameBounds(json,anchors.hatch.at),footprint};
  const path=route('api/space/moia-trek/'+revision+'/');
  const groundY=anchors.ground.at[1];
  const origin=toroidalParcelPoint({x:plot.x,y:groundY,z:plot.z});
  const outside=(coords,yaw)=>toroidalParcelPoint(point([plot.x+coords[0],coords[1],plot.z+coords[2]],yaw));
  const observes=actor=>actor?.rights?.includes('observe')===true&&!occupied(parcel);
  // The selected human and the owning daimon (the receiving world socket's
  // being) are the ship's audience: they see the whole Bridge.
  const allows=actor=>observes(actor)&&(actor.id===actorRef&&actor.kind!=='daimon'||
    ownerRef!==null&&actor.kind==='daimon'&&actor.id===ownerRef&&actor.ref===ownerRef);
  const stations=[0,1,2,3,4,5].map(index=>{
    const surface=anchors['surface_'+index];
    return outside([surface.at[0],surface.at[1]+.3,surface.at[2]],facingHall(anchors['station_'+index]));
  });
  const commandSurface=anchors.command_surface.at;
  const pilot={position:[anchors.command.at[0],round(anchors.command.at[1]+PILOT.lift),anchors.command.at[2]],yawRad:Math.PI,scale:PILOT.scale};
  // Each cabin door stands on its partition; its anchor is the threshold
  // inside the hall. A return from the cabin lands there, facing the hall:
  // on the ring the exterior resolves that heading from lookAt.
  const doors=['door_cabin_l','door_cabin_r'].map(name=>{
    const {at:[x,y,z]}=anchors[name],inward=x<0?90:270;
    return {door:outside([x+Math.sign(x)*.55,y+1.6,z],inward),
      landing:{...outside([x-Math.sign(x)*.85,y,z],inward),lookAt:outside([0,y,z])}};
  });
  const [rampX,,rampZ]=anchors.ramp_foot.at;
  const hatch=outside(anchors.hatch.at,0);
  const cabinPortal=profile.portals.find(edge=>edge.destination==='cabina');
  const cabinBounds=(()=>{
    const floor=kit.fixtures[profile.scenes.cabina.fixture].placements.filter(part=>part.asset==='floor_linear');
    return [0,2].map(axis=>{
      const values=floor.map(part=>part.position[axis]);
      return [Math.min(...values)-1.2,Math.max(...values)+1.2];
    });
  })();
  // Leave room behind the player for the orbit and ahead for the workstation.
  const [cabinX,cabinY,cabinZ]=profile.scenes.cabina.entryFeet;
  const cabinArrival=point([cabinX,cabinY,cabinZ+1.15],0);
  const descriptor=(room,actor)=>{
    if(room!=='outside')return allows(actor)?{path,edition:'v10',scene:'cabina',bounds:cabinBounds,
      enclosure:cabinShellFile,resume:{...cabinArrival,doorway:true}}:null;
    if(!observes(actor))return null;
    const shell={path,edition:'v10',scene:'exterior',origin,part:WALK_IN_PARTS.shell,bounds};
    if(!allows(actor))return shell;
    return {...shell,bridge:{part:WALK_IN_PARTS.bridge,crew:WALK_IN_PARTS.crew,pilot,map:anchors.map.at},
      stations,command:outside([commandSurface[0],commandSurface[1]+.32,commandSurface[2]-.1],180),
      pilotTarget:outside(pilot.position,180),doors:doors.map(({door})=>door)};
  };
  return {
    house,rooms:[],allows,observes,origin,cabin,cabinShellFile,
    cabinKeyLight:{position:[-1.55,3.12,-.7],target:[0,.72,.31],color:'#ffe6c8',intensity:29},
    // Teleport and direct arrival land at the ramp foot, facing the mouth.
    arrival:{...outside([rampX,groundY,rampZ-4],0),lookAt:hatch},
    markup:new Map([[cabin,`<m-group id="${cabin}">${cabinCollision(cabinBounds)}</m-group>`]]),
    asset(version,file,actor){
      if(version!==revision||!observes(actor))return null;
      if(PUBLIC_FILES.has(file)||PRIVATE_FILES.has(file)&&allows(actor))return assets.get(file)??null;
      return null;
    },
    descriptor,
    doorLanding:door=>doors[door]?.landing??null,
    topicExit:point(cabinPortal.return.plane,180),
    topicArrival:cabinArrival,
  };
}

function obstacle(x,y,z,width,height,depth){
  return `<m-cube x="${x}" y="${y}" z="${z}" width="${width}" height="${height}" depth="${depth}" opacity="0" cast-shadows="false"></m-cube>`;
}

function cabinCollision([[west,east],[south,north]]){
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
