// Tota fight sounds, synthesized with WebAudio and scheduled on the same cue
// list the effects use (tota-vfx.mjs totaCues), so a clang lands on the
// clip's impact frame and a boom on the fireball's arrival. Nothing here is
// recorded or downloaded. Sound plays only through the world's own sound
// choice (WorldAudio: off on every visit, enabled by a trusted gesture, muted
// and suspended on hidden pages), with its own Tota volume (0 mutes).

// cue type (and variant) -> sound, offset, priority (0 big, 1 hero, 2 tower, 3 creep chatter)
export function sfxCues(cues){
  const out=[];
  const add=(sound,cue,extra={})=>out.push({sound,at:Math.max(0,cue.at+(extra.offset??0)),x:(cue.to??cue.from)?.[0]??null,z:(cue.to??cue.from)?.[1]??null,
    priority:extra.priority??1,...(extra.duration?{duration:extra.duration,from:cue.from,to:cue.to}:{})});
  for(const c of cues){
    switch(c.type){
      case 'attack':add('whoosh',c,{offset:Math.max(0,(c.event??.3)-.16)-c.at,priority:1});out.at(-1).x=c.from[0];out.at(-1).z=c.from[1];break;
      case 'slash':add(c.variant==='hero'?'clang':'tap',c,{priority:c.variant==='hero'?1:3});break;
      case 'hit':
        if(c.heal||c.stun)break;
        if(c.kind==='hero')add('thud',c,{priority:1});
        else if(c.kind!=='creep')add('tap',c,{priority:2});
        break;
      case 'cast':if(c.spell==='fireball'){add('cast',c,{priority:1});out.at(-1).x=c.from[0];out.at(-1).z=c.from[1];}break;
      case 'projectile':add('roar',c,{priority:1,duration:c.duration});out.at(-1).x=c.from[0];out.at(-1).z=c.from[1];break;
      case 'explosion':add('boom',c,{priority:0});break;
      case 'bolt':add(c.variant==='stun'?'zap':'spark',c,{priority:c.variant==='stun'?1:2});break;
      case 'heal':add('chime',c,{priority:1});break;
      case 'collapse':add(c.kind==='hero'?'fall':'pop',c,{priority:c.kind==='hero'?0:3});break;
      case 'crumble':add('crumble',c,{priority:0});break;
      case 'fall':add('rumble',c,{priority:0});break;
      case 'respawn':add('rise',c,{priority:1});break;
      case 'victory':out.push({sound:'sting',at:c.at,x:null,z:null,priority:0});break;
    }
  }
  return out.sort((a,b)=>a.at-b.at);
}

// Mass creep fights must not become noise: each sound has a cooldown and a
// sliding window caps voices by priority. Big moments always pass.
export const SOUND_COOLDOWN={tap:.09,thud:.07,clang:.06,pop:.12,spark:.15,whoosh:.05,cast:.1,roar:.1,zap:.1,chime:.2,boom:.08,fall:.1,crumble:.3,rumble:.5,rise:.2,sting:1};
export class SoundBudget{
  constructor({window=.3,limits=[Infinity,10,6,3]}={}){this.window=window;this.limits=limits;this.times=new Float64Array(24).fill(-1e9);this.cursor=0;this.last=new Map();}
  admit(sound,priority,t){
    const last=this.last.get(sound)??-1e9;
    if(priority>0&&t-last<(SOUND_COOLDOWN[sound]??.08))return false;
    let recent=0;for(const s of this.times)if(s>t-this.window&&s<=t+this.window)recent++;
    if(recent>=(this.limits[priority]??3))return false;
    this.last.set(sound,t);this.times[this.cursor++%this.times.length]=t;return true;
  }
  reset(){this.times.fill(-1e9);this.last.clear();}
}

const NOTE=n=>440*2**((n-69)/12);

