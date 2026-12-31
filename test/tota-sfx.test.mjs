import test from 'node:test';
import assert from 'node:assert/strict';
import {SoundBudget,TotaSfx,sfxCues} from '../src/tota-sfx.mjs';
import {totaCues} from '../src/tota-vfx.mjs';

const unit=(id,kind,team,x,y,life=100)=>({id,kind,team,x,y,life,max:100});
const view=(t,units,extra={})=>({matchId:'m',t,units,heroes:[],actions:[],deaths:[],spawns:[],result:null,...extra});
const act=(id,kind,team,action,from,target,hits=[])=>({id,kind,team,action,from,target,done:true,hits});

test('fight events map to sounds on the effect timeline', () => {
  const a=unit('h1','hero','radiant',10,10),b=unit('h2','hero','dire',11,10),anc=unit('a','ancient','dire',30,3,5);
  const cues=totaCues(view(9,[a,b,anc]),view(10,[a],{actions:[
    act('h1','hero','radiant','attack',[10,10],[11,10],[{id:'h2',kind:'hero',amount:-12}]),
    act('h2','hero','dire','fireball',[11,10],[10,10],[{id:'h1',kind:'hero',amount:-25}]),
    act('h2','hero','dire','stun',[11,10],[10,10],[{id:'h1',kind:'hero',amount:0,stunnedUntil:15}]),
    act('h1','hero','radiant','heal',[10,10],[10,10],[{id:'h1',kind:'hero',amount:20}]),
  ],deaths:[{id:'h2',kind:'hero',team:'dire',position:[11,10]},{id:'a',kind:'ancient',team:'dire',position:[30,3]}],
    spawns:[{id:'h3',kind:'hero',team:'radiant',position:[2,30]}],result:{winner:'radiant',lost:['dire']}}));
  const sounds=sfxCues(cues);
  const at=name=>sounds.find(s=>s.sound===name)?.at;
  for(const name of ['whoosh','clang','thud','cast','roar','boom','zap','chime','fall','rumble','rise','sting'])assert.ok(at(name)!=null,name);
  assert.equal(at('clang'),cues.find(c=>c.type==='slash').at,'the clang lands with the slash');
  assert.ok(at('whoosh')<at('clang'));
  assert.equal(at('boom'),cues.find(c=>c.type==='explosion').at);
  assert.ok(at('cast')<at('roar')&&at('roar')<at('boom'));
  assert.ok(at('sting')>at('rumble'));
  assert.equal(sounds.find(s=>s.sound==='roar').duration,cues.find(c=>c.type==='projectile').duration);
  assert.equal(sounds.find(s=>s.sound==='rumble').priority,0);
  for(let i=1;i<sounds.length;i++)assert.ok(sounds[i].at>=sounds[i-1].at);
});

test('the budget keeps a mass creep fight from turning into noise', () => {
  const budget=new SoundBudget();
  let taps=0;
  for(let i=0;i<60;i++)if(budget.admit('tap',3,1+i*.005))taps++;
  assert.ok(taps<=3,'60 creep taps in 0.3 s collapse to at most three voices: '+taps);
  let mixed=0;const names=['tap','pop','spark'];
  for(let i=0;i<30;i++)if(budget.admit(names[i%3],3,2+i*.01))mixed++;
  assert.ok(mixed<=3,'at most three chatter voices per window: '+mixed);
  assert.equal(budget.admit('clang',1,2.1),true,'a hero blow still sounds during the creep fight');
  assert.equal(budget.admit('clang',1,2.12),false,'but not twice inside its cooldown');
  for(let i=0;i<20;i++)assert.equal(budget.admit('boom',0,2.2+i*.001),true,'big moments always pass');
  budget.reset();assert.equal(budget.admit('tap',3,2.1),true);
});

test('without a running world sound, or at zero volume, nothing is made', () => {
  const cues=[{type:'explosion',at:0,to:[1,1]}];
  assert.equal(new TotaSfx().play(cues),0);
  let made=0;
  const node=()=>({connect(){},disconnect(){},gain:{},threshold:{},knee:{},ratio:{},attack:{},release:{}});
  const source=()=>{made++;return node();};
  const context={sampleRate:10,currentTime:0,createGain:node,createDynamicsCompressor:node,createConvolver:node,
    createBuffer:(_channels,length)=>({getChannelData:()=>new Float32Array(length)}),createOscillator:source,createBufferSource:source};
  const muted=new TotaSfx({bus:()=>({context,destination:{}}),volume:()=>0});
  assert.equal(muted.play(cues),0,'a running world sound at zero volume plays nothing');
  muted.ambient(true);assert.equal(muted.bed,undefined);muted.dispose();
  const silent=new TotaSfx({bus:()=>null,volume:()=>1});
  silent.ambient(true);assert.equal(silent.bed,undefined);
  assert.equal(made,0);
  const s=new TotaSfx();s.focus={x:10,z:10};
  assert.equal(s.place(10,10).pan,0);
  assert.ok(s.place(30,10).pan>0&&s.place(-5,10).pan<0);
  assert.ok(s.place(40,40).level<s.place(12,10).level);
});
