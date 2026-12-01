import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,BoxGeometry,Mesh,MeshBasicMaterial,Scene,Vector3} from 'three';
import {CompanionRoomClearance} from '../src/companion-room-clearance.mjs';
import {CompanionTransfer} from '../src/companion-transfer.mjs';
import {passageAt,upperLandingCollision} from '../src/interior-geometry.mjs';
import {loadCompanion} from '../tools/avatar-motion/rig.mjs';
import {ToroidalLocomotion,toroidalRotation} from '../src/toroidal-locomotion.mjs';
import {terrainCoordinates,TOROIDAL_SPAWN} from '../src/toroidal-terrain.mjs';

function boxes(...geometry){
  const hit=new Vector3();
  return {raycastFirst:(ray,max)=>{
    const distances=geometry.map(box=>ray.intersectBox(box,hit)?
      ray.origin.distanceTo(hit):Infinity).filter(distance=>distance<max);
    return distances.length?[Math.min(...distances)]:null;
  }};
}

test('the companion avoids the Matter table on arrival and when taking a step',()=>{
  const floor=new Box3(new Vector3(-6,-.1,-6),new Vector3(6,.1,6));
  const table=new Box3(new Vector3(-1.36,.1,-1.22),new Vector3(1.36,1.058,.36));
  const colliders=boxes(floor,table);
  const clearance=new CompanionRoomClearance();
  const leader=new Vector3(2.152,.1,.338);
  const desired=new Vector3(.85,.1,-.12);
  assert.equal(clearance.clear(leader,desired,colliders),false);
  assert.equal(clearance.chooseTarget(leader,desired,colliders,true),true);
  assert.ok(clearance.clear(leader,desired,colliders));
  const last=desired.clone();
  desired.set(.85,1.18,-.12);
  assert.equal(clearance.chooseTarget(new Vector3(2.152,1.18,.338),desired,colliders,false),true);
  assert.deepEqual(desired.toArray(),last.toArray());
  const beside=new Vector3(1.77,.1,-.25),step=new Vector3(1.27,.1,-.25);
  assert.equal(clearance.clear(beside,step,colliders),false);
  assert.equal(clearance.step(beside,step,colliders),true);
  assert.ok(step.x>=1.65);
});

test('the companion uses the stair between the actual landing rails without intersecting the visitor',()=>{
  const {door}=passageAt({level:-1},{kind:'door'},0,{level:0},true);
  const leader=new Vector3(door.x,door.y,door.z);
  const geometry=[...upperLandingCollision(0).matchAll(/<m-cube x="([^"]+)" y="([^"]+)" z="([^"]+)" width="([^"]+)" height="([^"]+)" depth="([^"]+)"/g)]
    .map(parts=>{
      const [x,y,z,width,height,depth]=parts.slice(1).map(Number);
      return new Box3().setFromCenterAndSize(new Vector3(x-3,y,z-5.86),new Vector3(width,height,depth));
    });
  const colliders=boxes(...geometry);
  const clearance=new CompanionRoomClearance();
  for(const sign of [1,-1]){
    const target=leader.clone().add(new Vector3(1.35*sign,0,.6075*sign));
    assert.equal(clearance.chooseTarget(leader,target,colliders,true),true);
    assert.ok(clearance.clear(leader,target,colliders));
    assert.ok(leader.distanceTo(target)>=.8);
    assert.ok(Math.abs(target.x-leader.x)<.65);
  }
  clearance.reset();
  assert.equal(clearance.chooseTarget(leader,leader.clone(),boxes(),true),false);
});

test('companion recovers from a blocked route nearby without transferring while making progress',()=>{
  const clearance=new CompanionRoomClearance();
  const root=new Vector3(0,.1,0),target=new Vector3(0,.1,4);
  const wall={raycastFirst:ray=>ray.direction.y<0?[1.27]:[.15]};
  for(let frame=0;frame<16;frame++){
    assert.equal(clearance.needsTransfer(root,target,.1),false);
    assert.equal(clearance.step(root,new Vector3(0,.1,.1),wall),false);
  }
  assert.equal(clearance.needsTransfer(root,target,.1),true);
  assert.equal(clearance.needsTransfer(root.setZ(.32),target,.1),false);
});

test('catch-up transfer relocates when invisible and restores original rendering',()=>{
  const scene=new Scene(),root=new Mesh(new BoxGeometry(),new MeshBasicMaterial());
  root.castShadow=true;
  scene.add(root);
  const transfer=new CompanionTransfer(scene);
  transfer.begin();
  assert.equal(transfer.advance(.08),false);
  transfer.paint(root,false);
  assert.ok(root.material.opacity>0&&root.material.opacity<1);
  assert.equal(transfer.advance(.1),true);
  transfer.paint(root,true);
  assert.equal(root.material.opacity,0);
  assert.equal(transfer.advance(.12),false);
  transfer.paint(root,false);
  assert.ok(root.material.opacity>0&&root.material.opacity<1);
  assert.equal(transfer.advance(.2),false);
  assert.equal(root.material.opacity,1);
  assert.equal(root.material.transparent,false);
  assert.equal(root.castShadow,true);
  transfer.dispose();
  assert.deepEqual(scene.children,[root]);
  root.geometry.dispose();root.material.dispose();
});


