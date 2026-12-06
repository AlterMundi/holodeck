import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {Bone,Group,Matrix4,Quaternion,Skeleton,SkinnedMesh,Vector3} from 'three';
import {bindHumanoidCrouch} from '../src/humanoid-crouch.mjs';
import {bindFlightAvatarAnimation} from '../src/flight-avatar-animation.mjs';
import {bindHumanoidFlightRig} from '../src/humanoid-flight-poses.mjs';
import {terrainElevation,terrainPosition} from '../src/toroidal-terrain.mjs';

function avatar(file){
  const bytes=readFileSync(new URL('../public/assets/'+file,import.meta.url));
  const length=bytes.readUInt32LE(12);
  const {nodes,skins,accessors,bufferViews,scenes}=JSON.parse(bytes.toString('utf8',20,20+length));
  const {joints,inverseBindMatrices}=skins[0];
  const bones=new Set(joints);
  const objects=nodes.map((entry,index)=>{
    const object=bones.has(index)?new Bone():new Group();
    object.name=entry.name;
    if(entry.translation)object.position.fromArray(entry.translation);
    if(entry.rotation)object.quaternion.fromArray(entry.rotation);
    if(entry.scale)object.scale.fromArray(entry.scale);
    return object;
  });
  nodes.forEach((entry,index)=>{for(const child of entry.children??[])objects[index].add(objects[child]);});
  const {bufferView,byteOffset=0,count}=accessors[inverseBindMatrices];
  const start=28+length+(bufferViews[bufferView].byteOffset??0)+byteOffset;
  const inverse=Array.from({length:count},(_,i)=>new Matrix4().fromArray(
    Array.from({length:16},(_,j)=>bytes.readFloatLE(start+i*64+j*4))));
  const root=new Group(),mesh=new SkinnedMesh();
  for(const node of scenes[0].nodes)mesh.add(objects[node]);
  mesh.skeleton=new Skeleton(joints.map(index=>objects[index]),inverse);
  root.add(mesh);
  return {root,mesh};
}

test('descent and contact continue each arm from the displayed pose on both rigs',()=>{
  for(const file of ['avatar-1-bodyA-skin01.glb','avatar-2-bodyB-skin03.glb'])for(const fps of [20,60,120]){
    const step=1/fps;
    function sequence(softLanding,direct){
      const {root,mesh}=avatar(file);
      root.rotateZ(.21);root.rotateY(1.37);
      const rig=bindHumanoidFlightRig(mesh);
      const arms=['upperarm_l','lowerarm_l','upperarm_r','lowerarm_r'].map(name=>mesh.getObjectByName(name));
      const feet=['foot_l','foot_r'].map(name=>mesh.getObjectByName(name));
      function draw(mode,time){
        rig.restore();
        rig.apply(root,{mode,time,step,weight:.92,lowerWeight:mode==='land'?0:1,forward:.88,
          boost:mode==='hover'?1:0,softLanding});
        return {arms:arms.map(bone=>bone.quaternion.clone()),feet:feet.map(bone=>bone.quaternion.clone())};
      }
      let next;
      for(let i=0;i<fps;i++)next=draw('hover',i*step);
      const changes=[];
      for(const mode of direct?['land']:['descend','land']){
        const from=next;
        next=draw(mode,0);
        changes.push(Math.max(...next.arms.map((q,i)=>q.angleTo(from.arms[i]))));
        if(mode==='descend')for(let i=1;i<=Math.ceil(.3*fps);i++)next=draw(mode,i*step);
      }
      const contactFeet=next.feet;
      for(let i=1;i<=Math.ceil(.4*fps);i++)next=draw('land',i*step);
      return {changes,contactFeet,final:next.arms};
    }
    for(const direct of [true,false]){
      const previous=sequence(false,direct),current=sequence(true,direct);
      for(const [i,angle] of current.changes.entries()){
        assert.ok(angle<previous.changes[i]*.35,JSON.stringify({file,fps,direct,i,angle,before:previous.changes[i]}));
      }
      assert.deepEqual(current.contactFeet,previous.contactFeet);
      current.final.forEach((q,i)=>assert.ok(q.clone().normalize().angleTo(previous.final[i].clone().normalize())<1e-5));
    }
  }
});

