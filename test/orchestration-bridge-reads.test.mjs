import assert from 'node:assert/strict';
import test from 'node:test';
import {BridgeProjects,BRIDGE_TIMING} from '../src/orchestration-bridge-reads.mjs';

// Deterministic timers: tick() runs due callbacks in order and lets promises settle.
function clock(){
  let now=0,id=0;const due=new Map();
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  return {
    setTimeout(fn,ms){due.set(++id,{at:now+ms,fn});return id;},
    clearTimeout(timer){due.delete(timer);},
    pending:()=>due.size,
    async tick(ms){
      const end=now+ms;
      for(;;){
        await flush();await flush();
        const next=[...due].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];
        if(!next)break;
        due.delete(next[0]);now=next[1].at;next[1].fn();
      }
      now=end;await flush();await flush();
    },
  };
}
const hex=n=>n.toString(16).padStart(64,'0');
const catalogue=count=>({rooms:[{room:hex(1),title:'General',general:true},
  ...Array.from({length:count},(_,i)=>({room:hex(i+2),title:'Topic '+(i+2),general:false}))],next:null});
const never=()=>new Promise(()=>{});
const idle={repositories:[],work:{execution:'idle',question:false,result:false}};
function bridge(options){
  const timers=clock(),views=[];
  const reads=new BridgeProjects({timers,random:()=>.5,onChange:view=>views.push(view),...options});
  return {reads,timers,views,last:()=>views.at(-1)};
}

test('a project read that never answers ends in an honest unconfirmed station and retries',async()=>{
  let healthy=false,calls=0;
  const {reads,timers,last}=bridge({placeholders:true,readRooms:async()=>catalogue(1),
    readProject:async()=>{calls++;return healthy?idle:never();}});
  reads.start();
  await timers.tick(0);
  assert.deepEqual(last().status,['Consultando proyectos…']);
  assert.deepEqual(last().cards.map(c=>c.summary),[['Consultando estado…']]);
  await timers.tick(BRIDGE_TIMING.projectTimeout);
  assert.deepEqual(last().status,['No pude confirmar 1 proyecto','Reintento automático']);
  assert.deepEqual(last().cards,[{room:hex(2),title:'Topic 2',summary:['Estado sin confirmar','Reintento automático'],unconfirmed:true}]);
  healthy=true;
  await timers.tick(BRIDGE_TIMING.backoff[0]);
  assert.equal(calls,2);
  assert.deepEqual(last().status,['Seleccioná un proyecto']);
  assert.deepEqual(last().cards,[{room:hex(2),title:'Topic 2',summary:['Sin actividad']}]);
  assert.equal(timers.pending(),0);
});

test('stations fill in catalogue order as reads finish, two at a time',async()=>{
  const answers=new Map(),started=[];
  const {reads,timers,last}=bridge({placeholders:true,readRooms:async()=>catalogue(4),
    readProject:room=>{started.push(room);return new Promise(resolve=>answers.set(room,resolve));}});
  reads.start();
  await timers.tick(0);
  assert.deepEqual(started,[hex(2),hex(3)]);
  answers.get(hex(3))({repositories:[{project:'p',label:'Repo'}],work:{execution:'working',question:false,result:false}});
  await timers.tick(0);
  assert.deepEqual(started,[hex(2),hex(3),hex(4)]);
  assert.deepEqual(last().cards.map(c=>c.title),['Topic 2','Topic 3','Topic 4','Topic 5']);
  assert.deepEqual(last().cards[1].summary,['En curso','1 repositorio vinculado']);
  assert.deepEqual(last().status,['Consultando proyectos…']);
  for(const room of [hex(2),hex(4)])answers.get(room)(idle);
  await timers.tick(0);
  answers.get(hex(5))(idle);
  await timers.tick(0);
  assert.deepEqual(last().status,['Seleccioná un proyecto']);
  assert.ok(last().cards.every(card=>!card.unconfirmed));
});

