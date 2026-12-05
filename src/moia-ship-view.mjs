import {BoxGeometry,Mesh,MeshBasicMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {disposeModel} from './gallery-models.mjs';
import {shipPartFor,shipPlacements,shipRoom} from './moia-ship-layout.mjs';

// Distances from the ship origin on the exterior ground.
const VISIBLE_M=140, FAR_LOD_M=75, INTERIOR_PREFETCH_M=60;
// Approximate hull volume between the fins and the hatch, shown only while the
// hull part is still arriving so the place is never empty.
const PROXY={width:12.4,height:4.4,depth:19.6};

async function getAsset(base,name,signal){
  const response=await fetch(new URL(name,base),{signal,redirect:'error',priority:'high'});
  if(!response.ok)throw Error('Moia Trek artwork unavailable');
  return name.endsWith('.glb')?response.arrayBuffer():response.json();
}

const mark=name=>globalThis.performance?.mark?.('holodeck:moia:'+name);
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
    const outside=selected.scene==='exterior';
    const origin=selected.origin;
    const distance=outside&&position?Math.hypot(position.x-origin.x,position.y-origin.y,position.z-origin.z):0;
    const file=shipPartFor(selected.scene);
    // The hull is small and kept by the asset cache, so request it as soon as
    // the ship is selected. Furniture follows when the visitor approaches.
    this.request(selected.path,file);
    if(outside&&position&&distance<INTERIOR_PREFETCH_M)this.request(selected.path,shipPartFor('ante'));
    if(outside&&(!position||distance>VISIBLE_M)){
      this.clearRoom();
      this.hideProxy();
      return;
    }
    const model=this.parts.get(file)?.model;
    if(!model||!this.catalog){
      if(outside&&!this.failed)this.showProxy(origin);
      return;
    }
    this.hideProxy();
    const lod=outside&&distance>FAR_LOD_M?1:0;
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
      const asset=Promise.all([this.loadCatalog(base,signal),getAsset(base,file,signal)]).then(([,bytes])=>{
        signal.throwIfAborted();
        mark('received:'+file);
        return bytes;
      });
      const textures=this.ktx??=this.prepareTextures(base,controller.signal);
      const [bytes,textureLoader]=await Promise.race([Promise.all([asset,textures]),cancelled]);
      signal.throwIfAborted();
      const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(textureLoader);
      const decoded=loader.parseAsync(bytes,'').then(({scene:model})=>{
        if(signal.aborted){disposeModel(model);signal.throwIfAborted();}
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
    return !selected||selected.scene==='exterior'||this.roomName===selected.scene||this.failed;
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
    if(!this.room)return;
    if(this.rampCollision){
      this.colliders.removeCollider(this.rampCollision);
      this.rampCollision.geometry.dispose();
      this.rampCollision=null;
    }
    for(const batch of this.room.children)if(batch.isInstancedMesh)batch.dispose();
    this.room.removeFromParent();
    this.room=null;
    this.roomName=null;
  }

  dispose(){
    this.controller?.abort();
    this.controller=null;
    this.clearRoom();
    this.hideProxy();
    for(const {model} of this.parts.values())if(model)disposeModel(model);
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
