import assert from 'node:assert/strict';
import test from 'node:test';
import {bindWorldOrbitInput} from '../src/world-orbit-input.mjs';

function fixture(cinema=false){
  const document=Object.assign(new EventTarget(),{body:{style:{}}});
  const canvas=Object.assign(new EventTarget(),{ownerDocument:document,clientWidth:500,clientHeight:500});
  const camera={theta:1,phi:1,targetTheta:1,targetPhi:1,minPolarAngle:.2,maxPolarAngle:2.8,
    activePointers:new Map(),isFlyCameraOn:()=>cinema};
  const orbit=bindWorldOrbitInput(camera,canvas,()=>1,undefined,undefined,undefined,undefined,undefined,()=>cinema);
  const pointer=(target,type,fields)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),
    {pointerId:1,pointerType:'mouse',clientX:100,clientY:100,...fields}));
  return {camera,orbit,document,canvas,pointer};
}

test('left orbit holds its angle through movement until the right button realigns',()=>{
  const {camera,orbit,canvas,document,pointer}=fixture();
  try{
    pointer(canvas,'pointerdown',{button:0});
    camera.targetTheta=1.7;
    orbit.look();
    pointer(document,'pointerup',{button:0});
    for(let frame=0;frame<120;frame++)assert.equal(orbit.look(true,1/60).theta,1);
    assert.equal(camera.targetTheta,1.7);
    camera.theta=camera.targetTheta;
    pointer(canvas,'pointerdown',{button:2});
    assert.equal(orbit.look().theta,1.7);
  }finally{orbit();}
});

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