test('water can interrupt a partially weighted descent without reweighting the visible arms',()=>{
  for(const file of ['avatar-1-bodyA-skin01.glb','avatar-2-bodyB-skin03.glb']){
    const {root,mesh}=avatar(file),rig=bindHumanoidFlightRig(mesh);
    root.rotateZ(.21);root.rotateY(1.37);
    const arms=['upperarm_l','lowerarm_l','upperarm_r','lowerarm_r'].map(name=>mesh.getObjectByName(name));
    const up=new Vector3(0,1,0).applyQuaternion(root.quaternion);
    const point=arms[0].getWorldPosition(new Vector3()).addScaledVector(up,-.06);
    const step=1/60;
    const draw=(mode,time,water=null)=>{
      rig.restore();
      rig.apply(root,{mode,time,water,step,weight:.43,stroke:1,forward:.85,boost:mode==='hover'?1:0});
      return arms.map(bone=>bone.quaternion.clone().normalize());
    };
    for(let i=0;i<30;i++)draw('hover',i*step);
    draw('descend',0);
    const before=draw('descend',step);
    const after=draw('swim',0,{up,point});
    after.forEach((q,i)=>assert.ok(q.angleTo(before[i])<.055,file+' '+i+' '+q.angleTo(before[i])));
    const resumed=draw('hover',0);
    resumed.forEach((q,i)=>assert.ok(q.angleTo(after[i])<.055,file+' '+i+' '+q.angleTo(after[i])));
  }
});

for(const file of ['avatar-1-bodyA-skin01.glb','avatar-2-bodyB-skin03.glb','avatar-3-bodyA-skin05.glb','avatar-4-bodyB-skin07.glb']){
  test('authored flight retargets and restores '+file,()=>{
    const {root,mesh}=avatar(file);
    root.setRotationFromQuaternion(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),1.4));
    const rig=bindHumanoidFlightRig(mesh);
    assert.ok(rig);
    const left=mesh.getObjectByName('upperarm_l'), calf=mesh.getObjectByName('calf_l');
    const stock=left.quaternion.clone();
    const foot=mesh.getObjectByName('foot_l');
    const ankle=foot.position.clone();
    for(const mode of ['lift','hover','descend','land','swim']){
      for(let frame=0;frame<20;frame++){
        rig.restore();
        rig.apply(root,{mode,time:mode==='swim'?.10:.4,forward:.85,weight:1,lowerWeight:mode==='land'?0:1,step:.05});
      }
      assert.ok(left.quaternion.angleTo(stock)>.05,mode+' '+left.quaternion.angleTo(stock));
      assert.ok(left.quaternion.toArray().every(Number.isFinite));
      if(mode==='land')assert.ok(foot.position.equals(ankle));
      const target=mesh.getObjectByName('lowerarm_l').getWorldPosition(new Vector3()).sub(left.getWorldPosition(new Vector3()))
        .applyQuaternion(root.quaternion.clone().invert()).normalize();
      if(mode==='hover')assert.ok(target.x>.28&&target.y<-.35&&target.z<-.10);
      if(mode==='descend')assert.ok(target.y<-.5);
      assert.ok(calf.quaternion.toArray().every(Number.isFinite));
      rig.restore();
      assert.ok(left.quaternion.equals(stock));
      assert.ok(foot.position.equals(ankle));
    }
  });
  test('crouch retains scaled and rotated stock ankle positions for '+file,()=>{
    const {root,mesh}=avatar(file);
    root.rotateZ(.31);
    root.rotateY(1.29);
    root.position.set(1800,20,513);
    const rig=bindHumanoidCrouch(mesh);
    assert.ok(rig);
    const get=name=>mesh.getObjectByName(name);
    const feet=['foot_l','foot_r'].map(get);
    const thighs=['thigh_l','thigh_r'].map(get);
    const knees=['calf_l','calf_r'].map(get);
    const thighRest=thighs.map(thigh=>thigh.quaternion.clone());
    const lateral=new Vector3(1,0,0).applyQuaternion(root.quaternion);
    const forward=new Vector3(0,0,1).applyQuaternion(root.quaternion);
    const pelvis=get('pelvis');
    const up=new Vector3(0,1,0).applyQuaternion(root.quaternion);
    for(const scale of [.5,1,2]){
      root.scale.setScalar(scale);
      for(const stride of [0,.22,-.19]){
        thighs.forEach((thigh,side)=>{
          thigh.quaternion.copy(thighRest[side]);
          const local=lateral.clone().applyQuaternion(thigh.getWorldQuaternion(new Quaternion()).invert());
          thigh.rotateOnAxis(local,side?-stride:stride);
        });
        const ankles=feet.map(foot=>foot.getWorldPosition(new Vector3()));
        const orientations=feet.map(foot=>foot.getWorldQuaternion(new Quaternion()));
        const stockHip=pelvis.getWorldPosition(new Vector3());
        for(const weight of [.06,.12,.35,.6,1]){
          rig.apply(root,weight);
          const lower=stockHip.clone().sub(pelvis.getWorldPosition(new Vector3())).dot(up);
          assert.ok(lower>.12*scale*weight*weight);
          feet.forEach((foot,side)=>{
            assert.ok(foot.getWorldPosition(new Vector3()).distanceTo(ankles[side])<.001*scale);
            assert.ok(foot.getWorldQuaternion(new Quaternion()).angleTo(orientations[side])<.001);
          });
          if(weight>=.35)knees.forEach((knee,side)=>{
            const hip=thighs[side].getWorldPosition(new Vector3());
            const axis=ankles[side].clone().sub(hip).normalize();
            const pole=knee.getWorldPosition(new Vector3()).sub(hip);
            pole.addScaledVector(axis,-pole.dot(axis));
            assert.ok(pole.dot(forward)>0);
          });
          rig.apply(root,weight);
          rig.restore();
          assert.ok(pelvis.getWorldPosition(new Vector3()).distanceTo(stockHip)<1e-6);
        }
      }
    }
  });

}

