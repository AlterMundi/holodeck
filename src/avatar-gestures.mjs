import {Euler,Quaternion} from 'three';
import {keyed} from './avatar-motion-curves.mjs';

const rest=[0,0,0,0,0];
// Pose offsets in body axes: left lift, right lift, right wrist, nod, chest.
export const avatarGestures={
  wave:{label:'Saludar',icon:'✦',duration:1.65,keys:[
    [0,rest],[.35,[0,1.15,.30,0,0]],[.56,[0,1.17,-.36,0,0]],
    [.77,[0,1.16,.35,0,0]],[.98,[0,1.17,-.36,0,0]],[1.2,[0,1.15,.20,0,0]],[1.65,rest],
  ]},
  bow:{label:'Reverencia',icon:'◆',duration:1.6,keys:[
    [0,rest],[.54,[.14,.14,0,.22,.50]],[1,[.14,.14,0,.22,.50]],[1.6,rest],
  ]},
  cheer:{label:'Celebrar',icon:'✸',duration:1.5,keys:[
    [0,rest],[.32,[1.64,1.64,.15,-.16,-.11]],[.58,[1.25,1.24,0,-.07,0]],
    [.86,[1.64,1.65,.13,-.16,-.11]],[1.5,rest],
  ]},
};
export const knownGesture=id=>typeof id==='string'&&Object.hasOwn(avatarGestures,id);

export function bindAvatarGestures(mesh){
  const joints=['upperarm_l','upperarm_r','lowerarm_r','head','spine_02']
    .map(name=>mesh.getObjectByName(name));
  if(joints.some(joint=>!joint?.isBone))return null;
  const previous=joints.map(()=>new Quaternion());
  const reference=new Quaternion(),frame=new Quaternion(),inverse=new Quaternion();
  const delta=new Quaternion(),angles=new Euler(),pose=rest.slice();
  let active=false;
  return {
    restore(){
      if(!active)return;
      joints.forEach((joint,index)=>joint.quaternion.copy(previous[index]));
      active=false;
    },
    apply(id,elapsed,body){
      const motion=avatarGestures[id];
      if(!motion||elapsed<0||elapsed>=motion.duration)return;
      body.getWorldQuaternion(reference).normalize();
      keyed(motion.keys,elapsed,pose);
      joints.forEach((joint,index)=>{
        previous[index].copy(joint.quaternion);
        joint.getWorldQuaternion(frame).normalize().invert().multiply(reference);
        inverse.copy(frame).invert();
        // Lift around body forward and bend around the body's side axis.
        angles.set(index>=3?pose[index]:index===2?-.65*Math.abs(pose[1]):0,0,
          index===0?-pose[index]:index<3?pose[index]:0);
        joint.quaternion.multiply(frame.multiply(delta.setFromEuler(angles)).multiply(inverse));
      });
      active=true;
    },
  };
}
