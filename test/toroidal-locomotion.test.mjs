import assert from 'node:assert/strict';
import test from 'node:test';
import {Quaternion, Vector3} from 'three';
import {ToroidalLocomotion, toroidalRotation, toroidalTravelYaw} from '../src/toroidal-locomotion.mjs';
import {bindToroidalMml, readToroidalCameraBookmark, restoreToroidalCameraBookmark, steerToroidalFlight} from '../src/toroidal-mml.mjs';
import {bindWorldOrbitInput} from '../src/world-orbit-input.mjs';
import {
  TOROIDAL_OVERLOOK, TOROIDAL_TERRAIN, terrainElevation, terrainFrame, terrainPosition, terrainWaterDepth, toroidalSpurPoint,
} from '../src/toroidal-terrain.mjs';

const EPS = 1e-9;

function simulate(motion, seconds, rate, input) {
  for (let i = 0; i < seconds * rate; i += 1) motion.update(1 / rate, input);
  return motion.pose();
}

test('remote companion travel uses terrain tangents across the torus', () => {
  for (const [u, v] of [[0, .25], [.31, .49], [.998, .999]]) {
    const position = new Vector3(...terrainPosition(u, v, 4));
    const frame = toroidalRotation(position, 0);
    const yaw = local => toroidalTravelYaw(position, ...new Vector3(...local).applyQuaternion(frame).toArray());
    assert.ok(Math.abs(yaw([0, .42, .2])) < EPS);
    assert.ok(Math.abs(yaw([.2, -.1, 0]) - Math.PI / 2) < EPS);
    assert.equal(yaw([0, .2, 0]), undefined);
    assert.equal(yaw([0, .2, .01]), undefined);
  }
  for (const [u, v, du, dv, expected] of [[.0001, .25, .0002, 0, Math.PI / 2],
    [.6, .0001, 0, .0002, 0]]) {
    const position = new Vector3(...terrainPosition(u, v, 4));
    const previous = new Vector3(...terrainPosition(u - du, v - dv, 4));
    const step = position.clone().sub(previous);
    assert.ok(Math.abs(toroidalTravelYaw(position, ...step.toArray()) - expected) < .001);
  }
});

test('camera bookmarks use the existing MML world position format', () => {
  const bookmark = readToroidalCameraBookmark('#1855,498,-181,0,0,0,1,1855.2,500,-184,0,0,0,1');
  assert.deepEqual(bookmark.avatar.toArray(),[1855,498,-181]);
  assert.deepEqual(bookmark.eye.toArray(),[1855.2,500,-184]);
  for (const hash of ['', '#outside', '#1855,498,-181,0,0,0,1,,500,-184,0,0,0,1',
    '#1855,498,-181,0,0,0,1,1855.2,500,Infinity,0,0,0,1']) {
    assert.equal(readToroidalCameraBookmark(hash),null);
  }
});

test('a saved world eye restores the local orbit after the avatar settles', () => {
  const avatar = new Vector3(...terrainPosition(.37,.3,0));
  const radialFrame = toroidalRotation(avatar,0);
  assert.ok(radialFrame.angleTo(new Quaternion())>.3);
  const head = new Vector3(0,1.75,0).applyQuaternion(radialFrame);
  const desired = new Vector3(1.6,.8,-2.5);
  const eye = desired.clone().applyQuaternion(radialFrame).add(avatar).add(head);
  const anchor = avatar.clone().add(new Vector3(0,.13,-.07));
  const target = anchor.clone().add(head);
  const rotation = new Quaternion();
  let restored;
  const camera = {
    target, minDistance:.1, maxDistance:5, minPolarAngle:.01, maxPolarAngle:Math.PI-.01,
    hasActiveInput:()=>false, isFlyCameraOn:()=>false,
    getMainCameraState:()=>({rotation}),
    reverseUpdateFromPositions(position,suppliedRotation){
      assert.equal(suppliedRotation,rotation);
      restored = position.clone().sub(target);
      this.phi = restored.angleTo(new Vector3(0,1,0));
    },
  };

  restoreToroidalCameraBookmark(camera,{avatar,eye},anchor);
  assert.ok(restored.distanceTo(desired)<.001);
  assert.ok(Math.abs(camera.targetPhi-desired.angleTo(new Vector3(0,1,0)))<.001);
  restored = undefined;
  restoreToroidalCameraBookmark(camera,{avatar,eye},anchor.clone().addScalar(.3));
  assert.equal(restored,undefined);
  camera.hasActiveInput = ()=>true;
  restoreToroidalCameraBookmark(camera,{avatar,eye},anchor);
  assert.equal(restored,undefined);
});

