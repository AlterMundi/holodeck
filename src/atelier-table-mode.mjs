import {Group,PerspectiveCamera,Quaternion,Vector3} from 'three';
import {createSpatialHud,spatialHudCatalog} from 'proyeccion/spatial-hud';

const surfaceId='claymon-table-controls';
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const model=name=>({'@path':'/'+name});
const button=(id,label,event,props={})=>({id,component:'HudButton',label,
  action:{event:{name:event}},...props});
const brushes=[['clay','Arcilla'],['smooth','Alisar'],['flatten','Aplanar'],['pinch','Pellizcar']];

export class AtelierTableMode {
  constructor({document,canvas,scene,navigation,edit,onView,onBrush,onCamera,onEnter,onLeave}){
    Object.assign(this,{document,canvas,scene,navigation,edit,onView,onBrush,onCamera,onEnter,onLeave});
    this.camera=new PerspectiveCamera(45,1,.045,100);
    this.focus=new Vector3();
    this.aim=new Vector3();
    this.savedPosition=new Vector3();
    this.savedRotation=new Quaternion();
  }

  mount(){
    this.panel=this.document.createElement('aside');
    this.panel.className='claymon-table-controls';
    this.panel.hidden=true;
    this.document.body.append(this.panel);
    this.hud=createSpatialHud({parent:new Group(),document:this.document,accessibilityRoot:this.panel,
      send:({action})=>{if(action?.surfaceId===surfaceId)this.action(action.name);}});
    this.events=new AbortController();
    const options={capture:true,signal:this.events.signal};
    this.document.addEventListener('pointerdown',this.down,options);
    this.document.addEventListener('pointermove',this.move,options);
    this.document.addEventListener('pointerup',this.up,options);
    this.document.addEventListener('pointercancel',this.cancel,options);
    this.document.addEventListener('click',this.click,options);
    this.document.addEventListener('contextmenu',this.click,options);
    this.canvas.addEventListener('lostpointercapture',this.cancel,options);
    this.document.addEventListener('wheel',this.wheel,{...options,passive:false});
    this.document.defaultView.addEventListener('blur',this.cancelPointer,{signal:this.events.signal});
  }

  update(binding,position,near,state){
    this.binding=binding;
    this.position=position;
    this.near=near;
    this.state=state;
    if(!near)this.exit();
    if(!near&&!this.active&&!this.panel)return;
    if(!this.panel)this.mount();
    this.panel.hidden=!near&&!this.active;
    this.panel.classList.toggle('is-at-table',Boolean(this.active));
    this.model();
  }

  send(type,props={}){
    this.hud.receive({version:'1.0',[type]:{surfaceId,...props}});
  }

  model(){
    if(!this.hud||this.panel.hidden)return;
    const {camera,on,editable,enabledBrushes,busy}=this.state;
    const availability=this.active?'table:'+camera+':'+enabledBrushes.join(','):'entry';
    if(availability!==this.structure){
      if(this.structure)this.send('deleteSurface');
      this.structure=availability;
      const components=this.active?[
        button('look','Mirar','look',{pressed:model('look')}),
        button('sculpt','Esculpir','sculpt',{pressed:model('sculpt'),disabled:model('disabled')}),
        ...brushes.filter(([id])=>enabledBrushes.includes(id)).map(([id,label])=>
          button(id,label,id,{pressed:model(id),disabled:model('disabled')})),
        button('rotateLeft','Girar izquierda','rotateLeft'),
        button('rotateRight','Girar derecha','rotateRight'),
        button('zoomIn','Acercar','zoomIn'),
        button('zoomOut','Alejar','zoomOut'),
        ...(camera?[button('camera',model('cameraLabel'),'camera',{disabled:model('cameraDisabled')})]:[]),
        button('exit','Salir de la mesa','exit'),
      ]:[button('enter','Usar mesa','enter')];
      this.send('createSurface',{catalogId:spatialHudCatalog.id,components:[
        {id:'root',component:'HudPanel',chrome:'none',label:'Mesa de Claymon',width:1,
          children:components.map(component=>component.id)},...components],dataModel:{}});
      this.modelKey=null;
    }
    const key=[this.sculpt,this.brush,on,editable,busy].join(':');
    if(key!==this.modelKey){
      this.modelKey=key;
      this.send('updateDataModel',{value:{look:!this.sculpt,sculpt:this.sculpt,
        disabled:!editable||busy,cameraDisabled:!editable,
        cameraLabel:on?'Apagar cámara':'Encender cámara',
        ...Object.fromEntries(brushes.map(([id])=>[id,Boolean(this.sculpt&&this.brush===id)]))}});
      this.hud.update();
    }
  }

  action(name){
    if(name==='enter'){this.enter();return;}
    if(!this.active)return;
    if(name==='exit'){this.exit(true);return;}
    if(name==='look'){this.setSculpt(false);return;}
    if(name==='camera'&&this.state.camera&&this.state.editable){this.onCamera();return;}
    if(name==='rotateLeft'||name==='rotateRight'){this.orbit(name==='rotateLeft'?-.32:.32,0);return;}
    if(name==='zoomIn'||name==='zoomOut'){this.zoom(name==='zoomIn'?-.16:.16);return;}
    if(!this.state.editable||this.state.busy)return;
    const brush=name==='sculpt'?this.brush??this.state.enabledBrushes[0]:name;
    if(!this.state.enabledBrushes.includes(brush))return;
    this.brush=brush;
    this.onBrush(brush);
    this.setSculpt(true);
  }

