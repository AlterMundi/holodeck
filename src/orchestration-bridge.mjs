import {saiEkoTopicDoors} from './sai-eko-house.mjs';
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
    const walkthrough=hall&&space.moiaShip?.scene==='walkthrough'?space.moiaShip:null;
    const distance=hall&&position?(walkthrough?Math.hypot(position.x-walkthrough.origin.x,position.z-walkthrough.origin.z):
      residenceBridgeDistance(position)):Infinity;
    const lobby=space?.topicLobby===true;
    const key=(lobby||space?.orchestrationBridge&&(!hall||distance<16))?`${space.actorRef}:${space.id}`:null;
    if(key!==this.key){
      this.clear();
      this.key=key;
      if(key)this.mount(hall,lobby,space.pairedHall===true,space.moiaShip?.stations,walkthrough);
    }
    const withinReach=key&&position&&(hall?distance<(walkthrough?9:RESIDENCE_BRIDGE.reach):(this.designedHall||this.shipStations)?true:Math.hypot(position.x,position.z)<4.3);
    this.interactive=Boolean(interactive&&withinReach);
    if(this.access)this.access.inert=!this.interactive;
  }

  mount(hall,lobby,designedHall,shipStations,walkthrough){
    this.shipStations=shipStations;
    this.shipDoors=walkthrough?.doors;
    this.pageSize=this.shipDoors?.length??pageSize;
    this.lobby=lobby||Boolean(walkthrough);
    this.designedHall=designedHall;
    this.life=new AbortController();
    this.access=this.document.createElement('div');
    this.document.body.append(this.access);
    this.rig=new Group();
    this.rig.name='orchestration-bridge';
    if(walkthrough){
      const {x,y,z}=walkthrough.origin;
      this.rig.position.set(x,y,z);
    }else if(hall){
      const {origin,quaternion}=residencePlacement();
      const {x,z,yaw}=RESIDENCE_BRIDGE;
      this.rig.position.set(x,TOROIDAL_RESIDENCE.floor+.03,z).applyQuaternion(quaternion).add(origin);
      this.rig.quaternion.copy(quaternion);
      this.rig.rotateY(yaw*Math.PI/180);
    }
    // The Residencia supplies the hall's orientation desk with its furniture.
    this.plinth=hall||lobby||shipStations?null:new Mesh(new BoxGeometry(4.7,.19,.66),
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
    if(this.shipDoors){
      const screen=/^station(\d)$/.exec(id);
      const selected=screen?this.shipStations?.[Number(screen[1])]:this.shipDoors[index];
      if(selected){
        const display=station(this.document,selected.x,selected.y,selected.z,screen?1.04:1.18);
        display.object.rotation.y=selected.yaw*Math.PI/180;
        return display;
      }
      const display=station(this.document,id==='general'?0:id==='back'?-1.35:1.35,1.9,-1.8,id==='general'?1.72:1.1);
      display.object.rotation.y=Math.PI;
      return display;
    }
    if(this.lobby&&index!==null){
      const slot=this.designedHall?saiEkoTopicDoors[index]:null;
      const x=slot?.x??(index<3?(index-1)*2.5:index===4?5.6:-5.6);
      const z=slot?.z??(index<3?-5.65:index===5?1.7:-2.65);
      const door=station(this.document,x,this.designedHall?2.14:1.92,z,1.56);
      if(slot)door.object.rotation.y=slot.yaw*Math.PI/180;
      else if(index>=3)door.object.rotation.y=index===4?-Math.PI/2:Math.PI/2;
      const frame=new BoxGeometry(1.65,2.05,.09);
      const material=new MeshStandardMaterial({color:index<3?0x315b60:0x25494e,metalness:.28,roughness:.65});
      const leaf=new Mesh(frame,material);
      leaf.position.set(0,-.88,-.07);
      door.object.add(leaf);
      door.targets.push(leaf);
      const dispose=door.dispose;
      door.dispose=()=>{dispose();frame.dispose();material.dispose();};
      return door;
    }
    if(this.shipStations){
      if(index!==null){
        const {x,y,z,yaw}=this.shipStations[index];
        const display=station(this.document,x,y,z,1.18);
        display.object.rotation.y=yaw*Math.PI/180;
        return display;
      }
      const position=id==='general'?[0,2.02,6.33,2.4]:[id==='back'?-1.5:1.5,1.55,6.28,1.2];
      const display=station(this.document,...position);
      display.object.rotation.y=Math.PI;
      return display;
    }
    if(this.designedHall){
      const x=id==='general'?0:id==='back'?-1.55:1.55;
      return station(this.document,x,1.4,-6.58,id==='general'?1.9:1.0);
    }
    const place=index!==null?[(index%3-1)*1.53,1.75-Math.floor(index/3)*.52,-.65,1.43]:
      id==='general'?[0,.70,-.65,1.70]:[id==='back'?-1.45:1.45,.70,-.65,.94];
    return station(this.document,...place);
  }

  async load(){
    const {signal}=this.life;
    this.pending=true;
    this.cards=[];
    this.stationCards=[];
    this.next=null;
    this.offset=0;
    this.paint(this.shipDoors?'Cargando topics…':'Cargando proyectos…');
    try{
      const {rooms,next}=await this.readRooms({after:this.pages.at(-1)});
      if(signal.aborted)return;
      const topics=rooms.filter(room=>!room.general);
      if(this.lobby){
        this.cards=topics.map(({room,title})=>({room,title,summary:[]}));
        this.next=next;
        const status=this.cards.length?'Elegí una puerta':'Sin topics en esta página';
        if(this.shipDoors)void this.refreshStations(status);
        else this.paint(status);
        return;
      }
      const cards=[];
      for(let i=0;i<topics.length;i+=4){
        const items=await Promise.all(topics.slice(i,i+4).map(async topic=>{
          try{
            return await this.readCards(topic,signal);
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
      if(!signal.aborted)this.paint(this.shipDoors?'No pude consultar tus topics':'No pude consultar los proyectos');
    }finally{if(!signal.aborted)this.pending=false;}
  }

  async readCards(topic,signal){
    const {repositories,work}=await this.readProject(topic.room,signal);
    const status=workLabels[work?.execution]??workLabels.unknown;
    if(!repositories.length)return this.shipStations&&!this.shipDoors?[{room:topic.room,title:topic.title,summary:[status]}]:[];
    const projects=new Map();
    for(const {project,label} of repositories){
      const group=projects.get(project);
      if(group)group.count++;
      else projects.set(project,{project,label,count:1});
    }
    return [...projects.values()].map(({project,label,count})=>({
      room:topic.room,project,title:projects.size===1?topic.title:label,
      summary:[projects.size===1?status:'Sala: '+status.toLowerCase(),
        work?.question?'Pregunta pendiente':work?.result?'Resultado disponible':
          count===1?'1 repositorio vinculado':count+' repositorios vinculados'],
    }));
  }

  async refreshStations(status){
    this.stationCards=[];
    this.paint(status);
    const {signal}=this.life, revision=this.revision;
    const rooms=await Promise.all(this.visible.map(async(topic,door)=>{
      try{return (await this.readCards(topic,signal)).map(card=>({...card,door}));}
      catch{return [];}
    }));
    if(signal.aborted||this.revision!==revision)return;
    this.stationCards=rooms.flat().slice(0,this.shipStations?.length??0);
    this.paint(status);
  }

  paint(status=this.shipDoors?'Elegí una puerta':'Seleccioná un proyecto'){
    const visible=this.cards.slice(this.offset,this.offset+this.pageSize);
    this.visible=visible;
    const actions=[
      {id:'general',label:'Conversación general\n'+status},
      ...(this.offset||this.pages.length>1?[{id:'back',label:'Anterior'}]:[]),
      ...(this.offset+this.pageSize<this.cards.length||this.next?[{id:'next',label:'Siguiente'}]:[]),
      ...visible.map((card,index)=>({id:'project'+index,label:[card.title,...card.summary].join('\n')})),
      ...(this.shipDoors?this.stationCards.map((card,index)=>({id:'station'+index,label:[card.title,...card.summary].join('\n')})):[]),
    ];
    const revision=this.revision=(this.revision??0)+1;
    this.hud.receive({version:'1.0',updateComponents:{surfaceId:surface,
      components:[{id:'root',component:'HudPanel',label:this.lobby?'Puertas a tus topics':'Bridge de orquestación',children:actions.map(a=>a.id)},
        ...actions.map(({id,label})=>({id,component:'HudButton',label,
          action:{event:{name:id,context:{revision}}}}))]}});
    this.hud.update();
  }

  async activate({name,context,surfaceId}){
    if(!this.interactive||surfaceId!==surface||context?.revision!==this.revision)return;
    if(name==='general'){this.conversation();return;}
    if(this.pending)return;
    if(name==='next'&&this.offset+this.pageSize<this.cards.length){
      this.offset+=this.pageSize;
      if(this.shipDoors)await this.refreshStations();else this.paint();
      return;
    }
    if(name==='back'&&this.offset){
      this.offset-=this.pageSize;
      if(this.shipDoors)await this.refreshStations();else this.paint();
      return;
    }
    if(name==='next'&&this.next){this.pages.push(this.next);await this.load();return;}
    if(name==='back'&&this.pages.length>1){this.pages.pop();await this.load();return;}
    const index=/^project(\d)$/.exec(name)?.[1];
    const station=/^station(\d)$/.exec(name)?.[1];
    const selected=station===undefined?this.visible[index]:this.stationCards?.[station];
    if(!selected)return;
    this.pending=true;
    const life=this.life;
    const door=station!==undefined?selected.door:this.designedHall||this.shipDoors?Number(index):undefined;
    try{await this.enter(selected.room,door);}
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
