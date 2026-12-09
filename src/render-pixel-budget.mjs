// Keep CSS dimensions and input coordinates at their original device density.
const WORLD_PIXELS=2500000;
const TIERS=[2,1.5,1,.85,.7,.55];
const SLOW_MS=45;
const FAST_MS=21;
const STEP_INTERVAL_MS=1600;
const RECOVER_MS=18000;

export function usesLightGraphics(search){
  return new URLSearchParams(search).get('graficos')==='livianos';
}

export function capWorldPixelRatio(renderer,{adaptive=false,startAtNative=false,lightweight=false,
  clock=()=>performance.now(),visibility=globalThis.document}={}){
  // Both pinned MML resize paths use this Three.js renderer, which reallocates
  // the drawing buffer without changing CSS layout when its ratio changes.
  const webgl=renderer.composer?.renderer;
  if(!webgl)return {sample(){},setLightweight(){},setPixelLimit(){},dispose(){}};
  const setPixelRatio=webgl.setPixelRatio.bind(webgl);
  // Three replaces its shadow-map object when a lost context is restored, so
  // always write the renderer's current one.
  const shadowsEnabled=webgl.shadowMap?.enabled===true;
  const setShadows=enabled=>{if(shadowsEnabled&&webgl.shadowMap)webgl.shadowMap.enabled=enabled;};
  const lowest=TIERS.length-1;
  let adjust=adaptive&&!lightweight;
  const initialTier=()=>lightweight?lowest:adjust&&startAtNative?TIERS.indexOf(1):0;
  let requested=1,width=0,height=0,tier=initialTier();
  let pixelLimit=WORLD_PIXELS;
  let previousFrame=null,slow=0,fast=0;
  let nextStep=0,recoverAfter=tier>0?clock()+RECOVER_MS:0;

  const resetSamples=()=>{
    previousFrame=null;slow=0;fast=0;
  };
  const ratioFor=index=>{
    const pixels=width*height;
    // Three floors each drawing buffer dimension. Leave a sub-pixel area
    // margin at a stricter effects limit to absorb floating point rounding.
    const ceiling=lightweight||pixelLimit===WORLD_PIXELS?WORLD_PIXELS:pixelLimit-.5;
    return Math.min(requested,TIERS[index],pixels>0?Math.sqrt(ceiling/pixels):Infinity);
  };
  const applyRatio=()=>{
    const ratio=ratioFor(tier);
    if(ratio!==webgl.getPixelRatio())setPixelRatio(ratio);
    // The lowest tier also saves the scene's extra shadow pass. Keep all
    // materials, lights, navigation and HUD at their ordinary settings.
    setShadows(tier<lowest);
  };
  webgl.setPixelRatio=value=>{
    const parent=webgl.domElement.parentElement;
    const nextWidth=parent?.clientWidth??0,nextHeight=parent?.clientHeight??0;
    if(nextWidth!==width||nextHeight!==height||requested!==value)resetSamples();
    requested=value;width=nextWidth;height=nextHeight;applyRatio();
  };
  renderer.fitContainer();
  if(adaptive)visibility?.addEventListener('visibilitychange',resetSamples);

  function sample(ready){
    if(!adjust)return;
    if(!ready){resetSamples();return;}
    const now=clock(),interval=previousFrame===null?0:now-previousFrame;
    previousFrame=now;
    slow=interval>=SLOW_MS?slow+1:0;
    fast=interval>0&&interval<=FAST_MS?fast+1:0;
    if(now<nextStep)return;
    if(slow>=4){
      // Skip tiers that cannot reduce this display's current buffer.
      const lower=TIERS.findIndex((_,index)=>index>tier&&ratioFor(index)<ratioFor(tier));
      if(lower<0)return;
      tier=lower;
    }else if(tier>0&&fast>=120&&now>=recoverAfter){
      tier--;
    }else return;
    applyRatio();
    resetSamples();
    nextStep=now+STEP_INTERVAL_MS;
    recoverAfter=now+RECOVER_MS;
  }
  return {sample,setLightweight(value){
    if(lightweight===value)return;
    lightweight=value;
    adjust=adaptive&&!lightweight;
    tier=initialTier();
    resetSamples();
    nextStep=0;
    recoverAfter=tier>0?clock()+RECOVER_MS:0;
    applyRatio();
  },setPixelLimit(limit){
    const next=limit>1&&limit<WORLD_PIXELS?limit:WORLD_PIXELS;
    if(pixelLimit===next)return;
    pixelLimit=next;
    resetSamples();
    applyRatio();
  },dispose(){
    if(adaptive)visibility?.removeEventListener('visibilitychange',resetSamples);
    setShadows(true);
  }};
}