test('a straight exterior sprint settles without a rebound at 20 or 60 Hz',async()=>{
  const {x,y,z}=TOROIDAL_SPAWN;
  const start=terrainCoordinates([x,y,z]);
  const yaw=-Math.PI/2;
  for(const hz of [20,60]){
    const {avatar}=await loadCompanion();
    try{
      const motion=new ToroidalLocomotion({...start,height:start.height});
      let close=false,previousHeading,previousPosition;
      for(let frame=0;frame<7*hz;frame++){
        const time=frame/hz;
        motion.update(1/hz,{forward:time>=1&&time<4?1:0,yaw,sprint:true});
        const {position:{x,y,z}}=motion.pose();
        avatar.update({position:new Vector3(x,y,z),yaw:1.145,outdoor:true,
          visible:true,seconds:1/hz,grounded:true});
        const root=avatar.figure.root;
        if(time>=4){
          const gap=avatar.target.clone().sub(root.position);
          gap.addScaledVector(root.up,-root.up.dot(gap));
          if(gap.length()<.27)close=true;
          if(close)assert.ok(gap.length()<.35,'moves away again after reaching the target');
          const step=root.position.clone().sub(previousPosition);
          assert.ok(step.dot(gap)>=-1e-6,'travels away from a settled follow target');
          const turnLimit=avatar.travelHeading&&avatar.followVelocity.length()>.35?301:201;
          assert.ok(previousHeading.angleTo(root.quaternion)*180/Math.PI*hz<=turnLimit,
            'turns faster than the selected heading limit after release');
        }
        previousHeading=root.quaternion.clone();
        previousPosition=root.position.clone();
      }
      assert.ok(close,'reaches the target after the stop');
      assert.equal(avatar.followResting,true,'latches rest once the player and companion settle');
    }finally{
      avatar.dispose();
    }
  }
});


test('the companion settles at varying positions behind the last moving heading, on foot and in flight',async()=>{
  const {x,y,z}=TOROIDAL_SPAWN;
  const start=terrainCoordinates([x,y,z]);
  const hz=30;
  for(const flight of [false,true]){
    const {avatar}=await loadCompanion();
    const travel=new ToroidalLocomotion({...start,height:start.height+(flight?8:0)});
    const leader=new Vector3(),relative=new Vector3();
    const rests=[];
    function advance(yaw,forward,frames){
      for(let i=0;i<frames;i++){
        travel.update(1/hz,{forward,yaw,flight});
        leader.copy(travel.pose().position);
        avatar.update({position:leader,yaw,outdoor:true,visible:true,seconds:1/hz,grounded:!flight,explicitFlight:flight});
      }
    }
    try{
      for(const yaw of [.5,-1,.5]){
        advance(yaw,1,2*hz);
        advance(yaw,0,2.5*hz);
        const frame=toroidalRotation(leader,yaw).invert();
        relative.subVectors(avatar.figure.root.position,leader).applyQuaternion(frame);
        assert.ok(relative.z<-.68,JSON.stringify({flight,yaw,rest:relative.toArray()}));
        rests.push(relative.clone());
        const atRest=avatar.target.clone();
        advance(yaw+Math.PI,0,hz);
        assert.ok(avatar.target.distanceTo(atRest)<1e-4);
      }
      assert.ok(rests[0].distanceTo(rests[1])>.15||rests[0].distanceTo(rests[2])>.15);
    }finally{
      avatar.dispose();
    }
  }
});

test('close passes animate the companion using the ground distance it actually moves',async()=>{
  for(const hz of [20,60,90]){
    const {avatar}=await loadCompanion();
    try{
      const {figure}=avatar,root=figure.root,player=new Vector3(0,.1,0);
      const before=new Vector3(),realized=new Vector3(),path=new Vector3();
      const pose=figure.pose;
      let sample;
      figure.pose=input=>{sample=input;pose(input);};
      let deflected=0,peakError=0;
      avatar.update({position:player,visible:true,seconds:1/hz});
      path.subVectors(root.position,player).setY(0).normalize();
      for(let frame=0;frame<8*hz;frame++){
        const seconds=frame/hz;
        const pace=seconds>=1&&seconds<1.9?7.3:seconds>=2.25&&seconds<3.4?-6.5:
          seconds>=3.6&&seconds<4.55?5.4:seconds>=5&&seconds<5.45?-3.1:0;
        player.addScaledVector(path,pace/hz);
        before.copy(root.position);
        avatar.update({position:player,visible:true,seconds:1/hz});
        if(sample.reset)continue;
        realized.subVectors(root.position,before).setY(0).multiplyScalar(hz);
        if(realized.distanceTo(avatar.followVelocity)>.25)deflected++;
        peakError=Math.max(peakError,realized.distanceTo(sample.velocity),Math.abs(realized.length()-sample.speed));
      }
      assert.ok(deflected>0,`${hz} Hz: the character crossed the companion's path`);
      assert.ok(peakError<1e-5,`${hz} Hz: pose and ground travel differ by ${peakError} m/s`);
    }finally{
      avatar.dispose();
    }
  }
});