test('leaving a constrained surface stroke blends into flight without a hand jump',()=>{
  const step=1/60;
  for(const file of ['avatar-1-bodyA-skin01.glb','avatar-2-bodyB-skin03.glb']){
    const {root,mesh}=avatar(file);
    root.rotateZ(.31);
    root.rotateY(1.29);
    const rig=bindHumanoidFlightRig(mesh);
    const arm=mesh.getObjectByName('upperarm_l');
    const hand=mesh.getObjectByName('hand_l');
    const up=new Vector3(0,1,0).applyQuaternion(root.quaternion);
    const point=arm.getWorldPosition(new Vector3()).addScaledVector(up,-.06);
    const water={up,point};
    const height=()=>hand.getWorldPosition(new Vector3()).sub(point).dot(up);
    const arms=['upperarm_l','lowerarm_l','upperarm_r','lowerarm_r'].map(name=>mesh.getObjectByName(name));
    const pose=()=>arms.map(bone=>bone.getWorldQuaternion(new Quaternion()));
    const stroke={mode:'swim',time:.25,stroke:1,weight:1,step,water};
    const climb={mode:'hover',time:.25,climb:1,weight:1,step};
    const draw=parameters=>{rig.restore();rig.apply(root,parameters);};
    for(let frame=0;frame<60;frame++)draw(stroke);
    assert.ok(height()<-.10,file+' hand stays submerged');

    const strokeHeight=height();
    let previous=pose();
    for(let frame=0;frame<30;frame++){
      draw(climb);
      const current=pose();
      current.forEach((rotation,index)=>{
        assert.ok(rotation.angleTo(previous[index])<(frame===0?.25:.40),
          file+' '+arms[index].name+' release frame '+frame);
      });
      if(frame===0)assert.ok(Math.abs(height()-strokeHeight)<.10,file+' hand follows the visible pose');
      previous=current;
    }
    assert.ok(height()>strokeHeight+.45,file+' completes the flight reach');

    for(let frame=0;frame<60;frame++)draw(stroke);
    rig.restore();
    rig.reset();
    draw(climb);
    assert.ok(height()>strokeHeight+.45,file+' no water pose after reset');
    for(let frame=0;frame<60;frame++)draw(stroke);
    rig.clearArmTransition();
    draw(climb);
    assert.ok(height()>strokeHeight+.45,file+' a suspended flight rig drops the old water pose');

  }
});

