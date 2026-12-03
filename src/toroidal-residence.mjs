// Residencia de la Nobleza IA: CompAII's walkable palace in the toroidal world.
// The visual and collision models are exported from art/residencia-nobleza in
// Blender (metres, glTF Y up, entrance +Z). The palace stands on the planar
// grade in toroidal-terrain.mjs, so the walking solver carries its floors and
// stairs and the collision shell only bounds walls, columns, portal and roof.
import {BoxGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {residenceFrame,TOROIDAL_RESIDENCE} from './toroidal-terrain.mjs';
import {RESIDENCE_BRIDGE} from './residence-portals.mjs';
import {disposeModel} from './gallery-models.mjs';
import {residenceLoadingMesh} from './low-poly-loading.mjs';
import {residenceAssets} from './toroidal-residence-assets.mjs';

export {residenceAssets};

const SHOW_DISTANCE=900, COLLIDE_DISTANCE=95, RELEASE_DISTANCE=110;

export function residencePlacement(){
  const {origin,up,ex,ez}=residenceFrame;
  const basis=new Matrix4().makeBasis(new Vector3(...ex),new Vector3(...up),new Vector3(...ez));
  const quaternion=new Quaternion().setFromRotationMatrix(basis);
  return {origin:new Vector3(...origin),quaternion};
}

export async function fetchExact(base,{path,bytes,sha256},signal){
  const response=await fetch(new URL(path,base),{signal,redirect:'error'});
  if(!response.ok){await response.body?.cancel();throw Error('Residence model unavailable');}
  const buffer=await response.arrayBuffer();
  if(buffer.byteLength!==bytes)throw Error('Residence model size changed');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),
    byte=>byte.toString(16).padStart(2,'0')).join('');
  if(digest!==sha256)throw Error('Residence model changed');
  return buffer;
}

function hallFurniture(){
  const group=new Group();
  group.name='Residence hall furniture';
  group.position.y=TOROIDAL_RESIDENCE.floor+.03;
  const wood=new MeshStandardMaterial({color:0x573c35,roughness:.62});
  const trim=new MeshStandardMaterial({color:0x9b7847,roughness:.48,metalness:.48});
  const add=(name,material,x,y,z,width,height,depth)=>{
    const mesh=new Mesh(new BoxGeometry(width,height,depth),material);
    mesh.name=name;
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  };
  const {x,z}=RESIDENCE_BRIDGE;
  add('Orientation desk',wood,x-.65,.28,z,.57,.56,4.54);
  add('Orientation desk top',trim,x-.65,.59,z,.67,.09,4.70);
  add('Hall bench',wood,2.8,.47,z,.65,.16,2.7);
  add('Hall bench back',wood,3.09,.74,z,.14,.48,2.7);
  for(const end of [-1,1])add('Hall bench foot',trim,2.8,.205,z+end*1.08,.5,.41,.15);
  return group;
}

export class ToroidalResidence {
  constructor(scene,base,colliders,{loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),fetchModel=fetchExact}={}){
    Object.assign(this,{scene,base,colliders,loader,fetchModel});
    const {origin,quaternion}=residencePlacement();
    this.origin=origin;
    this.root=new Group();
    this.root.name='Residencia de la Nobleza IA';
    this.root.position.copy(origin);
    this.root.quaternion.copy(quaternion);
    this.root.visible=false;
    this.placeholder=residenceLoadingMesh();
    this.root.add(this.placeholder);
    scene.add(this.root);
    this.obstruction=null;
    this.colliding=false;
    this.loading=null;
  }

  update(position){
    if(!this.base)return;
    const distance=this.origin.distanceTo(position);
    if(!Number.isFinite(distance))return;
    if(distance<SHOW_DISTANCE&&!this.loaded&&!this.loading)void this.load();
    this.root.visible=distance<SHOW_DISTANCE*1.1;
    if(!this.obstruction||!this.colliders)return;
    if(!this.colliding&&distance<COLLIDE_DISTANCE){
      this.colliders.addCollider(this.obstruction);
      this.colliding=true;
    }else if(this.colliding&&distance>RELEASE_DISTANCE)this.removeCollision();
  }

  async load(){
    const loading=this.loading=new AbortController();
    const signal=AbortSignal.any([loading.signal,AbortSignal.timeout(20000)]);
    try{
      const [visual,collision]=await Promise.all([residenceAssets.visual,residenceAssets.collision]
        .map(asset=>this.fetchModel(this.base,asset,signal).then(buffer=>this.loader.parseAsync(buffer,''))));
      if(this.loading!==loading){disposeModel(visual.scene);disposeModel(collision.scene);return;}
      const shell=collision.scene.getObjectByProperty('isMesh',true);
      if(!shell)throw Error('Residence collision shell missing');
      visual.scene.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
      this.root.add(visual.scene,hallFurniture());
      shell.removeFromParent();
      shell.visible=false;
      shell.name='Residence walls, columns and roof collision';
      this.root.add(shell);
      this.placeholder.visible=false;
      this.root.updateWorldMatrix(true,true);
      disposeModel(collision.scene);
      this.obstruction=shell;
      this.loaded=true;
    }catch{
      // Keep the silhouette visible when the detailed download must retry.
    }finally{
      if(this.loading===loading)this.loading=null;
    }
  }

  removeCollision(){
    if(!this.colliding)return;
    this.colliders.removeCollider(this.obstruction);
    this.colliding=false;
  }

  dispose(){
    this.loading?.abort();
    this.loading=null;
    this.removeCollision();
    this.root.removeFromParent();
    disposeModel(this.root);
    this.loaded=false;
    this.obstruction=null;
  }
}
