import {AmbientLight,AnimationMixer,Box3,BoxGeometry,Color,ConeGeometry,CylinderGeometry,DirectionalLight,Group,InstancedMesh,LoopOnce,LoopRepeat,
  Matrix4,Mesh,MeshBasicMaterial,MeshStandardMaterial,OctahedronGeometry,PerspectiveCamera,PlaneGeometry,RingGeometry,Scene,SphereGeometry,
  Quaternion,Vector3,WebGLRenderer} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
import {SpatialPanel} from './spatial-panel.mjs';
import {PIECE_TIMING,TotaVfx,clipTimings,cueSchedule,tickQueue,totaCues,watchFrame} from './tota-vfx.mjs';
import {TotaSfx} from './tota-sfx.mjs';

// The Tota table: Tota owns the match; this view draws its confirmed board in
// Three.js and mounts Tota's A2UI surface with the shared spatial renderer.
// Every control sends the same typed action a daimon sends from the CLI.
// Fights are animated from the difference between confirmed revisions
// (tota-vfx.mjs); nothing here predicts or decides an outcome.
const TEAM={radiant:new Color('#5aa9ff'),dire:new Color('#ff6a55'),neutral:new Color('#6aa56a')};
const EFFECT={fireball:'#ff9a2e',heal:'#5ef0e0',stun:'#d66bff',tower_attack:'#ffe066'};
const HEIGHT={hero:1.3,creep:.54,tower:1.9,ancient:1.7};
const WHITE=new Color('#ffffff');
const MOVE_SECONDS=.38;
// Muse board pieces, normalised to a 1 m base-origin mesh by
// art/pieces/build_pieces.py, drawn at these heights on the board.
const MODEL_HEIGHT={tower:2.3,ancient:2.1,creep:.62};
const CREEP_CAPACITY=96;

// Aborting stops the transfer; a model that finishes parsing afterwards is
// released here, so no caller ever holds one from a closed table.
async function loadGltf(url,{signal,get}){
  const response=await get(url,{signal}).catch(()=>null);
  if(!response?.ok||(response.headers?.get?.('content-type')??'').startsWith('text/html')){
    void response?.body?.cancel?.().catch(()=>{});return null;
  }
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await response.arrayBuffer(),'').catch(()=>null);
  if(gltf&&signal?.aborted){releaseModel(gltf.scene);return null;}
  return gltf;
}

function releaseMaterial(material){
  for(const value of Object.values(material))if(value?.isTexture){value.dispose();value.source?.data?.close?.();}
  material.dispose();
}
function releaseModel(root){
  root?.traverse(o=>{
    o.geometry?.dispose();o.skeleton?.dispose();
    for(const m of [o.material].flat())if(m)releaseMaterial(m);
  });
}

// Static pieces are optional too: each kind falls back to its primitive.
export async function loadTotaPieces(urls={},{signal,fetch:get=globalThis.fetch}={}){
  const out={};
  await Promise.all(Object.entries(urls).filter(([kind,url])=>url&&MODEL_HEIGHT[kind]).map(async([kind,url])=>{
    const gltf=await loadGltf(url,{signal,get});
    let mesh=null;gltf?.scene.traverse(o=>{if(!mesh&&o.isMesh)mesh=o;});
    if(!mesh)return;
    mesh.updateWorldMatrix(true,false);
    const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    geometry.computeBoundingBox();
    const box=geometry.boundingBox,h=MODEL_HEIGHT[kind]/Math.max(.01,box.max.y-box.min.y);
    // Centre convention of the board's primitives: body origin at mid height.
    geometry.translate(0,-box.min.y,0).scale(h,h,h).translate(0,-MODEL_HEIGHT[kind]/2,0);
    out[kind]={geometry,material:mesh.material};
  }));
  return out;
}

// The animated hero is optional: loaded only when its URL answers. Event
// times come from glTF animation extras and clips.json beside the GLB.
export async function loadTotaHeroRig(url,{clipsUrl,signal,fetch:get=globalThis.fetch}={}){
  const gltf=url&&await loadGltf(url,{signal,get});
  if(!gltf)return null;
  const fromGltf=(gltf.parser?.json?.animations??[]).map((a,i)=>({name:a.name,duration:gltf.animations[i]?.duration,...(a.extras??{})}));
  let timings=clipTimings({clips:fromGltf});
  const sidecar=clipsUrl??new URL('clips.json',new URL(String(url),globalThis.location?.href));
  const json=await get(sidecar,{signal}).then(r=>r.ok?r.json():null).catch(()=>null);
  if(signal?.aborted){releaseModel(gltf.scene);return null;}
  if(json)timings=clipTimings(json,{base:timings});
  const box=new Box3().setFromObject(gltf.scene);
  return {scene:gltf.scene,animations:gltf.animations,timings,height:Math.max(.01,box.max.y-box.min.y)};
}