test('a topic the visitor cannot read disappears; lost access stops every read',async()=>{
  const status={[hex(2)]:404,[hex(3)]:200,[hex(4)]:503};
  const {reads,timers,last}=bridge({placeholders:true,readRooms:async()=>catalogue(3),
    readProject:async room=>{if(status[room]!==200)throw Object.assign(Error('x'),{httpStatus:status[room]});return idle;}});
  reads.start();
  await timers.tick(0);
  assert.deepEqual(last().cards.map(c=>c.title),['Topic 3','Topic 4']);
  assert.deepEqual(last().status,['No pude confirmar 1 proyecto','Reintento automático']);
  status[hex(4)]=401;
  await timers.tick(BRIDGE_TIMING.backoff[0]*1.2);
  assert.deepEqual(last().status,['Tu acceso cambió','Volvé a entrar al mundo']);
  assert.deepEqual(last().cards,[]);
  assert.equal(timers.pending(),0);
});

test('the topic catalogue retries with a clear failure and stops when it cannot heal',async()=>{
  let mode='timeout',calls=0;
  const {reads,timers,last}=bridge({lobby:false,readRooms:()=>{calls++;
    if(mode==='timeout')return never();
    if(mode==='busy')return Promise.reject(Object.assign(Error('busy'),{code:'busy'}));
    if(mode==='unsupported')return Promise.reject(Object.assign(Error('no'),{code:'unsupported'}));
    return Promise.resolve(catalogue(0));},readProject:async()=>idle});
  reads.start();
  await timers.tick(0);
  assert.deepEqual(last().status,['Cargando tus topics…']);
  await timers.tick(BRIDGE_TIMING.roomsTimeout);
  assert.deepEqual(last().status,['No pude consultar tus topics','Reintento automático']);
  await timers.tick(BRIDGE_TIMING.backoff[0]*1.2+BRIDGE_TIMING.roomsTimeout);
  assert.deepEqual(last().status,['No pude conectar con tus topics','Reintento automático','Tocá para abrir la conversación']);
  assert.equal(calls,2);
  mode='busy';
  await timers.tick(BRIDGE_TIMING.backoff[1]);
  assert.equal(calls,3);
  await timers.tick(BRIDGE_TIMING.fastRetry);
  assert.equal(calls,4);
  mode='ok';
  await timers.tick(BRIDGE_TIMING.fastRetry);
  assert.deepEqual(last().status,['Sin proyectos vinculados en esta página']);
  mode='unsupported';
  reads.start();
  await timers.tick(0);
  assert.equal(calls,6);
  assert.deepEqual(last().status,['Tus topics no están disponibles acá']);
  assert.equal(timers.pending(),0);
});

test('a new page or a stop discards late answers and pending retries',async()=>{
  const answers=[];
  const {reads,timers,last}=bridge({placeholders:true,readRooms:async({after})=>after?
    {rooms:[{room:hex(9),title:'Page two',general:false}],next:null}:catalogue(1),
    readProject:()=>new Promise(resolve=>answers.push(resolve))});
  reads.start();
  await timers.tick(0);
  reads.start(hex(5));
  await timers.tick(0);
  answers[0]({repositories:[{project:'p',label:'Late'}],work:{execution:'working',question:false,result:false}});
  answers[1](idle);
  await timers.tick(0);
  assert.deepEqual(last().cards,[{room:hex(9),title:'Page two',summary:['Sin actividad']}]);
  reads.stop();
  assert.equal(timers.pending(),0);
});

test('retries wait while the page is hidden',async()=>{
  let hidden=true,calls=0;
  const {reads,timers,last}=bridge({hidden:()=>hidden,readRooms:()=>{calls++;return Promise.reject(Error('down'));},readProject:async()=>idle});
  reads.start();
  await timers.tick(60000);
  assert.equal(calls,1);
  hidden=false;
  await timers.tick(BRIDGE_TIMING.hiddenRecheck);
  assert.equal(calls,2);
  assert.equal(last().phase,'rooms-retry');
  reads.stop();
});

