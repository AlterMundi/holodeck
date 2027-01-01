import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Scene,Vector3} from 'three';
import {CLIP_CONTRACT,PIECE_TIMING,TotaVfx,clipTimings,cueSchedule,tickQueue,totaCues,watchFrame} from '../src/tota-vfx.mjs';

const unit=(id,kind,team,x,y,life=100,max=100)=>({id,kind,team,x,y,life,max});
const base=(t,units,extra={})=>({matchId:'m1',t,units,heroes:[],actions:[],deaths:[],spawns:[],result:null,...extra});
const hero=unit('h1','hero','radiant',10,10),foe=unit('h2','hero','dire',11,10),creep=unit('c1','creep','dire',12,11);
const act=(id,kind,team,action,from,target,hits=[],done=true)=>({id,kind,team,action,from,target,done,hits});

test('a hero sword attack becomes a strike, a slash at the impact time and a hit number', () => {
  const prev=base(5,[hero,foe]);
  const next=base(6,[hero,{...foe,life:88}],{actions:[act('h1','hero','radiant','attack',[10,10],[11,10],[{id:'h2',kind:'hero',amount:-12}])]});
  const cues=totaCues(prev,next);
  assert.deepEqual(cues.map(c=>c.type),['attack','slash','hit']);
  const [strike,slash,hit]=cues;
  assert.equal(strike.clip,'attack');
  assert.equal(slash.at,PIECE_TIMING.attack.event);
  assert.ok(hit.at>slash.at);
  assert.deepEqual([hit.unit,hit.amount,hit.number,hit.clip],['h2',-12,true,'hit']);
  // With the animated hero the slash waits for the clip's impact frame.
  const timings=clipTimings({fps:30,clips:{attack:{eventFrame:15,frames:24}}});
  assert.equal(totaCues(prev,next,{timings,animated:true}).find(c=>c.type==='slash').at,.5);
});

test('spells: fireball travels then explodes, heal rises, stun bolts and leaves stars', () => {
  const prev=base(5,[hero,foe,creep]);
  const next=base(6,[hero,{...foe,life:70,stunned:true},{...creep,life:75}],{actions:[
    act('h1','hero','radiant','fireball',[10,10],[11,10],[{id:'h2',kind:'hero',amount:-30},{id:'c1',kind:'creep',amount:-25}]),
    act('h2','hero','dire','stun',[11,10],[10,10],[{id:'h1',kind:'hero',amount:0,stunnedUntil:11}]),
    act('h1','hero','radiant','heal',[10,10],[10,10],[{id:'h1',kind:'hero',amount:20},{id:'h2',kind:'hero',amount:0}]),
  ]});
  const cues=totaCues(prev,next);
  const of=type=>cues.filter(c=>c.type===type);
  const projectile=of('projectile')[0],explosion=of('explosion')[0];
  assert.equal(projectile.at,PIECE_TIMING.cast_fireball.event);
  assert.equal(explosion.at,projectile.at+projectile.duration);
  const burned=of('hit').filter(c=>c.amount<0);
  assert.equal(burned.length,2);
  assert.ok(burned.every(c=>c.at>explosion.at&&c.number),'fire damage shows after the blast, creeps included because a hero cast it');
  assert.equal(of('bolt')[0].variant,'stun');
  const stun=of('hit').find(c=>c.stun);
  assert.equal(stun.number,false);assert.equal(stun.clip,null);
  const heal=of('hit').find(c=>c.heal);
  assert.deepEqual([heal.unit,heal.amount,heal.number],['h1',20,true]);
  assert.equal(of('hit').some(c=>c.unit==='h2'&&c.amount===0&&!c.stun),false,'a full-life unit inside the heal shows nothing');
  assert.deepEqual(of('cast').map(c=>c.clip).sort(),['cast_fireball','cast_stun','heal']);
});

