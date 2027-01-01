import test from 'node:test';
import assert from 'node:assert/strict';
import {TotaTable} from '../src/tota-table-client.mjs';

class Counted extends EventTarget{
  live=new Map();
  addEventListener(type,fn,options){
    super.addEventListener(type,fn,options);this.live.set(type,(this.live.get(type)??0)+1);
    options?.signal?.addEventListener('abort',()=>this.live.set(type,this.live.get(type)-1));
  }
  // three.js keeps its own webglcontext* listeners; these are the board's.
  count(){return ['pointerdown','pointermove','pointerup','wheel','dblclick'].reduce((n,type)=>n+(this.live.get(type)??0),0);}
}
const settle=()=>new Promise(r=>setTimeout(r,20));
const board=t=>({matchId:'m',t,you:null,size:[4,4],trees:['....','....','....','....'],units:[],events:[],heroes:[]});

function fixture(t,read){
  const canvas=Object.assign(new Counted(),{dataset:{},getBoundingClientRect:()=>({width:0,height:0})});
  const status={textContent:''},streams=[],requests=[];
  const dialog=Object.assign(new EventTarget(),{open:false,dataset:{},closing:[],
    querySelector:s=>s==='[role=status]'?status:s==='.tota-board canvas'?canvas:{querySelector:()=>canvas},
    showModal(){this.open=true;},
    // As in a browser, the close event arrives later than close().
    close(){this.open=false;this.closing.push(()=>this.dispatchEvent(new Event('close')));}});
  const saved={};
  const set=(name,value)=>{saved[name]=globalThis[name];globalThis[name]=value;};
  set('ResizeObserver',class{observe(){}disconnect(){}});
  set('requestAnimationFrame',()=>1);set('cancelAnimationFrame',()=>{});
  set('EventSource',class extends EventTarget{constructor(){super();this.live=true;streams.push(this);}close(){this.live=false;}});
  set('fetch',(url,{signal}={})=>new Promise((_,reject)=>{requests.push(signal);signal.addEventListener('abort',()=>reject(signal.reason));}));
  t.after(()=>{for(const [name,value] of Object.entries(saved))globalThis[name]=value;});
  const sent=[],api=async(path,body)=>{
    if(body){sent.push(body);return {ok:true,revision:body.expectedRevision+'+'};}
    return read(path.split('/').at(-1));
  };
  const table=new TotaTable({querySelector:()=>dialog},api,'http://fixture/events',{pieceUrls:{tower:'http://fixture/tower.glb'},heroUrl:'http://fixture/hero.glb'});
  table.spatial={present:async()=>{},unmount(){}};
  return {table,dialog,canvas,status,streams,requests,sent};
}
const at=revision=>operation=>operation==='surface'?{revision,messages:[]}:{revision,data:board(1)};

test('each opening of the Tota table ends with its input, stream and loads',async t=>{
  const f=fixture(t,at('m.1'));
  for(let i=0;i<3;i++){
    f.table.open();await settle();
    assert.equal(f.canvas.count(),5);assert.equal(f.streams.filter(s=>s.live).length,1);
    f.dialog.close();
    // Reopened before the queued close event.
    f.table.open();await settle();for(const close of f.dialog.closing.splice(0))close();
    assert.equal(f.canvas.count(),5);assert.equal(f.streams.filter(s=>s.live).length,1);
    assert.ok(f.table.board,'the queued close does not end the new opening');
    f.table.close();for(const close of f.dialog.closing.splice(0))close();
    assert.equal(f.canvas.count(),0);assert.equal(f.streams.filter(s=>s.live).length,0);
    assert.ok(f.requests.every(signal=>signal.aborted));
  }
  assert.equal(f.requests.length,12);
});

test('the board and the controls always describe the same turn',async t=>{
  for(const [ahead,behind] of [['surface','resource'],['resource','surface']]){
    let reads=0,now={[ahead]:'m.2',[behind]:'m.1'};
    const f=fixture(t,operation=>{reads++;return at(now[operation])(operation);});
    f.table.open();await settle();
    assert.equal(reads,4,'one retry, never a loop');
    assert.equal(f.dialog.dataset.revision,undefined);
    await f.table.act({surfaceId:'tota',name:'tota.turn',context:{args:{action:'wait'}}});
    assert.equal(f.sent.length,0,'no move from a mixed view');
    now={surface:'m.2',resource:'m.2'};
    f.streams[0].dispatchEvent(new Event('revision'));await settle();
    assert.equal(f.dialog.dataset.revision,'m.2');assert.equal(f.status.textContent,'');
    await f.table.act({surfaceId:'tota',name:'tota.turn',context:{args:{action:'wait'}}});
    assert.equal(f.sent[0].expectedRevision,'m.2');
    f.table.close();
  }
});

