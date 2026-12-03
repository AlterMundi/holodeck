import {BoxGeometry,CanvasTexture,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Raycaster,SRGBColorSpace,Vector2} from 'three';
import {residencePlacement} from './toroidal-residence.mjs';
import {residenceBridgeDistance,RESIDENCE_BRIDGE} from './residence-portals.mjs';
import {TOROIDAL_RESIDENCE} from './toroidal-terrain.mjs';
import {bindSpatialHudPointer,createSpatialHud,spatialHudCatalog} from 'proyeccion/spatial-hud';

const surface='orchestration-bridge';
const pageSize=6;
const workLabels={idle:'Sin actividad',queued:'En cola',working:'En curso',unknown:'Estado sin confirmar'};

function station(document,x,y,z,width){
  const object=new Group(),canvas=document.createElement('canvas');
  canvas.width=720;canvas.height=250;
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
  const display=new Mesh(new BoxGeometry(width,.46,.045),new MeshBasicMaterial({map:texture}));
  object.position.set(x,y,z);
  object.add(display);
  return {object,targets:[display],update({label,disabled}){
    const ink=canvas.getContext('2d');
    const [title,...summary]=label.split('\n');
    ink.fillStyle=disabled?'#152b34':'#0e303a';ink.fillRect(0,0,720,250);
    ink.strokeStyle='#78adb0';ink.lineWidth=4;ink.strokeRect(10,10,700,230);
    ink.fillStyle='#e9fbf5';ink.font='bold 37px system-ui';
    ink.fillText(title,32,64,650);
    ink.fillStyle='#a9d6d5';ink.font='30px system-ui';
    for(const [index,line] of summary.entries())ink.fillText(line,32,120+index*45,650);
    texture.needsUpdate=true;
  },dispose(){display.geometry.dispose();display.material.dispose();texture.dispose();}};
}

export class OrchestrationBridge{
  constructor({document,scene,camera,canvas,readRooms,readProject,enter,conversation,report}){
    Object.assign(this,{document,scene,camera,canvas,readRooms,readProject,enter,conversation,report});
    this.pointer=new Vector2();
    this.ray=new Raycaster();
  }

  update(space,interactive,position){
    const hall=space?.id==='outside';
    const distance=hall&&position?residenceBridgeDistance(position):Infinity;
    const key=space?.orchestrationBridge&&(!hall||distance<16)?space.actorRef:null;
    if(key!==this.key){
      this.clear();
      this.key=key;
      if(key)this.mount(hall);
    }
    const withinReach=key&&position&&(hall?distance<RESIDENCE_BRIDGE.reach:Math.hypot(position.x,position.z)<4.3);
    this.interactive=Boolean(interactive&&withinReach);
    if(this.access)this.access.inert=!this.interactive;
  }

  mount(hall){
    this.life=new AbortController();
    this.access=this.document.createElement('div');
    this.document.body.append(this.access);
    this.rig=new Group();
    this.rig.name='orchestration-bridge';
    if(hall){
      const {origin,quaternion}=residencePlacement();
      const {x,z,yaw}=RESIDENCE_BRIDGE;
      this.rig.position.set(x,TOROIDAL_RESIDENCE.floor+.03,z).applyQuaternion(quaternion).add(origin);
      this.rig.quaternion.copy(quaternion);
      this.rig.rotateY(yaw*Math.PI/180);
    }
    // The Residencia supplies the hall's orientation desk with its furniture.
    this.plinth=hall?null:new Mesh(new BoxGeometry(4.7,.19,.66),
      new MeshStandardMaterial({color:0x1a3038,metalness:.45,roughness:.55}));
    if(this.plinth){
      this.plinth.position.set(0,.13,-.65);
      this.rig.add(this.plinth);
    }
    this.scene.add(this.rig);
    this.hud=createSpatialHud({parent:this.rig,document:this.document,accessibilityRoot:this.access,
      createButtonModel:({componentId})=>this.model(componentId),
      send:({action})=>{if(action)void this.activate(action);}});
    this.release=bindSpatialHudPointer({element:this.canvas,hud:this.hud,rayForPointer:event=>{
      if(!this.interactive)return;
      const rect=this.canvas.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      this.pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
      this.ray.setFromCamera(this.pointer,this.camera);
      return {ray:this.ray.ray};
    }});
    this.hud.receive({version:'1.0',createSurface:{surfaceId:surface,catalogId:spatialHudCatalog.id}});
    this.pages=[undefined];
    this.cards=[];
    this.offset=0;
    void this.load();
  }

