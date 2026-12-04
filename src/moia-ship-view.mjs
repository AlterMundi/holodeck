import {Mesh,Matrix4} from 'three';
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
    this.obstacles=[];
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
    if(outside&&lod===0)this.addHullCollision();
  }

  addHullCollision(){
    this.room.updateMatrixWorld(true);
    const matrix=new Matrix4();
    for(const batch of [...this.room.children]){
      const mesh=new Mesh(batch.geometry,batch.material);
      batch.getMatrixAt(0,matrix);
      mesh.matrixAutoUpdate=false;
      mesh.matrix.multiplyMatrices(batch.matrix,matrix);
      mesh.visible=false;
      this.room.add(mesh);
      mesh.updateWorldMatrix(true,false);
      this.colliders.addCollider(mesh);
      this.obstacles.push(mesh);
    }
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
    for(const mesh of this.obstacles)this.colliders.removeCollider(mesh);
    this.obstacles.length=0;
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