test('creep and tower attacks are lighter variants; failed actions draw nothing', () => {
  const tower=unit('t1','tower','radiant',9,12,500,500),c2=unit('c2','creep','radiant',13,11);
  const prev=base(5,[tower,creep,c2,hero]);
  const next=base(6,[tower,{...creep,life:60},c2,hero],{actions:[
    act('c2','creep','radiant','attack',[13,11],[12,11],[{id:'c1',kind:'creep',amount:-15}]),
    act('t1','tower','radiant','attack',[9,12],[12,11],[{id:'c1',kind:'creep',amount:-25}]),
    act('h1','hero','radiant','attack',[10,10],[10,11],[],false),
    act('c1','creep','dire','move',[12,11],[12,12]),
  ]});
  const cues=totaCues(prev,next);
  assert.equal(cues.find(c=>c.type==='slash').variant,'creep');
  assert.equal(cues.find(c=>c.type==='bolt').variant,'tower');
  assert.ok(cues.filter(c=>c.type==='hit').every(c=>!c.number),'creep chatter carries no numbers');
  assert.equal(cues.some(c=>c.unit==='h1'),false);
  assert.equal(cues.some(c=>c.type==='move'),false,'creep steps are board tweens, not cues');
});

test('deaths follow their blow; towers crumble, the ancient falls and the banner follows', () => {
  const tower=unit('t9','tower','dire',40,10,20,500),ancient=unit('a9','ancient','dire',84,2,10,1000);
  const prev=base(80,[hero,foe,tower,ancient]);
  const next=base(81,[hero],{actions:[
    act('h1','hero','radiant','attack',[10,10],[11,10],[{id:'h2',kind:'hero',amount:-14}]),
  ],deaths:[{id:'h2',kind:'hero',team:'dire',position:[11,10]},{id:'t9',kind:'tower',team:'dire',position:[40,10]},
    {id:'a9',kind:'ancient',team:'dire',position:[84,2]}],result:{lost:['dire'],winner:'radiant',t:81}});
  const cues=totaCues(prev,next);
  const hit=cues.find(c=>c.type==='hit'),death=cues.find(c=>c.type==='collapse');
  assert.ok(death.at>hit.at);assert.equal(death.clip,'death');
  assert.equal(cues.find(c=>c.type==='crumble').big,true);
  const fall=cues.find(c=>c.type==='fall'),victory=cues.find(c=>c.type==='victory');
  assert.ok(victory.at>fall.at+1);assert.equal(victory.winner,'radiant');
  const {life,gone}=cueSchedule(cues);
  assert.equal(life.get('h2'),hit.at);
  assert.deepEqual([...gone.keys()].sort(),['a9','h2','t9']);
});

test('respawns and creep waves, stale or foreign revisions and long jumps', () => {
  const prev=base(30,[hero,foe,creep],{heroes:[{id:'h1',team:'radiant',position:[10,10]},{id:'h2',team:'dire',position:null}]});
  const next=base(31,[hero,foe,creep],{spawns:[{id:'h2',kind:'hero',team:'dire',position:[80,3]},{id:'c7',kind:'creep',team:'radiant',position:[3,29]}]});
  const cues=totaCues(prev,next);
  assert.deepEqual(cues.map(c=>[c.type,c.unit]),[['spawn','c7'],['respawn','h2']]);
  assert.deepEqual(totaCues(next,next),[],'a re-read of the same tick replays nothing');
  assert.deepEqual(totaCues(prev,{...next,matchId:'m2'}),[],'a new match starts clean');
  assert.deepEqual(totaCues(undefined,next),[]);
  // Ten ticks at once: only heroes and structures that vanished, plus respawns.
  const jump=base(41,[hero],{heroes:[{id:'h1',team:'radiant',position:[10,10]},{id:'h2',team:'dire',position:[70,5]}],
    spawns:[{id:'c9',kind:'creep',team:'dire',position:[1,1]}]});
  const far=totaCues({...prev,units:[hero,foe,creep]},jump);
  assert.deepEqual(far.map(c=>[c.type,c.unit]).sort(),[['collapse','h2'],['respawn','h2']].sort());
});