test('a lateral step leads with the near foot and keeps the rendered toes apart',async()=>{
  for(const hz of [20,60,90]){
    for(const side of [1,-1]){
      const {avatar}=await loadCompanion();
      try{
        const {figure}=avatar,root=figure.root,seconds=1/hz,speed=1.4;
        const up=new Vector3(0,1,0);
        root.quaternion.setFromAxisAngle(up,side>0?.65:1.57);
        const right=new Vector3(1,0,0).applyQuaternion(root.quaternion);
        const velocity=right.clone().multiplyScalar(side*speed),still=new Vector3();
        const frame=root.getObjectByName('root'),rest=frame.quaternion.clone().invert();
        const bank=new Vector3();
        const feet=figure.gait.limbs,anchors=new Map();
        figure.pose({seconds,velocity:still,reset:true});
        let first=null,stance=Infinity,lean=0,plantedDrift=0;
        for(let index=0;index<2*hz;index++){
          root.position.addScaledVector(velocity,seconds);
          figure.pose({seconds,speed,velocity});
          if(first===null)first=feet.find(foot=>!foot.planted)?.side??null;
          root.updateWorldMatrix(true,true);
          const toes=feet.map(limb=>{
            const toe=limb.foot.localToWorld(new Vector3(0,-.115,-.126));
            if(!limb.planted)anchors.delete(limb);
            else if(anchors.has(limb))plantedDrift=Math.max(plantedDrift,anchors.get(limb).distanceTo(toe));
            else anchors.set(limb,toe.clone());
            return toe;
          });
          stance=Math.min(stance,toes[1].sub(toes[0]).dot(right));
          bank.copy(up).applyQuaternion(frame.quaternion.clone().multiply(rest));
          lean=Math.max(lean,side*bank.x);
        }
        assert.equal(first,side,`${hz} Hz: the foot toward travel steps first`);
        assert.ok(stance>.085,`${hz} Hz: rendered toe separation ${stance} m`);
        assert.ok(plantedDrift<.005,`${hz} Hz: planted contact drifts ${plantedDrift} m`);
        assert.ok(lean>.035,`${hz} Hz: torso leans into the sidestep`);
        for(let index=0;index<hz;index++)figure.pose({seconds,velocity:still});
        bank.copy(up).applyQuaternion(frame.quaternion.clone().multiply(rest));
        assert.ok(Math.abs(bank.x)<.005,`${hz} Hz: torso settles after stopping`);
      }finally{
        avatar.dispose();
      }
    }
  }
});

test('a swing opens for a lateral move that starts before the body turns',async()=>{
  const {avatar}=await loadCompanion();
  try{
    const {figure}=avatar,root=figure.root,seconds=1/60,speed=1.4;
    const up=new Vector3(0,1,0),right=new Vector3(),velocity=new Vector3();
    const turnAt=.54,headingDelay=.08;
    figure.pose({seconds,velocity,reset:true});
    let clearance=Infinity;
    for(let index=0;index<60;index++){
      const time=index*seconds;
      const turn=Math.max(0,Math.min(1,(time-turnAt-headingDelay)/.44));
      const lateral=time>=turnAt;
      root.quaternion.setFromAxisAngle(up,turn*Math.PI/2);
      velocity.set(lateral?speed:0,0,lateral?0:speed);
      root.position.addScaledVector(velocity,seconds);
      figure.pose({seconds,speed,velocity});
      if(!lateral||time>turnAt+headingDelay+.14)continue;
      const [leftToe,rightToe]=figure.gait.limbs.map(limb=>limb.foot.localToWorld(new Vector3(0,-.115,-.126)));
      right.set(1,0,0).applyQuaternion(root.quaternion);
      clearance=Math.min(clearance,rightToe.sub(leftToe).dot(right));
    }
    assert.ok(Number.isFinite(clearance)&&clearance>.11,`toe clearance after turn: ${clearance} m`);
  }finally{
    avatar.dispose();
  }
});

test('the listening companion approaches from the front and switches to focus',async()=>{
  const {avatar}=await loadCompanion();
  const frame={position:new Vector3(),yaw:0,outdoor:false,visible:true,seconds:1/60};
  try{
    for(let i=0;i<90;i++)avatar.update(frame);
    assert.ok(avatar.figure.root.position.z<0);
    for(let i=0;i<150;i++)avatar.update({...frame,listening:true});
    assert.ok(avatar.figure.root.position.z>1);
    assert.ok(new Vector3(0,0,1).applyQuaternion(avatar.figure.root.quaternion).z<0);
    assert.equal(avatar.figure.expression(),'focus');
    avatar.update(frame);
    assert.notEqual(avatar.figure.expression(),'focus');
  }finally{avatar.dispose();}
});
