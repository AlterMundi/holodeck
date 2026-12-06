import {Matrix4,Quaternion,Vector3} from 'three';
import {clamp,smooth} from './avatar-motion-curves.mjs';

export function landingBlendWeight(age,duration,speed,gaitWeight,entrySeconds=.09){
  const travel=Math.max(clamp(speed/4.5),clamp(gaitWeight));
  return smooth(age/entrySeconds)*smooth((duration-age)/.23)*(1-travel*.96*smooth(age/.28));
}

// Fit the underside of the footwear once from the loaded edition's bind pose.
// Each low point follows the foot or toe bone that carries most of its weight.
function bindSoles(mesh,feet){
  const probes=feet.map(bone=>({bone,points:[]}));
  const point=new Vector3(),local=new Vector3();
  const directions=[[-.55,-1],[-.55,1],[0,-1],[0,0],[0,1],[.55,-1],[.55,1]];
  mesh.traverse(skin=>{
    if(!skin.isSkinnedMesh)return;
    const {position,skinIndex,skinWeight}=skin.geometry.attributes;
    if(!position||!skinIndex||!skinWeight)return;
    const joints=new Map();
    for(const {bone,points} of probes){
      const joint=skin.skeleton.bones.indexOf(bone);
      if(joint===-1)continue;
      const bindToBone=new Matrix4().multiplyMatrices(skin.skeleton.boneInverses[joint],skin.bindMatrix);
      const best=directions.map(()=>({value:Infinity,point:new Vector3()}));
      joints.set(joint,{points,bindToBone,best});
    }
    if(!joints.size)return;
    for(let vertex=0;vertex<position.count;vertex++){
      let component=0;
      while(component<4&&skinWeight.getComponent(vertex,component)<=.5)component++;
      if(component===4)continue;
      const joint=joints.get(skinIndex.getComponent(vertex,component));
      if(!joint)continue;
      point.fromBufferAttribute(position,vertex);
      local.copy(point).applyMatrix4(joint.bindToBone);
      for(const [index,[x,z]] of directions.entries()){
        const value=point.y+x*point.x+z*point.z;
        if(value>=joint.best[index].value)continue;
        joint.best[index].value=value;
        joint.best[index].point.copy(local);
      }
    }
    for(const {points,best} of joints.values()){
      for(const sample of best)if(Number.isFinite(sample.value))points.push(sample.point);
    }
  });
  return probes.filter(({points})=>points.length);
}

export function bindPersonalAvatarLanding(mesh){
  const clip=mesh.animations?.find(action=>action.name==='hero_landing');
  if(!clip||clip.duration<=0)return;
  const channels=[];
  for(const track of clip.tracks){
    const match=/^([^\.]+)\.quaternion$/.exec(track.name);
    if(!match)continue;
    // Travel and floor contact are owned by locomotion. The studio can
    // play the authored root track when examining the standalone asset.
    const [,name]=match;
    const property='quaternion';
    const bone=mesh.getObjectByName(name);
    if(!bone?.isBone)continue;
    channels.push({
      arm:/^(clavicle|upperarm|lowerarm|hand)_/.test(name),
      target:bone[property],
      sample:new Quaternion(),
      rest:bone[property].clone(),
      evaluate:track.createInterpolant(),
    });
  }
  if(!channels.length)return;
  const feet=['foot_l','foot_r','ball_l','ball_r']
    .map(name=>mesh.getObjectByName(name)).filter(bone=>bone?.isBone);
  const up=new Vector3(),world=new Vector3(),localOrigin=new Vector3(),offset=new Vector3(),
    delta=new Vector3(),probe=new Vector3(),lowest=new Vector3();
  const lowestSupport=()=>Math.min(...feet.map(foot=>foot.getWorldPosition(world).dot(up)));
  const soles=bindSoles(mesh,feet);
  let support=null;
  let applied=false;
  function moveMesh(direction,correction){
    const parent=mesh.parent;
    if(!parent)return;
    localOrigin.copy(parent.getWorldPosition(world));
    delta.copy(direction).multiplyScalar(correction).add(world);
    parent.worldToLocal(delta).sub(parent.worldToLocal(localOrigin));
    offset.add(delta);
    mesh.position.add(delta);
  }
  return {
    duration:clip.duration,
    captureSupport(character){
      if(!feet.length||!mesh.parent)return;
      // Sample the underlying ground gait before the remaining air pose
      // and authored landing rotate the planted legs.
      up.set(0,1,0).applyQuaternion(character.getWorldQuaternion(channels[0].sample));
      support=lowestSupport();
    },
    restore(){
      mesh.position.sub(offset);
      offset.set(0,0,0);
      support=null;
      if(!applied)return;
      for(const channel of channels)channel.target.copy(channel.rest);
      applied=false;
    },
    apply(time,weight,armWeight=weight){
      if(time>=clip.duration||weight<=0)return;
      for(const channel of channels){
        channel.rest.copy(channel.target);
        channel.sample.fromArray(channel.evaluate.evaluate(time));
        channel.target.slerp(channel.sample,channel.arm?armWeight:weight);
      }
      applied=true;
    },
    plant(){
      if(support===null)return;
      // Convert the world-normal correction into the mesh's parent frame.
      // The collision body and camera still follow the original locomotion.
      moveMesh(up,support-lowestSupport());
    },
    settleOnTerrain(direction,clearanceAt,age,speed){
      const weight=(.72+.28*smooth(age/.055))*smooth((.54-age)/.34);
      if(weight<=0||!soles.length)return;
      let clearance=Infinity;
      for(const {bone,points} of soles){
        bone.updateWorldMatrix(true,false);
        let height=Infinity;
        for(const point of points){
          probe.copy(point).applyMatrix4(bone.matrixWorld);
          const projected=probe.dot(direction);
          if(projected>=height)continue;
          height=projected;
          lowest.copy(probe);
        }
        clearance=Math.min(clearance,clearanceAt(lowest));
      }
      // Follow the first support through the compression. As gait returns,
      // leave upward foot lift to the locomotion clips.
      if(!Number.isFinite(clearance))return;
      const lower=1-clamp(speed/5)*smooth(age/.15);
      const correction=clamp(.005-clearance,-.22,.12);
      moveMesh(direction,correction*weight*(correction<0?lower:1));
    },
  };
}
