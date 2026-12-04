import {BoxGeometry,Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {disposeModel} from './gallery-models.mjs';
import {shipPlacements,shipRoom} from './moia-ship-layout.mjs';

async function getAsset(base,name,signal){
  const response=await fetch(new URL(name,base),{signal,redirect:'error',priority:'high'});
  if(!response.ok)throw Error('Moia Trek artwork unavailable');
  return name.endsWith('.glb')?response.arrayBuffer():response.json();
}

export class MoiaShipView {
  constructor({scene,renderer,colliders,base,onError}){
    Object.assign(this,{scene,renderer,colliders,base,onError});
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
    if(outside&&(!position||distance>140)){
      this.clearRoom();
      return;
    }
    if(!this.library&&!this.loading&&!this.failed){
      void this.load(selected.path);
      return;
    }
    if(!this.library)return;
    const lod=outside&&distance>75?1:0;
    if(selected.scene===this.roomName&&lod===this.lod)return;
    this.clearRoom();
    const {kit,profile,model}=this.library;
    this.room=shipRoom(model,shipPlacements(kit,profile,selected.scene),lod);
    this.room.name='Moia Trek: '+selected.scene;
    this.roomName=selected.scene;
    this.lod=lod;
    if(outside)this.room.position.set(origin.x,origin.y,origin.z);
    this.scene.add(this.room);
    if(outside&&lod===0)this.addRampCollision(profile);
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

  async load(path){
    const controller=this.loading=new AbortController();
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(45000)]);
    const base=new URL(path,this.base);
    let ktx,onAbort;
    try{
      const [kit,profile,bytes]=await Promise.all(['kit.json','placement.json','ship.glb'].map(
        name=>getAsset(base,name,signal)));
      signal.throwIfAborted();
      ktx=new KTX2Loader().setTranscoderPath(base.href).setWorkerLimit(2).detectSupport(this.renderer);
      const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx);
      const cancelled=new Promise((_,reject)=>{
        onAbort=()=>reject(signal.reason);
        signal.addEventListener('abort',onAbort,{once:true});
      });
      const decoded=loader.parseAsync(bytes,'').then(({scene:model})=>{
        if(signal.aborted){disposeModel(model);signal.throwIfAborted();}
        return model;
      });
      const model=await Promise.race([decoded,cancelled]);
      this.library={kit,profile,model};
    }catch{
      if(!controller.signal.aborted){
        this.failed=true;
        this.onError();
      }
    }finally{
      if(onAbort)signal.removeEventListener('abort',onAbort);
      ktx?.dispose();
      if(this.loading===controller)this.loading=null;
    }
  }

  ready(selected){
    return !selected||selected.scene==='exterior'||this.roomName===selected.scene||this.failed;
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
    this.loading?.abort();
    this.loading=null;
    this.clearRoom();
    if(this.library)disposeModel(this.library.model);
    this.library=null;
    this.failed=false;
  }
}
