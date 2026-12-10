
import assert from 'node:assert/strict';
import test from 'node:test';
import {JSDOM} from 'jsdom';
import {PerspectiveCamera,Scene} from 'three';
import {OrchestrationBridge} from '../src/orchestration-bridge.mjs';

function stage(t,{readRooms,readProject}){
  const {window}=new JSDOM('<!doctype html><body></body>');
  // Proyección binds DOM listeners with abort signals from the page's realm.
  const {AbortController:nodeAbort}=globalThis;
  globalThis.AbortController=window.AbortController;
  t.after(()=>{globalThis.AbortController=nodeAbort;window.close();});
  const {document}=window;
  const ink=new Proxy({},{get:(_,key)=>typeof key==='string'&&['fillRect','strokeRect','fillText'].includes(key)?()=>{}:undefined,set:()=>true});
  window.HTMLCanvasElement.prototype.getContext=()=>ink;
  const canvas=document.createElement('canvas');
  const ship={origin:{x:0,y:0,z:0},bounds:{hall:{min:[-5,0,-5],max:[5,5,5]}},
    stations:Array.from({length:6},(_,i)=>({x:i,y:1,z:0,yaw:0})),doors:[{x:0,y:1,z:4,yaw:0},{x:1,y:1,z:4,yaw:0}],command:{x:0,y:1,z:-4,yaw:0}};
  const space={id:'outside',actorRef:'human:moia',orchestrationBridge:true,moiaShip:ship};
  const bridge=new OrchestrationBridge({document,scene:new Scene(),camera:new PerspectiveCamera(),canvas,readRooms,readProject,
    enter:async()=>{},conversation:()=>{},report:()=>{}});
  return {bridge,space,document};
}
const hex=n=>n.toString(16).padStart(64,'0');
const rooms={rooms:[{room:hex(2),title:'Holodeck',general:false}],next:null};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const labels=document=>[...document.querySelectorAll('button')].map(button=>(button.getAttribute('aria-label')||button.textContent).replace(/\s+/g,' ').trim());

test('an unchanged Bridge keeps its action revision; a station choice lands',async t=>{
  let answer;
  const {bridge,space,document}=stage(t,{readRooms:async()=>rooms,readProject:()=>new Promise(resolve=>{answer=resolve;})});
  bridge.update(space,true,{x:0,y:1,z:0});
  await flush();
  assert.ok(labels(document).includes('Holodeck Consultando estado…'));
  answer({repositories:[],work:{execution:'idle',question:false,result:false}});
  await flush();
  const revision=bridge.revision;
  bridge.paint();
  assert.equal(bridge.revision,revision);
  // A choice made against an older surface does not land after a real change.
  await bridge.activate({name:'project0',surfaceId:'orchestration-bridge',context:{revision:revision-1}});
  assert.equal(bridge.doorChoice,null);
  await bridge.activate({name:'project0',surfaceId:'orchestration-bridge',context:{revision}});
  assert.deepEqual(bridge.doorChoice,{room:hex(2),title:'Holodeck'});
  assert.ok(labels(document).includes('Cabina · entrar Holodeck'));
  bridge.update(null);
  assert.equal(bridge.reads,null);
});

test('a brief remount shows the last known state while the catalogue refreshes',async t=>{
  let catalogue=async()=>rooms;
  const {bridge,space,document}=stage(t,{readRooms:(...args)=>catalogue(...args),
    readProject:async()=>({repositories:[],work:{execution:'working',question:false,result:false}})});
  bridge.update(space,true,{x:0,y:1,z:0});
  await flush();await flush();
  assert.ok(labels(document).includes('Holodeck En curso'));
  bridge.update(null);
  catalogue=()=>new Promise(()=>{});
  bridge.update(space,true,{x:0,y:1,z:0});
  await flush();
  assert.ok(labels(document).includes('Holodeck Último estado conocido En curso'));
  assert.ok(labels(document).some(label=>label.startsWith('Conversación general Actualizando proyectos…')));
  bridge.update(null);
});
