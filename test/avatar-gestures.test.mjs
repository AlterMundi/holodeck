import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {avatarGestures,bindAvatarGestures} from '../src/avatar-gestures.mjs';
import {danceCue} from '../src/dance-cues.mjs';
import {humanAvatar,stockLocomotion} from '../tools/avatar-motion/rig.mjs';

const explorer='avatar/explorer-hero-v30.glb';
const assigned=process.env.HOLODECK_GESTURE_ASSIGNED_GLB;
for(const [label,file] of [['Explorer',explorer],...(assigned?[['Capitana',assigned]]:[])]){
  test(label+' keeps the active elbows and hands outside their shoulders during the gesture',async()=>{
    const {mesh:scene}=humanAvatar(file);
    const {mixer}=await stockLocomotion(scene);
    mixer.setTime(.68);
    const gesture=bindAvatarGestures(scene);
    assert.ok(gesture);
    const bone=(name)=>scene.getObjectByName(name);
    const point=(name)=>bone(name).getWorldPosition(new Vector3());
    const baseline=['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'].map(name=>bone(name).quaternion.clone());
    for(const [name,sides,from,to] of [['wave',['r'],.53,1.10],['cheer',['l','r'],.37,.41]]){
      for(let time=from;time<=to;time+=.02){
        gesture.apply(name,time,scene);
        for(const side of sides){
          const shoulder=point('upperarm_'+side),elbow=point('lowerarm_'+side),hand=point('hand_'+side);
          const opposite=point('upperarm_'+(side==='r'?'l':'r'));
          const outward=shoulder.clone().sub(opposite).normalize();
          assert.ok(elbow.clone().sub(shoulder).dot(outward)>.11,`${label} ${name} elbow ${side} at ${time}`);
          assert.ok(hand.clone().sub(shoulder).dot(outward)>.12,`${label} ${name} hand ${side} at ${time}`);
        }
        gesture.restore();
      }
    }
    for(const id of Object.keys(avatarGestures)){
      gesture.apply(id,.65,scene);
      gesture.restore();
      assert.deepEqual(['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'].map(name=>bone(name).quaternion.toArray()),
        baseline.map(rotation=>rotation.toArray()));
    }
  });
}

test('only nearby participants opting into dance in the same window join its beat',()=>{
  const first=danceCue([],'one',[0,0,0],1000);
  const second=danceCue([first],'two',[2,0,0],1180);
  const third=danceCue([first,second],'three',[2,0,0],1330);
  assert.equal(second.start,first.start);
  assert.equal(third.start,first.start);
  assert.notEqual(danceCue([first],'far',[9,0,0],1200).start,first.start);
  assert.notEqual(danceCue([first],'one',[1,0,0],1200).start,first.start);
  assert.notEqual(danceCue([first],'late',[1,0,0],1510).start,first.start);
});

test('the three new gestures fill spare wheel slots without discarding a saved favorite',async()=>{
  const {FavoriteActions}=await import('../src/favorite-actions.mjs');
  const records=new Map([['holodeck.favorite-actions.v1:human:fixture',JSON.stringify([
    {id:'my-wave',type:'gesture',clip:'wave',label:'Hello',icon:'✦',favorite:true},
  ])]]);
  const actions=new FavoriteActions({getItem:key=>records.get(key),setItem:(key,value)=>records.set(key,value)},'human:fixture');
  assert.deepEqual(actions.read().filter(item=>item.favorite).map(item=>item.id),['my-wave','dance','highfive','kiss','shoulders','point']);
  actions.remove('kiss');
  assert.equal(actions.read().some(item=>item.id==='kiss'),false);
});

test('high fives pair two fresh requests once, with solo fallback for distant or unmatched gestures',async()=>{
  const {gestureCue}=await import('../src/dance-cues.mjs');
  const first=gestureCue([],'first',[0,0,0],1000,'highfive',1);
  assert.equal(first.partner,undefined);
  const pair=gestureCue([first],'next',[0,0,.8],1100,'highfive',2);
  assert.equal(first.partner,2);
  assert.equal(pair.partner,1);
  assert.equal(first.start,pair.start);
  const third=gestureCue([first,pair],'third',[0,0,.8],1200,'highfive',3);
  assert.equal(third.partner,undefined);
  assert.notEqual(gestureCue([first],'next',[0,0,.8],1100,'kiss',2).start,first.start);
});

test('facing avatar rigs reach the same high-five contact beat without moving their roots',async()=>{
  const {HighFiveContact,contactFrame}=await import('../src/high-five-contact.mjs');
  async function load(file){
    const {mesh:character}=humanAvatar(file);
    const {mixer}=await stockLocomotion(character);
    mixer.setTime(.8);
    return {character,rig:bindAvatarGestures(character)};
  }
  const right=await load(explorer),left=await load(assigned??explorer);
  const frame=contactFrame();
  right.rig.contactFrame('right',right.character,frame);
  left.character.position.copy(frame.facing).multiplyScalar(.82);
  left.character.rotateY(Math.PI);
  const start=left.character.position.clone();
  const contact=new HighFiveContact();
  const a=contact.resolve(right,left,'right'),b=contact.resolve(left,right,'left');
  assert.ok(a&&b);
  function palm(figure,side){
    const point=bone=>figure.character.getObjectByName(bone+'_'+side).getWorldPosition(new Vector3());
    return point('hand').lerp(point('middle_01'),.8);
  }
  for(const beat of [.78,.82,.86]){
    right.rig.apply('highfive',beat,right.character,a);
    left.rig.apply('highfive',beat,left.character,b);
    assert.ok(palm(right,'r').distanceTo(palm(left,'l'))<=.06,'palm centers at contact beat');
    right.rig.restore();
    left.rig.restore();
  }
  assert.ok(left.character.position.equals(start));
  assert.equal(right.character.position.lengthSq(),0);
  left.character.rotateY(Math.PI/2);
  assert.equal(contact.resolve(right,left,'right'),null);
});
