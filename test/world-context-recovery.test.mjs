import assert from 'node:assert/strict';
import {test} from 'node:test';
import {WorldContextRecovery,worldContextRecoveryKey} from '../src/world-context-recovery.mjs';

function world({errors=[],storage=new Map(),clock=()=>1e6,canReload=()=>true,throwOnSky=false}={}){
  const canvas=new EventTarget(),timers=[],rebuilt=[];
  const gl={NO_ERROR:0,lost:false,isContextLost(){return this.lost;},getError:()=>errors.length?errors.shift():0};
  const sky={visible:false},draws=[];
  const info={render:{frame:0}};
  const composer={sky,skyCubeCamera:{update:(renderer,scene)=>{if(throwOnSky)throw Error('sky');draws.push({renderer,scene,visible:scene.visible});}},
    renderer:{domElement:canvas,getContext:()=>gl,info}};
  const avatar={holodeckRebuildIndex:renderer=>rebuilt.push(renderer)};
  const scene={traverse:visit=>{visit(scene);visit(avatar);}};
  const location={reloads:0,reload(){this.reloads++;}};
  const store={getItem:key=>storage.has(key)?storage.get(key):null,setItem:(key,value)=>storage.set(key,value)};
  const document={hidden:false};
  const events=[];
  const make=()=>new WorldContextRecovery({renderer:{composer,scene},storage:()=>store,location,document,clock,canReload,
    onLost:()=>events.push('lost'),onRestored:()=>events.push('restored'),
    schedule:callback=>{timers.push(callback);return timers.length;},cancel:id=>{timers[id-1]=null;}});
  const recovery=make();
  // Each pending poll runs after the renderer drew another frame.
  const run=(limit=50)=>{while(limit-->0&&timers.some(Boolean)){const index=timers.findIndex(Boolean);const callback=timers[index];timers[index]=null;info.render.frame++;callback();}};
  return {canvas,gl,composer,draws,rebuilt,location,recovery,events,storage,run,document,info,timers,make,
    lose(){gl.lost=true;canvas.dispatchEvent(new Event('webglcontextlost'));},
    restore(){gl.lost=false;canvas.dispatchEvent(new Event('webglcontextrestored'));}};
}

test('a restored world redraws its environment, rebuilds instancing and settles after one transient error',()=>{
  const view=world({errors:[1282]});
  assert.equal(view.recovery.summary,'Contexto WebGL sin pérdidas desde la carga');
  view.lose();
  assert.equal(view.recovery.summary,'Contexto WebGL perdido · esperando al navegador');
  view.restore();
  assert.deepEqual(view.draws,[{renderer:view.composer.renderer,scene:view.composer.sky,visible:true}]);
  assert.equal(view.composer.sky.visible,false,'the atmosphere keeps hiding the source sky');
  assert.deepEqual(view.rebuilt,[view.composer.renderer]);
  assert.equal(view.recovery.summary,'Contexto WebGL restaurado · comprobando');
  view.run();
  assert.equal(view.location.reloads,0);
  assert.equal(view.recovery.summary,'Contexto WebGL restaurado 1 vez');
  assert.deepEqual(view.events,['lost','restored']);
});

test('a restored world that keeps rejecting draws reloads once per session and says so afterwards',()=>{
  const errors=Array(40).fill(1282);
  let now=1e6;
  const view=world({errors,clock:()=>now});
  view.lose();view.restore();view.run();
  assert.equal(view.location.reloads,1);
  assert.deepEqual(JSON.parse(view.storage.get(worldContextRecoveryKey)),{reloads:1,at:1e6,losses:1});
  assert.equal(view.recovery.summary,'Contexto WebGL con errores · recargando');
  // The reloaded page reads the record and never reloads again this session.
  now+=3*60000;
  const reloaded=view.make();
  assert.equal(reloaded.summary,'Recargado tras errores del contexto WebGL hace 3 min');
  errors.push(...Array(40).fill(1282));
  view.lose();view.restore();view.run();
  assert.equal(view.location.reloads,1,'a reload that did not help is not repeated');
  reloaded.dispose();
});

test('a visitor with unsaved work or no session storage keeps the page',()=>{
  const busy=world({errors:Array(40).fill(1282),canReload:()=>false});
  busy.lose();busy.restore();busy.run();
  assert.equal(busy.location.reloads,0);
  assert.equal(busy.recovery.summary,'Contexto WebGL restaurado con errores');
  const blocked=world({errors:Array(40).fill(1282)});
  blocked.recovery.storage=()=>{throw Error('blocked');};
  assert.equal(blocked.recovery.readRecord(),null);
  blocked.lose();blocked.restore();blocked.run();
  assert.equal(blocked.location.reloads,0);
});

test('hidden or idle frames do not count, and a failed repair is still checked',()=>{
  const view=world({errors:Array(40).fill(1282)});
  view.lose();view.restore();
  view.document.hidden=true;
  for(let index=0;index<5;index++){const callback=view.timers.find(Boolean);view.timers[view.timers.indexOf(callback)]=null;callback();}
  assert.equal(view.location.reloads,0,'nothing was drawn while hidden');
  view.document.hidden=false;
  view.run();
  assert.equal(view.location.reloads,1);
  const broken=world({throwOnSky:true});
  broken.lose();broken.restore();broken.run();
  assert.equal(broken.recovery.summary,'Contexto WebGL restaurado 1 vez');
});

test('losing the context again cancels pending checks and dispose detaches',()=>{
  const view=world({errors:Array(40).fill(1282)});
  view.lose();view.restore();
  view.lose();
  view.run();
  assert.equal(view.location.reloads,0);
  view.recovery.dispose();
  view.restore();
  assert.equal(view.draws.length,1);
  assert.equal(view.recovery.restores,1);
});
