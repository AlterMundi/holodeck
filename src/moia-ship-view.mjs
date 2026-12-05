import {BoxGeometry,Mesh,MeshBasicMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {disposeModel} from './gallery-models.mjs';
import {shipPartFor,shipPlacements,shipRoom} from './moia-ship-layout.mjs';

// Distances from the ship origin on the exterior ground.
const VISIBLE_M=140, FAR_LOD_M=75, INTERIOR_PREFETCH_M=60;
const WALKTHROUGH_FILE='walkthrough.glb';
const isExterior=scene=>scene==='exterior'||scene==='walkthrough';
// Approximate hull volume between the fins and the hatch, shown only while the
// hull part is still arriving so the place is never empty.
const PROXY={width:12.4,height:4.4,depth:19.6};

async function getAsset(base,name,signal){
  const response=await fetch(new URL(name,base),{signal,redirect:'error',priority:'high'});
  if(!response.ok)throw Error('Moia Trek artwork unavailable');
  return name.endsWith('.glb')?response.arrayBuffer():response.json();
}

const mark=name=>globalThis.performance?.mark?.('holodeck:moia:'+name);
function disposePart(model){
  model.traverse(node=>{if(node.isInstancedMesh)node.dispose();});
  disposeModel(model);
}

function bindBridgeLighting(model){
  const originals=new Map(), bridgeMaterials=new Map();
  const tune=source=>{
    if(!source.isMeshStandardMaterial)return source;
    if(bridgeMaterials.has(source))return bridgeMaterials.get(source);
    const material=source.clone();
    // Local to the Bridge. The hull and landscape still receive the outdoor
    // light and the authored emissive accents remain at their glTF levels.
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        reflectedLight.directDiffuse *= vec3(0.42,0.34,0.25);
        reflectedLight.directSpecular *= 0.32;
        reflectedLight.indirectDiffuse *= vec3(0.60,0.43,0.28);
        reflectedLight.indirectSpecular *= vec3(0.30,0.20,0.12);`);
    };
    material.customProgramCacheKey=()=> 'moia-bridge-amber';
    bridgeMaterials.set(source,material);
    return material;
  };
  model.traverse(group=>{
    if(group.userData.role!=='bridge')return;
    group.traverse(mesh=>{
      if(!mesh.isMesh||originals.has(mesh))return;
      originals.set(mesh,mesh.material);
      mesh.material=Array.isArray(mesh.material)?mesh.material.map(tune):tune(mesh.material);
    });
  });
  return ()=>{
    for(const [mesh,material] of originals)mesh.material=material;
    for(const material of bridgeMaterials.values())material.dispose();
  };
}

export class MoiaShipView {
  constructor({scene,renderer,colliders,base,onError}){
    Object.assign(this,{scene,renderer,colliders,base,onError});
    this.parts=new Map();
  }

  update(selected,position){
    if(this.path!==selected?.path){
      this.dispose();
      this.path=selected?.path;
    }
    if(!selected)return;
    const walkthrough=selected.scene==='walkthrough';
    const outside=isExterior(selected.scene);
    const origin=selected.origin;
    const distance=outside&&position?Math.hypot(position.x-origin.x,position.y-origin.y,position.z-origin.z):0;
    const file=walkthrough?WALKTHROUGH_FILE:shipPartFor(selected.scene);
    // The hull is small and kept by the asset cache, so request it as soon as
    // the ship is selected. Furniture follows when the visitor approaches.
    this.request(selected.path,file);
    if(outside&&!walkthrough&&position&&distance<INTERIOR_PREFETCH_M)this.request(selected.path,shipPartFor('ante'));
    if(outside&&(!position||distance>VISIBLE_M)){
      this.clearRoom();
      this.hideProxy();
      return;
    }
    const model=this.parts.get(file)?.model;
    if(!model||(!walkthrough&&!this.catalog)){
      if(outside&&!this.failed)this.showProxy(origin);
      return;
    }
    this.hideProxy();
    const lod=outside&&distance>FAR_LOD_M?1:0;
    if(walkthrough){this.showWalkthrough(model,origin,lod);return;}
    if(selected.scene===this.roomName&&lod===this.lod)return;
    this.clearRoom();
    const {kit,profile}=this.catalog;
    this.room=shipRoom(model,shipPlacements(kit,profile,selected.scene),lod);
    this.room.name='Moia Trek: '+selected.scene;
    this.roomName=selected.scene;
    this.lod=lod;
    if(outside)this.room.position.set(origin.x,origin.y,origin.z);
    this.scene.add(this.room);
    if(outside&&lod===0)this.addRampCollision(profile);
    mark('shown:'+selected.scene);
    this.unrendered=selected.scene+':'+lod;
  }

  showWalkthrough(model,origin,lod){
    if(this.room!==model){
      this.clearRoom();
      const part=this.parts.get(WALKTHROUGH_FILE);
      part.restoreLighting??=bindBridgeLighting(model);
      this.room=model;
      this.roomName='walkthrough';
      this.room.name='Moia Trek: walkthrough';
      this.room.position.set(origin.x,origin.y,origin.z);
      this.scene.add(this.room);
      this.room.updateMatrixWorld(true);
      this.walkthroughColliders=[];
      this.room.traverse(mesh=>{
        if(!mesh.userData.collider||!mesh.isMesh)return;
        mesh.visible=false;
        this.colliders.addCollider(mesh);
        this.walkthroughColliders.push(mesh);
      });
      mark('shown:walkthrough');
    }
    if(this.lod===lod)return;
    this.lod=lod;
    this.unrendered='walkthrough:'+lod;
    this.room.traverse(node=>{
      if(node.userData.role==='exterior'||node.userData.role==='bridge')node.visible=node.userData.lod===lod;
    });
  }

  frameSubmitted(){
    if(!this.unrendered)return;
    // The completed world render can submit this edition and detail level.
    // A browser capture still has to confirm that the ship was in view.
    globalThis.performance?.clearMarks?.('holodeck:moia:frame:'+this.unrendered);
    mark('frame:'+this.unrendered);
    this.unrendered=null;
  }

  addRampCollision(profile){
    const {rampRangeZ:[start,end],rampHalfWidth,sourceApproach}=profile.scenes.exterior.walk;
    const [,,sourceZ]=sourceApproach;
    const hatch=profile.portals.find(portal=>portal.from==='exterior').plane.at;
    const slope=(hatch[1]-sourceApproach[1])/(hatch[2]-sourceZ);
    const middle=(start+end)/2;
    const depth=(end-start)*Math.hypot(1,slope);
    const ramp=new Mesh(new BoxGeometry(rampHalfWidth*2,.08,depth));
    ramp.position.set(0,sourceApproach[1]+(middle-sourceZ)*slope-.04,middle);
    ramp.rotation.x=-Math.atan(slope);
    ramp.visible=false;
    this.room.add(ramp);
    ramp.updateWorldMatrix(true,false);
    this.colliders.addCollider(ramp);
    this.rampCollision=ramp;
  }

  request(path,file){
    if(this.failed||this.parts.has(file))return;
    const entry={};
    this.parts.set(file,entry);
    void this.load(path,file,entry);
  }

  loadCatalog(base,signal){
    this.catalogLoading??=Promise.all(['kit.json','placement.json'].map(name=>getAsset(base,name,signal)))
      .then(([kit,profile])=>{this.catalog={kit,profile};});
    return this.catalogLoading;
  }

  prepareTextures(base,signal){
    // Start Basis alongside the first authorized part. The support query can
    // be expensive after the exterior has submitted several frames.
    return Promise.resolve().then(()=>{
      signal.throwIfAborted();
      const loader=new KTX2Loader().setTranscoderPath(base.href).setWorkerLimit(2);
      return loader.detectSupport(this.renderer).init().then(()=>loader,error=>{
        loader.dispose();
        throw error;
      });
    });
  }

  async load(path,file,entry){
    const controller=this.controller??=new AbortController();
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(45000)]);
    const base=new URL(path,this.base);
    let onAbort;
    mark('requested:'+file);
    try{
      const cancelled=new Promise((_,reject)=>{
        onAbort=()=>reject(signal.reason);
        signal.addEventListener('abort',onAbort,{once:true});
      });
      const asset=Promise.all([file===WALKTHROUGH_FILE?null:this.loadCatalog(base,signal),getAsset(base,file,signal)]).then(([,bytes])=>{
        signal.throwIfAborted();
        mark('received:'+file);
        return bytes;
      });
      const textures=this.ktx??=this.prepareTextures(base,controller.signal);
      const [bytes,textureLoader]=await Promise.race([Promise.all([asset,textures]),cancelled]);
      signal.throwIfAborted();
      const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(textureLoader);
      const decoded=loader.parseAsync(bytes,'').then(({scene:model})=>{
        if(signal.aborted){disposePart(model);signal.throwIfAborted();}
        return model;
      });
      entry.model=await Promise.race([decoded,cancelled]);
      mark('decoded:'+file);
    }catch{
      if(!controller.signal.aborted){
        this.failed=true;
        this.hideProxy();
        this.onError();
      }
    }finally{
      if(onAbort)signal.removeEventListener('abort',onAbort);
    }
  }

  ready(selected){
    return !selected||isExterior(selected.scene)||this.roomName===selected.scene||this.failed;
  }

  showProxy(origin){
    if(this.proxy)return;
    const proxy=this.proxy=new Mesh(new BoxGeometry(PROXY.width,PROXY.height,PROXY.depth),
      new MeshBasicMaterial({color:0xbfe6ea,transparent:true,opacity:.16,depthWrite:false}));
    proxy.name='Moia Trek: llegando';
    proxy.position.set(origin.x,origin.y+PROXY.height/2,origin.z);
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
    this.unrendered=null;
    if(!this.room)return;
    if(this.walkthroughColliders){
      for(const mesh of this.walkthroughColliders)this.colliders.removeCollider(mesh);
      this.walkthroughColliders=null;
    }else{
      for(const batch of this.room.children)if(batch.isInstancedMesh)batch.dispose();
    }
    if(this.rampCollision){
      this.colliders.removeCollider(this.rampCollision);
      this.rampCollision.geometry.dispose();
      this.rampCollision=null;
    }
    this.room.removeFromParent();
    this.room=null;
    this.roomName=null;
    this.lod=null;
  }

  dispose(){
    this.controller?.abort();
    this.controller=null;
    this.clearRoom();
    this.hideProxy();
    for(const {model,restoreLighting} of this.parts.values()){
      restoreLighting?.();
      if(model)disposePart(model);
    }
    this.parts.clear();
    this.catalog=null;
    this.catalogLoading=null;
    const textures=this.ktx;
    this.ktx=null;
    // Three creates its worker URL when initialization settles. Dispose after
    // that step even when navigation abandoned the request or Basis failed.
    void textures?.then(loader=>loader.dispose(),()=>{});
    this.failed=false;
  }
}
