import assert from 'node:assert/strict';
import test from 'node:test';
import {MatterWorktableHud} from '../src/matter-worktable-hud.mjs';

test('bearing reads cached CSS geometry, invalidation refreshes it, and hiding skips layout',()=>{
  const hud=Object.create(MatterWorktableHud.prototype);
  const reads=[];
  const visible=[];
  let width=250,left=12,right=12;
  hud.canvas={
    get clientWidth(){reads.push('width');return width;},
    get clientHeight(){reads.push('height');return 300;},
  };
  hud.document={defaultView:{getComputedStyle(){
    reads.push('insets');
    return {paddingLeft:left+'px',paddingRight:right+'px',paddingTop:'0px',height:'22px'};
  }}};
  hud.map={updateBearing:value=>visible.push(value)};

  hud.updateBearing(false);
  assert.deepEqual(reads,[]);
  for(let frame=0;frame<3;frame++)hud.updateBearing(true);
  assert.deepEqual(visible,[false,true,true,true]);
  assert.deepEqual(reads,['width','height','insets']);

  width=245; left=19;
  hud.cachedToolViewport=null;
  hud.updateBearing(true);
  assert.equal(visible.at(-1),false);
  assert.equal(hud.toolInsets().left,19);
  assert.deepEqual(reads,['width','height','insets','width','height','insets']);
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
  hud.document={defaultView:{ResizeObserver:Observer,screen:{orientation}}};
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
  hud.events.abort();
  assert.ok(observers.every(observer=>observer.disconnected));
  orientation.dispatchEvent(new Event('change'));
  assert.equal(invalidations,3);
});
