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
  assert.deepEqual(actions.read().filter(item=>item.favorite).map(item=>item.id),['my-wave','dance','highfive','kiss']);
  actions.remove('kiss');
  assert.equal(actions.read().some(item=>item.id==='kiss'),false);
});
