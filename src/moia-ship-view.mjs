import {BoxGeometry,CanvasTexture,CircleGeometry,Group,InstancedMesh,MathUtils,Matrix4,Mesh,MeshBasicMaterial,SRGBColorSpace,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {disposeModel} from './gallery-models.mjs';
import {pilotPlacements,shipPartFor,shipPlacements,shipRoom} from './moia-ship-layout.mjs';
import {HullPortalCull} from './moia-portal-cull.mjs';
import {paintToroidalRelief,toroidalMapChart} from './toroidal-minimap.mjs';
import {terrainCoordinates} from './toroidal-terrain.mjs';

// Distances from the ship origin on the exterior ground.
const HULL_PREFETCH_M=200, VISIBLE_M=140, FAR_LOD_M=75, INTERIOR_PREFETCH_M=60;
const FETCH_MS=45000, DECODE_MS=45000;

async function getAsset(base,name,signal){
  const response=await fetch(new URL(name,base),{signal,redirect:'error',priority:'high'});
  if(!response.ok)throw Error('Moia Trek artwork unavailable');
  return name.endsWith('.glb')?response.arrayBuffer():response.json();
}

const mark=name=>globalThis.performance?.mark?.('holodeck:moia:'+name);
const hidden=new MeshBasicMaterial({visible:false});
const rampTrim=node=>/^exterior_trim\.?lod[01]$/.test(node?.name??'');

// Approximate bounce from the amber vault after the stock environment
// contribution and before ambient-occlusion modulation.
const bridgeBounceFragment=`
  if(holodeckBridgeNight>0.0){
    vec3 bridgeUp=viewMatrix[1].xyz;
    vec3 bridgeDirection=reflect(-geometryViewDir,geometryNormal);
    float bridgeDiffuse=dot(geometryNormal,bridgeUp)*.5+.5;
    float bridgeSpecular=dot(mix(bridgeDirection,geometryNormal,material.roughness),bridgeUp)*.5+.5;
    vec3 bridgeAmber=vec3(.155,.105,.056)*holodeckBridgeNight;
    reflectedLight.indirectDiffuse+=material.diffuseContribution*bridgeAmber*bridgeDiffuse;
    reflectedLight.indirectSpecular+=material.specularColorBlended*bridgeAmber*bridgeSpecular;
  }
`;

// The selected frame paints the ramp slats into the trim material. Carry
// the amber practicals down the walking face without painting the rails,
// lower lip or hull, which share that same material in both LODs.
// Both trim nodes have identity transforms in the frame and the view
// translates the shell without rotating it. The ramp plane is in ship metres.
const rampBounceFragment=`
  if(holodeckMoiaNight>0.0){
    float along=(moiaRampPoint.z+14.4)/8.02;
    float floorHeight=.02+1.65*along;
    float onDeck=1.0-smoothstep(.012,.038,abs(moiaRampPoint.y-floorHeight));
    float upFacing=smoothstep(.88,.97,dot(nonPerturbedNormal,viewMatrix[1].xyz));
    float width=1.0-smoothstep(1.02,1.50,abs(moiaRampPoint.x));
    float spill=smoothstep(0.0,.22,along)*(1.0-smoothstep(1.001,1.009,along));
    float gradient=clamp(along*(2.75-1.75*along),0.0,1.0);
    vec3 amber=vec3(.58,.330,.146)*holodeckMoiaNight*onDeck*upFacing*width*spill*gradient;
    reflectedLight.indirectDiffuse+=material.diffuseContribution*amber;
    vec3 intoMouth=mat3(viewMatrix)*vec3(0.0,.60,.80);
    vec3 bounceRay=reflect(-geometryViewDir,geometryNormal);
    float broadReflection=mix(clamp(dot(bounceRay,intoMouth),0.0,1.0),.5,material.roughness);
    // The ridge catches the practicals in a broad highlight. Fade the
    // transverse rhythm before it becomes thinner than a screen pixel.
    float course=(moiaRampPoint.z+14.4)/.52;
    float footprint=fwidth(course);
    float ridge=abs(fract(course+.1)-.5);
    float tread=(1.0-smoothstep(.12,.27+footprint,ridge))*(1.0-smoothstep(.13,.42,footprint));
    reflectedLight.indirectSpecular+=material.specularColorBlended*amber*broadReflection*(1.0+.48*tread);
  }
`;

// The Bridge's map: the terrain relief around the ship on the map table.
function bridgeMap(origin,[x,y,z]){
  const size=96,canvas=globalThis.document?.createElement('canvas');
  const context=canvas?.getContext('2d');
  if(!context)return null;
  canvas.width=canvas.height=size;
  const image=context.createImageData(size,size);
  paintToroidalRelief(toroidalMapChart(terrainCoordinates([origin.x,origin.y,origin.z])),image.data);
  context.putImageData(image,0,0);
  context.fillStyle='#ffe9b0';context.beginPath();context.arc(size/2,size/2,2.5,0,2*Math.PI);context.fill();
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
  texture.flipY=false;
  const map=new Mesh(new CircleGeometry(1.08,48),new MeshBasicMaterial({map:texture,transparent:true,opacity:.92}));
  map.name='Moia Trek: mapa';
  // On the parcel the chart's +u runs along +Z and +v toward -X; the image's
  // first row is +v. Seen from above the disc keeps the chart's orientation.
  map.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0,0,1),new Vector3(1,0,0),new Vector3(0,1,0)));
  map.position.set(x,y+.012,z);
  map.dispose=()=>{map.geometry.dispose();map.material.dispose();texture.dispose();};
  return map;
}

