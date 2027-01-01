import {
  AdditiveBlending,BufferAttribute,BufferGeometry,CanvasTexture,Color,CylinderGeometry,DoubleSide,DynamicDrawUsage,Group,
  Mesh,MeshBasicMaterial,MeshStandardMaterial,NormalBlending,OctahedronGeometry,PointLight,Points,ShaderMaterial,
  Sprite,SpriteMaterial,Vector3,
} from 'three';

// Tota fight effects. Tota owns the match; the board only animates what a
// confirmed revision says happened: the tick's actions (who acted on whom,
// with the life each target actually gained or lost), deaths, spawns and the
// result. totaCues() turns two consecutive views into a timed cue list; it is
// pure so node tests cover it. TotaVfx draws the cues with bounded pools in
// the style of water-splash and hero-effects: one GPU-timed mesh per kind,
// motion computed in the shader from a birth time, no per-frame allocation.
//
// Clip contract with the animated hero (art/hero/tota-hero-anim.glb): the
// board plays one clip per action and the effect fires at the clip's event
// time. Timings come from clips.json next to the GLB, shaped as
// {fps, clips:{attack:{eventFrame, frames|duration}, ...}} (an array of
// {name, eventFrame, ...} or animation extras {eventFrame} also work); the
// defaults below are used for the primitive pieces and missing entries.
export const CLIP_CONTRACT={
  idle:{loop:true},move:{loop:true},
  attack:{duration:.8,event:.36},cast_fireball:{duration:1,event:.48},cast_stun:{duration:.9,event:.42},
  heal:{duration:1.2,event:.4},hit:{duration:.4},death:{duration:1.6},respawn:{duration:1,event:.45},victory:{loop:true},
};
// Primitive pieces have no wind-up to wait for: effects land sooner.
export const PIECE_TIMING={attack:{duration:.5,event:.22},cast_fireball:{duration:.6,event:.28},cast_stun:{duration:.5,event:.24},
  heal:{duration:.6,event:.22},hit:{duration:.4},death:{duration:1.2},respawn:{duration:.8,event:.3}};

export function clipTimings(source,{fps:defaultFps=30,base=CLIP_CONTRACT}={}){
  const timings={};
  for(const [name,c] of Object.entries(base))timings[name]={...c};
  if(!source||typeof source!=='object')return timings;
  const fps=Number.isFinite(source.fps)&&source.fps>0?source.fps:defaultFps;
  const list=Array.isArray(source)?source:Array.isArray(source.clips)?source.clips:
    Object.entries(source.clips??source).filter(([,v])=>v&&typeof v==='object').map(([name,v])=>({name,...v}));
  for(const entry of list){
    if(!entry||typeof entry!=='object'||!Object.hasOwn(CLIP_CONTRACT,entry.name))continue;
    const f=Number.isFinite(entry.fps)&&entry.fps>0?entry.fps:fps;
    const t=timings[entry.name];
    if(Number.isFinite(entry.duration)&&entry.duration>0)t.duration=entry.duration;
    else if(Number.isFinite(entry.frames)&&entry.frames>0)t.duration=entry.frames/f;
    const at=Number.isFinite(entry.eventTime)?entry.eventTime:Number.isFinite(entry.eventFrame)?entry.eventFrame/f:
      Number.isFinite(entry.extras?.eventFrame)?entry.extras.eventFrame/f:null;
    if(at!=null&&at>=0&&(!t.duration||at<=t.duration))t.event=at;
  }
  return timings;
}

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const BIG=new Set(['tower','ancient']);
const MAX_CUES=96;

// Two consecutive confirmed views -> effects, each anchored to the units
// involved, with "at" in seconds after the new revision arrives.
export function totaCues(prev,next,{timings=PIECE_TIMING,animated=false}={}){
  if(!next?.matchId||!prev?.matchId||prev.matchId!==next.matchId||!(next.t>prev.t))return [];
  const T=name=>timings[name]??CLIP_CONTRACT[name];
  const cues=[],hitAt=new Map();
  const unitById=new Map();
  for(const u of prev.units??[])unitById.set(u.id,u);
  for(const u of next.units??[])unitById.set(u.id,u);
  const add=cue=>{cues.push(cue);return cue;};
  const hits=(a,at,source)=>{
    for(const h of a.hits??[]){
      const u=unitById.get(h.id);if(!u)continue;
      const heal=h.amount>0,stun=h.stunnedUntil!=null;
      if(!heal&&!stun&&!(h.amount<0))continue;
      const number=!stun&&(a.kind==='hero'||h.kind!=='creep');
      add({type:'hit',at,unit:h.id,kind:h.kind,team:u.team,to:[u.x,u.y],from:source,amount:h.amount,heal,stun,number,
        clip:h.kind==='hero'&&!heal&&!stun?'hit':null});
      if(!heal&&!stun)hitAt.set(h.id,Math.max(hitAt.get(h.id)??0,at));
    }
  };
  for(const a of next.actions??[]){
    if(!a.done||!a.target)continue;
    const from=a.from,to=a.target,hero=a.kind==='hero';
    if(a.action==='move'){if(hero)add({type:'move',at:0,unit:a.id,kind:a.kind,team:a.team,from,to,clip:'move'});continue;}
    if(a.action==='attack'){
      if(!a.hits?.length)continue;
      if(a.kind==='tower'){
        add({type:'bolt',variant:'tower',at:.08,unit:a.id,kind:a.kind,team:a.team,from,to});
        hits(a,.2,from);continue;
      }
      const t=hero?T('attack'):{event:.18};
      if(hero)add({type:'attack',at:0,unit:a.id,kind:a.kind,team:a.team,from,to,clip:'attack',event:t.event});
      else add({type:'lunge',at:0,unit:a.id,kind:a.kind,team:a.team,from,to,event:t.event});
      add({type:'slash',variant:hero?'hero':'creep',at:t.event,unit:a.id,kind:a.kind,team:a.team,from,to});
      hits(a,t.event+.03,from);continue;
    }
    if(a.action==='fireball'){
      const t=T('cast_fireball'),travel=Math.min(.6,Math.max(.25,.1*dist(from,to)));
      add({type:'cast',spell:'fireball',at:0,unit:a.id,kind:a.kind,team:a.team,from,to,clip:'cast_fireball',event:t.event});
      add({type:'projectile',at:t.event,duration:travel,unit:a.id,team:a.team,from,to});
      add({type:'explosion',at:t.event+travel,unit:a.id,team:a.team,to,radius:2});
      hits(a,t.event+travel+.04,to);continue;
    }
    if(a.action==='stun'){
      const t=T('cast_stun');
      add({type:'cast',spell:'stun',at:0,unit:a.id,kind:a.kind,team:a.team,from,to,clip:'cast_stun',event:t.event});
      add({type:'bolt',variant:'stun',at:t.event,unit:a.id,kind:a.kind,team:a.team,from,to});
      hits(a,t.event+.06,from);continue;
    }
    if(a.action==='heal'){
      const t=T('heal');
      add({type:'cast',spell:'heal',at:0,unit:a.id,kind:a.kind,team:a.team,from,to,clip:'heal',event:t.event});
      add({type:'heal',at:t.event,unit:a.id,team:a.team,to,radius:2});
      hits(a,t.event+.25,to);
    }
  }
  // Deaths land just after the blow that caused them. A jump of several
  // ticks only reports structures and heroes that vanished, not every creep.
  const deaths=next.t-prev.t===1?[...(next.deaths??[])]:[];
  if(next.t-prev.t>1){
    const now=new Set((next.units??[]).map(u=>u.id));
    for(const u of prev.units??[])if(u.kind!=='creep'&&!now.has(u.id))deaths.push({id:u.id,kind:u.kind,team:u.team,position:[u.x,u.y]});
  }
  let fallAt=null;
  for(const d of deaths){
    const at=(hitAt.get(d.id)??.25)+.08;
    const type=d.kind==='ancient'?'fall':d.kind==='tower'?'crumble':'collapse';
    add({type,at,unit:d.id,kind:d.kind,team:d.team,to:d.position,big:BIG.has(d.kind),clip:d.kind==='hero'?'death':null});
    if(d.kind==='ancient')fallAt=Math.max(fallAt??0,at);
  }
  const spawns=next.t-prev.t===1?next.spawns??[]:[];
  for(const s of spawns){
    if(s.kind==='hero')add({type:'respawn',at:.1,unit:s.id,kind:s.kind,team:s.team,to:s.position,clip:'respawn'});
    else add({type:'spawn',at:0,unit:s.id,kind:s.kind,team:s.team,to:s.position});
  }
  if(next.t-prev.t>1)for(const h of next.heroes??[]){
    const before=prev.heroes?.find(p=>p.id===h.id);
    if(h.position&&before&&!before.position)add({type:'respawn',at:.1,unit:h.id,kind:'hero',team:h.team,to:h.position,clip:'respawn'});
  }
  if(next.result&&!prev.result)add({type:'victory',at:(fallAt??.3)+1.3,winner:next.result.winner,lost:next.result.lost});
  cues.sort((a,b)=>a.at-b.at);
  if(cues.length>MAX_CUES){
    // Keep heroes, structures and the result; drop creep chatter first.
    const rank=c=>c.type==='victory'||c.big?0:c.kind==='hero'||c.unit&&unitById.get(c.unit)?.kind==='hero'?1:c.number?2:3;
    const kept=new Set([...cues].sort((a,b)=>rank(a)-rank(b)).slice(0,MAX_CUES));
    return cues.filter(c=>kept.has(c));
  }
  return cues;
}

