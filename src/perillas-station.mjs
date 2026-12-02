import {Raycaster,Vector2} from 'three';
import {bindSpatialHudPointer,createSpatialHud,spatialHudCatalog} from 'proyeccion/spatial-hud';

const surfaceId='perillas';
const launchPath=/^\/view\/[a-f0-9]{32}\?display=work$/;

export class PerillasStation{
  constructor({document,scene,camera,canvas,read}){
    Object.assign(this,{document,scene,camera,canvas,read});
    this.dialog=document.querySelector('#perillas-panel');
    this.link=this.dialog.querySelector('a');
    this.status=this.dialog.querySelector('[role=status]');
    this.dialog.addEventListener('close',()=>{if(!this.dialog.open)this.resetPanel();});
  }

  update(space,interactive,position){
    const key=space?.perillasStation?space.actorRef:null;
    if(this.key!==key){
      this.clear();
      this.key=key;
      if(key)this.mount();
    }
    if(this.anchor&&position){
      const side=position.z<0?-1:1;
      this.anchor.position.z=side*.82;
      this.anchor.rotation.y=side<0?Math.PI:0;
    }
    this.interactive=Boolean(interactive&&position&&Math.hypot(position.x,position.z)<4.5&&!this.dialog.open);
    if(this.access)this.access.inert=!this.interactive;
  }

  mount(){
    this.access=this.document.createElement('div');
    this.document.body.append(this.access);
    const pointer=new Vector2(),ray=new Raycaster();
    this.hud=createSpatialHud({parent:this.scene,document:this.document,accessibilityRoot:this.access,
      placeSurface:group=>{this.anchor=group;group.position.set(0,1.73,.82);},
      send:({action})=>{if(action?.surfaceId===surfaceId&&action.name==='open')void this.open();}});
    this.unbind=bindSpatialHudPointer({element:this.canvas,hud:this.hud,rayForPointer:event=>{
      if(!this.interactive)return;
      const rect=this.canvas.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
      ray.setFromCamera(pointer,this.camera);
      return {ray:ray.ray,maxDistance:6};
    }});
    this.hud.receive({version:'1.0',createSurface:{surfaceId,catalogId:spatialHudCatalog.id}});
    this.hud.receive({version:'1.0',updateComponents:{surfaceId,components:[
      {id:'root',component:'HudPanel',width:1.85,chrome:'none',children:['open']},
      {id:'open',component:'HudButton',label:'Abrir Laboratorio Perillas',action:{event:{name:'open'}}},
    ]}});
    this.hud.update();
  }

  async open(){
    if(!this.interactive||this.dialog.open)return;
    const controller=this.pending=new AbortController();
    this.dialog.showModal();
    this.status.textContent='Comprobando el acceso…';
    try{
      const {href}=await this.read(controller.signal);
      if(controller.signal.aborted||!this.dialog.open)return;
      if(!launchPath.test(href))throw Error('Invalid Home viewer route');
      this.link.href=href;
      this.link.hidden=false;
      this.status.textContent='';
    }catch{
      if(!controller.signal.aborted&&this.dialog.open)
        this.status.textContent='El laboratorio no está disponible para esta cuenta.';
    }
  }

  resetPanel(){
    this.pending?.abort();
    this.pending=null;
    this.link.removeAttribute('href');
    this.link.hidden=true;
    this.status.textContent='';
  }

  clear(){
    if(this.dialog.open)this.dialog.close();
    this.resetPanel();
    this.unbind?.();
    this.hud?.dispose();
    this.access?.remove();
    this.unbind=this.hud=this.access=this.anchor=null;
    this.key=null;
  }
}
