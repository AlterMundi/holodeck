import {Quaternion,Vector3} from 'three';
import {smooth} from './avatar-motion-curves.mjs';
import {designedGestures} from './designed-gestures.mjs';

export const avatarGestures={
  wave:designedGestures.wave,
  bow:{label:'Reverencia',icon:'◆',duration:1.6},
  cheer:designedGestures.cheer,
  dance:designedGestures.dance,
  highfive:designedGestures.highfive,
  kiss:designedGestures.kiss,
  shoulders:designedGestures.shoulders,
  point:designedGestures.point,
  magic:designedGestures.magic,
};
export const knownGesture=id=>typeof id==='string'&&Object.hasOwn(avatarGestures,id);

export function bindAvatarGestures(mesh){
  const bones=['upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r','head','spine_02']
    .map(name=>mesh.getObjectByName(name));
  if(bones.some(bone=>!bone?.isBone))return null;
  const [left,leftFore,leftHand,right,rightFore,rightHand,head,chest]=bones;
  const moved=[left,leftFore,right,rightFore,head,chest];
  const previous=moved.map(()=>new Quaternion());
  const world=new Quaternion(),parent=new Quaternion(),delta=new Quaternion(),rotation=new Quaternion();
  const up=new Vector3(),lateral=new Vector3(),forward=new Vector3();
  const shoulder=new Vector3(),elbow=new Vector3(),wrist=new Vector3(),rest=new Vector3();
  const contactShoulder=new Vector3(),contactElbow=new Vector3(),contactWrist=new Vector3();
  const target=new Vector3(),from=new Vector3(),to=new Vector3(),bend=new Vector3(),pole=new Vector3();

  function turn(joint,source,direction){
    joint.getWorldQuaternion(world);
    joint.parent.getWorldQuaternion(parent).invert();
    joint.quaternion.copy(parent.multiply(delta.setFromUnitVectors(source,direction)).multiply(world));
  }

  function arm(upper,fore,hand,side,first,last,weight,fade,contact,contactWeight){
    if(!first&&!last&&!contact)return;
    upper.getWorldPosition(shoulder);
    fore.getWorldPosition(elbow).sub(shoulder);
    hand.getWorldPosition(wrist).sub(shoulder);
    const a=elbow.length(),b=rest.copy(wrist).sub(elbow).length(),reach=a+b;
    if(Math.min(a,b)<1e-5)return;

    function relative(goal,point){
      if(!goal){point.copy(wrist);return;}
      point.copy(lateral).multiplyScalar(goal[0]*side)
        .addScaledVector(up,goal[1]).addScaledVector(forward,goal[2]).multiplyScalar(reach);
    }
    relative(first,target);
    relative(last,to);
    target.lerp(to,weight);
    if(contact)target.lerp(to.copy(contact).sub(shoulder),contactWeight);
    const distance=target.length();
    if(distance<1e-5)return;
    target.multiplyScalar(1/distance);
    const length=Math.max(Math.abs(a-b)+1e-5,Math.min(reach-1e-5,distance));
    const along=(a*a-b*b+length*length)/(2*length);

    rest.copy(wrist).normalize();
    bend.copy(elbow).addScaledVector(rest,-elbow.dot(rest)).normalize();
    pole.copy(lateral).multiplyScalar(.68*side).addScaledVector(up,-.85)
      .addScaledVector(forward,-.28).normalize();
    bend.lerp(pole,fade).addScaledVector(target,-bend.dot(target)).normalize();
    to.copy(target).multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
    turn(upper,from.copy(elbow).normalize(),to.normalize());
    fore.getWorldPosition(elbow);
    hand.getWorldPosition(wrist).sub(elbow);
    to.copy(shoulder).addScaledVector(target,length).sub(elbow).normalize();
    turn(fore,wrist.normalize(),to);
  }

  return {
    contactFrame(side,body,frame){
      const arm=side==='left'?[left,leftFore,leftHand]:[right,rightFore,rightHand];
      body.getWorldPosition(frame.base);
      body.getWorldQuaternion(world);
      frame.up.set(0,1,0).applyQuaternion(world);
      left.getWorldPosition(contactShoulder).sub(right.getWorldPosition(contactElbow));
      frame.facing.crossVectors(contactShoulder,frame.up).normalize();
      arm[0].getWorldPosition(frame.shoulder);
      arm[1].getWorldPosition(contactElbow);
      arm[2].getWorldPosition(contactWrist);
      frame.reach=frame.shoulder.distanceTo(contactElbow)+contactElbow.distanceTo(contactWrist);
    },
    restore(){
      if(!this.active)return;
      moved.forEach((joint,index)=>joint.quaternion.copy(previous[index]));
      this.active=false;
    },
    apply(id,elapsed,body,contact=null){
      const motion=avatarGestures[id];
      if(!motion||elapsed<=0||elapsed>=motion.duration)return;
      moved.forEach((joint,index)=>previous[index].copy(joint.quaternion));
      this.active=true;
      body.getWorldQuaternion(world);
      up.set(0,1,0).applyQuaternion(world);
      left.getWorldPosition(lateral).sub(right.getWorldPosition(to));
      lateral.addScaledVector(up,-up.dot(lateral)).normalize();
      forward.crossVectors(lateral,up).normalize();
      const fade=smooth(Math.min(elapsed/.20,(motion.duration-elapsed)/.27));
      if(id==='bow'){
        const pitch=smooth(Math.min(elapsed/.54,(motion.duration-elapsed)/.6));
        for(const [joint,amount] of [[head,.22],[chest,.5]]){
          joint.getWorldQuaternion(world).invert();
          from.copy(lateral).applyQuaternion(world);
          joint.quaternion.multiply(rotation.setFromAxisAngle(from,pitch*amount));
        }
        return;
      }
      if(id==='dance'||id==='shoulders'){
        chest.getWorldQuaternion(world).invert();
        from.copy(forward).applyQuaternion(world);
        const sway=Math.sin(elapsed*Math.PI/.6)*(id==='dance'?.105:.16)*fade;
        chest.quaternion.multiply(rotation.setFromAxisAngle(from,sway));
      }
      const index=motion.keys.findIndex(([at])=>at>elapsed);
      const first=motion.keys[index-1],last=motion.keys[index];
      const weight=smooth((elapsed-first[0])/(last[0]-first[0]));
      const contactWeight=contact?smooth((elapsed-.42)/.36)*smooth((1.12-elapsed)/.26):0;
      arm(left,leftFore,leftHand,1,first[1],last[1],weight,fade,contact?.side==='left'?contact.point:null,contactWeight);
      arm(right,rightFore,rightHand,-1,first[2],last[2],weight,fade,contact?.side==='right'?contact.point:null,contactWeight);
    },
  };
}