test('a move confirmed before the subscription is read when it connects',async t=>{
  let revision='m.1';
  const f=fixture(t,operation=>at(revision)(operation));
  f.table.open();revision='m.2';
  f.streams[0].dispatchEvent(new Event('open'));await settle();
  assert.equal(f.dialog.dataset.revision,'m.2');
  f.table.close();
});

test('a running match renews what the controls say without replacing them',async t=>{
  let n=1,label='Pausar';const calls=[];
  const f=fixture(t,operation=>operation==='surface'?{revision:'m.'+n,messages:[{version:'1.0',createSurface:{surfaceId:'tota',
    components:[{id:'play',component:'HudButton',label}],dataModel:{summary:'t='+n}}}]}:{revision:'m.'+n,data:board(n)});
  f.table.spatial={present:async messages=>{calls.push(messages.map(m=>Object.keys(m)[1]).join('+'));},unmount(){calls.push('unmount');}};
  f.table.open();await settle();
  calls.length=0;n=2;f.streams[0].dispatchEvent(new Event('revision'));await settle();
  assert.deepEqual(calls,['createSurface+updateDataModel']);assert.equal(f.dialog.dataset.revision,'m.2');
  calls.length=0;n=3;label='Seguir';f.streams[0].dispatchEvent(new Event('revision'));await settle();
  assert.deepEqual(calls,['unmount','createSurface']);
  f.table.close();
});

// The surface of a bot match: clock buttons, and a turn button offered only in pause.
const botSurface=(revision,{playing=true,speed=1}={})=>{
  const button=(id,label,name,args,disabled=false)=>({id,component:'HudButton',label,disabled,action:{event:{name,context:{args}}}});
  return {revision,messages:[{version:'1.0',createSurface:{surfaceId:'tota',dataModel:{revision},components:[
    button('play',playing?'Pausar':'Seguir','tota.play',{playing:!playing}),button('speed','Velocidad ×'+speed,'tota.play',{speed:speed*2}),
    button('advance','Avanzar 10','tota.advance',{ticks:10},playing),button('newSimple','vs simple','tota.new',{opponent:'simple'})]}}]};
};
const press=(name,args)=>({surfaceId:'tota',name,context:{args}});
const gate=()=>{let open;const wait=new Promise(r=>{open=r;});return {wait,open};};

test('a held press never lands on another match or on another exact turn',async t=>{
  let now={revision:'a.1',match:'a',playing:true};const calls=[];
  const f=fixture(t,op=>op==='surface'?botSurface(now.revision,now):{revision:now.revision,data:{...board(1),matchId:now.match}});
  f.table.spatial={present:async()=>{calls.push('present');},unmount(){calls.push('unmount');}};
  const beat=async next=>{now={...now,...next};calls.length=0;f.streams[0].dispatchEvent(new Event('revision'));await settle();return calls.join();};
  f.table.open();await settle();
  assert.equal(await beat({revision:'a.2'}),'present','a beat of a running match keeps the controls');
  assert.equal(await beat({revision:'b.1',match:'b'}),'unmount,present','another match replaces them, though they look the same');
  assert.equal(await beat({revision:'b.2',playing:false}),'unmount,present');
  assert.equal(await beat({revision:'b.3'}),'unmount,present','a paused match offers an exact turn');
  f.table.close();
});

test('every Pausar goes out, whatever answer or read is pending',async t=>{
  let now={revision:'m.2',playing:true},split=false;const answers=[],sent=[];
  const f=fixture(t,op=>op==='surface'?botSurface(split?'m.99':now.revision,now):{revision:now.revision,data:board(1)});
  const read=f.table.api,event=async next=>{now={...now,...next};f.streams[0].dispatchEvent(new Event('revision'));await settle();};
  f.table.api=async(path,body)=>{if(!body)return read(path);sent.push(body);const g=gate();answers.push(g);await g.wait;return {ok:true,revision:'m.9'};};
  f.table.open();await settle();
  void f.table.act(press('tota.play',{speed:2}));void f.table.act(press('tota.play',{playing:false}));
  assert.deepEqual(sent.map(x=>x.args),[{speed:2},{playing:false}]);
  // Paused and resumed by somebody else before the first answer arrives.
  await event({revision:'m.3',playing:false});await event({revision:'m.5',playing:true});
  void f.table.act(press('tota.play',{playing:false}));
  assert.deepEqual(sent.map(x=>x.expectedRevision),['m.2','m.2','m.5']);
  for(const g of answers)g.open();await settle();
  assert.equal(sent.length,3,'answers send nothing again');
  split=true;await event({});
  assert.equal(f.status.textContent,'La partida está cambiando…');
  void f.table.act(press('tota.advance',{ticks:10}));assert.equal(sent.length,3,'an exact turn waits for a matching view');
  void f.table.act(press('tota.play',{playing:false}));assert.equal(sent.length,4);
  f.table.close();
});

