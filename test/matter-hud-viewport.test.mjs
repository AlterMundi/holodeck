import assert from 'node:assert/strict';
import test from 'node:test';
import {MatterWorktableHud} from '../src/matter-worktable-hud.mjs';

test('bearing sees live viewport changes while reusing insets at a fixed size',()=>{
  const hud=Object.create(MatterWorktableHud.prototype);
  const visible=[];
  let width=255,left=20,insetReads=0;
  hud.canvas={
    get clientWidth(){return width;},
    get clientHeight(){return 300;},
  };
  hud.document={defaultView:{getComputedStyle(){
    insetReads++;
    return {paddingLeft:left+'px',paddingRight:'20px',paddingTop:'0px',height:'22px'};
  }}};
  hud.map={updateBearing:value=>visible.push(value)};

  hud.updateBearing(false);
  assert.equal(insetReads,0);
  for(let frame=0;frame<3;frame++)hud.updateBearing(true);
  assert.deepEqual(visible,[false,false,false,false]);
  assert.equal(insetReads,1);

  width=260;
  hud.updateBearing(true);
  assert.equal(visible.at(-1),true);
  assert.equal(insetReads,2);

  left=25;
  hud.cachedToolViewport=null;
  hud.updateBearing(true);
  assert.equal(visible.at(-1),false);
  assert.equal(hud.toolInsets().left,25);
  assert.equal(insetReads,3);
});

test('viewport observers track both inset boxes and disconnect with the HUD',()=>{
  const observers=[];
  class Observer{
    constructor(callback){this.callback=callback;this.targets=[];observers.push(this);}
    observe(target,options){this.targets.push({target,options});}
    disconnect(){this.disconnected=true;}
  }
  const hud=Object.create(MatterWorktableHud.prototype);
  const orientation=new EventTarget();
  let invalidations=0;
  hud.events=new AbortController();
  hud.canvas={};
  hud.toolInset={};
  hud.layer={invalidate:()=>invalidations++};
  let pendingFrame,nextFrameId=0;
  const requestAnimationFrame=callback=>{
    pendingFrame={callback,id:++nextFrameId};
    return pendingFrame.id;
  };
  const cancelAnimationFrame=id=>{
    if(pendingFrame?.id===id)pendingFrame=null;
  };
  hud.document={defaultView:{ResizeObserver:Observer,screen:{orientation},requestAnimationFrame,cancelAnimationFrame}};
  hud.observeToolViewport();
  assert.deepEqual(observers[0].targets,[
    {target:hud.canvas,options:undefined},{target:hud.toolInset,options:undefined},
  ]);
  assert.deepEqual(observers[1].targets,[{target:hud.toolInset,options:{box:'border-box'}}]);
  for(const observer of observers){
    hud.cachedToolViewport={width:640};
    observer.callback();
    assert.equal(hud.cachedToolViewport,null);
  }
  orientation.dispatchEvent(new Event('change'));
  assert.equal(invalidations,3);
  hud.cachedToolViewport={width:640};
  pendingFrame.callback();
  assert.equal(hud.cachedToolViewport,null);
  assert.equal(invalidations,4);
  orientation.dispatchEvent(new Event('change'));
  hud.events.abort();
  assert.equal(pendingFrame,null);
  assert.ok(observers.every(observer=>observer.disconnected));
  orientation.dispatchEvent(new Event('change'));
  observers[0].callback();
  assert.equal(invalidations,5);
});