test('a raised flight arm crosses into a settled surface swim without snapping',()=>{
  for(const file of ['avatar-1-bodyA-skin01.glb','avatar-2-bodyB-skin03.glb']){
    for(const fps of [20,60,120]){
      const step=1/fps;
      const {root,mesh}=avatar(file);
      root.rotateZ(.31);
      root.rotateY(1.29);
      const rig=bindHumanoidFlightRig(mesh);
      const arms=['upperarm_l','lowerarm_l','upperarm_r','lowerarm_r'].map(name=>mesh.getObjectByName(name));
      const up=new Vector3(0,1,0).applyQuaternion(root.quaternion);
      const point=arms[0].getWorldPosition(new Vector3()).addScaledVector(up,-.06);
      const water={up,point};
      const hand=mesh.getObjectByName('hand_l');
      const height=()=>hand.getWorldPosition(new Vector3()).sub(point).dot(up);
      const pose=()=>arms.map(bone=>bone.getWorldQuaternion(new Quaternion()));
      const draw=settings=>{
        rig.restore();
        rig.apply(root,{time:.25,weight:1,step,...settings});
      };
      const flight={mode:'hover',climb:1};
      const swim={mode:'swim',water};
      for(let frame=0;frame<fps;frame++)draw(flight);
      assert.ok(height()>.45);
      const before=pose();
      draw(swim);
      assert.ok(height()>.35,file+' hand crosses the plane over time at '+fps+' fps');
      pose().forEach((rotation,index)=>assert.ok(rotation.angleTo(before[index])<.36,
        file+' '+arms[index].name+' enters the water at '+fps+' fps'));
      for(let frame=0;frame<Math.floor(.3*fps);frame++)draw(swim);
      assert.ok(height()<-.10,file+' settled hand stays submerged');

      for(let frame=0;frame<fps;frame++)draw(flight);
      for(let frame=0;frame<Math.ceil(.10*fps);frame++)draw(swim);
      const wetPose=pose();
      draw(flight);
      pose().forEach((rotation,index)=>assert.ok(rotation.angleTo(wetPose[index])<.36,
        file+' '+arms[index].name+' reverses from the displayed pose at '+fps+' fps'));
      for(let frame=0;frame<fps;frame++)draw(flight);
      assert.ok(height()>.45,file+' resumes flight');

      rig.reset();
      draw(swim);
      assert.ok(height()<-.10,file+' a rig initialized in the water submerges immediately');
      for(let frame=0;frame<fps;frame++)draw(flight);
      draw({mode:'wade'});
      draw(swim);
      assert.ok(height()<-.10,file+' wading does not trigger the aerial entry');
    }
  }
});

test('flight exit holds a descent until contact, then gives the feet back to the ground mixer',()=>{
  const {root,mesh}=avatar('avatar-1-bodyA-skin01.glb');
  root.getMesh=()=>mesh;
  const character={position:new Vector3(1800,498,11)};
  const state={characters:new Map([[1,character]]),localCharacterId:1};
  const manager={loadedCharacters:new Map([[1,{character:root}]]),update(){}};
  // Exact mixer handoff; terrain foot placement is covered in foot-placement.test.mjs.
  const controls={outdoor:true,grounded:true,flying:false,footPlacement:false};
  const release=bindFlightAvatarAnimation(manager,()=>controls);
  assert.equal(bindFlightAvatarAnimation(manager,()=>controls),release);
  const leg=mesh.getObjectByName('calf_l'),arm=mesh.getObjectByName('upperarm_l');
  const pelvis=mesh.getObjectByName('pelvis'),ankle=mesh.getObjectByName('foot_l');
  const hipHeight=()=>pelvis.getWorldPosition(new Vector3()).y;
  const standingHip=hipHeight(),standingAnkle=ankle.getWorldPosition(new Vector3());
  const assertPlanted=()=>{
    assert.ok(standingHip-hipHeight()>.18);
    assert.ok(ankle.getWorldPosition(new Vector3()).distanceTo(standingAnkle)<.001);
  };
  const stockLeg=leg.quaternion.clone(),stockArm=arm.quaternion.clone();
  const render=(frames,delta=0)=>{
    for(let i=0;i<frames;i++){
      character.position.y+=delta;
      manager.update(state,1/60);
    }
  };
  controls.crouch=true;
  render(65);
  assertPlanted();
  Object.assign(controls,{flying:true,grounded:false,crouch:false});
  render(45,.03);
  assert.ok(arm.quaternion.angleTo(stockArm)>.05,JSON.stringify([arm.quaternion.toArray(),stockArm.toArray()]));
  controls.flying=false;
  render(20,-.04);
  assert.ok(arm.quaternion.angleTo(stockArm)>.08);
  controls.grounded=true;
  render(1);
  assert.ok(arm.quaternion.angleTo(stockArm)>.03);
  render(9);
  // The absorbing legs stay on the mixer's contact while the hips give.
  assert.ok(standingHip-hipHeight()>.02);
  assert.ok(ankle.getWorldPosition(new Vector3()).sub(root.position).distanceTo(standingAnkle)<.012);
  render(100);
  assert.ok(leg.quaternion.equals(stockLeg));
  assert.ok(arm.quaternion.equals(stockArm));
  assert.ok(Math.abs(standingHip-hipHeight())<1e-6);
  controls.crouch=true;
  render(100);
  assertPlanted();
  release();
  assert.ok(Math.abs(hipHeight()-standingHip)<1e-6);
});

