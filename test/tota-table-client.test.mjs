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
