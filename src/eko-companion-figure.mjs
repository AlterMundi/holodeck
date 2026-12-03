import {AnimationMixer,Group,LoopOnce} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const clips=['idle','walk','run','takeoff','flight','land'];
const oneShot=new Set(['takeoff','land']);

export function createEkoCompanionFigure(scene,animations){
  const assets=new Map(animations.map(clip=>[clip.name,clip]));
  const root=new Group();
  root.name='Eko companion';
  root.add(scene);
  // Preserve the reviewed full-size model for the Studio; in the world its
  // crown sits at Sai's belt (0.90 m / the 1.586 m authored bounds).
  scene.scale.setScalar(.57);
  const resources=new Set();
  scene.traverse(object=>{
    if(!object.isMesh)return;
    resources.add(object.geometry);
    for(const material of [object.material].flat()){
      resources.add(material);
      for(const value of Object.values(material))if(value?.isTexture)resources.add(value);
    }
  });
  const mixer=new AnimationMixer(scene);
  function dispose(){
    mixer.stopAllAction();
    mixer.uncacheRoot(scene);
    root.removeFromParent();
    for(const resource of resources)resource.dispose();
  }
  if(clips.some(name=>!assets.has('eko_'+name))){
    dispose();
    throw Error('Incomplete Eko animation set');
  }
  const actions=new Map(clips.map(name=>{
    const clip=assets.get('eko_'+name).clone();
    const height=clip.tracks.find(track=>track.name==='pelvis.position');
    if(height&&['takeoff','flight','land'].includes(name)){
      for(let i=0;i<height.times.length;i++){
        const phase=height.times[i]/clip.duration;
        const lift=name==='flight'?1:name==='takeoff'?Math.sin(Math.PI*phase/2):
          Math.max(0,1-phase/.36)**2;
        // The shared controller already moves the root through the air.
        height.values[i*3+1]-=.34*lift;
      }
    }
    const action=mixer.clipAction(clip);
    if(oneShot.has(name)){action.setLoop(LoopOnce,1);action.clampWhenFinished=true;}
    return [name,action];
  }));
  let active=null,previous=null,fadeRemaining=0;
  function use(name,immediate=false){
    if(active===name)return;
    if(previous)actions.get(previous).stop();
    previous=immediate?null:active;
    if(immediate&&active)actions.get(active).stop();
    const next=actions.get(name).reset().setEffectiveWeight(1).play();
    if(previous){
      actions.get(previous).fadeOut(.15);
      next.fadeIn(.15);
      fadeRemaining=.15;
    }
    active=name;
  }
  use('idle',true);
  function pose({seconds=0,speed=0,motion=true,medium,reset=false,pitch=0,bank=0,miniature=false}={}){
    scene.rotation.set(motion&&!miniature?pitch*.45:0,0,motion&&!miniature?bank*.55:0);
    if(!motion){use('idle',true);mixer.update(0);return;}
    const action=actions.get(active);
    const hold=oneShot.has(active)&&action.time<action.getClip().duration;
    let next=speed>2.85?'run':speed>.38?'walk':'idle';
    if(medium==='air')next=miniature||reset?'flight':active==='takeoff'?(hold?'takeoff':'flight'):
      active==='flight'?'flight':'takeoff';
    else if(!miniature&&!reset){
      if(active==='land'&&hold)next='land';
      else if(active==='flight'||active==='takeoff')next='land';
    }
    use(next,reset);
    mixer.update(seconds);
    if(previous&&(fadeRemaining-=seconds)<=0){
      actions.get(previous).stop();
      previous=null;
    }
  }
  return {root,pose,dispose,greet(){},resetGlance(){},express(){return false;},expression(){return null;}};
}

export async function loadEkoCompanionFigure(url){
  const {scene,animations}=await new GLTFLoader().loadAsync(url.href);
  return createEkoCompanionFigure(scene,animations);
}