test('a crowded tick keeps hero, structure and result cues within the budget', () => {
  const units=[hero,foe];const actions=[];
  for(let i=0;i<80;i++){units.push(unit('k'+i,'creep',i%2?'dire':'radiant',20+i,5));
    actions.push(act('k'+i,'creep',i%2?'dire':'radiant','attack',[20+i,5],[21+i,5],[{id:'k'+(i+1),kind:'creep',amount:-11}]));}
  actions.push(act('h1','hero','radiant','attack',[10,10],[11,10],[{id:'h2',kind:'hero',amount:-12}]));
  const cues=totaCues(base(1,units),base(2,units,{actions}));
  assert.ok(cues.length<=96);
  assert.ok(cues.some(c=>c.type==='slash'&&c.variant==='hero'));
  assert.ok(cues.some(c=>c.type==='hit'&&c.unit==='h2'));
  for(let i=1;i<cues.length;i++)assert.ok(cues[i].at>=cues[i-1].at);
});

test('clip timings accept clips.json shapes and ignore names outside the contract', () => {
  assert.equal(clipTimings(null).attack.event,CLIP_CONTRACT.attack.event);
  const t=clipTimings([{name:'cast_fireball',eventFrame:12,fps:24,frames:24},{name:'dance',eventFrame:3},{name:'heal',eventTime:9,duration:1.2}]);
  assert.deepEqual([t.cast_fireball.event,t.cast_fireball.duration],[.5,1]);
  assert.equal(t.dance,undefined);
  assert.equal(t.heal.event,CLIP_CONTRACT.heal.event,'an event past the clip end is ignored');
  assert.equal(clipTimings({attack:{extras:{eventFrame:6}}}).attack.event,.2);
  assert.equal(clipTimings({fps:60,clips:{cast_stun:{eventFrame:30}}},{base:t}).cast_stun.event,.5);
  assert.equal(clipTimings({},{base:t}).cast_fireball.event,.5);
});

test('effects run headless with bounded pools, and settle back to idle', () => {
  const scene=new Scene();
  let reduced=false;
  const vfx=new TotaVfx(scene,{document:null,reducedMotion:()=>reduced,anchor:(id,out)=>out.set(10,1.3,10)});
  const clips=[],gone=[];vfx.onClip=(id,clip)=>clips.push(clip);vfx.onGone=id=>{gone.push(id);return false;};
  const prev=base(80,[hero,foe,unit('a9','ancient','dire',84,2,10,1000)]);
  const next=base(81,[hero],{actions:[
    act('h1','hero','radiant','fireball',[10,10],[11,10],[{id:'h2',kind:'hero',amount:-30}]),
    act('h2','hero','dire','stun',[11,10],[10,10],[{id:'h1',kind:'hero',amount:0,stunnedUntil:85}]),
    act('h1','hero','radiant','heal',[10,10],[10,10],[{id:'h1',kind:'hero',amount:20}]),
  ],deaths:[{id:'h2',kind:'hero',team:'dire',position:[11,10]},{id:'a9',kind:'ancient',team:'dire',position:[84,2]}],
    spawns:[{id:'h3',kind:'hero',team:'radiant',position:[3,29]}],result:{lost:['dire'],winner:'radiant',t:81}});
  const children=scene.children[0].children.length;
  for(let round=0;round<30;round++){
    vfx.play(totaCues(prev,next),round*5);
    const pose={};
    for(let t=round*5;t<round*5+4.5;t+=1/30){vfx.update(t);vfx.pose('h1',t,pose);}
  }
  assert.equal(scene.children[0].children.length,children,'no objects are added while playing');
  assert.equal(vfx.sparks.capacity,900);
  assert.ok(vfx.sparks.cursor>900,'the spark ring buffer wrapped instead of growing');
  assert.equal(vfx.pending.length,0);
  assert.equal(vfx.poses.size,0);
  assert.ok(clips.includes('cast_fireball')&&clips.includes('death')&&clips.includes('respawn'));
  assert.ok(gone.includes('h2')&&gone.includes('a9'));
  // Reduced motion: still highlights, no particles.
  vfx.clear();reduced=true;const before=vfx.sparks.cursor;
  vfx.play(totaCues(prev,next),500);for(let t=500;t<503;t+=.1)vfx.update(t);
  assert.equal(vfx.sparks.cursor,before);
  assert.deepEqual(vfx.pose('h1',500.1,{}),{x:0,y:0,z:0,rx:0,rz:0,s:1});
  vfx.victory(null);
  assert.equal(vfx.update(600),false,'idle once everything has played');
  vfx.dispose();
  assert.equal(scene.children.length,0);
});

