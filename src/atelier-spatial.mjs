import {Box3,BoxGeometry,BufferGeometry,CanvasTexture,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,
  MeshStandardMaterial,Raycaster,SphereGeometry,Triangle,Vector2,Vector3} from 'three';
import {bindSpatialHudPointer,createSpatialHud,spatialHudCatalog} from 'proyeccion/spatial-hud';

const surfaceId='atelierWorkbench';
const id=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const revisionPath={'@path':'/revision'};
const button=(name,label)=>({id:name,component:'HudButton',label,disabled:{'@path':'/'+name+'Disabled'},
  action:{event:{name,context:{revision:revisionPath}}}});
const controls=[button('share','Compartir punto'),button('smooth','Alisar')];

function cameraSwitch(document,position){
  const plaque=new Group(), canvas=document.createElement('canvas');
  canvas.width=320;canvas.height=72;
  const ink=canvas.getContext('2d'), texture=new CanvasTexture(canvas);
  const mesh=new Mesh(new BoxGeometry(.46,.104,.025),new MeshBasicMaterial({map:texture}));
  plaque.name='atelier-camera-switch';
  plaque.position.set(position.x+.42,position.y+.27,position.z+.52);
  plaque.add(mesh);
  let previous;
  return {object:plaque,targets:[mesh],update({label}){
    if(previous===label)return;
    previous=label;
    ink.fillStyle='#143536';ink.fillRect(0,0,320,72);
    ink.strokeStyle='#d2b886';ink.lineWidth=3;ink.strokeRect(4,4,312,64);
    ink.fillStyle='#fff5dc';ink.textAlign='center';ink.textBaseline='middle';ink.font='bold 27px sans-serif';
    ink.fillText(label,160,37);
    texture.needsUpdate=true;
  }};
}

function dispose(group){
  group.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
  group.removeFromParent();
}

export async function buildAtelierPiece(revision,turntable,yaw=0){
  const {schema,document,projectId,sha256}=revision??{};
  if(schema!=='sculpt.revision/v1'||!id.test(revision.id)||typeof document!=='string'||
     document.length>20*1024**2||!/^[a-f0-9]{64}$/.test(sha256))throw Error('Invalid Atelier revision');
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(document));
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==sha256)
    throw Error('Atelier revision digest changed');
  const project=JSON.parse(document);
  if(project.schema!=='sculpt.project/v1'||project.units!=='mm'||project.id!==projectId||
     !Array.isArray(project.objects)||project.objects.length>6)throw Error('Invalid Atelier project');
  const group=new Group(), meshes=[];
  group.name='atelier-spatial-piece';
  let triangles=0;
  try{
    for(const shape of project.objects){
      if(shape.visible===false)continue;
      const {positions,indices,position,scale,color}=shape;
      if(!id.test(shape.id)||!Array.isArray(positions)||positions.length<9||positions.length>2250000||positions.length%3||
         !positions.every(n=>Number.isFinite(n)&&Math.abs(n)<=10000)||
         !Array.isArray(indices)||indices.length<3||indices.length%3||!indices.every(n=>Number.isSafeInteger(n)&&n>=0&&n<positions.length/3)||
         (triangles+=indices.length/3)>250000||!Array.isArray(position)||position.length!==3||!position.every(Number.isFinite)||
         !Number.isFinite(scale)||scale<.01||scale>100||!/^#[a-f0-9]{6}$/i.test(color))throw Error('Invalid Atelier mesh');
      const geometry=new BufferGeometry();
      geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const mesh=new Mesh(geometry,new MeshStandardMaterial({color,roughness:.66}));
      mesh.position.fromArray(position);
      mesh.scale.setScalar(scale);
      mesh.userData.atelierObject=shape.id;
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
      meshes.push(mesh);
    }
    if(meshes.length){
      const bounds=new Box3().setFromObject(group,true);
      const size=bounds.getSize(new Vector3()), center=bounds.getCenter(new Vector3());
      const s=Math.min(.36/size.y,.46/Math.max(size.x,size.z));
      if(!Number.isFinite(s)||s<=0)throw Error('Empty Atelier piece bounds');
      group.scale.setScalar(s);
      group.rotation.y=yaw*Math.PI/180;
      const offset=new Vector3(center.x,bounds.min.y,center.z).multiplyScalar(s).applyAxisAngle(new Vector3(0,1,0),group.rotation.y);
      group.position.set(turntable.x,turntable.y,turntable.z).sub(offset);
      group.updateMatrixWorld(true);
    }
    return {group,meshes};
  }catch(error){dispose(group);throw error;}
}

