import {Raycaster,Vector2} from 'three';
import {bindSpatialHudPointer,createSpatialHud,spatialHudCatalog} from 'proyeccion/spatial-hud';

// One A2UI button placed on an object in the world, with its accessible
// control. The owner decides when it may be used and what it opens.
export class WorldButton{
  constructor({document,scene,camera,canvas,surfaceId,label,width,place,interactive,open,maxDistance=6}){
    this.access=document.createElement('div');
    document.body.append(this.access);
    const pointer=new Vector2(),ray=new Raycaster();
    this.hud=createSpatialHud({parent:scene,document,accessibilityRoot:this.access,
      placeSurface:group=>{this.anchor=group;place(group);},
      send:({action})=>{if(action?.surfaceId===surfaceId&&action.name==='open'&&interactive())open();}});
    this.unbind=bindSpatialHudPointer({element:canvas,hud:this.hud,rayForPointer:event=>{
      if(!interactive())return;
      const rect=canvas.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
      ray.setFromCamera(pointer,camera);
      return {ray:ray.ray,maxDistance};
    }});
    this.hud.receive({version:'1.0',createSurface:{surfaceId,catalogId:spatialHudCatalog.id}});
    this.hud.receive({version:'1.0',updateComponents:{surfaceId,components:[
      {id:'root',component:'HudPanel',width,chrome:'none',children:['open']},
      {id:'open',component:'HudButton',label,action:{event:{name:'open'}}},
    ]}});
    this.hud.update();
  }

  dispose(){
    this.unbind();
    this.hud.dispose();
    this.access.remove();
  }
}