class TotaBoard {
  constructor(canvas,{lightweight=()=>false,reducedMotion,heroUrl=null,clipsUrl,pieceUrls={},tickSeconds=.8,maxBehind=15,audio=()=>null,volume=()=>.35,clock=()=>performance.now()/1000}={}){
    this.queue=[];this.nextTickAt=0;this.tmpColor=new Color();this.tickSeconds=tickSeconds;this.maxBehind=maxBehind;this.tip=new Vector3();this.matrix=new Matrix4();this.ringMatrix=new Matrix4().compose(new Vector3(0,.03,0),new Quaternion(),new Vector3(.72,1,.72));
    this.sfx=new TotaSfx({bus:audio,volume});
    this.canvas=canvas;this.clock=clock;this.lightweight=lightweight;
    const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    this.reducedMotion=reducedMotion??(()=>Boolean(motion?.matches));
    this.scene=new Scene();this.scene.background=new Color('#10262b');
    this.camera=new PerspectiveCamera(45,1,.1,400);this.distance=12;this.fit=0;this.zoom=12;this.pan=new Vector3();
    this.focusNow=null;this.focusGoal=new Vector3();this.target=new Vector3();
    this.scene.add(new AmbientLight('#ffffff',.75));
    const sun=new DirectionalLight('#fff4dc',1.6);sun.position.set(-20,40,25);this.scene.add(sun);
    this.units=new Group();this.tiles=new Group();this.scene.add(this.units,this.tiles);
    this.materials=new Map();this.pieces=new Map();
    this.geometry={hero:new CylinderGeometry(.34,.34,1.3,16),creep:new SphereGeometry(.27,14,10),tower:new BoxGeometry(.8,1.9,.8),
      ancient:new OctahedronGeometry(.85),bar:new BoxGeometry(1,1,1),ring:new RingGeometry(.42,.55,28),tile:new PlaneGeometry(.96,.96)};
    this.geometry.ring.rotateX(-Math.PI/2);this.geometry.tile.rotateX(-Math.PI/2);
    this.barMaterials=['#ff4a4a','#ffd24a','#7dff7a'].map(color=>new MeshBasicMaterial({color}));
    this.tilePool=Array.from({length:48},()=>{const m=new Mesh(this.geometry.tile,undefined);m.visible=false;this.tiles.add(m);return m;});
    this.tileMaterials=Object.fromEntries(Object.entries(EFFECT).map(([k,c])=>[k,new MeshBasicMaterial({color:c,transparent:true,opacity:.45,depthWrite:false})]));
    try{this.renderer=new WebGLRenderer({canvas,antialias:true});}catch{this.renderer=null;}
    this.vfx=new TotaVfx(this.scene,{lightweight,reducedMotion:this.reducedMotion,geometry:this.geometry,
      anchor:(id,out)=>{const p=this.pieces.get(id);if(!p||!p.root.visible)return null;out.copy(p.root.position);out.y=p.height;return out;}});
    this.vfx.onClip=(id,clip,cue)=>{
      const p=this.pieces.get(id);
      if(p&&cue.from&&cue.to&&(cue.from[0]!==cue.to[0]||cue.from[1]!==cue.to[1]))p.yaw=Math.atan2(cue.to[0]-cue.from[0],cue.to[1]-cue.from[1]);
      if(clip==='attack'&&p){p.attackAt=this.clock();p.attackEvent=this.rig?.timings.attack.event??.36;}
      this.playClip(id,clip);
    };
    this.vfx.onGone=id=>this.gone(id);
    this.pose={x:0,y:0,z:0,rx:0,rz:0,s:1};
    this.observer=new ResizeObserver(()=>this.kick());this.observer.observe(canvas);
    // One opening, one lifetime: input and loads end with the board.
    this.life=new AbortController();const {signal}=this.life,during={signal};
    let drag=null;
    canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);},during);
    canvas.addEventListener('pointermove',e=>{if(!drag)return;const k=this.zoom/400;this.pan.x-=(e.clientX-drag.x)*k;this.pan.z-=(e.clientY-drag.y)*k;drag={x:e.clientX,y:e.clientY};this.kick();},during);
    canvas.addEventListener('pointerup',()=>{drag=null;},during);
    canvas.addEventListener('wheel',e=>{e.preventDefault();const from=this.zoomed?this.distance:this.zoom;this.zoomed=true;this.distance=Math.min(70,Math.max(6,from*(e.deltaY>0?1.12:.89)));this.kick();},{passive:false,signal});
    canvas.addEventListener('dblclick',()=>{this.pan.set(0,0,0);this.distance=12;this.zoomed=false;this.kick();},during);
    this.pieceMaterials=new Map();this.models={};
    this.creeps=this.instanced(this.geometry.creep,new MeshStandardMaterial({color:'#ffffff',roughness:.7}));
    this.creepRings=this.instanced(this.geometry.ring,new MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,depthWrite:false}));
    loadTotaPieces(pieceUrls,{signal}).then(models=>{
      if(this.disposed){for(const m of Object.values(models)){m.geometry.dispose();releaseMaterial(m.material);}return;}
      if(!Object.keys(models).length)return;
      for(const [kind,model] of Object.entries(models)){this.geometry[kind].dispose();this.geometry[kind]=model.geometry;this.models[kind]=model;}
      if(models.creep){
        // The Muse creep is dark: lift it with its own texture so the team tint reads.
        this.creeps.geometry=models.creep.geometry;const m=models.creep.material.clone();m.color.set('#ffffff');
        if(m.map&&m.emissive){m.emissive.set('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=.45;}
        this.creeps.material.dispose();this.creeps.material=m;
      }
      for(const p of [...this.pieces.values()])if(models[p.kind])this.dropPiece(p);
      if(this.view)this.sync(this.view,new Map(),new Map());
      this.kick();
    }).catch(()=>{});
    if(heroUrl)loadTotaHeroRig(heroUrl,{clipsUrl,signal}).then(rig=>{
      if(this.disposed)releaseModel(rig?.scene);else if(rig){this.rig=rig;this.rebuildHeroes();}
    }).catch(()=>{});
  }
  material(color,options={}){
    const key=color+JSON.stringify(options);
    if(!this.materials.has(key))this.materials.set(key,new MeshStandardMaterial({color,roughness:.7,...options}));
    return this.materials.get(key);
  }
  instanced(geometry,material){
    const mesh=new InstancedMesh(geometry,material,CREEP_CAPACITY);mesh.count=0;mesh.frustumCulled=false;
    mesh.setColorAt(0,new Color());this.scene.add(mesh);return mesh;
  }
  // Tinted copies of a piece model's material, one per team.
  pieceMaterial(kind,team){
    const key=kind+team;
    if(!this.pieceMaterials.has(key)){
      const m=this.models[kind].material.clone(),tint=TEAM[team]??TEAM.neutral;
      m.color=new Color('#ffffff').lerp(tint,.4);if(m.emissive){m.emissive=tint.clone();m.emissiveIntensity=.12;}
      this.pieceMaterials.set(key,m);
    }
    return this.pieceMaterials.get(key);
  }
  makePiece(u){
    const color='#'+(TEAM[u.team]??TEAM.neutral).getHexString(),you=u.id===this.view?.you;
    const root=new Group(),height=u.kind==='hero'&&this.rig?1.55:this.models[u.kind]?MODEL_HEIGHT[u.kind]:HEIGHT[u.kind]??1;
    let body;
    if(u.kind==='hero'&&this.rig){
      body=new Group();const model=cloneSkinned(this.rig.scene),scale=1.55/this.rig.height;
      // A faint team glow keeps the two heroes apart at board distance.
      model.traverse(o=>{if(o.isMesh&&o.material?.isMeshStandardMaterial){o.material=o.material.clone();o.material.emissive=(TEAM[u.team]??TEAM.neutral).clone();o.material.emissiveIntensity=.22;o.userData.ownMaterial=true;}});
      model.scale.setScalar(scale);model.position.y=-height/2;body.add(model);
      const mixer=new AnimationMixer(model),actions=new Map(this.rig.animations.map(c=>[c.name,mixer.clipAction(c)]));
      mixer.addEventListener('finished',()=>{const p=this.pieces.get(u.id);if(p&&!p.dead)this.playClip(u.id,p.victory?'victory':'idle');});
      let tip=null;model.traverse(o=>{if(o.isBone&&(!tip||/sword|weapon|blade/i.test(o.name))&&/sword|weapon|blade|hand.?r|r.?hand/i.test(o.name))tip=o;});
      body.userData.rig={mixer,actions,current:null,tip};
    }else if(u.kind==='creep')body=new Group(); // drawn by the team-tinted instanced creeps
    else if(this.models[u.kind])body=new Mesh(this.geometry[u.kind],this.pieceMaterial(u.kind,u.team));
    else body=new Mesh(this.geometry[u.kind]??this.geometry.ancient,this.material(color,u.kind==='hero'?{emissive:you?'#ffffff':'#000000',emissiveIntensity:you?.35:0}:u.kind==='ancient'?{metalness:.3}:{}));
    body.position.y=height/2;root.add(body);
    if(u.kind!=='creep'){
      const ring=new Mesh(this.geometry.ring,new MeshBasicMaterial({color,transparent:true,opacity:you?.95:.7}));ring.position.y=.03;
      if(u.kind!=='hero')ring.scale.setScalar(u.kind==='ancient'?2.1:1.7);root.add(ring);
    }
    const bar=new Mesh(this.geometry.bar,this.barMaterials[2]);bar.position.y=height+.25;bar.scale.set(.9,.08,.08);root.add(bar);
    root.position.set(u.x,0,u.y);this.units.add(root);
    const piece={id:u.id,kind:u.kind,team:u.team,root,body,bar,height,from:new Vector3(u.x,0,u.y),to:new Vector3(u.x,0,u.y),moveBorn:-1,
      shownLife:u.life,life:u.life,max:u.max,lifeAt:0,goneAt:Infinity,dead:false,born:this.clock()};
    this.pieces.set(u.id,piece);
    this.playClip(u.id,'idle');
    return piece;
  }
  dropPiece(piece){
    piece.root.removeFromParent();
    piece.body.userData.rig?.mixer.stopAllAction();
    piece.root.traverse(o=>{o.skeleton?.dispose();if(o.isMesh&&(o.geometry===this.geometry.ring||o.userData.ownMaterial))o.material.dispose();});
    this.pieces.delete(piece.id);
  }
  rebuildHeroes(){
    for(const p of [...this.pieces.values()])if(p.kind==='hero')this.dropPiece(p);
    if(this.view)this.sync(this.view,new Map(),new Map());
    this.kick();
  }
  playClip(id,name){
    const rig=this.pieces.get(id)?.body.userData.rig;if(!rig)return;
    const action=rig.actions.get(name)??(name==='move'?rig.actions.get('idle'):null);if(!action||rig.current===action)return;
    const loop=name==='idle'||name==='move'||name==='victory';
    action.reset().setLoop(loop?LoopRepeat:LoopOnce,loop?Infinity:1);action.clampWhenFinished=!loop;
    if(rig.current)action.crossFadeFrom(rig.current,.12,false);
    action.play();rig.current=action;
  }
  gone(id){
    const p=this.pieces.get(id);if(!p)return false;
    if(p.body.userData.rig){p.dead=true;this.playClip(id,'death');p.goneAt=this.clock()+2.4;return true;}
    this.dropPiece(p);return false;
  }
  sync(view,life,gone){
    const now=this.clock(),seen=new Set(),stunned=[];
    for(const u of view.units){
      seen.add(u.id);
      let p=this.pieces.get(u.id);
      if(!p)p=this.makePiece(u);
      else if(p.to.x!==u.x||p.to.z!==u.y){
        p.from.copy(p.root.position);p.to.set(u.x,0,u.y);p.moveBorn=now;p.yaw=Math.atan2(p.to.x-p.from.x,p.to.z-p.from.z);
        if(!life.has(u.id))this.playClip(u.id,'move');
      }
      p.max=u.max;p.life=u.life;
      if(life.has(u.id))p.lifeAt=now+life.get(u.id);else{p.lifeAt=0;p.shownLife=u.life;}
      p.dead=false;p.goneAt=Infinity;
      p.stunTilt=u.stunned?.3:0;
      if(u.stunned)stunned.push(u.id);
    }
    for(const p of [...this.pieces.values()]){
      if(seen.has(p.id)||p.dead)continue;
      if(gone.has(p.id))p.goneAt=now+gone.get(p.id)+.6;
      else this.dropPiece(p);
    }
    this.vfx.stunned(stunned);
    for(const p of this.pieces.values())if(p.body.userData.rig)p.victory=Boolean(view.result&&view.result.winner===p.team);
  }
  // Confirmed views queue up and play one tick at a time (presentation only).
  update(view,{immediate=false}={}){
    const prev=this.view;
    // A tick the local player just confirmed plays at once, ahead of any queue.
    if(!prev||prev.matchId!==view.matchId||immediate&&view.t>prev.t){this.queue=[];this.queuedT=view.t;this.apply(view);this.kick();return;}
    const last=this.queue.at(-1)?.t??this.queuedT??prev.t;
    const steps=tickQueue(last,view,{maxBehind:this.maxBehind});
    if(!steps.length&&view.t===last&&this.queue.length)this.queue[this.queue.length-1]=view;
    this.queue.push(...steps);
    // More than ~15 ticks behind what is on screen: skip to the latest.
    if(this.queue.length>this.maxBehind||view.t-prev.t>this.maxBehind)this.queue=[this.queue.at(-1)??view];
    this.queuedT=Math.max(last,view.t);
    if(!steps.length&&view.t===prev.t&&!this.queue.length)this.apply(view);
    this.kick();
  }
  apply(view){
    const prev=this.view;
    this.canvas.dataset.shownT=String(view.t);
    if(prev?.matchId!==view.matchId){for(const p of [...this.pieces.values()])this.dropPiece(p);this.vfx.clear();this.held=null;}
    this.view=view;
    const [w,h]=view.size;
    if(!this.ground||this.size!==w+'x'+h){
      this.ground?.removeFromParent();this.ground?.geometry.dispose();this.size=w+'x'+h;
      this.ground=new Mesh(new PlaneGeometry(w,h),this.material('#3f5f3a'));
      this.ground.rotation.x=-Math.PI/2;this.ground.position.set((w-1)/2,0,(h-1)/2);this.scene.add(this.ground);
    }
    const trees=view.trees.join('\n');
    if(trees!==this.treeKey){
      this.treeKey=trees;this.trees?.removeFromParent();this.trees?.geometry.dispose();this.trees?.dispose();
      const cells=[];view.trees.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='T')cells.push([x,y]);}));
      this.trees=new InstancedMesh(new ConeGeometry(.42,1.1,6),this.material('#2f6b3a'),Math.max(1,cells.length));
      const m=new Matrix4();cells.forEach(([x,y],i)=>this.trees.setMatrixAt(i,m.makeTranslation(x,.55,y)));
      this.trees.count=cells.length;this.scene.add(this.trees);
    }
    const cues=totaCues(prev,view,{timings:this.rig?.timings??PIECE_TIMING,animated:Boolean(this.rig)});
    const {life,gone}=cueSchedule(cues);
    this.sync(view,life,gone);
    const now=this.clock();
    this.vfx.play(cues,now);
    if(!view.result)this.vfx.victory(null,now);
    else if(!cues.some(c=>c.type==='victory'))this.vfx.victory(view.result,now);
    this.lastCues=cues;
    // With reduced motion the authoritative effect footprints are the still
    // highlight that replaces particles.
    const effects=this.reducedMotion()?view.effects??[]:[];
    this.tilePool.forEach((tile,i)=>{const e=effects[i];tile.visible=Boolean(e&&this.tileMaterials[e.effect]);
      if(tile.visible){tile.material=this.tileMaterials[e.effect];tile.position.set(e.position[0],.025,e.position[1]);}});
    this.aim(view,cues);
    this.sfx.play(cues,{focus:this.focusGoal});
    this.sfx.ambient(Boolean(view.matchId&&!view.result));
    this.kick();
  }
  // Follow the player's hero; when watching bots, follow the fight.
  aim(v,cues){
    const ancient=team=>v.units.find(u=>u.kind==='ancient'&&u.team===team);
    const onMap=v.heroes?.filter(h=>h.position)??[];
    const me=v.heroes?.find(h=>h.id===v.you);
    let at;this.fit=0;
    if(v.result){const fallen=v.deaths?.find(d=>d.kind==='ancient');at=fallen?.position??(ancient(v.result.lost?.[0])&&[ancient(v.result.lost[0]).x,ancient(v.result.lost[0]).y]);}
    if(!at&&me?.position)at=me.position;
    if(!at&&!v.you&&onMap.length){
      const busy=new Set(cues.filter(c=>c.kind==='hero'&&['attack','cast'].includes(c.type)).map(c=>c.unit));
      // Turns last about the same time at any speed.
      ({at,fit:this.fit,held:this.held}=watchFrame({heroes:onMap,t:v.t,busy,held:this.held,hold:12*(v.clock?.speed??1),aspect:this.camera.aspect}));
    }
    if(!at){const r=ancient('radiant');at=r?[r.x,r.y]:[v.size[0]/2,v.size[1]/2];}
    this.focusGoal.set(at[0],0,at[1]);
    // A long way off is a cut, not a flight over the forest.
    if(!this.focusNow||this.reducedMotion()||this.focusNow.distanceTo(this.focusGoal)>18)this.focusNow=this.focusGoal.clone();
  }
  kick(){if(!this.raf&&!this.disposed)this.raf=requestAnimationFrame(this.frame);}
  frame=()=>{
    this.raf=0;
    if(!this.renderer||this.disposed)return;
    const now=this.clock(),dt=Math.min(.1,now-(this.last??now));this.last=now;
    let busy=false;
    if(this.queue.length){
      busy=true;
      if(now>=this.nextTickAt){
        // A match that runs by itself sets its own pace. Keeping the beat, and
        // going a little faster when ticks pile up, stays level with Tota.
        const {playing,speed=1}=this.queue[0].clock??{},step=this.tickSeconds/(playing?speed:1)*(playing&&this.queue.length>3*speed?.8:1);
        const late=now-this.nextTickAt;
        this.apply(this.queue.shift());this.nextTickAt=now+step-(late<step?late:0);
      }
    }
    let creeps=0;
    for(const p of [...this.pieces.values()]){
      if(now>=p.goneAt){this.dropPiece(p);continue;}
      let t=p.moveBorn<0?1:(now-p.moveBorn)/MOVE_SECONDS;
      if(this.reducedMotion())t=1;
      if(t<1){busy=true;const k=t*t*(3-2*t);p.root.position.lerpVectors(p.from,p.to,k);
        if(!this.reducedMotion()&&!p.body.userData.rig)p.root.position.y=Math.sin(Math.PI*t)*(p.kind==='creep'?.12:.18);}
      else{p.root.position.copy(p.to);if(p.moveBorn>=0){p.moveBorn=-1;this.playClip(p.id,'idle');}}
      if(p.lifeAt&&now>=p.lifeAt){p.shownLife=p.life;p.lifeAt=0;}
      if(p.lifeAt)busy=true;
      const ratio=Math.max(0,Math.min(1,p.shownLife/p.max));
      p.bar.visible=p.kind!=='creep'||ratio<1;
      p.bar.scale.x=.9*ratio+.02;p.bar.position.x=-.45*(1-ratio);
      p.bar.material=this.barMaterials[ratio>.5?2:ratio>.25?1:0];
      const pose=this.vfx.pose(p.id,now,this.pose);
      p.body.position.set(pose.x,p.height/2+pose.y,pose.z);
      p.body.rotation.set(pose.rx,p.body.userData.rig?p.yaw??0:0,pose.rz+(p.stunTilt??0));
      p.body.scale.setScalar(pose.s);
      const rig=p.body.userData.rig;
      if(rig){
        rig.mixer.update(this.reducedMotion()&&rig.current?.loop===LoopRepeat?0:dt);busy=true;
        // Two or three frames of smear behind the sword around the impact frame.
        const t=now-(p.attackAt??-9)-p.attackEvent;
        if(rig.tip&&t>-.14&&t<.06&&!this.reducedMotion()){rig.tip.getWorldPosition(this.tip);this.vfx.smear(now,this.tip.x,this.tip.y,this.tip.z,TEAM[p.team]??TEAM.neutral);}
      }
      if(p.kind==='creep'&&creeps<CREEP_CAPACITY){
        p.root.updateMatrix();p.body.updateMatrix();
        this.matrix.multiplyMatrices(p.root.matrix,p.body.matrix);this.creeps.setMatrixAt(creeps,this.matrix);
        this.matrix.multiplyMatrices(p.root.matrix,this.ringMatrix);this.creepRings.setMatrixAt(creeps,this.matrix);
        const tint=TEAM[p.team]??TEAM.neutral;
        this.creeps.setColorAt(creeps,this.models.creep?this.tmpColor.copy(WHITE).lerp(tint,.7):tint);this.creepRings.setColorAt(creeps,tint);
        creeps++;
      }
    }
    for(const mesh of [this.creeps,this.creepRings]){mesh.count=creeps;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
    if(this.focusNow){
      const k=1-Math.exp(-dt*3.5);
      if(this.focusNow.distanceToSquared(this.focusGoal)>1e-4){this.focusNow.lerp(this.focusGoal,k);busy=true;}
    }
    const zoom=this.zoomed?this.distance:Math.max(this.distance,this.fit);
    if(Math.abs(zoom-this.zoom)<.01||this.reducedMotion()||this.zoomed)this.zoom=zoom;else{this.zoom+=(zoom-this.zoom)*(1-Math.exp(-dt*2.5));busy=true;}
    const {width,height}=this.canvas.getBoundingClientRect();
    if(width&&height){
      this.renderer.setPixelRatio(Math.min(devicePixelRatio,this.lightweight()?1:2));this.renderer.setSize(width,height,false);
      if(this.camera.aspect!==width/height){
        this.camera.aspect=width/height;this.camera.updateProjectionMatrix();
        // What fits depends on the shape of the view, also while paused.
        if(this.view){this.aim(this.view,[]);busy=true;}
      }
      this.target.copy(this.focusNow??this.focusGoal).add(this.pan);
      this.camera.position.set(this.target.x,this.zoom*.85,this.target.z+this.zoom*.62);this.camera.lookAt(this.target);
      // Point sprites sized in world units, as a perspective projection does.
      const scale=height*this.renderer.getPixelRatio()/2/Math.tan(this.camera.fov*Math.PI/360);
      if(this.vfx.update(now,{scale,focus:this.target}))busy=true;
      this.renderer.render(this.scene,this.camera);
    }
    if(busy)this.kick();
  };
  dispose(){
    if(this.disposed)return;
    this.disposed=true;this.life.abort();if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;
    this.observer.disconnect();
    for(const p of [...this.pieces.values()])this.dropPiece(p);
    this.vfx.dispose();this.sfx.dispose();
    for(const mesh of [this.creeps,this.creepRings]){mesh.removeFromParent();mesh.material.dispose();mesh.dispose();}
    for(const m of this.pieceMaterials.values())m.dispose();
    for(const g of Object.values(this.geometry))g.dispose();
    for(const m of [...this.materials.values(),...this.barMaterials,...Object.values(this.tileMaterials)])m.dispose();
    this.ground?.geometry.dispose();this.trees?.geometry.dispose();this.trees?.dispose();
    for(const m of Object.values(this.models))releaseMaterial(m.material);
    releaseModel(this.rig?.scene);
    this.renderer?.dispose();
  }
}