// Several ticks confirmed at once (advance N, a bot match read between
// revisions) become one presentation step per tick, each a view built from
// the confirmed frames Tota keeps, ending with the confirmed view itself.
// Too far behind: skip to the latest. Presentation only; nothing here is
// sent back or changes what the match is.
export function tickQueue(shownT,view,{maxBehind=15}={}){
  if(!view?.matchId||!(view.t>shownT))return [];
  const frames=(view.frames??[]).filter(f=>f.t>shownT&&f.t<view.t).sort((a,b)=>a.t-b.t);
  if(frames.length+1>maxBehind)return [view];
  return [...frames.map(f=>({...view,t:f.t,units:f.units,heroes:f.heroes??view.heroes,actions:f.actions??[],deaths:f.deaths??[],
    spawns:f.spawns??[],effects:f.effects??[],scores:f.scores??view.scores,result:f.result??null})),view];
}

// Where the camera looks while two bots play, and from how far. Both heroes stay
// in view as long as that shows them at a readable size. Farther apart, each is
// held for `hold` ticks in turn; one who fights while the other walks stays on.
const FIT_LIMIT=26;
export function watchFrame({heroes=[],t=0,busy=new Set(),held=null,hold=12,aspect=1}){
  const on=heroes.filter(h=>h.position),[a,b]=on;
  if(!a)return null;
  if(!b)return {at:a.position,fit:0,held:{id:a.id,since:t}};
  const dx=Math.abs(a.position[0]-b.position[0]),dz=Math.abs(a.position[1]-b.position[1]);
  // Camera distance that keeps both, with two cells around, inside the board's
  // 45 degree lens. The nearer one sets it: it is closer than the centre.
  const across=dx/2+2,deep=dz/2+2,lens=Math.tan(Math.PI/8),[up,back]=[.85/Math.hypot(.85,.62),.62/Math.hypot(.85,.62)];
  const fit=Math.max(across/(lens*aspect),deep*up/lens)/Math.hypot(.85,.62)+deep*back/Math.hypot(.85,.62);
  if(fit<=FIT_LIMIT)return {at:[(a.position[0]+b.position[0])/2,(a.position[1]+b.position[1])/2],fit,held};
  const now=on.find(h=>h.id===held?.id);
  if(now&&t>=held.since&&t-held.since<hold)return {at:now.position,fit:0,held};
  const other=now===a?b:a,next=now&&busy.has(now.id)&&!busy.has(other.id)?now:other;
  return {at:next.position,fit:0,held:{id:next.id,since:t}};
}

// When each unit's life bar should change and when a dead piece leaves.
export function cueSchedule(cues){
  const life=new Map(),gone=new Map();
  for(const c of cues){
    if(c.type==='hit')life.set(c.unit,Math.max(life.get(c.unit)??0,c.at));
    if(c.type==='collapse'||c.type==='crumble'||c.type==='fall')gone.set(c.unit,c.at);
  }
  return {life,gone};
}

const HEIGHT={hero:1.3,creep:.54,tower:1.9,ancient:1.7};
const TEAM_TINT={radiant:new Color('#7cc4ff'),dire:new Color('#ff8a6a'),neutral:new Color('#cfe8b0')};
const C={spark:new Color('#fff1c2'),fire:new Color('#ff8a1e'),ember:new Color('#ff4d12'),gold:new Color('#ffd65a'),stun:new Color('#a347ff'),
  stunCore:new Color('#d7a8ff'),heal:new Color('#7dffb0'),healCore:new Color('#e8fff0'),dust:new Color('#8a7a62'),stone:new Color('#a59a88'),
  tower:new Color('#ffe27a'),white:new Color('#ffffff')};
const attribute=(geometry,name,count,size)=>{
  const result=new BufferAttribute(new Float32Array(count*size),size).setUsage(DynamicDrawUsage);
  geometry.setAttribute(name,result);return result;
};
const quadIndex=count=>{const index=[];for(let q=0;q<count;q++){const b=q*4;index.push(b,b+1,b+2,b,b+2,b+3);}return index;};
const CORNERS=[[-1,-1],[1,-1],[1,1],[-1,1]];
const ease=t=>1-(1-t)*(1-t)*(1-t);
const clamp01=v=>v<0?0:v>1?1:v;
const hidden=[
  'if(age<0.0||age>1.0){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}',
].join('\n');

