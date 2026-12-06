import {saiEkoTopicDoors} from './sai-eko-house.mjs';
import {BoxGeometry,CanvasTexture,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Raycaster,SRGBColorSpace,Vector2,Vector3} from 'three';
import {residencePlacement} from './toroidal-residence.mjs';
import {residenceBridgeDistance,RESIDENCE_BRIDGE} from './residence-portals.mjs';
import {TOROIDAL_RESIDENCE} from './toroidal-terrain.mjs';
import {bindSpatialHudPointer,createSpatialHud,spatialHudCatalog} from 'proyeccion/spatial-hud';

const surface='orchestration-bridge';
const UP=new Vector3(0,1,0);
// The ship's hall bounds are ship-local; positions are in the exterior frame.
function insideHall({origin,bounds},position){
  const hall=bounds?.hall;
  if(!hall)return false;
  const x=position.x-origin.x,y=position.y-origin.y,z=position.z-origin.z;
  return x>hall.min[0]-.3&&x<hall.max[0]+.3&&z>hall.min[2]-.3&&z<hall.max[2]+.3&&y>hall.min[1]-.6&&y<hall.max[1];
}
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
    // The Moia Trek hall is the Bridge and stands in the exterior.
    const ship=space?.id==='outside'&&space.moiaShip?.stations?space.moiaShip:null;
    const hall=space?.id==='outside'&&!ship;
    const distance=hall&&position?residenceBridgeDistance(position):Infinity;
    const lobby=space?.topicLobby===true;
    const near=ship?position&&Math.hypot(position.x-ship.origin.x,position.z-ship.origin.z)<40:!hall||distance<16;
    const key=(lobby||space?.orchestrationBridge&&near)?`${space.actorRef}:${space.id}`:null;
    if(key!==this.key){
      this.clear();
      this.key=key;
      if(key)this.mount(hall,lobby,space.pairedHall===true,ship?.stations,ship);
    }
    const withinReach=key&&position&&(hall?distance<RESIDENCE_BRIDGE.reach:this.ship?insideHall(this.ship,position):
      (this.designedHall||this.shipStations)?true:Math.hypot(position.x,position.z)<4.3);
    this.interactive=Boolean(interactive&&withinReach);
    if(this.access)this.access.inert=!this.interactive;
  }

  mount(hall,lobby,designedHall,shipStations,ship=null){
    this.shipStations=shipStations;
    this.ship=ship;
    this.doorChoice=null;
    this.lobby=lobby;
    this.designedHall=designedHall;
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
    this.retried=false;
    this.cards=[];
    this.offset=0;
    void this.load();
  }

  model(id){
    const match=/^project(\d)$/.exec(id);
    const index=match?Number(match[1]):null;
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
    if(this.ship){
      const door=/^door(\d)$/.exec(id);
      const {x,y,z,yaw}=index!==null?this.ship.stations[index]:door?this.ship.doors[Number(door[1])]:this.ship.command;
      if(index!==null||door){
        const display=station(this.document,x,y,z,door?1.3:1.18);
        display.object.rotation.y=yaw*Math.PI/180;
        return display;
      }
      // The Command surface: the general conversation, with the Pilot above
      // the dais as a second way to open it.
      const heading=yaw*Math.PI/180,side=id==='back'?-1:1;
      const display=id==='general'?station(this.document,x,y,z,1.6):
        station(this.document,x+Math.cos(heading)*1.15*side,y-.32,z-Math.sin(heading)*1.15*side,.9);
      display.object.rotation.y=heading;
      if(id==='general'&&this.ship.pilotTarget){
        const target=new Mesh(new BoxGeometry(1.7,1.3,1.7),new MeshBasicMaterial({visible:false}));
        const {pilotTarget}=this.ship;
        target.position.set(pilotTarget.x-x,pilotTarget.y-y,pilotTarget.z-z).applyAxisAngle(UP,-heading);
        target.name='Moia Trek: Piloto';
        display.object.add(target);
        display.targets.push(target);
        const dispose=display.dispose;
        display.dispose=()=>{dispose();target.geometry.dispose();target.material.dispose();};
      }
      return display;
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
    this.next=null;
    this.offset=0;
    this.paint('Cargando proyectos…');
    try{
      const {rooms,next}=await this.readRooms({after:this.pages.at(-1)});
      if(signal.aborted)return;
      const topics=rooms.filter(room=>!room.general);
      if(this.lobby){
        this.cards=topics.map(({room,title})=>({room,title,summary:[]}));
        this.next=next;
        this.paint(this.cards.length?'Elegí una puerta':'Sin topics en esta página');
        return;
      }
      const cards=[];
      for(let i=0;i<topics.length;i+=4){
        const items=await Promise.all(topics.slice(i,i+4).map(async topic=>{
          try{
            const {repositories,work}=await this.readProject(topic.room,signal);
            if(!repositories.length)return this.shipStations?
              [{room:topic.room,title:topic.title,summary:[workLabels[work?.execution]??workLabels.unknown]}]:null;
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
      if(signal.aborted)return;
      this.paint('No pude consultar los proyectos');
      // A topic directory that was still connecting gets one more read.
      if(!this.retried){
        this.retried=true;
        setTimeout(()=>{if(!signal.aborted)void this.load();},4000);
      }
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
      // Each cabin door opens the project last chosen at a station.
      ...(this.ship?[0,1].map(door=>({id:'door'+door,label:this.doorChoice?
        'Cabina · entrar\n'+this.doorChoice.title:'Cabina\nElegí un proyecto en una estación'})):[]),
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
    if(name==='next'&&this.offset+pageSize<this.cards.length){this.offset+=pageSize;this.paint();return;}
    if(name==='back'&&this.offset){this.offset-=pageSize;this.paint();return;}
    if(name==='next'&&this.next){this.pages.push(this.next);await this.load();return;}
    if(name==='back'&&this.pages.length>1){this.pages.pop();await this.load();return;}
    const door=/^door(\d)$/.exec(name)?.[1];
    if(door!==undefined){
      if(!this.doorChoice){this.report('Elegí primero un proyecto en una de las estaciones.');return;}
      return this.open(this.doorChoice,undefined,Number(door));
    }
    const index=/^project(\d)$/.exec(name)?.[1];
    const selected=this.visible[index];
    if(!selected)return;
    if(this.ship){
      // A station chooses the project; a cabin door leads into it.
      this.doorChoice={room:selected.room,title:selected.title};
      this.paint();
      return;
    }
    return this.open(selected,this.designedHall?Number(index):undefined);
  }

  async open(selected,slot,door){
    this.pending=true;
    const life=this.life;
    try{await this.enter(selected.room,slot,door);}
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
    this.ship=null;
    this.doorChoice=null;
    this.pending=false;
    this.interactive=false;
    this.key=null;
  }
}