test('a keyboard restart follows the camera immediately while body heading catches up', () => {
  const u=.002,v=.245;
  const position=new Vector3(...terrainPosition(u,v,terrainElevation(u,v)));
  const initialPosition=position.clone();
  let forward=false,jump=false;
  const keyboard={
    getOutput:()=>forward||jump?{direction:forward?Math.PI:null,jump}:null,
    getJump:()=>jump,getRun:()=>false,isKeyPressed:()=>false,
  };
  const controller={
    config:{position,quaternion:new Quaternion(),keyInputManager:keyboard,
      collisionsManager:{setCharacterPosition(){},raycastFirst(){return null;},applyColliders(){}}},
    capsuleInfo:{radius:.45,segment:{end:{y:1.05}}},
    characterVelocity:new Vector3(),getTargetAnimation:()=>0,update(){},
  };
  const manager={localController:controller,remoteCharacters:new Map(),
    update(dt){controller.update(dt);}};
  const target=2.8;
  const camera={theta:3*Math.PI/2,update(){},adjustCameraPosition(){}};
  const dispose=bindToroidalMml(manager,camera,()=>true);
  try {
    manager.update(1/60);
    camera.theta-=target;
    manager.update(1/60);
    assert.ok(Math.abs(controller.networkState.rotation.eulerY)<EPS);
    forward=true;
    manager.update(1/20);
    const yaw=controller.networkState.rotation.eulerY;
    assert.ok(yaw>0&&yaw<=.5+EPS);
    const frame=toroidalRotation(initialPosition,target);
    const toward=new Vector3(0,0,1).applyQuaternion(frame);
    const firstStep=position.clone().sub(initialPosition);
    assert.ok(firstStep.length()>.03);
    assert.ok(firstStep.normalize().dot(toward)>.995);
    for(let i=0;i<30;i++)manager.update(1/60);
    assert.ok(Math.abs(controller.networkState.rotation.eulerY-target)<EPS);

    forward=false;
    jump=true;
    manager.update(1/30);
    assert.equal(controller.characterOnGround,false);
    jump=false;
    camera.theta+=target;
    forward=true;
    manager.update(1/30);
    const partial=controller.networkState.rotation.eulerY;
    assert.ok(Math.abs(partial-(target-10/30))<EPS);
    forward=false;
    manager.update(1/30);
    assert.equal(controller.networkState.rotation.eulerY,partial);
  } finally {
    dispose();
  }
});

test('locomotion crosses both terrain seams on the seeded surface', () => {
  const motion = new ToroidalLocomotion({u: .9999, v: .9999});
  const pose = simulate(motion, 2, 60, {right: 1, forward: 1, sprint: true});
  assert.ok(motion.u > 0 && motion.u < .01);
  assert.ok(motion.v > 0 && motion.v < .01);
  assert.equal(pose.grounded, true);
  assert.equal(motion.height, terrainElevation(motion.u, motion.v));
});

test('matched inputs at 30 and 120 Hz produce the same grounded pose', () => {
  const start = {u: .997, v: .999};
  const slow = new ToroidalLocomotion(start);
  const fast = new ToroidalLocomotion(start);
  const action = {forward: .8, right: -.3, yaw: .4, sprint: true};
  assert.deepEqual(simulate(slow, 3, 30, action), simulate(fast, 3, 120, action));
});

test('jump rises along the local up axis and lands at the same point on every face', () => {
  for (const v of [0, .25, .5, .75]) {
    const motion = new ToroidalLocomotion({u: .42, v, ground: () => 6});
    const start = motion.pose();
    const {position, grounded} = simulate(motion, .2, 60, {jump: true});
    assert.equal(grounded, false);
    const offset = new Vector3(position.x - start.position.x, position.y - start.position.y, position.z - start.position.z);
    const frame = terrainFrame(.42, v);
    assert.ok(offset.length() > .5);
    assert.ok(offset.normalize().distanceTo(new Vector3(...frame.up)) < EPS);
    assert.deepEqual(simulate(motion, 1.25, 60, {jump: true}), start);
  }
});