export function atelierSurfaceTarget(hit){
  if(!hit?.face||!Number.isInteger(hit.faceIndex))return null;
  const point=hit.object.worldToLocal(hit.point.clone()), positions=hit.object.geometry.attributes.position;
  const corners=[hit.face.a,hit.face.b,hit.face.c].map(i=>new Vector3().fromBufferAttribute(positions,i));
  const weights=Triangle.getBarycoord(point,...corners,new Vector3());
  if(!weights)return null;
  const values=weights.toArray().map(n=>Math.max(0,n)), total=values.reduce((a,b)=>a+b,0);
  if(!(total>0))return null;
  return {objectId:hit.object.userData.atelierObject,triangleIndex:hit.faceIndex,barycentric:values.map(n=>n/total)};
}

export class AtelierSpatial {
  constructor({document,scene,camera,canvas,endpoint,report}){
    Object.assign(this,{document,scene,camera,canvas,endpoint,report});
    this.pointer=new Vector2();
    this.ray=new Raycaster();
    this.mark=new Mesh(new SphereGeometry(.009,12,8),new MeshBasicMaterial({color:0xf8bc63}));
    this.mark.name='atelier-saved-point';
    this.mark.visible=false;
    scene.add(this.mark);
  }

  update(space,position,canInteract){
    const active=space?.atelierSpatial;
    const key=active?space.id+':'+active.workspace:null;
    if(key!==this.key){
      this.clear();
      this.key=key;
      if(active)this.mount(active);
    }
    this.spatial=active;
    if(!active)return;
    const near=anchor=>position&&Math.hypot(anchor.x-position.x,anchor.z-position.z);
    const piece=Boolean(position&&near(active.turntable)<=space.atelierTableReach);
    const rack=Boolean(position&&near(active.rack.position)<=active.rack.reach);
    const signature=[canInteract&&active.writable&&piece,canInteract&&active.writable&&rack].join(':');
    if(signature!==this.reach){
      this.reach=signature;
      this.canShare=canInteract&&active.writable&&piece;
      this.canSmooth=canInteract&&active.writable&&rack;
      this.model();
    }
    if(this.handCamera&&(!this.canShare||!active.camera))this.handCamera.stop('room-exit');
    if(this.cameraPlaque)this.cameraPlaque.object.quaternion.copy(this.camera.quaternion);
    if(!this.pending&&!this.reading&&!this.stroke&&performance.now()>=(this.nextRead??0))void this.refresh();
  }

  mount(binding){
    this.spatial=binding;
    this.life=new AbortController();
    this.access=this.document.createElement('div');
    this.document.body.append(this.access);
    this.hud=createSpatialHud({parent:this.scene,document:this.document,accessibilityRoot:this.access,
      createButtonModel:({componentId})=>{
        if(componentId==='share'&&this.piece?.meshes.length)
          return {object:this.piece.group,targets:this.piece.meshes};
        if(componentId==='smooth')return {object:this.tool,targets:[this.tool.children[0]]};
        if(componentId==='clay')return {object:this.clayTool,targets:[this.clayTool.children[0]]};
        if(componentId==='camera')return this.cameraPlaque;
      },send:({action})=>{if(action)void this.activate(action);}});
    // The baked rack stays in the room art. The third tool is Alisar.
    this.tool=new Group();
    const {x,y,z}=binding.rack.position;
    this.tool.position.set(x,y+.10,z);
    this.tool.name='atelier-authored-smooth-hit';
    this.tool.add(new Mesh(new BoxGeometry(.062,.22,.075),new MeshBasicMaterial({colorWrite:false,depthWrite:false})));
    if(binding.camera){
      this.cameraPlaque=cameraSwitch(this.document,binding.turntable);
      this.clayTool=new Group();
      this.clayTool.name='atelier-authored-clay-hit';
      this.clayTool.position.set(x-.14,y+.10,z);
      this.clayTool.add(new Mesh(new BoxGeometry(.064,.22,.074),new MeshBasicMaterial({colorWrite:false,depthWrite:false})));
      this.handMarks=new Map([['Left',0xf6a6d4],['Right',0x8edbff]].map(([role,color])=>{
        const marker=new Mesh(new SphereGeometry(.008,12,8),new MeshBasicMaterial({color,depthTest:false}));
        marker.visible=false;
        marker.name='atelier-hand-'+role;
        this.scene.add(marker);
        return [role,marker];
      }));
    }
    this.release=bindSpatialHudPointer({element:this.canvas,hud:this.hud,rayForPointer:event=>this.point(event)});
  }