test('a peer follows scoped crouch and flight cues and releases them on the base animation state',()=>{
  const {root,mesh}=avatar('avatar-2-bodyB-skin03.glb');
  root.getMesh=()=>mesh;
  const peer={position:new Vector3(1800,498,11),animationState:0};
  const state={characters:new Map([[7,peer]]),localCharacterId:1};
  const manager={loadedCharacters:new Map([[7,{character:root}]]),update(){}};
  const peerPoses=new Map();
  const controls={outdoor:true,grounded:false,flying:false,peerPoses};
  const release=bindFlightAvatarAnimation(manager,()=>controls);
  const pelvis=mesh.getObjectByName('pelvis'),arm=mesh.getObjectByName('upperarm_l');
  const height=()=>pelvis.getWorldPosition(new Vector3()).y;
  const stockHip=height(),stockArm=arm.quaternion.clone();
  const frames=count=>{for(let n=0;n<count;n++)manager.update(state,1/60);};
  peerPoses.set(7,'crouch');
  frames(80);
  assert.ok(stockHip-height()>.15);
  peer.animationState=4;
  frames(80);
  assert.ok(Math.abs(height()-stockHip)<.001);
  peerPoses.set(7,'fly');
  frames(60);
  assert.ok(arm.quaternion.angleTo(stockArm)>.05);
  const hover=arm.quaternion.clone();
  peerPoses.set(7,'fly-fast');
  frames(26);
  const fast=arm.quaternion.clone();
  assert.ok(fast.angleTo(hover)>.30);
  peerPoses.set(7,'fly');
  frames(80);
  assert.ok(arm.quaternion.angleTo(fast)>.30);
  peerPoses.clear();
  peer.animationState=5;
  frames(100);
  assert.ok(arm.quaternion.equals(stockArm));
  release();
});

test('local and peer crouch follow travel without restarting the stride',()=>{
  const step=1/60,cycle=.7,stride=4.55*cycle;
  const controls={grounded:true,crouch:false,peerPoses:new Map(),footPlacement:false};
  const roots=[avatar('avatar-1-bodyA-skin01.glb'),avatar('avatar-2-bodyB-skin03.glb')];
  const actors=new Map(roots.map((_,index)=>[index+1,{position:new Vector3(),
    animationState:0,animationTimes:{1:.2,2:0},animationWeights:{1:0,2:0}}]));
  const state={characters:actors,localCharacterId:1};
  const rendered=new Map();
  const manager={
    loadedCharacters:new Map(roots.map(({root,mesh},index)=>{
      root.getMesh=()=>mesh;
      return [index+1,{character:root}];
    })),
    update(frame){
      for(const [id,actor] of frame.characters)rendered.set(id,actor.animationTimes);
    },
  };
  const release=bindFlightAvatarAnimation(manager,()=>controls);
  const setCrouch=value=>{
    controls.crouch=value;
    if(value)controls.peerPoses.set(2,'crouch');
    else controls.peerPoses.delete(2);
  };
  const frame=(speed,moving=true)=>{
    for(const actor of actors.values()){
      actor.position.z+=speed*step;
      actor.animationState=moving?1:0;
      actor.animationWeights={1:Number(moving),2:0};
      actor.animationTimes={1:actor.animationTimes[1]+step,2:0};
    }
    manager.update(state,step);
  };
  const phases=()=>[...rendered.values()].map(times=>((times[1]+step)/cycle)%1);
  const advance=(before,after)=>(after-before+1)%1;
  const assertTravel=speed=>{
    const before=phases();
    frame(speed);
    phases().forEach((after,index)=>{
      assert.ok(Math.abs(advance(before[index],after)-speed*step/stride)<1e-8);
      assert.notEqual(rendered.get(index+1),actors.get(index+1).animationTimes);
    });
  };
  try {
    setCrouch(true);
    for(let i=0;i<25;i++)frame(0,false);
    for(const [id,actor] of actors)assert.equal(rendered.get(id),actor.animationTimes);
    frame(1.65);
    assertTravel(1.65);
    setCrouch(false);
    assertTravel(5);
    setCrouch(true);
    assertTravel(1.65);
    for(let i=0;i<40;i++)frame(0,false);
    for(const [id,actor] of actors)assert.equal(rendered.get(id),actor.animationTimes);
  } finally {
    release();
  }
});