test('the existing position-and-yaw wire shape reconstructs local up and heading', () => {
  const yaw = -.8;
  for (const [u, v] of [[0, 0], [.999999, .25], [.47, .5], [.002, .75]]) {
    const {position, rotation} = new ToroidalLocomotion({u, v, yaw}).pose();
    const remote = JSON.parse(JSON.stringify({position, rotation}));
    const first = toroidalRotation(position, rotation.eulerY);
    const second = toroidalRotation(remote.position, remote.rotation.eulerY, new Quaternion());
    assert.ok(first.angleTo(second) < 1e-7);
    const frame = terrainFrame(u, v);
    const observedUp = new Vector3(0, 1, 0).applyQuaternion(second);
    const observedHeading = new Vector3(0, 0, 1).applyQuaternion(second);
    const expectedHeading = new Vector3(...frame.aroundTube).multiplyScalar(Math.cos(yaw))
      .addScaledVector(new Vector3(...frame.alongRing), Math.sin(yaw));
    assert.ok(observedUp.distanceTo(new Vector3(...frame.up)) < EPS);
    assert.ok(observedHeading.distanceTo(expectedHeading) < EPS);
  }
});

test('radial motion can complete a lap around the ring on a level reference surface', () => {
  const terrain = {majorRadius: 100, tubeRadius: 30};
  const motion = new ToroidalLocomotion({u: .012, v: .75, ground: () => 0, terrain});
  let wraps = 0;
  let previousU = motion.u;
  for (let i = 0; i < 80 * 60; i += 1) {
    motion.update(1 / 60, {right: 1, sprint: true});
    if (motion.u < previousU) wraps += 1;
    previousU = motion.u;
  }
  assert.equal(wraps, 1);
  assert.ok(motion.u > .02 && motion.u < .04);
  assert.equal(motion.v, .75);
  assert.equal(motion.height, 0);
});

test('the seeded shore supports wading, a deep crossing and return to dry land', () => {
  const motion = new ToroidalLocomotion({u: .0155,v: .237});
  const seen = new Set();
  for (let frame = 0; frame < 55 * 60; frame += 1) {
    motion.update(1/60,{forward:1,sprint:true});
    const depth=terrainWaterDepth(motion.u,motion.v);
    if (depth===0) seen.add('dry');
    else if (depth<.8) seen.add('wading');
    else if (depth>2&&motion.grounded) {
      seen.add('floating');
      assert.ok(motion.height > terrainElevation(motion.u,motion.v) + 1);
      assert.ok(motion.height > TOROIDAL_TERRAIN.waterLevel - 1);
      assert.ok(motion.crossSpeed < 4);
    }
    if(seen.has('floating')&&depth===0&&motion.v>.27)break;
  }
  assert.deepEqual([...seen],['dry','wading','floating']);
  assert.equal(terrainWaterDepth(motion.u,motion.v),0);
  assert.ok(motion.v>.27);
});