export class TotaSfx{
  // bus(): {context, destination} while the world's sound is running, else null.
  constructor({bus=()=>null,volume=()=>.35}={}){
    this.bus=bus;this.volume=volume;this.budget=new SoundBudget();this.voices=new Set();this.focus={x:0,z:0};
  }
  graph(){
    const b=this.bus();
    if(!b?.context||!b.destination)return null;
    if(this.context!==b.context||this.destination!==b.destination){
      this.release();
      const ctx=this.context=b.context;this.destination=b.destination;
      this.input=ctx.createGain();
      this.compressor=ctx.createDynamicsCompressor();
      this.compressor.threshold.value=-18;this.compressor.knee.value=12;this.compressor.ratio.value=4;this.compressor.attack.value=.004;this.compressor.release.value=.2;
      this.input.connect(this.compressor);this.compressor.connect(b.destination);
      // One shared hall: a decaying noise impulse, made once.
      const rate=ctx.sampleRate,len=Math.floor(rate*1.4),ir=ctx.createBuffer(2,len,rate);
      let seed=0x70746100;
      for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;d[i]=((seed>>>0)/2147483648-1)*Math.pow(1-i/len,3.2);}}
      this.reverb=ctx.createConvolver();this.reverb.buffer=ir;this.wet=ctx.createGain();this.wet.gain.value=.32;
      this.reverb.connect(this.wet);this.wet.connect(this.compressor);
      const noise=this.noise=ctx.createBuffer(1,rate,rate),d=noise.getChannelData(0);
      for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;d[i]=(seed>>>0)/2147483648-1;}
    }
    this.input.gain.value=Math.max(0,Math.min(1,this.volume()));
    return this.input.gain.value>0?this.context:null;
  }
  // Pan and level by board position relative to what the camera looks at.
  place(x,z){
    if(x==null)return {pan:0,level:1};
    const dx=x-this.focus.x,dz=z-this.focus.z,d=Math.hypot(dx,dz);
    return {pan:Math.max(-.85,Math.min(.85,dx/9)),level:1/(1+Math.max(0,d-4)*.12)};
  }
  play(cues,{focus}={}){
    if(focus)this.focus={x:focus.x,z:focus.z};
    const ctx=this.graph();if(!ctx)return 0;
    const start=ctx.currentTime+.02;let n=0;
    for(const s of sfxCues(cues)){
      if(!this.budget.admit(s.sound,s.priority,start+s.at))continue;
      if(this.voices.size>24&&s.priority>0)continue;
      this.voice(s,start+s.at);n++;
    }
    return n;
  }
  voice(s,t){
    const ctx=this.context,{pan,level}=this.place(s.x,s.z);
    const out=ctx.createGain();out.gain.value=level;
    const panner=ctx.createStereoPanner();panner.pan.value=pan;
    out.connect(panner);panner.connect(this.input);
    const nodes=[out,panner];let end=t;
    const send=amount=>{const g=ctx.createGain();g.gain.value=amount;out.connect(g);g.connect(this.reverb);nodes.push(g);};
    const env=(peak,attack,decay,at=t)=>{const g=ctx.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(peak,at+attack);
      g.gain.exponentialRampToValueAtTime(.0005,at+attack+decay);g.connect(out);nodes.push(g);end=Math.max(end,at+attack+decay+.05);return g;};
    const osc=(type,f0,f1,dur,into,at=t)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,at);
      if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,at+dur);o.connect(into);o.start(at);o.stop(at+dur+.05);nodes.push(o);return o;};
    const noise=(type,f0,f1,q,dur,into,at=t)=>{const src=ctx.createBufferSource();src.buffer=this.noise;src.loop=true;
      const f=ctx.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,at);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,at+dur);f.Q.value=q;
      src.connect(f);f.connect(into);src.start(at,Math.random()*.5);src.stop(at+dur+.05);nodes.push(src,f);return src;};
    switch(s.sound){
      case 'whoosh':noise('bandpass',350,2600,1.4,.26,env(.85,.09,.17));break;
      case 'clang':{
        const g=env(.22,.002,.42);for(const [f,k] of [[523,1],[1311,.6],[2207,.35],[3120,.2]])osc(k===1?'triangle':'sine',f*(.98+Math.random()*.04),f,.42,g);
        noise('highpass',3200,3200,.7,.03,env(.5,.001,.03));send(.5);break;}
      case 'tap':noise('bandpass',1300,700,1.1,.05,env(.22,.002,.05));osc('sine',320,140,.07,env(.15,.002,.07));break;
      case 'thud':osc('sine',150,55,.2,env(.6,.004,.22));noise('lowpass',500,200,.7,.1,env(.3,.003,.1));
        osc('sawtooth',118,92,.13,(()=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=650;f.connect(env(.09,.01,.13));nodes.push(f);return f;})());break;
      case 'cast':noise('bandpass',300,1700,1.2,.45,env(.3,.18,.3));osc('sine',190,420,.45,env(.12,.15,.3));send(.3);break;
      case 'roar':{
        const dur=s.duration??.4,g=env(.45,.05,dur+.05);
        const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=17;depth.gain.value=.12;lfo.connect(depth);depth.connect(g.gain);lfo.start(t);lfo.stop(t+dur+.1);nodes.push(lfo,depth);
        noise('lowpass',700,1400,.8,dur+.05,g);
        if(s.to){const p=this.place(s.to[0],s.to[1]).pan;panner.pan.setValueAtTime(pan,t);panner.pan.linearRampToValueAtTime(p,t+dur);}
        break;}
      case 'boom':osc('sine',95,32,.7,env(.95,.005,.85));noise('lowpass',1600,160,.7,.9,env(.7,.004,.9));noise('bandpass',3000,800,.6,.25,env(.25,.002,.25));send(.9);break;
      case 'zap':{
        const g=env(.18,.003,.36);const o=osc('sawtooth',1900,260,.36,g);
        const fm=ctx.createOscillator(),fmd=ctx.createGain();fm.type='square';fm.frequency.value=63;fmd.gain.value=700;fm.connect(fmd);fmd.connect(o.frequency);fm.start(t);fm.stop(t+.4);nodes.push(fm,fmd);
        const crackle=env(.2,.002,.4),gate=ctx.createOscillator(),gd=ctx.createGain();gate.type='square';gate.frequency.value=37;gd.gain.value=.06;gate.connect(gd);gd.connect(crackle.gain);gate.start(t);gate.stop(t+.45);nodes.push(gate,gd);
        noise('highpass',2500,2500,.8,.4,crackle);send(.2);break;}
      case 'spark':noise('highpass',2200,2200,.8,.16,env(.16,.002,.16));osc('square',1400,500,.12,env(.04,.002,.12));break;
      case 'chime':{
        [84,88,91,96].forEach((n,i)=>osc('sine',NOTE(n),NOTE(n),.9,env(.16,.006,.85,t+i*.075),t+i*.075));
        noise('highpass',6500,6500,.5,.9,env(.035,.2,.7));send(.7);break;}
      case 'fall':osc('sine',110,38,.35,env(.7,.006,.4));noise('lowpass',380,120,.7,.45,env(.45,.01,.45));send(.25);break;
      case 'pop':osc('sine',520,190,.08,env(.12,.002,.08));break;
      case 'crumble':{
        osc('sine',62,40,1.4,env(.55,.05,1.4));
        for(let i=0;i<12;i++){const at=t+i*.1+Math.random()*.05;noise('lowpass',900-i*40,300,.8,.12,env(.35*(1-i/14),.003,.12,at),at);}
        send(.7);break;}
      case 'rumble':osc('sine',95,30,.8,env(.95,.005,1));osc('sine',46,38,2.6,env(.7,.6,2));noise('lowpass',260,140,.6,2.8,env(.6,.5,2.3));send(1);break;
      case 'rise':osc('sine',300,900,.9,env(.15,.5,.5));osc('triangle',450,1350,.9,env(.08,.5,.5));noise('highpass',5000,5000,.5,.9,env(.03,.5,.4));send(.6);break;
      case 'sting':{
        const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(600,t);lp.frequency.exponentialRampToValueAtTime(3800,t+.5);nodes.push(lp);
        lp.connect(out);
        [[67,0,.35],[72,.18,.35],[76,.36,.35],[79,.54,1.3]].forEach(([n,d,dur])=>{
          const g=ctx.createGain();g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.14,t+d+.02);g.gain.exponentialRampToValueAtTime(.0005,t+d+dur);g.connect(lp);nodes.push(g);
          osc('sawtooth',NOTE(n),NOTE(n),dur,g,t+d);osc('sawtooth',NOTE(n)*1.004,NOTE(n)*1.004,dur,g,t+d);end=Math.max(end,t+d+dur+.05);});
        send(.8);break;}
    }
    const voice={nodes,end};this.voices.add(voice);
    const last=nodes.find(n=>typeof n.stop==='function'&&n!==nodes[0]);
    const done=()=>{for(const n of nodes)try{n.disconnect();}catch{}this.voices.delete(voice);};
    if(last)last.onended=()=>setTimeout(done,Math.max(0,(end-ctx.currentTime)*1000+400));
    else done();
  }
  // A soft battle bed while a match runs and the table is open.
  ambient(on){
    const ctx=on?this.graph():this.context;
    if(on&&ctx&&!this.bed){
      const src=ctx.createBufferSource();src.buffer=this.noise;src.loop=true;
      const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=230;
      const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=720;band.Q.value=.8;
      const g=ctx.createGain(),gb=ctx.createGain();g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(.05,ctx.currentTime+2);gb.gain.value=.012;
      const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=.09;depth.gain.value=.02;lfo.connect(depth);depth.connect(g.gain);
      src.connect(low);low.connect(g);src.connect(band);band.connect(gb);gb.connect(g);g.connect(this.input);src.start();lfo.start();
      this.bed={nodes:[src,low,band,g,gb,lfo,depth],gain:g};
    }else if(!on&&this.bed){
      const bed=this.bed;this.bed=null;
      try{bed.gain.gain.cancelScheduledValues(this.context.currentTime);bed.gain.gain.setTargetAtTime(0,this.context.currentTime,.4);}catch{}
      setTimeout(()=>{for(const n of bed.nodes){try{n.stop?.();}catch{}try{n.disconnect();}catch{}}},2000);
    }
  }
  release(){
    this.ambient(false);
    for(const v of this.voices)for(const n of v.nodes){try{n.stop?.();}catch{}try{n.disconnect();}catch{}}
    this.voices.clear();
    for(const n of [this.input,this.compressor,this.reverb,this.wet])try{n?.disconnect();}catch{}
    this.context=this.destination=this.input=null;this.budget.reset();
  }
  dispose(){this.release();}
}