// Actions on one exact turn: they need the turn that is on screen.
const TURNS=new Set(['tota.turn','tota.advance']);
const offersTurn=components=>Boolean(components?.some(c=>!c.disabled&&TURNS.has(c.action?.event?.name)));

export class TotaTable {
  constructor(document,api,eventsUrl,board={}){
    this.api=api;this.eventsUrl=eventsUrl;this.boardOptions=board;
    this.dialog=document.querySelector('#tota-dialog');
    this.status=this.dialog.querySelector('[role=status]');
    this.boardCanvas=this.dialog.querySelector('.tota-board canvas');
    this.spatial=new SpatialPanel(document,this.dialog,this.dialog.querySelector('.spatial-panel'),action=>{void this.act(action);});
    this.dialog.addEventListener('close',()=>{if(!this.dialog.open)this.release();});
  }
  get opened(){return this.dialog.open;}
  open(){
    if(this.dialog.open)return;
    // The dialog's close event is queued: a quick reopen can arrive first.
    this.release();
    this.dialog.showModal();
    this.board=new TotaBoard(this.boardCanvas,this.boardOptions);
    const signal=(this.scope=new AbortController()).signal;
    this.status.textContent='Cargando la mesa de Tota…';
    void this.read();
    const events=this.events=new EventSource(this.eventsUrl);
    signal.addEventListener('abort',()=>events.close(),{once:true});
    const refresh=()=>{if(!signal.aborted)void this.read();};
    events.addEventListener('revision',refresh);
    // Tota does not replay revisions, so read on every connection, also the
    // first: a move confirmed before subscribing would otherwise be missed.
    events.addEventListener('open',refresh);
  }
  // One read at a time. Revisions that arrive meanwhile ask for a single
  // catch-up, so a slow read still finishes while the match runs by itself.
  async read(){
    const scope=this.scope;if(!scope||scope.signal.aborted)return;
    this.wanted=true;
    return this.reading??=this.catchUp(scope);
  }
  async catchUp(scope){
    while(this.scope===scope&&this.wanted){this.wanted=false;await this.show(scope.signal);}
    if(this.scope===scope)this.reading=undefined;
  }
  async show(signal){
    // Turns need a view read after the last action was answered.
    const acted=this.acted,settled=!this.sending;
    const pair=async()=>{
      // If one half fails, the other is not left running behind the next read.
      const half=new AbortController(),both={signal:AbortSignal.any([signal,half.signal])};
      try{return await Promise.all([this.api('space/tota/surface',undefined,both),this.api('space/tota/resource',undefined,both)]);}
      finally{half.abort();}
    };
    try{
      let [snapshot,resource]=await pair();
      // The board and its controls must describe the same turn. A move between
      // the two reads gets one more try; after that its revision event reads.
      if(snapshot.revision!==resource.revision&&!signal.aborted)[snapshot,resource]=await pair();
      if(signal.aborted)return;
      if(snapshot.revision!==resource.revision){
        this.current=false;this.status.textContent='La partida está cambiando…';return;
      }
      await this.present(snapshot,resource.data.matchId,signal);
      if(signal.aborted)return;
      this.board.update(resource.data,{immediate:resource.revision===this.ownRevision});
      this.dialog.dataset.revision=resource.revision;this.dialog.dataset.t=String(resource.data.t);
      this.current=settled&&!this.sending&&acted===this.acted;
      if(!this.current)return;
      this.status.textContent=this.notice||(snapshot.watching?'Estás mirando la partida.':'');
      this.notice='';
    }catch{
      if(signal.aborted)return;
      this.current=false;
      this.status.textContent='La mesa de Tota no está disponible.';
    }
  }
  async present(snapshot,match,signal){
    const shown=this.snapshot,messages=snapshot.messages;
    if(shown?.revision===snapshot.revision&&JSON.stringify(shown.messages)===JSON.stringify(messages))return;
    // While a match runs by itself its controls stay in place, so a press
    // survives a beat. Anything else replaces them, which cancels a held press:
    // it must never land on another match, or on a turn that was not on screen.
    const create=messages[0]?.createSurface,before=shown?.messages[0]?.createSurface;
    const same=before&&shown.match===match&&messages.length===1&&!offersTurn(create?.components)&&
      JSON.stringify(before.components)===JSON.stringify(create?.components);
    if(!same){this.snapshot=undefined;this.spatial.unmount();}
    try{
      await this.spatial.present(same?[messages[0],{version:'1.0',updateDataModel:{surfaceId:create.surfaceId,value:create.dataModel}}]:messages,{strictCatalog:true});
    }catch(error){
      if(!signal.aborted){this.snapshot=undefined;this.spatial.unmount();}
      throw error;
    }
    if(!signal.aborted)this.snapshot={...snapshot,match};
  }
  async act({surfaceId,name,context}){
    const selected=this.snapshot,scope=this.scope,args=context?.args;
    if(!scope||!selected||surfaceId!=='tota'||!args||typeof args!=='object'||Array.isArray(args))return;
    // The clock takes final values (paused, speed 2) for the match on screen, so
    // every press goes out at once: repeating one changes nothing, and a second
    // Pausar may answer somebody who resumed. Other actions go one at a time.
    const clock=name==='tota.play';
    if(!clock&&(this.sending||TURNS.has(name)&&!this.current))return;
    const intent={name,expectedRevision:selected.revision,idempotencyKey:crypto.randomUUID(),args};
    if(!clock){this.sending=true;this.status.textContent='…';}
    try{
      const receipt=await this.api('space/tota/action',intent,{signal:scope.signal});
      if(this.scope!==scope)return;
      this.lastReceipt={...intent,receipt};this.dialog.dataset.lastAction=name;
      if(name==='tota.turn')this.ownRevision=receipt.revision;
    }catch(error){
      if(this.scope!==scope)return;
      this.status.textContent=this.notice=error.httpStatus===409?'La partida cambió; actualizo la mesa.':error.message&&error.message!=='La acción no se pudo completar.'?error.message:'No pude confirmar la acción.';
    }
    // Any answer may have moved the revision: an exact turn waits for a new view.
    if(!clock)this.sending=false;
    this.current=false;this.acted++;
    if(!this.notice)this.status.textContent='Actualizando la mesa…';
    await this.read();
  }
  close(){this.release();if(this.dialog.open)this.dialog.close();}
  release(){
    this.scope?.abort();
    this.scope=this.events=this.snapshot=this.reading=undefined;this.sending=this.current=this.wanted=false;
    this.acted=0;this.notice='';this.spatial.unmount();
    // Effects, pieces and the renderer are released with the dialog.
    this.board?.dispose();this.board=undefined;
  }
}