test('the authored spur can be followed from the first shore to the inner overlook',()=>{
  const motion=new ToroidalLocomotion(toroidalSpurPoint(.309));
  const destination=TOROIDAL_OVERLOOK.v,{waterLevel,majorRadius,tubeRadius}=TOROIDAL_TERRAIN;
  const here=new Vector3(),next=new Vector3(),direction=new Vector3(),axis=new Vector3();
  let dove=false,resurfaced=false;
  for(let frame=0;frame<260*60&&motion.v<destination-.00035;frame++){
    const point=toroidalSpurPoint(Math.min(destination,motion.v+.0032));
    const ground=terrainElevation(point.u,point.v);
    const position=motion.pose().position;
    here.set(position.x,position.y,position.z);
    direction.fromArray(terrainPosition(point.u,point.v,Math.max(ground,waterLevel-.96))).sub(here);
    const {alongRing,aroundTube}=terrainFrame(motion.u,motion.v);
    const yaw=Math.atan2(direction.dot(axis.fromArray(alongRing)),direction.dot(axis.fromArray(aroundTube)));
    const vertical=motion.v>.345&&motion.v<.356?-1:motion.v>=.356&&!resurfaced?1:0;
    motion.update(1/60,{forward:1,yaw,vertical});
    const after=motion.pose().position;
    assert.ok(next.set(after.x,after.y,after.z).distanceTo(here)<.145);
    const delta=motion.u-toroidalSpurPoint(motion.v).u;
    const radius=majorRadius+(tubeRadius+motion.height)*Math.cos(motion.v*2*Math.PI);
    assert.ok(Math.abs(delta-Math.round(delta))*radius*2*Math.PI<2);
    dove ||= motion.swimming&&motion.height<waterLevel-3;
    resurfaced ||= dove&&motion.height>=waterLevel-1&&terrainWaterDepth(motion.u,motion.v)>3;
  }
  assert.ok(dove&&resurfaced&&motion.grounded);
  assert.ok(Math.abs(motion.v-destination)<.00035);
  assert.ok(Math.abs(motion.u-TOROIDAL_OVERLOOK.u)<.0004);
  assert.equal(terrainWaterDepth(motion.u,motion.v),0);
  assert.equal(motion.height,terrainElevation(motion.u,motion.v));
  assert.ok(motion.height>35);
});

test('a continuous route completes the ring on the production seed', () => {
  const motion = new ToroidalLocomotion({u:0,v:.25});
  let crossed=false;
  let traversedWater=false;
  for(let frame=0;frame<45*60*10;frame++){
    const previous=motion.u;
    motion.update(.1,{right:1,sprint:true});
    traversedWater ||= terrainWaterDepth(motion.u,motion.v)>2;
    if(motion.u<previous){
      crossed=true;
      break;
    }
  }
  assert.equal(crossed,true);
  assert.equal(traversedWater,true);
  assert.equal(motion.v,.25);
});


test('flight climbs, hovers, descends and returns to the seeded surface',()=>{
  const pilot=new ToroidalLocomotion({u:.013,v:.26});
  const base=pilot.height;
  const advance=(frames,controls)=>{
    for(let i=0;i<frames;i++)pilot.update(1/60,controls);
  };
  advance(60,{flight:true,vertical:1});
  assert.ok(pilot.height>base+4.8);
  const hover=pilot.height;
  advance(60,{flight:true});
  assert.equal(pilot.height,hover);
  advance(30,{flight:true,vertical:-1});
  assert.ok(pilot.height<hover-2.4);
  advance(120,{});
  assert.equal(pilot.height,base);
  assert.equal(pilot.grounded,true);
});

test('descent enters the water and swimming can reach the bottom and resurface',()=>{
  const terrain={...TOROIDAL_TERRAIN,waterLevel:-3};
  const motion=new ToroidalLocomotion({u:.1,v:.2,terrain,ground:()=>-12});
  assert.ok(motion.height>terrain.waterLevel-1);
  simulate(motion,1,60,{vertical:-1});
  assert.equal(motion.swimming,true);
  assert.ok(motion.height<terrain.waterLevel-2);
  simulate(motion,6,60,{vertical:-1});
  assert.equal(motion.height,-12);
  simulate(motion,5,60,{vertical:1});
  assert.equal(motion.swimming,false);
  assert.ok(motion.height>=terrain.waterLevel-1);
});

test('crouching holds the lip of a ledge instead of walking off it',()=>{
  const terrain={...TOROIDAL_TERRAIN,waterLevel:-500};
  const ground=(u,v)=>v<.201?0:-2;
  const start={u:.1,v:.2009,terrain,ground};
  const careful=new ToroidalLocomotion(start);
  simulate(careful,2,60,{forward:1,crouch:true});
  assert.ok(careful.v<.201);
  assert.equal(careful.height,0);
  const ordinary=new ToroidalLocomotion(start);
  simulate(ordinary,2,60,{forward:1});
  assert.ok(ordinary.v>.201);
  assert.equal(ordinary.height,-2);
});