// Ground-flat quads timed in the shader: shockwave and spell rings, or
// (normal blending) scorch marks.
class GroundQuads{
  constructor(scene,{count,scorch=false}){
    this.count=count;this.cursor=0;
    const g=new BufferGeometry(),vertices=count*4;
    this.center=attribute(g,'position',vertices,3);
    this.corner=attribute(g,'corner',vertices,2);
    this.data=attribute(g,'data',vertices,4);   // born, life, r0, r1
    this.tint=attribute(g,'tint',vertices,4);   // rgb, strength
    g.setIndex(quadIndex(count));
    for(let q=0;q<count;q++)for(let c=0;c<4;c++){this.corner.setXY(q*4+c,CORNERS[c][0],CORNERS[c][1]);this.data.setXYZW(q*4+c,-1e4,1,0,0);}
    this.material=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,blending:scorch?NormalBlending:AdditiveBlending,
      uniforms:{clock:{value:0},still:{value:0}},
      vertexShader:[
        'attribute vec2 corner;attribute vec4 data;attribute vec4 tint;uniform float clock;uniform float still;',
        'varying vec2 plane;varying float age;varying vec4 colour;',
        'void main(){',
        '  age=(clock-data.x)/data.y;plane=corner;colour=tint;',
        hidden,
        '  float grow=1.0-pow(1.0-age,3.0);float radius=mix(mix(data.z,data.w,grow),data.w,still);',
        '  gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(corner.x,0.0,corner.y)*radius,1.0);',
        '}'].join('\n'),
      fragmentShader:scorch?[
        'varying vec2 plane;varying float age;varying vec4 colour;',
        'void main(){float d=length(plane);if(d>1.0)discard;',
        '  float a=atan(plane.y,plane.x);float rag=.82+.1*sin(a*7.0+colour.r*40.0)+.06*sin(a*17.0);',
        '  float body=1.0-smoothstep(rag*.55,rag,d);float fade=1.0-smoothstep(.55,1.0,age);',
        '  gl_FragColor=vec4(mix(vec3(.05,.035,.02),vec3(.22,.12,.05),smoothstep(.3,.9,d)),body*.62*fade*colour.a);',
        '  #include <colorspace_fragment>',
        '}'].join('\n'):[
        'varying vec2 plane;varying float age;varying vec4 colour;',
        'void main(){float d=length(plane);if(d>1.0)discard;',
        '  float band=smoothstep(.62,.9,d)*(1.0-smoothstep(.9,1.0,d));float fill=(1.0-d)*.22;',
        '  float fade=pow(1.0-age,1.6);',
        '  gl_FragColor=vec4(colour.rgb*(band*1.6+fill),(band+fill)*fade*colour.a);',
        '  #include <colorspace_fragment>',
        '}'].join('\n')});
    this.mesh=new Mesh(g,this.material);this.mesh.frustumCulled=false;this.mesh.renderOrder=scorch?1:3;this.mesh.raycast=()=>{};
    scene.add(this.mesh);
  }
  spawn(now,x,y,z,{life,r0,r1,color,strength=1}){
    const q=this.cursor++%this.count;
    for(let c=0;c<4;c++){const i=q*4+c;this.center.setXYZ(i,x,y,z);this.data.setXYZW(i,now,life,r0,r1);this.tint.setXYZW(i,color.r,color.g,color.b,strength);}
    this.center.needsUpdate=this.data.needsUpdate=this.tint.needsUpdate=true;
  }
  clear(){for(let i=0;i<this.count*4;i++)this.data.setX(i,-1e4);this.data.needsUpdate=true;}
}

// Sword arcs: a crescent swept in the shader across a quad in front of the
// attacker, oriented toward the target.
// Sword slashes: a thick ribbon swept along an arc in front of the attacker,
// toward the target, tilted to face the board camera. Additive glow with a
// white core at the head and a fading tail.
const SLASH_SEGMENTS=20;
class SlashRibbons{
  constructor(scene,{count=10}={}){
    this.count=count;this.cursor=0;
    const per=(SLASH_SEGMENTS+1)*2,g=new BufferGeometry(),vertices=count*per;
    this.per=per;
    this.center=attribute(g,'position',vertices,3);
    this.axisU=attribute(g,'axisU',vertices,3);
    this.axisV=attribute(g,'axisV',vertices,3);
    this.data=attribute(g,'data',vertices,4);   // along, side, born, size
    this.tint=attribute(g,'tint',vertices,3);
    const index=[];
    for(let q=0;q<count;q++)for(let i=0;i<SLASH_SEGMENTS;i++){const a=q*per+i*2;index.push(a,a+1,a+2,a+1,a+3,a+2);}
    g.setIndex(index);
    for(let q=0;q<count;q++)for(let i=0;i<=SLASH_SEGMENTS;i++)for(let s=0;s<2;s++)this.data.setXYZW(q*per+i*2+s,i/SLASH_SEGMENTS,s?1:-1,-1e4,1);
    this.material=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
      uniforms:{clock:{value:0},still:{value:0}},
      vertexShader:[
        'attribute vec3 axisU;attribute vec3 axisV;attribute vec4 data;attribute vec3 tint;uniform float clock;uniform float still;',
        'varying float across;varying float glow;varying float fade;varying vec3 colour;',
        'void main(){float age=(clock-data.z)/.34;colour=tint;across=data.y;',
        hidden,
        '  float a=mix(-1.7,1.7,data.x);',
        '  float head=mix(mix(-1.7,2.1,clamp(age*3.2,0.0,1.0)),2.1,still);',
        '  float behind=head-a;float vis=step(0.0,behind)*(1.0-smoothstep(1.5,2.4,behind));',
        '  glow=vis*(1.0-clamp(behind/2.4,0.0,1.0));fade=1.0-smoothstep(.5,1.0,age);',
        '  float width=data.w*.5*(.3+.7*glow);float r=data.w*.8;',
        '  vec3 p=position+(axisU*cos(a)+axisV*sin(a))*(r+data.y*width*.5);',
        '  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}'].join('\n'),
      fragmentShader:[
        'varying float across;varying float glow;varying float fade;varying vec3 colour;',
        'void main(){float x=abs(across);float core=exp(-x*x*9.0);float halo=exp(-x*x*2.0)*.55;',
        '  gl_FragColor=vec4((colour*halo+vec3(1.0)*core*.9)*1.6,(core+halo)*glow*fade);',
        '  #include <colorspace_fragment>',
        '}'].join('\n')});
    this.mesh=new Mesh(g,this.material);this.mesh.frustumCulled=false;this.mesh.renderOrder=4;this.mesh.raycast=()=>{};
    this.u=new Vector3();this.v=new Vector3();
    scene.add(this.mesh);
  }
  spawn(now,from,to,{size,color,y}){
    const q=this.cursor++%this.count;
    const dx=to[0]-from[0],dz=to[1]-from[1],len=Math.hypot(dx,dz)||1;
    this.u.set(dx/len,0,dz/len);
    // Tilted toward the camera above so the swing reads from board distance.
    this.v.set(-dz/len*.75,.66,dx/len*.75);
    const cx=from[0]+dx/len*.15,cz=from[1]+dz/len*.15;
    for(let i=0;i<this.per;i++){const k=q*this.per+i;
      this.center.setXYZ(k,cx,y,cz);this.axisU.setXYZ(k,this.u.x,this.u.y,this.u.z);this.axisV.setXYZ(k,this.v.x,this.v.y,this.v.z);
      this.data.setZ(k,now);this.data.setW(k,size);this.tint.setXYZ(k,color.r,color.g,color.b);}
    for(const a of [this.center,this.axisU,this.axisV,this.data,this.tint])a.needsUpdate=true;
  }
  clear(){for(let i=0;i<this.count*this.per;i++)this.data.setZ(i,-1e4);this.data.needsUpdate=true;}
}

