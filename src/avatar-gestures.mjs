import {Euler,Quaternion,Vector3} from 'three';
import {keyed} from './avatar-motion-curves.mjs';

const rest=[0,0,0,0,0,0];
// Upper-arm lift (left/right), forearm accent, nod, chest pitch and chest roll.
export const avatarGestures={
  wave:{label:'Saludar',icon:'✦',duration:1.65,keys:[
    [0,rest],[.32,[0,1.22,.30,-.03,0,-.04]],[.56,[0,1.23,-.38,-.06,0,-.06]],
    [.77,[0,1.21,.36,0,0,-.04]],[.98,[0,1.23,-.36,.02,0,-.04]],[1.2,[0,1.17,.20,0,0,0]],[1.65,rest],
  ]},
  bow:{label:'Reverencia',icon:'◆',duration:1.6,keys:[
    [0,rest],[.54,[.14,.14,0,.22,.50,0]],[1,[.14,.14,0,.22,.50,0]],[1.6,rest],
  ]},
  cheer:{label:'Celebrar',icon:'✸',duration:1.5,keys:[
    [0,rest],[.15,[.27,.27,0,.12,.13,0]],[.38,[2.06,2.09,.18,-.19,-.16,0]],
    [.62,[1.23,1.34,0,-.04,.03,-.08]],[.87,[2.07,1.92,.10,-.14,-.11,.07]],[1.5,rest],
  ]},
  dance:{label:'Bailecito',icon:'♪',duration:2.8,keys:[
    [0,rest],[.28,[.62,1.15,.15,.06,.04,-.19]],[.60,[1.12,.61,-.26,.07,.04,.22]],
    [.94,[.58,1.19,.27,-.08,-.08,-.20]],[1.27,[1.04,.56,-.22,.08,.06,.21]],
    [1.61,[.55,1.24,.19,-.04,-.08,-.20]],[1.94,[1.25,.59,-.25,.07,.03,.17]],
    [2.27,[.99,.99,.07,.01,-.03,0]],[2.8,rest],
  ]},
  highfive:{label:'Chocá esos cinco',icon:'☀',duration:1.42,reach:.82,keys:[
    [0,rest],[.26,[0,.69,.12,.07,.06,0]],[.59,[0,1.69,.10,-.04,-.02,-.07]],
    [.80,[0,1.67,.08,-.03,.02,-.07]],[1.42,rest],
  ]},
  kiss:{label:'Beso al aire',icon:'♥',duration:1.75,reach:.55,keys:[
    [0,rest],[.37,[0,.94,-.54,.15,.09,-.09]],[.65,[0,1.10,-.60,.20,.12,-.08]],
    [.96,[0,1.60,.41,-.10,-.07,-.03]],[1.18,[0,1.37,.48,-.06,-.04,0]],[1.75,rest],
  ]},
};
export const knownGesture=id=>typeof id==='string'&&Object.hasOwn(avatarGestures,id);

export function bindAvatarGestures(mesh){
  const bones=['upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r','head','spine_02']
    .map(name=>mesh.getObjectByName(name));
  if(bones.some(bone=>!bone?.isBone))return null;
  const [left,leftFore,leftHand,right,rightFore,rightHand,head,chest]=bones;
  const moved=[left,leftFore,right,rightFore,head,chest];
  const previous=moved.map(()=>new Quaternion());
  const reference=new Quaternion(),world=new Quaternion(),parent=new Quaternion();
  const target=new Quaternion(),delta=new Quaternion(),angles=new Euler(),pose=rest.slice();
  const lateral=new Vector3(),up=new Vector3(),forward=new Vector3(),point=new Vector3();
  const toward=new Vector3(),current=new Vector3();
  let active=false;

  // Align the actual segment, accounting for skeletal axes, animation already
  // sampled this frame, and the opposite local bases of the two arms.
  function aim(joint,next,side,out,vertical,reach,weight){
    joint.getWorldQuaternion(world);
    joint.parent.getWorldQuaternion(parent).invert();
    current.copy(next.position).normalize().applyQuaternion(world);
    toward.copy(lateral).multiplyScalar(side*out).addScaledVector(up,vertical)
      .addScaledVector(forward,reach).normalize();
    delta.setFromUnitVectors(current,toward);
    target.copy(parent).multiply(delta).multiply(world);
    joint.quaternion.slerp(target,weight);
  }

  function arm(upper,fore,hand,side,lift,accent,reach){
    if(lift<=0)return;
    const weight=Math.min(1,lift/.77)**1.4;
    aim(upper,fore,side,Math.sin(lift),-Math.cos(lift),reach,weight);
    aim(fore,hand,side,.22+accent*.32,1,reach*.52+.15,weight);
  }

  function lean(joint,pitch,roll){
    if(!pitch&&!roll)return;
    joint.getWorldQuaternion(world).invert().multiply(reference);
    target.copy(world).invert();
    joint.quaternion.multiply(world.multiply(delta.setFromEuler(angles.set(pitch,0,roll))).multiply(target));
  }

  return {
    restore(){
      if(!active)return;
      moved.forEach((joint,index)=>joint.quaternion.copy(previous[index]));
      active=false;
    },
    apply(id,elapsed,body){
      const motion=avatarGestures[id];
      if(!motion||elapsed<0||elapsed>=motion.duration)return;
      moved.forEach((joint,index)=>previous[index].copy(joint.quaternion));
      body.getWorldQuaternion(reference).normalize();
      keyed(motion.keys,elapsed,pose);
      const [leftLift,rightLift,accent,nod,bodyPitch,bodyRoll]=pose;
      lean(chest,bodyPitch,bodyRoll);
      lean(head,nod,-bodyRoll*.38);
      up.set(0,1,0).applyQuaternion(reference);
      forward.set(0,0,1).applyQuaternion(reference);
      left.getWorldPosition(lateral).sub(right.getWorldPosition(point));
      lateral.addScaledVector(up,-up.dot(lateral)).normalize();
      arm(left,leftFore,leftHand,1,leftLift,-accent,.18);
      arm(right,rightFore,rightHand,-1,rightLift,accent,motion.reach??.18);
      active=true;
    },
  };
}