test('boost flight travels at least three times the flat ground run speed',()=>{
  const motion=height=>new ToroidalLocomotion({u:.02,v:.25,height,ground:()=>18});
  const run=motion(18),fly=motion(32);
  const speeds=[run,fly].map((pilot,index)=>{
    const input={forward:1,sprint:true,flight:index===1};
    const start=simulate(pilot,1,60,input).position;
    const end=simulate(pilot,1,60,input).position;
    return new Vector3().copy(end).distanceTo(start);
  });
  assert.ok(speeds[0]>7.9&&speeds[0]<8.1);
  assert.ok(speeds[1]>=3*speeds[0]&&speeds[1]<25.1);
});

test('submerged flight keeps its speed and altitude until it is steered or released',()=>{
  const terrain={...TOROIDAL_TERRAIN,waterLevel:-3};
  const launch=-6;
  const pilot=new ToroidalLocomotion({u:.1,v:.2,height:launch,terrain,ground:()=>-12});
  assert.equal(pilot.swimming,true);

  simulate(pilot,1,60,{flight:true,forward:1,sprint:true});
  assert.equal(pilot.swimming,false);
  assert.equal(pilot.height,launch);
  assert.ok(Math.hypot(pilot.ringSpeed,pilot.crossSpeed)>24);

  simulate(pilot,.25,60,{flight:true,vertical:-1});
  assert.ok(pilot.height<launch-1.15);
  const turningOff=pilot.height;
  simulate(pilot,.25,60,{});
  assert.equal(pilot.swimming,true);
  assert.equal(pilot.height,turningOff);

  simulate(pilot,1.2,60,{flight:true,vertical:1});
  assert.equal(pilot.swimming,false);
  assert.ok(pilot.height>terrain.waterLevel);
});

test('boost includes vertical thrust and keeps a diagonal dive within its speed',()=>{
  const make=()=>new ToroidalLocomotion({u:.02,v:.25,height:30,ground:()=>-40,cameraSteering:true});
  const vertical=make();
  simulate(vertical,1,60,{flight:true,sprint:true,vertical:-1});
  assert.ok(Math.abs(vertical.height-5)<1e-7);
  const diagonal=make();
  const component=Math.SQRT1_2;
  const input={flight:true,sprint:true,forward:component,climb:-component};
  simulate(diagonal,1,60,input);
  const from=diagonal.pose().position;
  const to=simulate(diagonal,.5,60,input).position;
  assert.ok(Math.abs(new Vector3().copy(to).distanceTo(from)-12.5)<.15);
  simulate(diagonal,5,60,input);
  assert.equal(diagonal.height,-40);
});

test('camera-relative altitude steering projects forward only and leaves float cruising level',async()=>{
  const {steerToroidalFlight}=await import('../src/toroidal-mml.mjs');
  const steep=Math.PI/4;
  const w=steerToroidalFlight(Math.PI,steep);
  assert.ok(w.climb<-.5);
  assert.ok(Math.abs(Math.hypot(w.forward,w.climb)-1)<EPS);
  assert.ok(steerToroidalFlight(0,steep).climb>.5);
  assert.equal(steerToroidalFlight(Math.PI/2,steep,true).climb,0);
  const diagonal=steerToroidalFlight(3*Math.PI/4,steep);
  assert.ok(diagonal.climb>w.climb&&diagonal.climb<0);
  assert.ok(Math.abs(Math.hypot(diagonal.forward,diagonal.climb)-1)<EPS);
  assert.equal(steerToroidalFlight(null,steep).forward,0);
  assert.equal(steerToroidalFlight(Math.PI,1.26,true).climb,0);
  assert.ok(steerToroidalFlight(Math.PI,steep,true).climb<-.5);
});

test('signed pitch gives continuous thrust past vertical into both loops',async()=>{
  const {steerToroidalFlight}=await import('../src/toroidal-mml.mjs');
  const steering=degrees=>steerToroidalFlight(Math.PI,Math.PI/2,false,degrees*Math.PI/180);
  for(const sign of [-1,1]){
    assert.ok(steering(sign*89).climb*sign>.99);
    assert.ok(steering(sign*91).climb*sign>.99);
    assert.ok(Math.cos(steering(sign*89).direction)<0);
    assert.ok(Math.cos(steering(sign*91).direction)>0);
    assert.ok(steering(sign*269).climb*sign<-.99);
    assert.ok(Math.cos(steering(sign*359).direction)<0);
  }
});