// Lightning: a jagged main channel and two forks, each segment a
// camera-facing quad of real width (not a 1 px line), re-crackled ~30 Hz.
const BOLT_MAIN=14,BOLT_FORKS=[[4,6],[8,5]],BOLT_SEGMENTS=BOLT_MAIN+6+5;
class Lightning{
  constructor(scene,{count=6}={}){
    this.count=count;
    const quads=count*BOLT_SEGMENTS,g=new BufferGeometry(),vertices=quads*4;
    this.a=attribute(g,'position',vertices,3);
    this.b=attribute(g,'other',vertices,3);
    this.data=attribute(g,'data',vertices,4);   // side, end, width, born
    this.tint=attribute(g,'tint',vertices,4);   // rgb, life
    g.setIndex(quadIndex(quads));
    for(let q=0;q<quads;q++)for(let c=0;c<4;c++)this.data.setXYZW(q*4+c,CORNERS[c][1],(CORNERS[c][0]+1)/2,0,-1e4);
    this.material=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
      uniforms:{clock:{value:0}},
      vertexShader:[
        'attribute vec3 other;attribute vec4 data;attribute vec4 tint;uniform float clock;',
        'varying float across;varying float fade;varying vec3 colour;',
        'void main(){float age=(clock-data.w)/tint.w;across=data.x;colour=tint.rgb;',
        hidden,
        '  vec4 a=modelViewMatrix*vec4(position,1.0);vec4 b=modelViewMatrix*vec4(other,1.0);',
        '  vec2 d=b.xy-a.xy;d=length(d)>1e-5?normalize(d):vec2(1.0,0.0);vec2 n=vec2(-d.y,d.x);',
        '  vec4 e=mix(a,b,data.y);e.xy+=n*data.x*data.z*(.7+.6*(1.0-age));fade=1.0-age*age;',
        '  gl_Position=projectionMatrix*e;}'].join('\n'),
      fragmentShader:[
        'varying float across;varying float fade;varying vec3 colour;',
        'void main(){float x=abs(across);float core=exp(-x*x*14.0);float halo=exp(-x*x*2.5)*.6;',
        '  gl_FragColor=vec4((colour*halo*1.6+mix(vec3(1.0),colour,.55)*core)*1.4,(core+halo)*fade);',
        '  #include <colorspace_fragment>',
        '}'].join('\n')});
    this.mesh=new Mesh(g,this.material);this.mesh.frustumCulled=false;this.mesh.renderOrder=6;this.mesh.raycast=()=>{};
    this.slots=Array.from({length:count},()=>({end:0,born:0,from:[0,0,0],to:[0,0,0],width:.1,forks:true,seed:-1}));
    this.points=new Float32Array((BOLT_MAIN+1)*3);
    scene.add(this.mesh);
  }
  spawn(now,from,to,{life,width,color,forks=true}){
    let q=0;for(let i=1;i<this.count;i++)if(this.slots[i].end<this.slots[q].end)q=i;
    const s=this.slots[q];
    s.born=now;s.end=now+life;s.width=width;s.forks=forks;s.seed=-1;
    for(let i=0;i<3;i++){s.from[i]=from[i];s.to[i]=to[i];}
    for(let k=0;k<BOLT_SEGMENTS*4;k++){const v=q*BOLT_SEGMENTS*4+k;
      this.data.setW(v,now);this.data.setZ(v,0);this.tint.setXYZW(v,color.r,color.g,color.b,life);}
    this.data.needsUpdate=this.tint.needsUpdate=true;
    return q;
  }
  segment(q,index,ax,ay,az,bx,by,bz,width){
    for(let c=0;c<4;c++){const v=(q*BOLT_SEGMENTS+index)*4+c;this.a.setXYZ(v,ax,ay,az);this.b.setXYZ(v,bx,by,bz);this.data.setZ(v,width);}
  }
  update(now,still){
    let dirty=false;
    for(let q=0;q<this.count;q++){
      const s=this.slots[q];if(now>=s.end)continue;
      const seed=still?0:Math.floor(now*30);if(seed===s.seed)continue;
      s.seed=seed;dirty=true;
      const f=s.from,e=s.to,p=this.points,dx=e[0]-f[0],dz=e[2]-f[2],len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len;
      const jitter=(i,amp)=>still?amp*.4*Math.sin(i*2.3+q):amp*(Math.random()-.5);
      for(let i=0;i<=BOLT_MAIN;i++){
        const k=i/BOLT_MAIN,j=i===0||i===BOLT_MAIN?0:jitter(i,.55);
        p[i*3]=f[0]+dx*k+nx*j;p[i*3+1]=f[1]+(e[1]-f[1])*k+Math.sin(Math.PI*k)*.5+(i&&i<BOLT_MAIN?jitter(i+7,.3):0);p[i*3+2]=f[2]+dz*k+nz*j;
      }
      for(let i=0;i<BOLT_MAIN;i++)this.segment(q,i,p[i*3],p[i*3+1],p[i*3+2],p[i*3+3],p[i*3+4],p[i*3+5],s.width*(1-.35*i/BOLT_MAIN));
      let index=BOLT_MAIN;
      for(const [start,count] of BOLT_FORKS){
        let x=p[start*3],y=p[start*3+1],z=p[start*3+2];
        const side=(start===4?1:-1)*(still?1:.6+Math.random()*.8);
        for(let i=0;i<count;i++){
          const k=(i+1)/count;
          const tx=x+dx/len*.32+nx*side*.28+jitter(i+11,.25),ty=y-.12+jitter(i+3,.15),tz=z+dz/len*.32+nz*side*.28+jitter(i+5,.25);
          this.segment(q,index++,x,y,z,tx,ty,tz,s.forks?s.width*.55*(1-k*.6):0);
          x=tx;y=ty;z=tz;
        }
      }
    }
    if(dirty)this.a.needsUpdate=this.b.needsUpdate=this.data.needsUpdate=true;
  }
  clear(){for(const s of this.slots)s.end=0;for(let i=0;i<this.count*BOLT_SEGMENTS*4;i++)this.data.setW(i,-1e4);this.data.needsUpdate=true;}
}

// Sparks, embers, motes, dust and debris: one point cloud, ballistic with
// drag in the shader, a ring buffer of slots.
class Sparks{
  constructor(scene,{capacity=768}={}){
    this.capacity=capacity;this.cursor=0;
    const g=new BufferGeometry();
    this.origin=attribute(g,'position',capacity,3);
    this.launch=attribute(g,'launch',capacity,3);
    this.timing=attribute(g,'timing',capacity,4);   // born, life, size, gravity
    this.tint=attribute(g,'tint',capacity,3);
    for(let i=0;i<capacity;i++)this.timing.setXYZW(i,-1e4,1,0,0);
    this.material=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,
      uniforms:{clock:{value:0},scale:{value:400}},
      vertexShader:[
        'attribute vec3 launch;attribute vec4 timing;attribute vec3 tint;uniform float clock;uniform float scale;',
        'varying float fade;varying vec3 colour;',
        'void main(){float t=clock-timing.x;float age=t/timing.y;',
        hidden,
        '  float travel=(1.0-exp(-2.6*t))/2.6;',
        '  vec3 p=position+launch*travel;p.y-=.5*timing.w*t*t;p.y=max(p.y,.02);',
        '  vec4 eye=modelViewMatrix*vec4(p,1.0);',
        '  fade=(1.0-age)*(1.0-age*.3);colour=tint;',
        '  gl_Position=projectionMatrix*eye;gl_PointSize=timing.z*scale/max(.5,-eye.z)*mix(1.0,.55,age);}'].join('\n'),
      fragmentShader:[
        'varying float fade;varying vec3 colour;',
        'void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.0;if(d>1.0)discard;',
        '  float core=exp(-d*d*5.0);',
        '  gl_FragColor=vec4(mix(colour,vec3(1.0),core*.45)*core*1.4,core*fade);',
        '  #include <colorspace_fragment>',
        '}'].join('\n')});
    this.mesh=new Points(g,this.material);this.mesh.frustumCulled=false;this.mesh.renderOrder=5;this.mesh.raycast=()=>{};
    this.dirty=false;
    scene.add(this.mesh);
  }
  emit(now,x,y,z,vx,vy,vz,life,size,gravity,color){
    const i=this.cursor++%this.capacity;
    this.origin.setXYZ(i,x,y,z);this.launch.setXYZ(i,vx,vy,vz);this.timing.setXYZW(i,now,life,size,gravity);this.tint.setXYZ(i,color.r,color.g,color.b);
    this.dirty=true;
  }
  flush(){if(!this.dirty)return;this.dirty=false;for(const a of [this.origin,this.launch,this.timing,this.tint])a.needsUpdate=true;}
  clear(){for(let i=0;i<this.capacity;i++)this.timing.setX(i,-1e4);this.timing.needsUpdate=true;}
}