test('answers confirmed earlier in the visit stay visible while they refresh',async()=>{
  const first=bridge({placeholders:true,readRooms:async()=>catalogue(1),readProject:async()=>idle});
  first.reads.start();
  await first.timers.tick(0);
  const snapshot=first.reads.snapshot();
  const again=bridge({placeholders:true,readRooms:never,readProject:async()=>idle});
  again.reads.start(undefined,snapshot);
  assert.deepEqual(again.last().cards,[{room:hex(2),title:'Topic 2',summary:['Último estado conocido','Sin actividad'],unconfirmed:true}]);
  assert.deepEqual(again.last().status,['Actualizando proyectos…']);
  again.reads.stop();
  // A refresh that answers replaces the last known state; one that fails withdraws it.
  const refreshed=bridge({placeholders:true,readRooms:async()=>catalogue(2),
    readProject:async room=>{if(room===hex(3))throw Object.assign(Error('x'),{httpStatus:503});return idle;}});
  refreshed.reads.start(undefined,{topics:catalogue(2).rooms.slice(1),results:new Map([
    [hex(2),{state:'ok',cards:[{room:hex(2),title:'Topic 2',summary:['En curso']}],confirmedAt:Date.now()}],
    [hex(3),{state:'ok',cards:[{room:hex(3),title:'Topic 3',summary:['En curso']}],confirmedAt:Date.now()}]])});
  await refreshed.timers.tick(0);
  assert.deepEqual(refreshed.last().cards.map(card=>card.summary),[['Sin actividad'],['Estado sin confirmar','Reintento automático']]);
  refreshed.reads.stop();
});

test('topic doors read only the catalogue',async()=>{
  let projectReads=0;
  const {reads,timers,last}=bridge({lobby:true,readRooms:async()=>catalogue(2),readProject:async()=>{projectReads++;return idle;}});
  reads.start();
  await timers.tick(0);
  assert.equal(projectReads,0);
  assert.deepEqual(last().cards.map(c=>c.title),['Topic 2','Topic 3']);
  assert.deepEqual(last().status,['Elegí una puerta']);
});

test('the hall desk lists only confirmed projects',async()=>{
  const {reads,timers,last}=bridge({readRooms:async()=>catalogue(2),
    readProject:async room=>room===hex(2)?idle:{repositories:[{project:'a',label:'A'},{project:'b',label:'B'}],work:{execution:'queued',question:true,result:false}}});
  reads.start();
  await timers.tick(0);
  assert.deepEqual(last().cards.map(({title,summary})=>[title,summary]),
    [['A',['Sala: en cola','Pregunta pendiente']],['B',['Sala: en cola','Pregunta pendiente']]]);
});

test('topics the visitor cannot read are named as unavailable, not as empty',async()=>{
  const {reads,timers,last}=bridge({placeholders:true,readRooms:async()=>catalogue(2),
    readProject:async()=>{throw Object.assign(Error('x'),{httpStatus:404});}});
  reads.start();
  await timers.tick(0);
  assert.deepEqual(last().cards,[]);
  assert.deepEqual(last().status,['2 topics no disponibles']);
  assert.equal(timers.pending(),0);
});

test('a closed Conversation asks for a reload instead of retrying',async()=>{
  const {reads,timers,last}=bridge({readRooms:()=>Promise.reject(Object.assign(Error('closed'),{code:'closed'})),readProject:async()=>idle});
  reads.start();
  await timers.tick(0);
  assert.deepEqual(last().status,['La conversación se cerró','Recargá la página para reconectar']);
  assert.equal(timers.pending(),0);
});

test('an answer older than the retention limit is not reused on remount',async()=>{
  const old={topics:catalogue(1).rooms.slice(1),results:new Map([[hex(2),{state:'ok',cards:[{room:hex(2),title:'Topic 2',summary:['En curso']}],
    confirmedAt:Date.now()-BRIDGE_TIMING.retainFor-1}]])};
  const {reads,last}=bridge({placeholders:true,readRooms:never,readProject:async()=>idle});
  reads.start(undefined,old);
  assert.deepEqual(last().cards.map(card=>card.summary),[['Estado sin confirmar']]);
  reads.stop();
});