test('the same loop steering traces a loop through clear air and deep water',async()=>{
  const {steerToroidalFlight}=await import('../src/toroidal-mml.mjs');
  for(const flight of [true,false])for(const sign of [-1,1]){
    const height=flight?12:-18;
    const motion=new ToroidalLocomotion({u:.4,v:.2,height,ground:()=>-35,cameraSteering:true});
    const path=[];
    for(let frame=0;frame<240;frame++){
      const {direction,forward,climb}=steerToroidalFlight(Math.PI,Math.PI/2,false,sign*Math.PI*2*frame/240);
      motion.update(1/60,{flight,travelYaw:Math.PI+direction,forward,climb});
      path.push({height:motion.height,cross:motion.crossSpeed});
    }
    assert.ok((path[119].height-height)*sign>(flight?5:2));
    assert.ok(path[119].cross<-.6);
    assert.ok(path[239].cross>.6);
    assert.ok(Math.abs(path[239].height-height)<.03);
    assert.equal(motion.swimming,!flight);
  }
});

test('the second tap adds one airborne jump and does not arm a third',()=>{
  const motion=new ToroidalLocomotion({u:.42,v:.25,ground:()=>0});
  simulate(motion,.12,60,{jump:true});
  assert.equal(motion.grounded,false);
  assert.equal(motion.doubleJumpCount,0);
  simulate(motion,.05,60,{doubleJump:true});
  assert.equal(motion.doubleJumpCount,1);
  assert.ok(motion.radialSpeed>4);
  simulate(motion,.9,60,{doubleJump:true});
  assert.equal(motion.doubleJumpCount,1);
  assert.equal(motion.grounded,true);
});

test('holding a fixed pitch keeps climbing or descending until the pilot changes it',()=>{
  for(const sign of [-1,1]){
    const motion=new ToroidalLocomotion({u:.4,v:.25,height:35,ground:()=>0,cameraSteering:true});
    function fly(pitch,duration){
      const {direction,forward,climb}=steerToroidalFlight(Math.PI,Math.PI/2,false,pitch);
      const start=motion.height;
      simulate(motion,duration,90,{flight:true,forward,climb,yaw:0,travelYaw:direction-Math.PI});
      assert.equal(motion.yaw,0);
      return motion.height-start;
    }
    // A fixed vertical intent remains vertical and doesn't reverse on its own.
    assert.ok(fly(sign*Math.PI/2,2)*sign>9.9);
    assert.ok(Math.hypot(motion.ringSpeed,motion.crossSpeed)<1e-10);
    assert.ok(fly(sign*Math.PI,.6)**2<1e-8);
    assert.ok(motion.crossSpeed<-4.9);
    assert.ok(fly(sign*3*Math.PI/2,2)*sign<-9.9);
    assert.ok(fly(sign*2*Math.PI,.6)**2<1e-8);
    assert.ok(motion.crossSpeed>4.9);
  }
});

test('flight look consumes only the pointer displacement without snapping back on release',()=>{
  const document=new EventTarget(),canvas=new EventTarget();
  Object.assign(document,{
    defaultView:new EventTarget(),
    body:{style:{}},
    exitPointerLock(){this.pointerLockElement=null;},
  });
  Object.assign(canvas,{
    ownerDocument:document,clientWidth:600,clientHeight:400,
    requestPointerLock(){document.pointerLockElement=this;},
  });
  const camera={
    isFlyCameraOn:()=>false,activePointers:new Map(),
    phi:Math.PI/2,targetPhi:Math.PI/2,targetTheta:0,minPolarAngle:.15,maxPolarAngle:3,
  };
  const release=bindWorldOrbitInput(camera,canvas,()=>.5,undefined,undefined,undefined,()=>true);
  const emit=(target,type,fields)=>{
    const event=new Event(type,{cancelable:true});
    Object.assign(event,{pointerType:'mouse',pointerId:1,...fields});
    target.dispatchEvent(event);
  };
  for(const sign of [-1,1]){
    camera.phi=camera.targetPhi=Math.PI/2;
    emit(canvas,'pointerdown',{button:2});
    const turn={buttons:2,movementX:0,movementY:-100*sign};
    emit(document,'pointermove',turn);
    assert.equal(camera.phi,Math.PI/2+2.5*sign);
    assert.equal(camera.targetPhi,camera.phi);
    emit(document,'pointermove',{...turn,movementY:0});
    assert.equal(camera.phi,Math.PI/2+2.5*sign);
    emit(document,'pointermove',turn);
    emit(document,'pointerup',{button:2});
    assert.equal(camera.phi,Math.PI/2+5*sign);
    assert.equal(camera.targetPhi,camera.phi);
  }
  release();
});