// Soft camera-facing glows: spell charge, the fireball itself (travelling
// on an arc), blast flashes. Radial falloff in the shader, no texture.
class Glows{
  constructor(scene,{count=16}={}){
    this.count=count;this.cursor=0;
    const g=new BufferGeometry(),vertices=count*4;
    this.start=attribute(g,'position',vertices,3);
    this.end=attribute(g,'target',vertices,3);
    this.corner=attribute(g,'corner',vertices,2);
    this.data=attribute(g,'data',vertices,4);   // born, life, size0, size1
    this.tint=attribute(g,'tint',vertices,4);   // rgb, arc height (travelling when > 0)
    g.setIndex(quadIndex(count));
    for(let q=0;q<count;q++)for(let c=0;c<4;c++){this.corner.setXY(q*4+c,CORNERS[c][0],CORNERS[c][1]);this.data.setXYZW(q*4+c,-1e4,1,0,0);}
    this.material=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,
      uniforms:{clock:{value:0},still:{value:0}},
      vertexShader:[
        'attribute vec3 target;attribute vec2 corner;attribute vec4 data;attribute vec4 tint;uniform float clock;uniform float still;',
        'varying vec2 plane;varying float fade;varying vec3 colour;',
        'void main(){float age=(clock-data.x)/data.y;plane=corner;colour=tint.rgb;',
        hidden,
        '  bool flying=tint.w>0.0;',
        '  vec3 centre=mix(position,target,age)+vec3(0.0,sin(3.14159*age)*tint.w,0.0);',
        '  float size=mix(mix(data.z,data.w,1.0-pow(1.0-age,3.0)),data.w,still);',
        '  if(flying)size*=1.0+.12*sin(clock*55.0)*(1.0-still);',
        '  fade=flying?1.0-smoothstep(.92,1.0,age):pow(1.0-age,1.4);',
        '  vec4 eye=modelViewMatrix*vec4(centre,1.0);eye.xy+=corner*size;',
        '  gl_Position=projectionMatrix*eye;}'].join('\n'),
      fragmentShader:[
        'varying vec2 plane;varying float fade;varying vec3 colour;',
        'void main(){float d2=dot(plane,plane);if(d2>1.0)discard;',
        '  float halo=exp(-d2*4.0)-exp(-4.0);float core=exp(-d2*22.0);',
        '  gl_FragColor=vec4((colour*halo+vec3(1.0,.96,.85)*core)*1.25,(halo*.8+core)*fade);',
        '  #include <colorspace_fragment>',
        '}'].join('\n')});
    this.mesh=new Mesh(g,this.material);this.mesh.frustumCulled=false;this.mesh.renderOrder=7;this.mesh.raycast=()=>{};
    scene.add(this.mesh);
  }
  spawn(now,{x,y,z,tx=x,ty=y,tz=z,life,s0,s1,color,arc=0}){
    const q=this.cursor++%this.count;
    for(let c=0;c<4;c++){const i=q*4+c;this.start.setXYZ(i,x,y,z);this.end.setXYZ(i,tx,ty,tz);this.data.setXYZW(i,now,life,s0,s1);this.tint.setXYZW(i,color.r,color.g,color.b,arc);}
    for(const a of [this.start,this.end,this.data,this.tint])a.needsUpdate=true;
  }
  clear(){for(let i=0;i<this.count*4;i++)this.data.setX(i,-1e4);this.data.needsUpdate=true;}
}

const additive=color=>new MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,blending:AdditiveBlending,side:DoubleSide});

