import {PerspectiveCamera,Quaternion,Vector3} from 'three';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

export class AtelierTableMode {
  constructor({document,canvas,scene,navigation,edit,control,onView,onEnter,onLeave}){
    Object.assign(this,{document,canvas,scene,navigation,edit,control,onView,onEnter,onLeave});
    this.camera=new PerspectiveCamera(46,1,.045,100);
    this.focus=new Vector3();
    this.aim=new Vector3();
    this.savedPosition=new Vector3();
    this.savedRotation=new Quaternion();
  }

  mount(){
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

  update(binding,position,near){
    this.binding=binding;
    this.position=position;
    this.near=near;
    if(near&&!this.events)this.mount();
    if(!near)this.exit();
  }

  enter(){
    if(!this.near||this.active)return false;
    if(!this.navigation.mount(this,{
      enter:()=>true,leave:()=>this.leave(),lift:distance=>this.orbit(0,distance),
    }))return false;
    const {turntable,rack}=this.binding;
    this.focus.set(turntable.x+(rack.position.x-turntable.x)*.32,turntable.y+.10,turntable.z+.05);
    this.scene.localToWorld(this.focus);
    const front=this.binding.rotationY*Math.PI/180;
    const angle=Math.atan2(this.position.x-turntable.x,this.position.z-turntable.z)-front;
    this.yaw=front+clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.46,.46);
    this.pitch=.60;
    this.distance=1.75;
    this.active=true;
    this.sculpt=false;
    this.placeCamera();
    this.onEnter?.();
    return true;
  }

  exit(){
    if(!this.active)return false;
    this.navigation.unmount(this);
    return true;
  }

  leave(){
    this.cancelPointer();
    this.active=false;
    this.setSculpt(false);
    this.onLeave();
  }

  setSculpt(value){
    if(this.sculpt===value)return;
    this.cancelPointer();
    this.sculpt=value;
    this.onView(value);
  }

  key(event){
    if(event.defaultPrevented||event.isComposing||event.altKey||event.ctrlKey||event.metaKey)return false;
    if(event.key==='Escape'&&this.active)return !event.repeat?this.exit():true;
    if(this.active&&!this.pointer){
      if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
        this.orbit(event.key==='ArrowLeft'?-.16:.16,0);
        return true;
      }
      if(event.key==='+'||event.key==='-'){
        this.zoom(event.key==='+'?-.12:.12);
        return true;
      }
    }
    if(event.code!=='KeyE'||this.active||event.repeat||
      event.target?.closest?.('input, textarea, select, button, [contenteditable="true"]'))return false;
    return this.enter();
  }

  placeCamera(){
    const aspect=this.canvas.clientWidth/Math.max(1,this.canvas.clientHeight);
    this.camera.aspect=Math.max(.2,aspect);
    const radius=this.distance*Math.max(1,Math.min(3.4,1.10/this.camera.aspect));
    this.camera.fov=this.camera.aspect<.76?54:46;
    this.camera.position.setFromSphericalCoords(radius,Math.PI/2-this.pitch,this.yaw).add(this.focus);
    this.aim.copy(this.focus);
    this.aim.y-=radius*.02;
    this.camera.lookAt(this.aim);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  orbit(yaw,pitch){
    this.yaw+=yaw;
    this.pitch=clamp(this.pitch+pitch,.30,1.08);
    this.placeCamera();
  }

  zoom(step){
    this.distance=clamp(this.distance*Math.exp(step),1.58,2.35);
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
    const control=event.button===0?this.control(event):null;
    const edit=!control&&this.sculpt&&event.button===0&&this.edit(event,'start');
    this.pointer={id:event.pointerId,edit,control,x:event.clientX,y:event.clientY};
    this.canvas.setPointerCapture(event.pointerId);
  };

  move=event=>{
    const pointer=this.pointer;
    if(!pointer||pointer.id!==event.pointerId){
      if(this.active&&event.target===this.canvas&&event.pointerType!=='touch')this.control(event);
      return;
    }
    this.consume(event);
    if(pointer.control)return;
    if(pointer.edit)this.edit(event,'move');
    else this.orbit((pointer.x-event.clientX)*.008,(event.clientY-pointer.y)*.008);
    pointer.x=event.clientX;
    pointer.y=event.clientY;
  };

  up=event=>{
    if(!this.pointer||this.pointer.id!==event.pointerId)return;
    this.consume(event);
    const {edit,control,x,y}=this.pointer;
    this.pointer=null;
    if(control&&Math.hypot(x-event.clientX,y-event.clientY)<=8)this.control(event,control);
    else if(edit)this.edit(event,'end');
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
    this.events=null;
    this.near=false;
  }
}