test('a left drag orbits the camera alone and a right drag steers body and camera together',()=>{
  const document=new EventTarget(),canvas=new EventTarget();
  Object.assign(document,{defaultView:new EventTarget(),body:{style:{}},exitPointerLock(){this.pointerLockElement=null;}});
  Object.assign(canvas,{ownerDocument:document,clientWidth:600,clientHeight:400,requestPointerLock(){document.pointerLockElement=this;}});
  const camera={isFlyCameraOn:()=>false,activePointers:new Map(),theta:0,phi:1.4,targetTheta:0,targetPhi:1.4,minPolarAngle:.15,maxPolarAngle:3};
  const release=bindWorldOrbitInput(camera,canvas,()=>.5,undefined,{
    available:()=>false,overControl:event=>event.clientX===10,
  });
  const emit=(target,type,fields)=>{
    const event=new Event(type,{cancelable:true});
    Object.assign(event,{pointerType:'mouse',pointerId:1,...fields});
    target.dispatchEvent(event);
  };
  const orbit=(dTheta,dPhi)=>{camera.targetTheta+=dTheta;camera.theta=camera.targetTheta;camera.targetPhi+=dPhi;camera.phi=camera.targetPhi;};
  release.look(false,1/60);
  // Left drag: the camera turns, the steering angles stay put.
  emit(canvas,'pointerdown',{button:0});
  orbit(1.2,.3);
  camera.theta=.5; camera.phi=1.55; // The rendered camera is still easing.
  let view=release.look(true,1/60);
  assert.ok(Math.abs(view.theta)<1e-9&&Math.abs(view.phi-1.4)<1e-9,JSON.stringify(view));
  camera.targetTheta+=.2; // A final event arrives before the next game frame.
  emit(document,'pointerup',{button:0});
  // Released and still: the framed view stays for a photo.
  view=release.look(false,1/60);
  assert.ok(Math.abs(camera.targetTheta-1.4)<1e-9&&Math.abs(view.theta)<1e-9);
  // Moving again preserves both the shot and the prior steering direction.
  for(let i=0;i<120;i++){view=release.look(true,1/60);camera.theta=camera.targetTheta;camera.phi=camera.targetPhi;}
  assert.ok(Math.abs(camera.targetTheta-1.4)<1e-9&&Math.abs(view.theta)<1e-9,JSON.stringify({camera,view}));
  // Right drag: steering follows the camera immediately.
  emit(canvas,'pointerdown',{button:0});
  orbit(.8,0);
  release.look(false,1/60);
  emit(document,'pointerup',{button:0});
  emit(canvas,'pointerdown',{button:2});
  view=release.look(false,1/60);
  assert.ok(Math.abs(view.theta-camera.theta)<1e-9);
  emit(document,'pointerup',{button:2});
  // A touch orbits the world first. The HUD stick shares the canvas and
  // must let the body adopt the new heading while the stick is held.
  const touch={pointerType:'touch',pointerId:2,button:0};
  emit(canvas,'pointerdown',touch);
  orbit(1.3,0);
  view=release.look(false,1/60);
  assert.ok(Math.abs(camera.theta-view.theta-1.3)<1e-9);
  emit(document,'pointerup',touch);
  emit(canvas,'pointerdown',{...touch,pointerId:3,clientX:10});
  for(let i=0;i<120;i++)view=release.look(true,1/60);
  assert.ok(Math.abs(view.theta-camera.theta)<.01,JSON.stringify({camera,view}));
  emit(document,'pointerup',{...touch,pointerId:3});
  release();
});