export class TotaVfx{
  constructor(scene,{lightweight=()=>false,reducedMotion=()=>false,document=globalThis.document,anchor=()=>null,geometry={}}={}){
    this.lightweight=lightweight;this.reducedMotion=reducedMotion;this.anchor=anchor;this.geometry=geometry;
    this.group=new Group();this.group.name='Tota effects';scene.add(this.group);
    this.pending=[];this.poses=new Map();this.stuns=[];this.now=0;
    this.rings=new GroundQuads(this.group,{count:28});
    this.scorch=new GroundQuads(this.group,{count:10,scorch:true});
    this.slashes=new SlashRibbons(this.group,{count:12});
    this.lightning=new Lightning(this.group,{count:6});
    this.sparks=new Sparks(this.group,{capacity:900});
    this.glows=new Glows(this.group,{count:40});
    this.flights=Array.from({length:4},()=>({end:0,born:0,life:1,from:[0,0,0],to:[0,0,0],arc:0}));
    const beam=new CylinderGeometry(1,1,1,20,1,true);beam.translate(0,.5,0);
    this.shared=[beam];
    this.beams=Array.from({length:3},()=>{const m=new Mesh(beam,additive('#ffffff'));m.visible=false;m.renderOrder=6;this.group.add(m);return {mesh:m,end:0};});
    this.lights=Array.from({length:2},()=>{const l=new PointLight('#ffffff',0,9,2);this.group.add(l);return {light:l,end:0,peak:0,life:1};});
    const starGeometry=new OctahedronGeometry(.16);this.shared.push(starGeometry);
    this.starMaterial=new MeshBasicMaterial({color:'#fff07a'});
    this.stars=Array.from({length:12},()=>{const m=new Mesh(starGeometry,this.starMaterial);m.visible=false;this.group.add(m);return m;});
    this.ghosts=Array.from({length:8},()=>{
      const m=new Mesh(undefined,new MeshStandardMaterial({color:'#ffffff',transparent:true,roughness:.7}));
      m.visible=false;this.group.add(m);return {mesh:m,end:0};});
    this.labels=[];this.banner=null;
    if(document?.createElement){
      for(let i=0;i<16;i++){
        const canvas=document.createElement('canvas');canvas.width=128;canvas.height=64;
        const texture=new CanvasTexture(canvas);
        const sprite=new Sprite(new SpriteMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false}));
        sprite.visible=false;sprite.renderOrder=9;sprite.scale.set(.9,.45,1);this.group.add(sprite);
        this.labels.push({sprite,canvas,texture,end:0,born:0,x:0,y:0,z:0});
      }
      const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
      const texture=new CanvasTexture(canvas);
      const sprite=new Sprite(new SpriteMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false}));
      sprite.visible=false;sprite.renderOrder=10;sprite.scale.set(7,1.75,1);this.group.add(sprite);
      this.banner={sprite,canvas,texture,shown:null,born:0};
    }
    this.v=new Vector3();this.w=new Vector3();this.color=new Color();
  }
  get still(){return this.reducedMotion();}
  // Particle budget: Livianos keeps about two fifths; reduced motion none.
  n(count){return this.still?0:Math.max(1,Math.round(count*(this.lightweight()?.4:1)));}

  play(cues,now){
    for(const c of cues)this.pending.push({cue:c,fire:now+c.at});
    this.pending.sort((a,b)=>a.fire-b.fire);
  }
  // Units stunned in the confirmed view keep orbiting stars (or a still
  // halo with reduced motion) for as long as the stun lasts.
  stunned(ids){this.stuns=ids.slice(0,4);}
  active(now){
    return this.pending.length>0||now<this.busyUntil||this.stuns.length>0||Boolean(this.banner?.shown);
  }

  burst(now,x,y,z,count,{speed=2,up=1.5,life=.6,size=.12,gravity=6,color,jitter=.15,spread=1}){
    const n=this.n(count);
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2,s=speed*(.35+.65*Math.random())*spread;
      this.sparks.emit(now,x+(Math.random()-.5)*jitter,y,z+(Math.random()-.5)*jitter,
        Math.cos(a)*s,up*(.4+.6*Math.random()),Math.sin(a)*s,life*(.6+.4*Math.random()),size*(.7+.6*Math.random()),gravity,color);
    }
    this.hold(now+life+.1);
  }
  hold(until){this.busyUntil=Math.max(this.busyUntil??0,until);}
  flash(now,x,y,z,color,peak,life){
    if(this.still||this.lightweight())return;
    const slot=this.lights.reduce((a,b)=>a.end<b.end?a:b);
    slot.light.color.copy(color);slot.light.position.set(x,y,z);slot.peak=peak;slot.born=now;slot.life=life;slot.end=now+life;
    this.hold(now+life);
  }
  glow(now,options){this.glows.spawn(now,options);this.hold(now+options.life);}
  beam(now,x,z,color,life,radius=.45,height=7){
    const slot=this.beams.reduce((a,b)=>a.end<b.end?a:b);
    slot.born=now;slot.end=now+life;slot.radius=radius;slot.height=height;
    slot.mesh.material.color.copy(color);slot.mesh.position.set(x,0,z);slot.mesh.visible=true;
    this.hold(slot.end);
  }
  bolt(now,from,to,color,life,width=.1,forks=true){this.lightning.spawn(now,from,to,{life,width,color,forks});this.hold(now+life);}
  // A short smear behind a sword tip (the animated hero's hand), a few frames long.
  smear(now,x,y,z,color){this.glows.spawn(now,{x,y,z,life:.13,s0:.3,s1:.16,color});this.hold(now+.13);}
  label(now,x,y,z,text,color,big){
    const slot=this.labels.length&&this.labels.reduce((a,b)=>a.end<b.end?a:b);
    if(!slot)return;
    const g=slot.canvas.getContext('2d');
    g.clearRect(0,0,128,64);
    g.font=(big?'bold 46px':'bold 36px')+' system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=7;g.strokeStyle='rgba(20,12,8,.9)';g.strokeText(text,64,34);
    g.fillStyle=color;g.fillText(text,64,34);
    slot.texture.needsUpdate=true;
    // Several numbers on one unit in one tick stack instead of overlapping.
    let stack=0;for(const l of this.labels)if(l!==slot&&l.end>now&&Math.abs(l.x-x)<.5&&Math.abs(l.z-z)<.5&&now-l.born<.3)stack++;
    slot.born=now;slot.end=now+(big?1.2:.95);slot.x=x+(stack%2?.35:-.1)*(stack?1:0);slot.y=y+stack*.32;slot.z=z;slot.big=big;
    slot.sprite.visible=true;this.hold(slot.end);
  }
  ghost(now,cue){
    const geometry=this.geometry[cue.kind];if(!geometry)return;
    const slot=this.ghosts.reduce((a,b)=>a.end<b.end?a:b);
    const life=cue.kind==='ancient'?2.4:cue.kind==='tower'?1.6:cue.kind==='hero'?1.5:.8;
    slot.mesh.geometry=geometry;slot.kind=cue.kind;slot.born=now;slot.end=now+life;slot.life=life;
    slot.mesh.material.color.copy(TEAM_TINT[cue.team]??TEAM_TINT.neutral).multiplyScalar(.8);
    slot.mesh.material.opacity=1;slot.x=cue.to[0];slot.z=cue.to[1];slot.h=HEIGHT[cue.kind]??1;
    const a=Math.random()*Math.PI*2;slot.dx=Math.cos(a);slot.dz=Math.sin(a);
    slot.mesh.position.set(slot.x,slot.h/2,slot.z);slot.mesh.rotation.set(0,0,0);slot.mesh.scale.set(1,1,1);slot.mesh.visible=true;
    this.hold(slot.end);
  }
  pose(id,now,out){
    out.x=out.y=out.z=out.rx=out.rz=0;out.s=1;
    const p=this.poses.get(id);if(!p||this.still)return out;
    if(p.lunge&&now<p.lunge.end){
      // Wind up a little, strike at the event time, recover.
      const t=now-p.lunge.born,e=p.lunge.event,k=t<e?-.25*Math.sin(Math.PI*t/e):Math.sin(Math.PI*Math.min(1,(t-e)/(p.lunge.end-p.lunge.born-e)+.5));
      out.x+=p.lunge.dx*k*p.lunge.amp;out.z+=p.lunge.dz*k*p.lunge.amp;
      out.rx+=p.lunge.dz*k*.25;out.rz-=p.lunge.dx*k*.25;
    }
    if(p.cast&&now<p.cast.end){
      const t=(now-p.cast.born)/(p.cast.end-p.cast.born);
      out.y+=Math.sin(Math.PI*t)*.16;out.s*=1+.08*Math.sin(Math.PI*t);
    }
    if(p.flash&&now<p.flash.end)out.s*=1+.12*(1-(now-p.flash.born)/(p.flash.end-p.flash.born));
    if(p.hit&&now<p.hit.end){
      // Knockback and a decaying wobble: the board's camera stays still.
      const t=now-p.hit.born,decay=Math.exp(-t*7),w=Math.sin(t*38)*decay*p.hit.amp;
      out.x+=p.hit.dx*decay*p.hit.amp*.6;out.z+=p.hit.dz*decay*p.hit.amp*.6;
      out.rx+=p.hit.dz*w;out.rz-=p.hit.dx*w;
    }
    return out;
  }
  posed(id){let p=this.poses.get(id);if(!p)this.poses.set(id,p={});return p;}

  fire(c,now){
    const tint=TEAM_TINT[c.team]??TEAM_TINT.neutral;
    if(c.clip&&c.unit)this.onClip?.(c.unit,c.clip,c);
    switch(c.type){
      case 'attack':case 'lunge':{
        const dx=c.to[0]-c.from[0],dz=c.to[1]-c.from[1],l=Math.hypot(dx,dz)||1;
        this.posed(c.unit).lunge={born:now,end:now+c.event+.32,event:c.event,dx:dx/l,dz:dz/l,amp:c.type==='attack'?.32:.18};
        this.hold(now+c.event+.32);break;
      }
      case 'cast':{
        const t=c.event??.3;
        this.posed(c.unit).cast={born:now,end:now+t+.25};
        const color=c.spell==='fireball'?C.fire:c.spell==='stun'?C.stun:C.heal;
        this.glow(now,{x:c.from[0],y:1.2,z:c.from[1],color,life:t+.08,s0:.15,s1:.75});
        this.rings.spawn(now,c.from[0],.04,c.from[1],{life:t+.3,r0:.2,r1:.75,color,strength:.9});
        this.hold(now+t+.3);break;
      }
      case 'slash':{
        const hero=c.variant==='hero';
        this.color.copy(tint).lerp(C.white,.35);
        this.slashes.spawn(now,c.from,c.to,{size:hero?1.45:.7,color:this.color,y:hero?.8:.32});
        const x=c.to[0],z=c.to[1];
        if(hero){
          // A brief white flash on the target sells the impact.
          this.glow(now,{x,y:.75,z,life:.16,s0:.6,s1:1.5,color:C.white});
          this.glow(now,{x,y:.8,z,life:.3,s0:.3,s1:1,color:C.spark});
          const p=this.posed(c.unit);p.flash={born:now,end:now+.18};
        }
        this.burst(now,x,hero?.7:.3,z,hero?30:6,{speed:hero?4.4:1.8,up:hero?2.6:1.2,life:.5,size:hero?.17:.09,gravity:9,color:C.spark,jitter:.3});
        if(hero)this.flash(now,x,1.2,z,C.spark,6,.25);
        this.hold(now+.4);break;
      }
      case 'hit':{
        const u=this.anchor(c.unit,this.v);
        const x=u?this.v.x:c.to[0],z=u?this.v.z:c.to[1],h=HEIGHT[c.kind]??1;
        if(!c.heal&&!c.stun&&c.from){
          const dx=c.to[0]-c.from[0],dz=c.to[1]-c.from[1],l=Math.hypot(dx,dz)||1;
          const amp=c.kind==='hero'?.22:c.kind==='creep'?.2:.06;
          this.posed(c.unit).hit={born:now,end:now+.6,dx:dx/l,dz:dz/l,amp};
        }
        if(c.number)this.label(now,x,h+.55,z,(c.heal?'+':'')+Math.round(Math.abs(c.amount)),c.heal?'#8dffb4':c.kind==='hero'?'#ff5a3d':'#ffd27a',c.kind==='hero');
        this.hold(now+.6);break;
      }
      case 'projectile':{
        if(this.still)break;
        const arc=.9,f=this.flights.reduce((a,b)=>a.end<b.end?a:b);
        f.born=now;f.life=c.duration;f.end=now+c.duration;f.arc=arc;
        f.from[0]=c.from[0];f.from[1]=1.15;f.from[2]=c.from[1];f.to[0]=c.to[0];f.to[1]=.55;f.to[2]=c.to[1];
        this.glow(now,{x:f.from[0],y:f.from[1],z:f.from[2],tx:f.to[0],ty:f.to[1],tz:f.to[2],life:c.duration,s0:.55,s1:.7,color:C.fire,arc});
        break;
      }
      case 'explosion':{
        const [x,z]=c.to;
        this.rings.spawn(now,x,.05,z,{life:.6,r0:.3,r1:2.6,color:C.fire,strength:1});
        this.rings.spawn(now+.05,x,.06,z,{life:.9,r0:.2,r1:1.6,color:C.ember,strength:.8});
        this.scorch.spawn(now,x,.015,z,{life:7,r0:2.2,r1:2.2,color:this.color.setRGB(Math.random(),0,0),strength:1});
        this.glow(now,{x,y:.7,z,life:.4,s0:.6,s1:3.2,color:C.fire});
        this.glow(now,{x,y:.5,z,life:.8,s0:1,s1:2.4,color:C.ember});
        this.burst(now,x,.5,z,60,{speed:4.2,up:3,life:.7,size:.16,gravity:5,color:C.fire,jitter:.8});
        this.burst(now,x,.4,z,22,{speed:2.2,up:4.5,life:1.1,size:.09,gravity:9,color:C.ember,jitter:1.2});
        this.flash(now,x,1.4,z,C.fire,40,.55);
        this.hold(now+1.1);break;
      }
      case 'bolt':{
        const stun=c.variant==='stun';
        const color=stun?C.stun:C.tower,h=stun?1.1:HEIGHT.tower+.1;
        const from=[c.from[0],h,c.from[1]],to=[c.to[0],.75,c.to[1]];
        if(stun){
          this.bolt(now,from,to,C.stun,.5,.26,true);
          this.bolt(now+.06,from,to,C.stunCore,.3,.1,true);
          this.glow(now,{x:c.from[0],y:h,z:c.from[1],life:.25,s0:.3,s1:.9,color:C.stun});
          this.glow(now,{x:c.to[0],y:.9,z:c.to[1],life:.55,s0:.5,s1:1.8,color:C.stun});
          this.rings.spawn(now,c.to[0],.05,c.to[1],{life:.7,r0:.25,r1:1.5,color:C.stunCore,strength:1.6});
        }else this.bolt(now,from,to,C.tower,.24,.06,false);
        this.burst(now,c.to[0],.75,c.to[1],stun?26:8,{speed:stun?3:1.8,up:1.8,life:.5,size:stun?.13:.1,gravity:4,color});
        this.rings.spawn(now,c.to[0],.05,c.to[1],{life:.5,r0:.2,r1:stun?1.1:.7,color,strength:stun?1:.7});
        this.flash(now,c.to[0],1.3,c.to[1],color,stun?14:5,.3);break;
      }
      case 'heal':{
        const [x,z]=c.to,n=this.n(32);
        this.rings.spawn(now,x,.05,z,{life:1.2,r0:.3,r1:2.3,color:C.heal,strength:.9});
        this.rings.spawn(now+.2,x,.06,z,{life:1,r0:.2,r1:1.2,color:C.healCore,strength:.6});
        for(let i=0;i<n;i++){
          const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*2;
          this.sparks.emit(now+Math.random()*.4,x+Math.cos(a)*r,.1,z+Math.sin(a)*r,0,.9+Math.random()*.7,0,1+Math.random()*.4,.1+Math.random()*.06,-.4,i%3?C.heal:C.healCore);
        }
        this.flash(now,x,1,z,C.heal,8,.8);this.hold(now+1.5);break;
      }
      case 'collapse':{
        if(!this.onGone?.(c.unit,c))this.ghost(now,c);
        this.glow(now,{x:c.to[0],y:(HEIGHT[c.kind]??1)*.5,z:c.to[1],life:.4,s0:.3,s1:c.kind==='hero'?1.6:.8,color:tint});
        if(c.kind==='hero')this.rings.spawn(now,c.to[0],.05,c.to[1],{life:.9,r0:.3,r1:1.8,color:C.dust,strength:.8});
        this.burst(now,c.to[0],.15,c.to[1],c.kind==='hero'?24:10,{speed:1.6,up:.7,life:.9,size:.2,gravity:1,color:C.dust,jitter:.5});
        break;
      }
      case 'crumble':case 'fall':{
        const fall=c.type==='fall',[x,z]=c.to;
        this.onGone?.(c.unit,c);this.ghost(now,c);
        this.burst(now,x,fall?1:.9,z,fall?140:60,{speed:fall?5:3.4,up:fall?6:4.5,life:fall?1.6:1.2,size:fall?.2:.17,gravity:11,color:C.stone,jitter:.9});
        this.burst(now,x,.2,z,fall?50:30,{speed:fall?3:2.2,up:.8,life:fall?2:1.5,size:.32,gravity:.6,color:C.dust,jitter:1});
        this.rings.spawn(now,x,.06,z,{life:fall?1.2:.9,r0:.5,r1:fall?7:4.5,color:fall?C.gold:C.spark,strength:1});
        if(fall){
          this.rings.spawn(now+.25,x,.07,z,{life:1.5,r0:.5,r1:10,color:TEAM_TINT[c.team]??C.gold,strength:.8});
          // Dramatic but not blinding: a warm bloom that stays below the frame.
          this.glow(now,{x,y:.9,z,life:.7,s0:.8,s1:4,color:C.ember});
          this.beam(now,x,z,C.gold,2.2,.9,14);
        }
        this.scorch.spawn(now,x,.016,z,{life:12,r0:fall?3.2:2.4,r1:fall?3.2:2.4,color:this.color.setRGB(Math.random(),0,0),strength:1});
        this.flash(now,x,2.2,z,C.gold,fall?45:35,fall?1.2:.9);
        break;
      }
      case 'respawn':{
        const [x,z]=c.to;
        this.color.copy(tint).lerp(C.white,.5);
        this.beam(now,x,z,this.color,1.4,.6,8);
        this.beam(now,x,z,C.white,1,.22,8);
        this.glow(now,{x,y:.4,z,life:1.1,s0:.5,s1:1.8,color:this.color});
        this.rings.spawn(now,x,.05,z,{life:1,r0:.2,r1:1.4,color:this.color,strength:1});
        const n=this.n(26);
        for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=.2+Math.random()*.4;
          this.sparks.emit(now+Math.random()*.6,x+Math.cos(a)*r,.1,z+Math.sin(a)*r,0,2+Math.random()*2,0,1,.1,-.5,i%2?C.white:this.color);}
        this.flash(now,x,1.5,z,this.color,12,1);break;
      }
      case 'spawn':
        this.rings.spawn(now,c.to[0],.04,c.to[1],{life:.6,r0:.1,r1:.55,color:tint,strength:.6});this.hold(now+.6);break;
      case 'victory':{
        this.victory({winner:c.winner},now);break;
      }
    }
  }
  victory(result,now=this.now){
    const b=this.banner;
    const key=result?String(result.winner):null;
    if(!b){return;}
    if(key===b.shown)return;
    b.shown=key;b.born=now;
    if(!key){b.sprite.visible=false;return;}
    const g=b.canvas.getContext('2d');g.clearRect(0,0,1024,256);
    const name=result.winner==='radiant'?'Radiant':result.winner==='dire'?'Dire':null;
    const gradient=g.createLinearGradient(0,40,0,216);
    gradient.addColorStop(0,'rgba(18,14,6,0)');gradient.addColorStop(.2,'rgba(18,14,6,.82)');gradient.addColorStop(.8,'rgba(18,14,6,.82)');gradient.addColorStop(1,'rgba(18,14,6,0)');
    g.fillStyle=gradient;g.fillRect(0,40,1024,176);
    g.strokeStyle='#ffd65a';g.lineWidth=4;g.beginPath();g.moveTo(80,60);g.lineTo(944,60);g.moveTo(80,196);g.lineTo(944,196);g.stroke();
    g.textAlign='center';g.textBaseline='middle';g.font='bold 92px Georgia,serif';
    g.lineWidth=10;g.strokeStyle='rgba(10,6,2,.9)';
    const text=name?'¡Victoria '+name+'!':'Empate';
    g.strokeText(text,512,130);g.fillStyle=result.winner==='radiant'?'#9fd4ff':result.winner==='dire'?'#ffab92':'#ffe9a8';g.fillText(text,512,130);
    b.texture.needsUpdate=true;b.sprite.visible=true;
  }

  update(now,{scale=400,focus=null}={}){
    this.now=now;
    while(this.pending.length&&this.pending[0].fire<=now)this.fire(this.pending.shift().cue,now);
    const still=this.still?1:0;
    for(const m of [this.rings.material,this.scorch.material,this.slashes.material]){m.uniforms.clock.value=now;m.uniforms.still.value=still;}
    this.sparks.material.uniforms.clock.value=now;this.sparks.material.uniforms.scale.value=scale;
    this.glows.material.uniforms.clock.value=now;this.glows.material.uniforms.still.value=still;
    // The fireball sheds a trail along the same arc the glow follows.
    for(const f of this.flights){
      if(now>=f.end||this.still)continue;
      const t=clamp01((now-f.born)/f.life),trail=this.lightweight()?1:3;
      const x=f.from[0]+(f.to[0]-f.from[0])*t,y=f.from[1]+(f.to[1]-f.from[1])*t+Math.sin(Math.PI*t)*f.arc,z=f.from[2]+(f.to[2]-f.from[2])*t;
      for(let i=0;i<trail;i++)this.sparks.emit(now,x+(Math.random()-.5)*.15,y,z+(Math.random()-.5)*.15,(Math.random()-.5)*.5,.2+Math.random()*.4,(Math.random()-.5)*.5,.45,i?.16:.24,-.6,i===2?C.ember:C.fire);
    }
    for(const b of this.beams){
      if(!b.mesh.visible)continue;
      if(now>=b.end){b.mesh.visible=false;continue;}
      const t=clamp01((now-b.born)/(b.end-b.born));
      const r=b.radius*(still?1:.75+.25*Math.sin(Math.PI*Math.min(1,t*2)));
      b.mesh.scale.set(r,b.height*(still?1:ease(Math.min(1,t*4))),r);
      b.mesh.material.opacity=.42*Math.sin(Math.PI*Math.min(1,t*1.2+.1));
    }
    this.lightning.material.uniforms.clock.value=now;this.lightning.update(now,Boolean(still));
    for(const l of this.lights){
      const t=(now-l.born)/l.life;
      l.light.intensity=t>=0&&t<1&&!this.still&&!this.lightweight()?l.peak*(1-t)*(1-t):0;
    }
    for(const g of this.ghosts){
      if(!g.mesh.visible)continue;
      if(now>=g.end){g.mesh.visible=false;continue;}
      const t=clamp01((now-g.born)/g.life),m=g.mesh;
      m.material.opacity=1-t*t;
      if(still){continue;}
      if(g.kind==='hero'){
        const fall=ease(Math.min(1,t*2.2));
        m.rotation.set(g.dz*fall*1.45,0,-g.dx*fall*1.45);
        m.position.set(g.x+g.dx*fall*.45,g.h/2*(1-fall)+.2*fall-Math.max(0,t-.6)*.5,g.z+g.dz*fall*.45);
      }else if(g.kind==='creep'){
        m.scale.set(1+t*.6,Math.max(.05,1-t),1+t*.6);m.position.y=g.h/2*m.scale.y;
      }else if(g.kind==='tower'){
        m.position.set(g.x+Math.sin(now*60)*.05*(1-t),g.h/2-g.h*ease(t)*.95,g.z+Math.cos(now*53)*.05*(1-t));
        m.rotation.z=.12*t*g.dx;
      }else{
        m.rotation.y=t*t*6;m.scale.setScalar(Math.max(.05,1-ease(t)));m.position.y=g.h/2+Math.sin(Math.PI*Math.min(1,t*2))*.6;
      }
    }
    for(const l of this.labels){
      if(!l.sprite.visible)continue;
      if(now>=l.end){l.sprite.visible=false;continue;}
      const t=clamp01((now-l.born)/(l.end-l.born));
      const pop=still?1:t<.12?.6+.4*(t/.12)*1.3:1.12-Math.min(.12,(t-.12));
      l.sprite.position.set(l.x,l.y+(still?0:ease(t)*.8),l.z);
      const s=l.big?1.35:1;l.sprite.scale.set(s*pop,s*.5*pop,1);
      l.sprite.material.opacity=1-Math.max(0,(t-.6)/.4);
    }
    for(let i=0;i<this.stars.length;i++){
      const s=this.stars[i],unit=this.stuns[Math.floor(i/3)];
      if(!unit||!this.anchor(unit,this.w)){s.visible=false;continue;}
      const a=(still?0:now*4.2)+(i%3)*Math.PI*2/3;
      s.visible=true;s.position.set(this.w.x+Math.cos(a)*.48,this.w.y+.25+(still?0:Math.sin(now*6+i)*.05),this.w.z+Math.sin(a)*.48);
      s.rotation.y=still?0:now*5;
    }
    if(this.banner?.shown){
      const b=this.banner,t=now-b.born;
      if(focus)b.sprite.position.set(focus.x,3.2,focus.z+.5);
      const s=still?1:Math.min(1,ease(Math.min(1,t*2.5))*1.05);
      b.sprite.scale.set(7*s,1.75*s,1);
    }
    for(const [id,p] of this.poses)if(!(p.lunge?.end>now||p.cast?.end>now||p.hit?.end>now||p.flash?.end>now))this.poses.delete(id);
    this.sparks.flush();
    return this.active(now);
  }
  clear(){
    this.pending.length=0;this.poses.clear();this.stuns=[];this.busyUntil=0;
    this.rings.clear();this.scorch.clear();this.slashes.clear();this.sparks.clear();this.glows.clear();this.lightning.clear();
    for(const f of this.flights)f.end=0;
    for(const o of [...this.beams,...this.ghosts])o.mesh.visible=false;
    for(const l of this.labels)l.sprite.visible=false;
    for(const l of this.lights){l.light.intensity=0;l.end=0;l.life=1;l.born=-1e4;}
    this.victory(null);
  }
  dispose(){
    this.group.removeFromParent();
    for(const q of [this.rings,this.scorch,this.slashes,this.sparks,this.glows,this.lightning]){q.mesh.geometry.dispose();q.material.dispose();}
    for(const g of this.shared)g.dispose();
    this.starMaterial.dispose();
    for(const o of this.beams)o.mesh.material.dispose();
    for(const g of this.ghosts)g.mesh.material.dispose();
    for(const l of this.labels){l.texture.dispose();l.sprite.material.dispose();}
    if(this.banner){this.banner.texture.dispose();this.banner.sprite.material.dispose();}
    for(const l of this.lights)l.light.dispose?.();
  }
}