  point(event){
    if(!this.state||(!this.canShare&&!this.canSmooth))return;
    const rect=this.canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    this.pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    this.ray.setFromCamera(this.pointer,this.camera);
    if(this.cameraPlaque&&this.canShare&&this.ray.intersectObject(this.cameraPlaque.targets[0],false).length)
      return {ray:this.ray.ray};
    if(this.pending||this.stroke)return;
    const clay=this.ray.intersectObjects(this.piece.meshes,false)[0];
    const tool=this.ray.intersectObject(this.tool.children[0],false)[0];
    const clayTool=this.clayTool&&this.ray.intersectObject(this.clayTool.children[0],false)[0];
    if(clayTool&&(!clay||clayTool.distance<clay.distance)&&(!tool||clayTool.distance<tool.distance))
      return this.canSmooth?{ray:this.ray.ray}:undefined;
    this.pointed=this.canShare?atelierSurfaceTarget(clay):null;
    if(tool&&(!clay||tool.distance<clay.distance))return this.canSmooth?{ray:this.ray.ray}:undefined;
    if(this.pointed)return {ray:this.ray.ray};
  }

  send(type,data={}){
    this.hud?.receive({version:'1.0',[type]:{surfaceId,...data}});
  }

  model(){
    if(!this.state)return;
    this.send('updateDataModel',{value:{revision:this.state.revision.id,
      shareDisabled:!this.canShare||this.pending||Boolean(this.stroke),
      smoothDisabled:!this.canSmooth||this.pending||Boolean(this.stroke)||!this.state.selection,
      clayDisabled:!this.canSmooth||this.pending||Boolean(this.stroke),
      cameraDisabled:!this.canShare,
      cameraLabel:this.handCamera?'Apagar cámara':'Encender cámara'}});
    this.hud.update();
  }