export class MoiaShipView {
  constructor({scene,renderer,colliders,base,onError}){
    Object.assign(this,{scene,renderer,colliders,base,onError});
    this.parts=new Map();
    this.night={value:0};
  }

  update(selected,position,arrival,daylight=1){
    this.night.value=1-MathUtils.smoothstep(daylight,.05,.60);
    if(this.path!==selected?.path){
      this.dispose();
      this.path=selected?.path;
    }
    if(!selected)return;
    if(selected.scene==='exterior'){
      this.clearRoom();
      this.updateWalkIn(selected,position,arrival);
      return;
    }
    this.hideWalkIn();
    // A topic cabin entered from the Bridge: the 1.1 cabin fittings.
    const file=shipPartFor(selected.scene,selected.edition);
    this.request(selected.path,file,true);
    if(selected.enclosure)this.request(selected.path,selected.enclosure);
    const model=this.parts.get(file)?.model;
    const enclosure=this.parts.get(selected.enclosure)?.model;
    if(selected.enclosure&&!enclosure&&!this.failed)return;
    if(!model||!this.catalog||selected.scene===this.roomName)return;
    this.clearRoom();
    const {kit,profile}=this.catalog;
    this.room=shipRoom(model,shipPlacements(kit,profile,selected.scene),0);
    if(enclosure){
      enclosure.name='Moia Trek: revestimiento de cabina';
      this.room.add(enclosure);
      // Keep the stock colour and trim. The shared kit's polished response
      // washes out the deck and bench when seen toward the far bulkhead.
      for(const mesh of this.room.children){
        if(!mesh.isInstancedMesh||!['floor_linear','work_table'].includes(mesh.name)||
          mesh.material.name!=='Moia Surface')continue;
        if(!this.cabinSurface){
          this.cabinSurface=mesh.material.clone();
          Object.assign(this.cabinSurface,{roughnessMap:null,metalnessMap:null,roughness:.73,metalness:.16});
        }
        mesh.material=this.cabinSurface;
      }
    }
    this.room.name='Moia Trek: '+selected.scene;
    this.roomName=selected.scene;
    this.scene.add(this.room);
    mark('shown:'+selected.scene);
  }

  // The v10 hull, its mouth and hall stand in the exterior, walked into with
  // ordinary locomotion. The Bridge fittings join only for the ship's audience.
  updateWalkIn(selected,position,arrival){
    const origin=selected.origin;
    const viewer=position??arrival;
    const distance=viewer?Math.hypot(viewer.x-origin.x,viewer.y-origin.y,viewer.z-origin.z):Infinity;
    // A confirmed arrival can prefetch the hull. Only the live pose can show
    // it, install its collision or prefetch the Bridge.
    if(distance<=HULL_PREFETCH_M)this.request(selected.path,selected.part);
    if(!position||distance>VISIBLE_M){
      this.hideWalkIn();
      this.hideProxy();
      this.removeBlocker();
      return;
    }
    const bridge=selected.bridge;
    if(bridge&&distance<INTERIOR_PREFETCH_M){
      this.request(selected.path,bridge.part);
      this.request(selected.path,bridge.crew,true);
    }
    const shell=this.parts.get(selected.part)?.model;
    if(!shell){
      this.addBlocker(selected);
      if(!this.failed)this.showProxy(selected);
      return;
    }
    this.hideProxy();
    this.showShell(selected,shell);
    this.removeBlocker();
    if(bridge)this.showBridge(selected);
    else this.hideBridge();
    this.setLod(distance>FAR_LOD_M?1:0);
  }