test('a peer leans out along the flight path and stands upright in hover',()=>{
  const {root,mesh}=avatar('avatar-2-bodyB-skin03.glb');
  root.getMesh=()=>mesh;
  const position=new Vector3().fromArray(terrainPosition(0,.25,terrainElevation(0,.25)+12));
  const state={characters:new Map([[7,{position,animationState:4}]]),localCharacterId:1};
  const manager={loadedCharacters:new Map([[7,{character:root}]]),update(){}};
  const peerPoses=new Map([[7,'fly']]);
  const release=bindFlightAvatarAnimation(manager,()=>({outdoor:true,flying:false,peerPoses}));
  const tilt=()=>new Vector3(0,1,0).applyQuaternion(root.quaternion).angleTo(new Vector3(0,1,0));
  const move=(x,y,z,count=150)=>{
    for(let frame=0;frame<count;frame++){
      position.x+=x;
      position.y+=y;
      position.z+=z;
      manager.update(state,1/60);
    }
  };
  move(0,0,0);
  assert.ok(tilt()<.1);
  move(0,0,.11);
  const cruise=tilt();
  assert.ok(cruise>1.40,`forward cruise inclination was ${cruise} radians`);
  move(0,.055,.11);
  const climb=tilt();
  assert.ok(climb>.85&&climb<cruise-.25);
  move(.11,0,0);
  assert.ok(tilt()<.65);
  move(0,0,0);
  assert.ok(tilt()<.1);
  move(0,0,.11);
  assert.ok(tilt()>1.40);
  position.z+=10;
  move(0,0,0,1);
  assert.ok(tilt()<.1);
  peerPoses.clear();
  move(0,0,.11);
  assert.ok(tilt()<.1);
  release();
});

test('outdoor ground heading retains its damping and bounds a delayed draw on the tangent plane',()=>{
  const {root,mesh}=avatar('avatar-1-bodyA-skin01.glb');
  root.getMesh=()=>mesh;
  const actor={position:new Vector3(1800,498.8,11),animationState:1};
  const state={characters:new Map([[1,actor]]),localCharacterId:1};
  const controls={outdoor:true,grounded:true,footPlacement:false};
  const vertical=new Vector3(0,1,0),forward=new Vector3(0,0,1);
  const radial=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),.63);
  const stock=new Quaternion(),yaw=new Quaternion();
  const manager={loadedCharacters:new Map([[1,{character:root}]]),update(){root.quaternion.copy(stock);}};
  const release=bindFlightAvatarAnimation(manager,()=>controls);
  const frame=(heading,dt=1/60)=>{
    stock.copy(radial).multiply(yaw.setFromAxisAngle(vertical,heading));
    manager.update(state,dt);
    const headingVector=forward.clone().applyQuaternion(root.quaternion).applyQuaternion(radial.clone().invert());
    return Math.atan2(headingVector.x,headingVector.z);
  };
  try {
    frame(0);
    const first=frame(.12);
    const ordinaryAdvance=.12*(1-1.25*Math.exp(-.25));
    assert.ok(Math.abs(first-ordinaryAdvance)<1e-9);
    const target=1.17;
    let displayed=frame(target,.118);
    assert.ok(displayed>first&&displayed-first<=.4+1e-9);
    for(let i=0;i<60;i++){
      const next=frame(target);
      assert.ok(next>=displayed-1e-9&&next<=target+1e-9);
      assert.ok((next-displayed)*60<9);
      displayed=next;
    }
    assert.ok(Math.abs(displayed-target)<.002);

    actor.position.z+=20;
    assert.ok(Math.abs(frame(0))<1e-9);
    assert.ok(Math.abs(frame(Math.PI-.01,.118)-.4)<1e-9);
  } finally {
    release();
  }
});

