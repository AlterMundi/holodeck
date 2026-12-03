import {saiEkoExterior,saiEkoLayout} from './sai-eko-house.mjs';
import {Box3,BoxGeometry,Group,Mesh,MeshStandardMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeModel} from './gallery-models.mjs';
import {houseLoadingMesh} from './low-poly-loading.mjs';
import {fetchExact} from './toroidal-residence.mjs';

const viewDistance=900;
const empty=[];

function starterShell(layout,facadeColor){
  const shell=new Group();
  if(layout===saiEkoLayout){
    const materials=new Map();
    for(const {color:original,size,position,rotation,collide} of saiEkoExterior){
      const color=original==='#632a3d'&&facadeColor?facadeColor:original;
      if(!materials.has(color))materials.set(color,new MeshStandardMaterial({color}));
      const mesh=new Mesh(new BoxGeometry(...size),materials.get(color));
      mesh.position.set(...position);
      mesh.rotation.z=rotation*Math.PI/180;
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.userData.decorative=!collide;
      shell.add(mesh);
    }
    return shell;
  }
  const material={wall:new MeshStandardMaterial({color:0xb1b79c}),
    roof:new MeshStandardMaterial({color:0x365858}),step:new MeshStandardMaterial({color:0x726c5c})};
  const box=(kind,size,position)=>{
    const mesh=new Mesh(new BoxGeometry(...size),material[kind]);
    mesh.position.set(...position);
    mesh.castShadow=mesh.receiveShadow=true;
    shell.add(mesh);
  };
  box('step',[10,.25,11],[0,.04,.22]);
  box('wall',[9.5,3.2,.25],[0,1.6,-4.65]);
  for(const side of [-1,1]){
    box('wall',[.25,3.2,9.3],[side*4.65,1.6,0]);
    box('wall',[3.8,3.2,.25],[side*2.85,1.6,4.65]);
  }
  box('wall',[1.9,.9,.25],[0,2.75,4.65]);
  box('roof',[10.25,.3,10.15],[0,3.25,0]);
  return shell;
}

class HouseExterior {
  constructor(scene,base,colliders,description,loader){
    Object.assign(this,{base,colliders,description,loader});
    const {origin,yaw,title}=description;
    this.root=new Group();
    this.root.name=title;
    this.root.position.set(origin.x,origin.y,origin.z);
    this.root.rotation.y=yaw*Math.PI/180;
    this.root.visible=false;
    this.placeholder=description.starter?starterShell(description.layout,description.facadeColor):houseLoadingMesh(description.facade);
    this.root.add(this.placeholder);
    this.models=new Map();
    this.pending=new Map();
    this.retryAt=new Map();
    scene.add(this.root);
  }

  async load(kind){
    if(this.models.has(kind)||this.pending.has(kind)||(this.retryAt.get(kind)??0)>performance.now())return;
    const controller=new AbortController();
    this.pending.set(kind,controller);
    try{
      const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]);
      const bytes=await fetchExact(this.base,this.description.assets[kind],signal);
      const {scene}=await this.loader.parseAsync(bytes,'');
      const bounds=new Box3().setFromObject(scene);
      if(controller.signal.aborted||bounds.isEmpty()||bounds.min.x < -36.05||bounds.max.x > 36.05||
        bounds.min.z < -36.05||bounds.max.z > 36.05){
        disposeModel(scene);
        throw Error('Exterior model does not fit its parcel');
      }
      scene.name='Owner exterior '+kind;
      scene.visible=false;
      scene.traverse(node=>{
        if(node.isMesh&&kind==='near'){node.castShadow=true;node.receiveShadow=true;}
      });
      this.root.add(scene);
      this.root.updateWorldMatrix(true,true);
      this.models.set(kind,scene);
      if(kind==='collision')this.collision=scene.getObjectByProperty('isMesh',true);
    }catch{
      this.retryAt.set(kind,performance.now()+8000);
    }finally{
      this.pending.delete(kind);
    }
  }

  update(position){
    const distance=this.root.position.distanceTo(position);
    const {nearUntilMetres,distanceFromMetres}=this.description;
    const near=this.models.get('near'),distant=this.models.get('distance');
    this.root.visible=distance<viewDistance;
    if(this.description.starter){
      const close=distance<30;
      if(close!==Boolean(this.colliding)){
        this.root.updateWorldMatrix(true,true);
        for(const mesh of this.placeholder.children){
          if(mesh.userData.decorative)continue;
          if(close)this.colliders.addCollider(mesh);
          else this.colliders.removeCollider(mesh);
        }
        this.colliding=close;
      }
      return;
    }
    if(this.root.visible){
      if(distance<distanceFromMetres){
        void this.load('near');
        void this.load('collision');
      }
      if(!near||distance>=nearUntilMetres)void this.load('distance');
    }
    if(distance<nearUntilMetres)this.showNear=true;
    else if(distance>=distanceFromMetres)this.showNear=false;
    if(near)near.visible=this.showNear||!distant;
    if(distant)distant.visible=!near?.visible;
    this.placeholder.visible=!near&&!distant;
    const collision=this.root.visible&&this.collision&&distance<distanceFromMetres;
    if(Boolean(collision)!==Boolean(this.colliding)){
      if(collision)this.colliders.addCollider(this.collision);
      else this.colliders.removeCollider(this.collision);
      this.colliding=Boolean(collision);
    }
  }

  dispose(){
    for(const operation of this.pending.values())operation.abort();
    if(this.colliding){
      if(this.description.starter)for(const mesh of this.placeholder.children){
        if(!mesh.userData.decorative)this.colliders.removeCollider(mesh);
      }
      else this.colliders.removeCollider(this.collision);
    }
    this.root.removeFromParent();
    disposeModel(this.root);
  }
}

export function bindToroidalHouseExteriors(scene,base,colliders){
  const loader=new GLTFLoader(),houses=new Map();
  let selected;
  return {
    update(position,descriptions=empty){
      if(selected!==descriptions){
        selected=descriptions;
        for(const [id,house] of houses)
          if(!descriptions.some(description=>description.house===id&&description.revision===house.description.revision)){
            house.dispose();
            houses.delete(id);
          }
        for(const description of descriptions)
          if(!houses.has(description.house))houses.set(description.house,new HouseExterior(scene,base,colliders,description,loader));
      }
      if(position)for(const house of houses.values())house.update(position);
    },
    dispose(){for(const house of houses.values())house.dispose();houses.clear();selected=null;},
  };
}