  // GLTFLoader yields plain meshes and EXT_mesh_gpu_instancing batches that
  // compile separate variants of the same material: turn every plain visible
  // mesh into a one-instance batch and share one material per name. Only the
  // shell and the legs cast shadows; colliders are registered, never drawn.
  prepare(model,materials){
    const plain=[],colliders=[];
    model.traverse(part=>{
      if(!part.isMesh)return;
      if(part.name.startsWith('collider_')){
        part.material=hidden;part.castShadow=part.receiveShadow=false;colliders.push(part);
        return;
      }
      const same=materials.get(part.material.name);
      if(same&&(part.material.userData.moiaSharedMaterial||same.vertexColors===part.material.vertexColors&&same.flatShading===part.material.flatShading)){
        if(part.material!==same)part.material.dispose();
        part.material=same;
      }else if(!same)materials.set(part.material.name,part.material);
      if(!part.isInstancedMesh)plain.push(part);
    });
    for(const part of plain){
      const batch=new InstancedMesh(part.geometry,part.material,1);
      batch.setMatrixAt(0,new Matrix4());
      batch.name=part.name;
      batch.position.copy(part.position);batch.quaternion.copy(part.quaternion);batch.scale.copy(part.scale);
      batch.userData=part.userData;
      part.parent.add(batch);
      part.removeFromParent();
      batch.computeBoundingSphere();
    }
    const caster=part=>{for(let node=part;node&&node!==model;node=node.parent)if(/^(exterior_shell|legs)/.test(node.name))return true;return false;};
    model.traverse(part=>{
      if(part.isMesh&&!part.name.startsWith('collider_')){part.castShadow=caster(part);part.receiveShadow=true;}
    });
    return colliders;
  }

  showShell(selected,shell){
    if(this.ship?.shell===shell)return;
    this.hideWalkIn();
    const group=new Group();
    group.name='Moia Trek';
    group.position.set(selected.origin.x,selected.origin.y,selected.origin.z);
    this.materials??=new Map();
    if(!shell.userData.moiaPrepared){
      shell.userData.moiaColliders=this.prepare(shell,this.materials);
      this.finishRamp(shell);
      shell.userData.moiaPrepared=true;
    }
    shell.name='Moia Trek: casco y hall';
    group.add(shell);
    this.scene.add(group);
    group.updateMatrixWorld(true);
    for(const part of shell.userData.moiaColliders)this.colliders.addCollider(part);
    this.ship={group,shell,colliders:[...shell.userData.moiaColliders],lod:null};
    const {bounds,origin}=selected;
    if(bounds?.hall&&bounds?.mouth){
      let root=this.scene;while(root.parent)root=root.parent;
      this.ship.portal=new HullPortalCull({room:group,origin,bounds});
      this.ship.portal.attach(root);
    }
    mark('shown:exterior');
  }

  showBridge(selected){
    const ship=this.ship,bridge=selected.bridge;
    const model=this.parts.get(bridge.part)?.model;
    if(model&&ship.bridge!==model){
      if(!model.userData.moiaPrepared){
        model.userData.moiaColliders=this.prepare(model,this.materials);
        this.finishBridge(model);
        model.userData.moiaPrepared=true;
      }
      model.name='Moia Trek: Bridge';
      ship.group.add(model);
      model.updateMatrixWorld(true);
      for(const part of model.userData.moiaColliders){this.colliders.addCollider(part);ship.colliders.push(part);}
      ship.bridge=model;
      ship.lod=null;
      ship.map=bridgeMap(selected.origin,bridge.map);
      if(ship.map)ship.group.add(ship.map);
      mark('shown:bridge');
    }
    // The Pilot: CompAII's Command embodiment from the 1.1 kit, above the dais.
    const crew=this.parts.get(bridge.crew)?.model;
    if(crew&&this.catalog&&!ship.pilot){
      ship.pilot=shipRoom(crew,pilotPlacements(this.catalog.kit,bridge.pilot),0);
      ship.pilot.name='Moia Trek: Piloto';
      ship.group.add(ship.pilot);
      mark('shown:pilot');
    }
  }

