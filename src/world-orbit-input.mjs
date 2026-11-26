// Keep the host's picking gestures and touch orbit. Mouse look can use raw
// movement while locked so a sustained drag can pass the edge of the screen.
export function bindWorldOrbitInput(camera,canvas,sensitivity,blocked=()=>false,inspection){
  const document=canvas.ownerDocument;
  const abort=new AbortController(),capture={capture:true,signal:abort.signal};
  let rightHeld=false,locked=false,pan=null;
  const inspect=event=>inspection?.available(event);
  canvas.addEventListener('wheel',event=>{
    if(!inspect(event))return;
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?rect.height:1);
    inspection.dolly(delta,2*(event.clientX-rect.left)/rect.width-1,
      1-2*(event.clientY-rect.top)/rect.height);
    event.preventDefault();
    event.stopImmediatePropagation();
  },{...capture,passive:false});
  const turn=(x,y)=>{
    const scale=20*sensitivity();
    camera.targetTheta+=x/canvas.clientWidth*scale;
    camera.targetPhi=Math.max(camera.minPolarAngle,Math.min(camera.maxPolarAngle,
      camera.targetPhi-y/canvas.clientHeight*scale));
  };
  canvas.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='mouse'||blocked())return;
    if((event.button===2||event.button===0&&event.shiftKey)&&inspect(event)){
      pan={id:event.pointerId,x:event.clientX,y:event.clientY};
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if(event.button!==2)return;
    rightHeld=true;
    try{canvas.requestPointerLock?.()?.catch(()=>{});}catch{}
  },capture);
  document.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse')return;
    if(pan?.id===event.pointerId){
      if(!event.buttons||!inspection.active()||!canvas.clientWidth||!canvas.clientHeight){pan=null;return;}
      inspection.pan(-2*(event.clientX-pan.x)/canvas.clientWidth,2*(event.clientY-pan.y)/canvas.clientHeight);
      pan.x=event.clientX;
      pan.y=event.clientY;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if(rightHeld&&!(event.buttons&2))release();
    if(blocked()||camera.isFlyCameraOn()||!canvas.clientWidth||!canvas.clientHeight)return;
    const pointer=camera.activePointers.get(event.pointerId);
    if(document.pointerLockElement===canvas){
      turn(event.movementX,event.movementY);
    }else if(pointer&&camera.activePointers.size===1){
      turn(event.clientX-pointer.x,event.clientY-pointer.y);
      pointer.x=event.clientX;
      pointer.y=event.clientY;
    }else return;
    event.preventDefault();
    if(document.pointerLockElement===canvas)event.stopImmediatePropagation();
  },capture);
  const release=()=>{
    pan=null;
    rightHeld=false;
    if(document.pointerLockElement===canvas)document.exitPointerLock();
  };
  document.addEventListener('pointerup',event=>{if(event.button===2||pan?.id===event.pointerId)release();},capture);
  document.addEventListener('pointercancel',event=>{if(event.pointerType==='mouse')release();},capture);
  document.defaultView?.addEventListener('blur',release,{signal:abort.signal});
  document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement===canvas){
      if(rightHeld)locked=true;
      else document.exitPointerLock();
    }else if(locked){
      locked=false;
      release();
    }
  },capture);
  const dispose=()=>{
    abort.abort();
    release();
  };
  dispose.aiming=()=>rightHeld&&!blocked()&&!camera.isFlyCameraOn();
  return dispose;
}
