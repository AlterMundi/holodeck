import assert from 'node:assert/strict';
import test from 'node:test';
import {bindWorldOrbitInput} from '../src/world-orbit-input.mjs';

function fixture(cinema=false,verticalAt){
  const document=Object.assign(new EventTarget(),{body:{style:{}}});
  const canvas=Object.assign(new EventTarget(),{ownerDocument:document,clientWidth:500,clientHeight:500});
  const camera={theta:1,phi:1,targetTheta:1,targetPhi:1,minPolarAngle:.2,maxPolarAngle:2.8,
    activePointers:new Map(),isFlyCameraOn:()=>cinema,flyCameraYaw:0,flyCameraPitch:Math.PI/2,flyCameraDistance:3,
    flyCameraLookAt:{x:1,y:2,z:3,set(x,y,z){Object.assign(this,{x,y,z});}}};
  const orbit=bindWorldOrbitInput(camera,canvas,()=>1,undefined,undefined,undefined,undefined,undefined,()=>cinema,verticalAt);
  const pointer=(target,type,fields)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),
    {pointerId:1,pointerType:'mouse',clientX:100,clientY:100,...fields}));
  return {camera,orbit,document,canvas,pointer};
}

test('cinema preserves left drag and routes right drag to character steering',()=>{
  const {camera,orbit,canvas,document,pointer}=fixture(true);
  try{
    assert.equal(pointer(canvas,'pointerdown',{button:0}),true);
    assert.equal(pointer(canvas,'pointerdown',{button:2}),false);
    assert.equal(pointer(canvas,'mousedown',{button:2}),false);
    pointer(document,'pointermove',{buttons:2,clientX:107});
    assert.equal(orbit.aiming(),true);
    assert.ok(Math.abs(orbit.look().theta-1.28)<1e-10);
    pointer(document,'pointerup',{button:2});
    assert.equal(orbit.aiming(),false);
    assert.equal(camera.activePointers.size,0);
  }finally{orbit();}
});

test('Control and the Cine wheel lift and lower on the local vertical without changing framing',()=>{
  const {camera,canvas,orbit,pointer}=fixture(true,()=>[.6,.8,0]);
  const {flyCameraLookAt:center}=camera;
  try{
    camera.flyCameraPitch=.35;
    assert.equal(pointer(canvas,'wheel',{ctrlKey:true,deltaY:-100,deltaMode:0}),false);
    assert.deepEqual([center.x,center.y,center.z],[1.75,3,3]);
    assert.equal(pointer(canvas,'wheel',{ctrlKey:true,deltaY:100,deltaMode:0}),false);
    assert.deepEqual([center.x,center.y,center.z],[1,2,3]);
    assert.equal(camera.flyCameraDistance,3);
    assert.equal(camera.flyCameraPitch,.35);
  }finally{orbit();}
});

test('the Cine wheel dollies on the shot axis without collapsing the draggable orbit',()=>{
  const {camera,canvas,orbit,pointer}=fixture(true);
  const {flyCameraLookAt:center}=camera;
  let upstreamWheel=0;
  canvas.addEventListener('wheel',()=>upstreamWheel++);
  try{
    assert.equal(pointer(canvas,'wheel',{deltaY:-120,deltaMode:0}),false);
    assert.equal(center.z,1.5);
    assert.equal(pointer(canvas,'wheel',{deltaY:7.5,deltaMode:1}),false);
    assert.equal(center.z,3);
    camera.flyCameraYaw=Math.PI/2;
    assert.equal(pointer(canvas,'wheel',{deltaY:-10000,deltaMode:0}),false);
    assert.equal(center.x,-5);
    assert.ok(Math.abs(center.y-2)<1e-12&&Math.abs(center.z-3)<1e-12);
    assert.equal(camera.flyCameraDistance,3);
    assert.equal(upstreamWheel,0);
  }finally{orbit();}
});