  async request(path='',body,signal){
    const url=new URL('api/workspaces/'+this.spatial.workspace+path,this.endpoint);
    const response=await fetch(url,{signal,credentials:'same-origin',cache:'no-store',...(body?{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
    if(!response.ok)throw Error([401,403,404].includes(response.status)?'access':response.status===409?'stale':'unconfirmed');
    return response.json();
  }

  async refresh(expected){
    if(!this.life||this.reading)return;
    const {signal}=this.life;
    this.reading=true;
    this.nextRead=performance.now()+8000;
    try{
      const data=await this.request('',null,AbortSignal.any([signal,AbortSignal.timeout(7000)]));
      if(signal.aborted)return;
      if(data.workspace!==this.spatial.workspace)throw Error('scope');
      if(this.state?.revision.id!==data.revision.id){
        const next=await buildAtelierPiece(data.revision,this.spatial.turntable,this.spatial.rotationY);
        if(signal.aborted){dispose(next.group);return;}
        this.send('deleteSurface');
        if(this.piece)dispose(this.piece.group);
        this.piece=next;
        this.pointed=null;
        const buttons=next.meshes.length?[...controls,...(this.spatial.camera?[
          button('clay','Arcilla'),button('camera',{'@path':'/cameraLabel'})]:[])]:[];
        const components=[{id:'root',component:'HudPanel',chrome:'none',label:'Mesa de Claymon',
          width:1,children:buttons.map(c=>c.id)},...buttons];
        this.send('createSurface',{catalogId:spatialHudCatalog.id});
        this.send('updateComponents',{components});
      }
      this.state=data;
      this.model();
      this.savedPoint();
      return !expected||data.revision.id===expected;
    }catch(error){
      if(!signal.aborted&&error.message==='access')this.clear();
      else if(!signal.aborted)this.report('No pude leer la revisión de Claymon.');
    }finally{if(!signal.aborted)this.reading=false;}
  }

  savedPoint(){
    const target=this.state?.selection?.target;
    const mesh=this.piece?.meshes.find(o=>o.userData.atelierObject===target?.objectId);
    this.mark.visible=Boolean(mesh);
    if(!mesh)return;
    const corners=mesh.geometry.index, positions=mesh.geometry.attributes.position;
    this.mark.position.set(0,0,0);
    for(let i=0;i<3;i++)this.mark.position.addScaledVector(
      new Vector3().fromBufferAttribute(positions,corners.getX(target.triangleIndex*3+i)),target.barycentric[i]);
    mesh.localToWorld(this.mark.position);
    this.scene.worldToLocal(this.mark.position);
  }

  async activate(action){
    if(!this.state||action.surfaceId!==surfaceId||
       action.context?.revision!==this.state.revision.id)return;
    if(action.name==='camera'&&this.canShare&&this.spatial.camera){await this.toggleCamera();return;}
    if(this.pending||this.reading||this.stroke)return;
    if(action.name==='clay'&&this.canSmooth&&this.spatial.camera){
      this.brush={kind:'clay',radiusMm:5,strength:.45,symmetry:true,invert:false};
      this.report('Arcilla seleccionada. Cerrá la pinza sobre Claymon para empezar.');
      return;
    }
    const name=action.name, expectedRevision=this.state.revision.id;
    const selection=name==='share'&&this.canShare?this.pointed:
      name==='smooth'&&this.canSmooth?this.state.selection?.target:null;
    if(!selection)return;
    const {signal}=this.life;
    this.pending=true;
    this.model();
    try{
      const input=name==='share'?{expectedRevision,selection}:
        {type:'smooth',expectedRevision,selection,operationId:crypto.randomUUID(),radiusMm:5,strength:.4};
      const receipt=await this.request(name==='share'?'/selection':'/smooth',input,
        AbortSignal.any([signal,AbortSignal.timeout(8000)]));
      if(signal.aborted)return;
      if(receipt.workspace!==this.spatial.workspace||!id.test(receipt.revisionId)||
         (name==='share'?receipt.revisionId!==expectedRevision:receipt.operationId!==input.operationId))throw Error('receipt');
      if(!await this.refresh(receipt.revisionId))throw Error('readback');
      if(!signal.aborted)this.report(name==='share'?'Punto compartido.':'Suavizado confirmado.');
    }catch(error){
      if(!signal.aborted){
        if(error.message==='access')this.clear();
        else{
          await this.refresh();
          if(!signal.aborted)this.report('No pude confirmar el cambio. Elegí el punto en la revisión guardada.');
        }
      }
    }finally{
      if(!signal.aborted){this.pending=false;this.model();}
    }
  }

  async toggleCamera(){
    if(this.handCamera){this.handCamera.stop();return;}
    if(this.cameraLoading)return;
    const {signal}=this.life;
    this.cameraLoading=true;
    const prefix=new URL('camera/',this.endpoint);
    try{
      const {createSceneHandCamera}=await import(new URL('input.mjs',prefix).href);
      if(signal.aborted||!this.canShare)return;
      this.handCamera=createSceneHandCamera({workerUrl:new URL('hands-worker.js',prefix),signal,
        deliver:(hand,input)=>this.handInput(hand,input),status:event=>{
          if(event.state==='off'){
            this.handCamera=null;this.cancelStroke();
            for(const marker of this.handMarks?.values()??[])marker.visible=false;
          }
          if(signal.aborted)return;
          this.model();
          if(event.state==='ready')this.report('Cámara encendida. Elegí Arcilla en el portaherramientas.');
          if(event.state==='off'&&event.reason==='permission-denied')this.report('El navegador no autorizó la cámara.');
          else if(event.state==='off'&&event.reason!=='room-exit')this.report('Cámara apagada.');
        }});
      this.model();
      await this.handCamera.start();
    }catch{if(!signal.aborted)this.report('No pude abrir el seguimiento de manos.');}
    finally{if(!signal.aborted)this.cameraLoading=false;}
  }

  handInput(hand,{phase,action,x,y}){
    const marker=this.handMarks?.get(hand);
    if(marker)marker.visible=false;
    const stroke=this.stroke;
    if(phase==='cancel'){
      if(stroke?.contacts.delete(hand)&&!stroke.contacts.size)this.cancelStroke();
      return;
    }
    if(action!=='primary'||!this.brush||!this.canShare||this.pending||this.reading||!this.piece)return;
    if(phase==='end'){
      if(stroke?.contacts.delete(hand)&&!stroke.contacts.size){
        this.stroke=null;
        void this.commitStroke(stroke);
      }
      return;
    }
    this.pointer.set(x*2-1,1-y*2);
    this.ray.setFromCamera(this.pointer,this.camera);
    const contact=this.ray.intersectObjects(this.piece.meshes,false)[0];
    if(contact&&marker){
      marker.position.copy(contact.point);
      this.scene.worldToLocal(marker.position);
      marker.visible=true;
    }
    if(phase!=='start'&&(phase!=='move'||!stroke?.contacts.has(hand)))return;
    const hit=atelierSurfaceTarget(contact);
    if(!hit){if(stroke?.contacts.has(hand))this.cancelStroke();return;}
    const active=stroke??(this.stroke={revision:this.state.revision.id,brush:this.brush,samples:[],contacts:new Map()});
    if(active.samples.length&&active.samples[0].objectId!==hit.objectId){this.cancelStroke();return;}
    const last=active.contacts.get(hand);
    if(!last||Math.hypot(x-last.x,y-last.y)>=.012){
      active.contacts.set(hand,{x,y});
      if(active.samples.length<16)active.samples.push(hit);
    }
    if(!stroke)this.model();
  }

  cancelStroke(){
    if(!this.stroke)return;
    this.stroke=null;
    this.model();
  }

  async commitStroke(stroke){
    if(stroke.revision!==this.state.revision.id||!stroke.samples.length){this.model();return;}
    const {signal}=this.life;
    this.pending=true;
    this.model();
    const operationId=crypto.randomUUID();
    try{
      const receipt=await this.request('/stroke',{type:'stroke',expectedRevision:stroke.revision,operationId,
        brush:stroke.brush,samples:stroke.samples},AbortSignal.any([signal,AbortSignal.timeout(8000)]));
      if(signal.aborted)return;
      if(receipt.workspace!==this.spatial.workspace||receipt.operationId!==operationId||!id.test(receipt.revisionId)||
         !await this.refresh(receipt.revisionId))throw Error('readback');
      if(!signal.aborted)this.report(receipt.changedVertices?'Trazo guardado en Atelier.':'Trazo sin cambios.');
    }catch(error){
      if(!signal.aborted&&error.message==='access')this.clear();
      else if(!signal.aborted){await this.refresh();if(!signal.aborted)this.report('No pude confirmar el trazo.');}
    }finally{if(!signal.aborted){this.pending=false;this.model();}}
  }

  label(){
    if(!this.canShare||!this.state)return null;
    if(this.state.selection&&this.canSmooth){
      const {x,y,z}=this.spatial.rack.position;
      return {anchor:{x,y:y+.17,z},label:'Alisar'};
    }
    return {anchor:{...this.spatial.turntable,y:this.spatial.turntable.y+.34},label:'Compartir punto'};
  }

  clear(){
    this.life?.abort();
    this.handCamera?.stop('room-exit');
    this.handCamera=null;
    this.stroke=this.brush=null;
    this.cameraLoading=false;
    this.release?.();
    this.hud?.dispose();
    this.access?.remove();
    if(this.piece)dispose(this.piece.group);
    if(this.tool)dispose(this.tool);
    if(this.clayTool)dispose(this.clayTool);
    if(this.cameraPlaque)dispose(this.cameraPlaque.object);
    for(const marker of this.handMarks?.values()??[])dispose(marker);
    this.handMarks=null;
    this.cameraPlaque=this.clayTool=null;
    this.hud=this.life=this.piece=this.tool=this.state=this.pointed=null;
    this.nextRead=0;
    this.reading=this.pending=false;
    this.mark.visible=false;
    this.reach=null;
  }

  dispose(){this.clear();dispose(this.mark);}
}