test('airborne humanoid eases heading changes on a radial frame and releases bank at contact',()=>{
  const {root,mesh}=avatar('avatar-1-bodyA-skin01.glb');
  root.getMesh=()=>mesh;
  const actor={position:new Vector3(1800,498.8,11),animationState:4};
  const state={characters:new Map([[1,actor]]),localCharacterId:1};
  const controls={outdoor:true,grounded:false,flying:true,glanceMotion:true};
  const radial=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),.63);
  const along=new Vector3(0,0,1),vertical=new Vector3(0,1,0),lateral=new Vector3(1,0,0);
  const desired=new Quaternion(),stock=new Quaternion();
  const manager={loadedCharacters:new Map([[1,{character:root}]]),update(){root.quaternion.copy(stock);}};
  const release=bindFlightAvatarAnimation(manager,()=>controls);
  const frame=(yaw,dt=1/60)=>{
    stock.copy(radial).multiply(desired.setFromAxisAngle(vertical,yaw));
    manager.update(state,dt);
    return radial.clone().invert().multiply(root.quaternion);
  };
  const angle=q=>{
    const forward=along.clone().applyQuaternion(q);
    return Math.atan2(forward.x,forward.z);
  };
  const bank=q=>{
    const heading=new Quaternion().setFromAxisAngle(vertical,angle(q));
    return vertical.clone().applyQuaternion(q).dot(lateral.clone().applyQuaternion(heading));
  };
  frame(0);
  // A damped turn: it starts gently, banks inward, settles without overshoot.
  const first=angle(frame(Math.PI/2));
  assert.ok(first>0&&first<.10);
  let stable,previous=first,peakBank=0,settledAt=null,peakStep=0;
  for(let i=0;i<110;i++){
    stable=frame(Math.PI/2);
    const at=angle(stable);
    assert.ok(at>=previous-1e-6&&at<Math.PI/2+.035);
    peakStep=Math.max(peakStep,at-previous);
    previous=at;
    peakBank=Math.max(peakBank,bank(stable));
    if(settledAt===null&&Math.PI/2-at<.035)settledAt=i/60;
  }
  assert.ok(settledAt>.4&&settledAt<1.1,String(settledAt));
  assert.ok(peakStep<.12);
  assert.ok(peakBank>.15&&peakBank<.53,String(peakBank));
  assert.ok(Math.abs(angle(stable)-Math.PI/2)<.002);
  assert.ok(Math.abs(bank(stable))<.002);
  let left;
  for(let i=0;i<14;i++)left=frame(0);
  assert.ok(angle(left)>.2&&angle(left)<1.4&&bank(left)<-.02);

  controls.glanceMotion=false;
  const quiet=frame(-.4);
  assert.ok(Math.abs(bank(quiet))<.001&&Math.abs(angle(quiet)+.4)<.001);
  controls.glanceMotion=true;
  actor.position.z+=20;
  const afterJump=frame(.9);
  assert.ok(Math.abs(angle(afterJump)-.9)<.001&&Math.abs(bank(afterJump))<.001);
  for(let i=0;i<90;i++)frame(Math.PI-.04);
  // The short way across the seam, not a turn through the front.
  let across;
  for(let i=0;i<10;i++){
    across=frame(-Math.PI+.04);
    assert.ok(Math.abs(angle(across))>Math.PI-.05);
  }
  for(let i=0;i<5;i++)frame(0);
  Object.assign(controls,{grounded:true,flying:false});
  let ground;
  for(let i=0;i<55;i++)ground=frame(0);
  assert.ok(Math.abs(angle(ground))<.001&&Math.abs(bank(ground))<.01);
  release();
  assert.ok(root.quaternion.angleTo(stock)<.001);
});