  finishBridge(model){
    const finishes=new Map();
    model.traverse(part=>{
      const material=part.material;
      if(!part.isMesh||!material?.isMeshStandardMaterial||material.name!=='Moia Surface')return;
      if(!finishes.has(material)){
        const finish=material.clone();
        finish.customProgramCacheKey=()=>'holodeck-moia-bridge-bounce';
        finish.onBeforeCompile=shader=>{
          shader.uniforms.holodeckBridgeNight=this.night;
          shader.fragmentShader=shader.fragmentShader
            .replace('#include <common>','#include <common>\n uniform float holodeckBridgeNight;')
            .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+bridgeBounceFragment);
        };
        finishes.set(material,finish);
      }
      part.material=finishes.get(material);
    });
  }

  finishRamp(shell){
    const finishes=new Map();
    shell.traverse(part=>{
      const material=part.material;
      if(!part.isMesh||!material?.isMeshStandardMaterial||material.name!=='Moia Surface')return;
      if(!rampTrim(part)&&!rampTrim(part.parent))return;
      if(!finishes.has(material)){
        const finish=material.clone();
        finish.customProgramCacheKey=()=>'holodeck-moia-ramp-bounce';
        finish.onBeforeCompile=shader=>{
          shader.uniforms.holodeckMoiaNight=this.night;
          shader.vertexShader=shader.vertexShader
            .replace('#include <common>','#include <common>\n varying vec3 moiaRampPoint;')
            .replace('#include <begin_vertex>','#include <begin_vertex>\n moiaRampPoint=position;');
          shader.fragmentShader=shader.fragmentShader
            .replace('#include <common>','#include <common>\n uniform float holodeckMoiaNight; varying vec3 moiaRampPoint;')
            .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+rampBounceFragment);
        };
        finishes.set(material,finish);
      }
      part.material=finishes.get(material);
    });
  }

  hideBridge(){
    const ship=this.ship;
    if(!ship?.bridge&&!ship?.pilot)return;
    if(ship.bridge){
      for(const part of ship.bridge.userData.moiaColliders??[])this.colliders.removeCollider(part);
      ship.colliders=ship.colliders.filter(part=>!ship.bridge.userData.moiaColliders?.includes(part));
      ship.bridge.removeFromParent();
      ship.bridge=null;
    }
    ship.map?.removeFromParent();ship.map?.dispose();ship.map=null;
    if(ship.pilot){
      for(const batch of ship.pilot.children)if(batch.isInstancedMesh)batch.dispose();
      ship.pilot.removeFromParent();ship.pilot=null;
    }
  }

  bridgeReady(){
    return Boolean(this.ship?.bridge);
  }

  setLod(lod){
    if(this.ship.lod===lod)return;
    this.ship.lod=lod;
    // GLTFLoader strips '.' from node names, so select LOD groups by their extras.
    for(const model of [this.ship.shell,this.ship.bridge])model?.traverse(group=>{
      const {role,lod:level}=group.userData;
      if((role==='exterior'||role==='bridge')&&Number.isInteger(level))group.visible=level===lod;
    });
  }

  hideWalkIn(){
    const ship=this.ship;
    if(!ship)return;
    this.hideBridge();
    for(const part of ship.colliders)this.colliders.removeCollider(part);
    ship.portal?.detach();
    ship.shell.removeFromParent();
    ship.group.removeFromParent();
    this.ship=null;
  }

  // Until the hull's colliders are registered, a plain box over the hull
  // footprint keeps visitors from walking under the hall floor.
  addBlocker({origin,bounds}){
    if(this.blocker||!bounds?.hull)return;
    const {min,max}=bounds.hull;
    const box=this.blocker=new Mesh(new BoxGeometry(max[0]-min[0],3,max[2]-min[2]),hidden);
    box.name='Moia Trek: contorno hasta cargar';
    box.position.set(origin.x+(min[0]+max[0])/2,origin.y+1.5,origin.z+(min[2]+max[2])/2);
    this.scene.add(box);
    box.updateWorldMatrix(true,false);
    this.colliders.addCollider(box);
  }

  removeBlocker(){
    if(!this.blocker)return;
    this.colliders.removeCollider(this.blocker);
    this.blocker.removeFromParent();
    this.blocker.geometry.dispose();
    this.blocker=null;
  }

  request(path,file,catalog=false){
    if(this.failed||this.parts.has(file))return;
    const entry={};
    this.parts.set(file,entry);
    void this.load(path,file,entry,catalog);
  }

  loadCatalog(base,signal){
    this.catalogLoading??=Promise.all(['kit.json','placement.json'].map(name=>getAsset(base,name,signal)))
      .then(([kit,profile])=>{this.catalog={kit,profile};});
    return this.catalogLoading;
  }

  // The network wait and the decode each get their own budget: on a busy main
  // thread the decode can start long after the bytes arrived. One retry
  // follows a failure before the visitor is told the ship is unavailable.
  async load(path,file,entry,catalog){
    const controller=this.controller??=new AbortController();
    const base=new URL(path,this.base);
    mark('requested:'+file);
    for(let attempt=0;attempt<2;attempt++){
      let decodeSignal,onAbort;
      try{
        const fetchSignal=AbortSignal.any([controller.signal,AbortSignal.timeout(FETCH_MS)]);
        const [,bytes]=await Promise.all([catalog?this.loadCatalog(base,fetchSignal):null,getAsset(base,file,fetchSignal)]);
        fetchSignal.throwIfAborted();
        mark('received:'+file);
        decodeSignal=AbortSignal.any([controller.signal,AbortSignal.timeout(DECODE_MS)]);
        // One transcoder serves every part; its worker and WebAssembly stay warm.
        this.ktx??=new KTX2Loader().setTranscoderPath(base.href).setWorkerLimit(2).detectSupport(this.renderer);
        const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(this.ktx);
        const signal=decodeSignal;
        const cancelled=new Promise((_,reject)=>{
          onAbort=()=>reject(signal.reason);
          signal.addEventListener('abort',onAbort,{once:true});
        });
        const decoded=loader.parseAsync(bytes,'').then(({scene:model})=>{
          if(signal.aborted){disposeModel(model);signal.throwIfAborted();}
          return model;
        });
        entry.model=await Promise.race([decoded,cancelled]);
        mark('decoded:'+file);
        return;
      }catch{
        if(controller.signal.aborted)return;
        if(attempt===0){
          mark('retry:'+file);
          this.catalogLoading=null;
          await new Promise(resolve=>setTimeout(resolve,2000));
          if(controller.signal.aborted)return;
          continue;
        }
        this.failed=true;
        this.hideProxy();
        this.removeBlocker();
        this.onError();
      }finally{
        if(onAbort)decodeSignal.removeEventListener('abort',onAbort);
      }
    }
  }

  ready(selected){
    return !selected||selected.scene==='exterior'||this.roomName===selected.scene||this.failed;
  }

  // A translucent volume marks the hull while its part is still arriving.
  showProxy({origin,bounds}){
    if(this.proxy||!bounds?.hull)return;
    const {min,max}=bounds.hull;
    const proxy=this.proxy=new Mesh(new BoxGeometry(max[0]-min[0],max[1]-min[1],max[2]-min[2]),
      new MeshBasicMaterial({color:0xbfe6ea,transparent:true,opacity:.16,depthWrite:false}));
    proxy.name='Moia Trek: llegando';
    proxy.position.set(origin.x+(min[0]+max[0])/2,origin.y+(min[1]+max[1])/2,origin.z+(min[2]+max[2])/2);
    this.scene.add(proxy);
  }

  hideProxy(){
    if(!this.proxy)return;
    this.proxy.removeFromParent();
    this.proxy.geometry.dispose();
    this.proxy.material.dispose();
    this.proxy=null;
  }

  clearRoom(){
    if(!this.room)return;
    for(const batch of this.room.children)if(batch.isInstancedMesh)batch.dispose();
    this.room.removeFromParent();
    this.cabinSurface?.dispose();
    this.cabinSurface=null;
    this.room=null;
    this.roomName=null;
  }

  dispose(){
    this.controller?.abort();
    this.controller=null;
    this.hideWalkIn();
    this.removeBlocker();
    this.clearRoom();
    this.hideProxy();
    for(const {model} of this.parts.values())if(model)disposeModel(model);
    this.parts.clear();
    this.materials=null;
    this.catalog=null;
    this.catalogLoading=null;
    this.ktx?.dispose();
    this.ktx=null;
    this.failed=false;
  }
}