  enter(){
    if(!this.near||this.active)return false;
    if(!this.navigation.mount(this,{
      enter:()=>true,leave:()=>this.leave(),lift:distance=>this.orbit(0,distance),
    }))return false;
    const {turntable}=this.binding;
    this.focus.set(turntable.x,turntable.y+.18,turntable.z);
    this.scene.localToWorld(this.focus);
    const front=this.binding.rotationY*Math.PI/180;
    const angle=Math.atan2(this.position.x-turntable.x,this.position.z-turntable.z)-front;
    this.yaw=front+clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.65,.65);
    this.pitch=.46;
    this.distance=1.12;
    this.active=true;
    this.sculpt=false;
    this.placeCamera();
    this.onEnter?.();
    this.panel.classList.add('is-at-table');
    this.model();
    this.focusButton('Mirar');
    return true;
  }

  focusButton(label){
    this.panel.querySelector('button[aria-label="'+label+'"]')?.focus({preventScroll:true});
  }

  exit(restoreFocus=false){
    if(!this.active)return false;
    this.navigation.unmount(this);
    if(restoreFocus&&this.near)this.focusButton('Usar mesa');
    return true;
  }

  leave(){
    this.cancelPointer();
    this.active=false;
    this.brush=null;
    this.setSculpt(false);
    this.onLeave();
    this.panel.classList.remove('is-at-table');
    this.panel.hidden=!this.near;
    this.model();
  }

  setSculpt(value){
    if(this.sculpt!==value){
      this.cancelPointer();
      this.sculpt=value;
      this.onView(value);
    }
    this.model();
  }

  key(event){
    if(event.defaultPrevented||event.isComposing||event.altKey||event.ctrlKey||event.metaKey)return false;
    if(event.key==='Escape'&&this.active)return !event.repeat?this.exit(true):true;
    if(event.code!=='KeyE'||this.active||event.repeat||
      event.target?.closest?.('input, textarea, select, button, [contenteditable="true"]'))return false;
    return this.enter();
  }

  placeCamera(){
    const aspect=this.canvas.clientWidth/Math.max(1,this.canvas.clientHeight);
    this.camera.aspect=Math.max(.2,aspect);
    const radius=this.distance*Math.max(1,Math.min(1.6,.76/this.camera.aspect));
    this.camera.position.setFromSphericalCoords(radius,Math.PI/2-this.pitch,this.yaw).add(this.focus);
    this.aim.copy(this.focus);
    this.aim.y-=radius*(this.camera.aspect<.76?.16:.04);
    this.camera.lookAt(this.aim);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  orbit(yaw,pitch){
    this.yaw+=yaw;
    this.pitch=clamp(this.pitch+pitch,.18,1.19);
    this.placeCamera();
  }

  zoom(step){
    this.distance=clamp(this.distance*Math.exp(step),.68,1.8);
    this.placeCamera();
  }

  withCamera(camera,draw){
    if(!this.active)return draw();
    this.placeCamera();
    // Render the real room from a local inspection lens. The avatar and its
    // ordinary camera remain owned by the world throughout the visit.
    this.savedPosition.copy(camera.position);
    this.savedRotation.copy(camera.quaternion);
    const {fov,near}=camera;
    camera.position.copy(this.camera.position);
    camera.quaternion.copy(this.camera.quaternion);
    camera.fov=this.camera.fov;
    camera.near=this.camera.near;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    try{return draw();}
    finally{
      camera.position.copy(this.savedPosition);
      camera.quaternion.copy(this.savedRotation);
      Object.assign(camera,{fov,near});
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    }
  }

  consume(event){
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  down=event=>{
    if(!this.active||event.target!==this.canvas||![0,2].includes(event.button))return;
    this.consume(event);
    if(this.pointer)return;
    const edit=this.sculpt&&event.button===0;
    if(edit&&!this.edit(event,'start'))return;
    this.pointer={id:event.pointerId,edit,x:event.clientX,y:event.clientY};
    this.canvas.setPointerCapture(event.pointerId);
  };

  move=event=>{
    const pointer=this.pointer;
    if(!pointer||pointer.id!==event.pointerId)return;
    this.consume(event);
    if(pointer.edit)this.edit(event,'move');
    else this.orbit((pointer.x-event.clientX)*.008,(event.clientY-pointer.y)*.008);
    pointer.x=event.clientX;
    pointer.y=event.clientY;
  };

  up=event=>{
    if(!this.pointer||this.pointer.id!==event.pointerId)return;
    this.consume(event);
    const {edit}=this.pointer;
    this.pointer=null;
    if(edit)this.edit(event,'end');
  };

  cancel=event=>{
    if(this.pointer?.id===event.pointerId)this.cancelPointer();
  };

  click=event=>{
    if(this.active&&event.target===this.canvas)this.consume(event);
  };

  cancelPointer=()=>{
    const pointer=this.pointer;
    if(!pointer)return;
    this.pointer=null;
    if(pointer.edit)this.edit(null,'cancel');
    if(this.canvas.hasPointerCapture(pointer.id))this.canvas.releasePointerCapture(pointer.id);
  };

  wheel=event=>{
    if(!this.active||event.target!==this.canvas||event.ctrlKey||event.metaKey)return;
    if(this.navigation.wheel(this,event,this.canvas.clientHeight))return;
    this.consume(event);
    const pixels=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?this.canvas.clientHeight:1);
    if(Number.isFinite(pixels))this.zoom(clamp(pixels*.002,-.35,.35));
  };

  dispose(){
    this.exit();
    this.events?.abort();
    this.hud?.dispose();
    this.panel?.remove();
    this.panel=this.hud=null;
    this.structure=null;
    this.near=false;
  }
}