test('standing idle animates supported humanoids and releases without moving either foot',()=>{
  for(const file of ['avatar-1-bodyA-skin01.glb','avatar-2-bodyB-skin03.glb','avatar-3-bodyA-skin05.glb','avatar-4-bodyB-skin07.glb']){
    const {root,mesh}=avatar(file);
    root.rotateZ(.48);
    root.rotateY(1.3);
    root.getMesh=()=>mesh;
    const id=7;
    const actor={position:new Vector3(),animationState:0,animationWeights:{0:.8}};
    const state={characters:new Map([[id,actor]]),localCharacterId:id};
    const head=mesh.getObjectByName('head'),chest=mesh.getObjectByName('spine_05');
    const stockHead=head.quaternion.clone(),stockChest=chest.quaternion.clone();
    // The repertoire moves the hips (weight shift, ready stance); the feet stay put.
    const contacts=['foot_l','foot_r'].map(name=>{
      const bone=mesh.getObjectByName(name);
      return [bone,bone.getWorldPosition(new Vector3()),bone.getWorldQuaternion(new Quaternion()).normalize()];
    });
    const manager={
      loadedCharacters:new Map([[id,{character:root}]]),
      update(){
        assert.ok(head.quaternion.equals(stockHead),file);
        assert.ok(chest.quaternion.equals(stockChest),file);
      },
    };
    const controls={grounded:true};
    const release=bindFlightAvatarAnimation(manager,()=>controls);
    const frames=(count,positionDelta=0)=>{
      for(let frame=0;frame<count;frame++){
        actor.position.x+=positionDelta;
        manager.update(state,1/60);
      }
    };
    frames(48);
    assert.ok(head.quaternion.equals(stockHead));
    actor.animationWeights[0]=1;
    frames(18);
    assert.ok(head.quaternion.equals(stockHead));
    let peak=0;
    for(let frame=0;frame<600;frame++){
      frames(1);
      peak=Math.max(peak,head.quaternion.angleTo(stockHead));
      for(const [bone,position,rotation] of contacts){
        assert.ok(bone.getWorldPosition(new Vector3()).distanceTo(position)<1e-5);
        assert.ok(bone.getWorldQuaternion(new Quaternion()).normalize().angleTo(rotation)<1e-5);
      }
    }
    assert.ok(peak>.045,file);
    actor.animationState=1;
    frames(24,.03);
    // Idle is gone. The remaining trunk accent belongs to the acceleration.
    assert.ok(head.quaternion.angleTo(stockHead)<.12);
    actor.animationState=0;
    frames(100);
    assert.ok(!head.quaternion.equals(stockHead));
    const beforeUnsupported=head.quaternion.clone();
    controls.grounded=false;
    frames(1);
    assert.ok(!head.quaternion.equals(stockHead));
    assert.ok(head.quaternion.angleTo(beforeUnsupported)<.04);
    controls.grounded=true;
    frames(65);
    controls.glanceMotion=false;
    frames(1);
    assert.ok(head.quaternion.equals(stockHead));
    controls.glanceMotion=true;
    controls.grounded=false;
    frames(100);
    assert.ok(head.quaternion.equals(stockHead));
    controls.grounded=true;
    frames(65);
    release();
    assert.ok(head.quaternion.equals(stockHead));
  }
});

test('microphone affects only the local jaw and restores old skins or disabled motion',()=>{
  function model(){
    const {root,mesh}=avatar('avatar-1-bodyA-skin01.glb');
    mesh.morphTargetDictionary={jawOpen:0};
    mesh.morphTargetInfluences=[0];
    const faceGroup=new Group();
    faceGroup.add(new SkinnedMesh(),mesh);
    root.add(faceGroup);
    root.getMesh=()=>faceGroup;
    return {root,mesh};
  }
  const local=model(),peer=model(),replacement=model();
  const actors=new Map([local,peer].map((_,id)=>[id,{position:new Vector3(),animationState:0}]));
  const state={characters:actors,localCharacterId:0};
  const controls={grounded:true,microphoneLevel:.75};
  const manager={loadedCharacters:new Map([[0,{character:local.root}],[1,{character:peer.root}]]),
    update(){assert.equal(local.mesh.morphTargetInfluences[0],0);}};
  const unbind=bindFlightAvatarAnimation(manager,()=>controls);
  const frames=count=>{for(let i=0;i<count;i++)manager.update(state,1/60);};
  frames(12);
  assert.ok(local.mesh.morphTargetInfluences[0]>.5);
  assert.equal(peer.mesh.morphTargetInfluences[0],0);
  controls.microphoneLevel=0;
  frames(1);
  assert.ok(local.mesh.morphTargetInfluences[0]>.4&&local.mesh.morphTargetInfluences[0]<.585);
  frames(45);
  assert.equal(local.mesh.morphTargetInfluences[0],0);
  controls.microphoneLevel=.75;
  frames(12);
  manager.loadedCharacters.set(0,{character:replacement.root});
  frames(12);
  assert.equal(local.mesh.morphTargetInfluences[0],0);
  assert.ok(replacement.mesh.morphTargetInfluences[0]>.5);
  controls.glanceMotion=false;
  frames(1);
  assert.equal(replacement.mesh.morphTargetInfluences[0],0);
  controls.glanceMotion=true;
  frames(12);
  unbind();
  assert.equal(replacement.mesh.morphTargetInfluences[0],0);
});