test('after a clock answer an exact turn waits for the new revision',async t=>{
  let revision='m.6',hold=null;const sent=[];
  const f=fixture(t,async op=>{const at=revision;await hold?.wait;return op==='surface'?botSurface(at,{playing:false}):{revision:at,data:board(1)};});
  const read=f.table.api;
  f.table.api=async(path,body)=>{if(!body)return read(path);sent.push(body);return {ok:true,revision:'m.7'};};
  f.table.open();await settle();
  hold=gate();f.streams[0].dispatchEvent(new Event('revision'));await settle(); // a read of .6 is already underway
  revision='m.7';void f.table.act(press('tota.play',{speed:2}));await settle();
  assert.equal(f.status.textContent,'Actualizando la mesa…');
  void f.table.act(press('tota.advance',{ticks:10}));assert.equal(sent.length,1,'the turn on screen is the old one');
  hold.open();await settle();assert.equal(f.status.textContent,'');
  void f.table.act(press('tota.advance',{ticks:10}));assert.equal(sent[1].expectedRevision,'m.7');
  f.table.close();
});

test('when half a read fails the other half stops',async t=>{
  let live=0;const f=fixture(t,()=>{});
  f.table.api=(path,body,{signal})=>path.endsWith('surface')?Promise.reject(Error('503')):new Promise((_,no)=>{live++;signal.addEventListener('abort',()=>{live--;no(signal.reason);});});
  f.table.open();await settle();
  for(let i=0;i<5;i++){f.streams[0].dispatchEvent(new Event('revision'));await settle();}
  assert.equal(live,0);assert.equal(f.status.textContent,'La mesa de Tota no está disponible.');
  f.table.close();
});

test('a turn waits for a view read after the previous answer',async t=>{
  let revision='m.1';const answer=gate(),slow=gate();let hold=false;
  const f=fixture(t,async op=>{const at=revision;if(hold)await slow.wait;return op==='surface'?{revision:at,messages:[]}:{revision:at,data:board(1)};});
  const read=f.table.api,sent=[];
  f.table.api=async(path,body)=>{if(!body)return read(path);sent.push(body);await answer.wait;return {ok:true,revision:'m.2'};};
  f.table.open();await settle();
  void f.table.act(press('tota.turn',{action:'wait'}));
  hold=true;f.streams[0].dispatchEvent(new Event('revision'));await settle();
  answer.open();revision='m.2';await settle();
  await f.table.act(press('tota.turn',{action:'wait'}));assert.equal(sent.length,1,'the old turn is still on screen');
  slow.open();await settle();
  void f.table.act(press('tota.turn',{action:'wait'}));assert.equal(sent[1].expectedRevision,'m.2');
  f.table.close();
});

test('reads slower than the match still show it, one at a time, and stop on close',async t=>{
  let n=1,active=0,most=0,reads=0;
  const f=fixture(t,async op=>{reads++;active++;most=Math.max(most,active);const at=n;await new Promise(r=>setTimeout(r,30));active--;
    return op==='surface'?botSurface('m.'+at):{revision:'m.'+at,data:board(at)};});
  f.table.open();
  const beats=setInterval(()=>{n++;f.streams[0].dispatchEvent(new Event('revision'));},8);
  await new Promise(r=>setTimeout(r,200));
  assert.ok(f.table.snapshot&&Number(f.dialog.dataset.t)>1,'controls and board arrived under constant revisions');
  assert.equal(most,2,'one pair at a time');
  clearInterval(beats);await new Promise(r=>setTimeout(r,100));
  assert.equal(f.dialog.dataset.revision,'m.'+n,'it ends on the last revision');
  f.table.close();const after=reads;await settle();assert.equal(reads,after);assert.equal(f.table.snapshot,undefined);
});

test('controls that cannot be shown leave neither a new board nor old controls',async t=>{
  let n=1,fail=false;
  const f=fixture(t,op=>op==='surface'?botSurface('m.'+n):{revision:'m.'+n,data:board(n)});
  f.table.spatial={present:async()=>{if(fail)throw Error('catalog');},unmount(){}};
  f.table.open();await settle();n=2;fail=true;f.streams[0].dispatchEvent(new Event('revision'));await settle();
  assert.equal(f.dialog.dataset.t,'1');assert.equal(f.table.snapshot,undefined);assert.equal(f.status.textContent,'La mesa de Tota no está disponible.');
  n=3;fail=false;f.streams[0].dispatchEvent(new Event('revision'));await settle();
  assert.equal(f.dialog.dataset.t,'3');assert.equal(f.status.textContent,'');
  f.table.close();
});