test('ticks confirmed together play one by one, ending on the confirmed view', () => {
  const frame=t=>({t,units:[unit('h1','hero','radiant',10+t,10)],heroes:[{id:'h1',team:'radiant',position:[10+t,10]}],
    actions:[act('h1','hero','radiant','move',[9+t,10],[10+t,10])],deaths:[],spawns:[],effects:[],scores:{radiant:0,dire:0},result:null});
  const view=base(10,[unit('h1','hero','radiant',20,10)],{frames:[5,6,7,8,9,10].map(frame),trees:['..']});
  const steps=tickQueue(6,view);
  assert.deepEqual(steps.map(s=>s.t),[7,8,9,10]);
  assert.equal(steps.at(-1),view,'the last step is the confirmed view itself');
  assert.deepEqual(steps[0].units,frame(7).units);
  assert.deepEqual(steps[0].trees,['..'],'board layout comes from the confirmed view');
  // Each step diffs against the one before it, so every fight is seen.
  assert.equal(totaCues(steps[0],steps[1]).length,1);
  assert.deepEqual(tickQueue(10,view),[],'nothing new');
  assert.deepEqual(tickQueue(0,view,{maxBehind:3}),[view],'too far behind: skip to the latest');
  const bare={...view,frames:undefined};
  assert.deepEqual(tickQueue(9,bare),[bare],'without frames the confirmed view still plays');
});

test('watching two bots, the camera shows both or gives each a turn', () => {
  const hero=(id,x,y)=>({id,position:x===null?null:[x,y]});
  const near=watchFrame({heroes:[hero('a',10,10),hero('b',16,12)],t:0,aspect:1.3});
  assert.deepEqual(near.at,[13,11]);
  assert.ok(near.fit*.87*1.3>=6&&near.fit*.87>=2*.81,'both heroes fit the view');
  // The lens itself, for both heroes: a pair 18 by 20 apart once left the frame.
  for(const aspect of [.6,1,1.6])for(const [x,y] of [[6,2],[3,14],[12,-9],[10,15]]){
    const {at,fit}=watchFrame({heroes:[hero('a',30,30),hero('b',30+x,30+y)],t:0,aspect});
    if(!fit)continue;
    const camera=new PerspectiveCamera(45,aspect,.1,400);camera.position.set(at[0],fit*.85,at[1]+fit*.62);camera.lookAt(at[0],0,at[1]);camera.updateMatrixWorld();
    for(const [hx,hy] of [[30,30],[30+x,30+y]]){const p=new Vector3(hx,0,hy).project(camera);assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1,`${aspect} ${x},${y}`);}
  }
  const wide=aspect=>watchFrame({heroes:[hero('a',30,30),hero('b',48,50)],t:0,aspect});
  for(const aspect of [.6,1,1.6])assert.deepEqual(wide(aspect).at,[30,30],'18 by 20 is too far for one readable view');
  assert.ok(watchFrame({heroes:[hero('a',30,30),hero('b',40,45)],t:0,aspect:1}).fit>22,'a pair near the limit is still shown together');
  const heroes=[hero('a',2,30),hero('b',80,3)];
  const far=(t,held,busy)=>watchFrame({heroes,t,held,busy:new Set(busy),aspect:1.3});
  const first=far(0,null);assert.deepEqual(first.at,[2,30]);
  assert.deepEqual(far(11,first.held,['b']).at,[2,30],'a turn is not cut short');
  const second=far(12,first.held);assert.deepEqual(second.at,[80,3]);assert.deepEqual(far(24,second.held).at,[2,30]);
  assert.deepEqual(far(24,second.held,['b']).at,[80,3],'a fight keeps the view');
  assert.deepEqual(far(1,second.held).at,[2,30],'a new match starts its own turns');
  assert.deepEqual(watchFrame({heroes:[hero('a',null),hero('b',80,3)],t:0}).at,[80,3]);
  assert.equal(watchFrame({heroes:[hero('a',null),hero('b',null)]}),null);
});