  model(id){
    const match=/^project(\d)$/.exec(id);
    const index=match?Number(match[1]):null;
    const place=index!==null?[(index%3-1)*1.53,1.75-Math.floor(index/3)*.52,-.65,1.43]:
      id==='general'?[0,.70,-.65,1.70]:[id==='back'?-1.45:1.45,.70,-.65,.94];
    return station(this.document,...place);
  }

  async load(){
    const {signal}=this.life;
    this.pending=true;
    this.cards=[];
    this.next=null;
    this.offset=0;
    this.paint('Cargando proyectos…');
    try{
      const {rooms,next}=await this.readRooms({after:this.pages.at(-1)});
      if(signal.aborted)return;
      const topics=rooms.filter(room=>!room.general);
      const cards=[];
      for(let i=0;i<topics.length;i+=4){
        const items=await Promise.all(topics.slice(i,i+4).map(async topic=>{
          try{
            const {repositories,work}=await this.readProject(topic.room,signal);
            if(!repositories.length)return null;
            const projects=new Map();
            for(const {project,label} of repositories){
              const group=projects.get(project);
              if(group)group.count++;
              else projects.set(project,{project,label,count:1});
            }
            return [...projects.values()].map(({project,label,count})=>({
              room:topic.room,project,title:projects.size===1?topic.title:label,
              summary:[projects.size===1?(workLabels[work?.execution]??workLabels.unknown):'Sala: '+(workLabels[work?.execution]??workLabels.unknown).toLowerCase(),
                work?.question?'Pregunta pendiente':work?.result?'Resultado disponible':
                  count===1?'1 repositorio vinculado':count+' repositorios vinculados'],
            }));
          }catch{return undefined;}
        }));
        if(signal.aborted)return;
        cards.push(...items);
      }
      this.cards=cards.flatMap(item=>item??[]);
      this.next=next;
      this.paint(this.cards.length?'Seleccioná un proyecto':
        cards.includes(undefined)?'Hay proyectos que no pude consultar':'Sin proyectos vinculados en esta página');
    }catch{
      if(!signal.aborted)this.paint('No pude consultar los proyectos');
    }finally{if(!signal.aborted)this.pending=false;}
  }

  paint(status='Seleccioná un proyecto'){
    const visible=this.cards.slice(this.offset,this.offset+pageSize);
    this.visible=visible;
    const actions=[
      {id:'general',label:'Conversación general\n'+status},
      ...(this.offset||this.pages.length>1?[{id:'back',label:'Anterior'}]:[]),
      ...(this.offset+pageSize<this.cards.length||this.next?[{id:'next',label:'Siguiente'}]:[]),
      ...visible.map((card,index)=>({id:'project'+index,label:[card.title,...card.summary].join('\n')})),
    ];
    const revision=this.revision=(this.revision??0)+1;
    this.hud.receive({version:'1.0',updateComponents:{surfaceId:surface,
      components:[{id:'root',component:'HudPanel',label:'Bridge de orquestación',children:actions.map(a=>a.id)},
        ...actions.map(({id,label})=>({id,component:'HudButton',label,
          action:{event:{name:id,context:{revision}}}}))]}});
    this.hud.update();
  }

  async activate({name,context,surfaceId}){
    if(!this.interactive||surfaceId!==surface||context?.revision!==this.revision)return;
    if(name==='general'){this.conversation();return;}
    if(this.pending)return;
    if(name==='next'&&this.offset+pageSize<this.cards.length){this.offset+=pageSize;this.paint();return;}
    if(name==='back'&&this.offset){this.offset-=pageSize;this.paint();return;}
    if(name==='next'&&this.next){this.pages.push(this.next);await this.load();return;}
    if(name==='back'&&this.pages.length>1){this.pages.pop();await this.load();return;}
    const index=/^project(\d)$/.exec(name)?.[1];
    const selected=this.visible[index];
    if(!selected)return;
    this.pending=true;
    const life=this.life;
    try{await this.enter(selected.room);}
    catch(error){if(!life.signal.aborted)this.report(error.message);}
    finally{if(!life.signal.aborted)this.pending=false;}
  }

  clear(){
    if(!this.life)return;
    this.life.abort();
    this.release();
    this.hud.dispose();
    this.plinth?.geometry.dispose();
    this.plinth?.material.dispose();
    this.rig.removeFromParent();
    this.access.remove();
    this.life=null;
    this.pending=false;
    this.interactive=false;
    this.key=null;
  }
}
