import assert from 'node:assert/strict';
import test from 'node:test';
import {TopicExplorer} from '../src/topic-explorer.mjs';
import {TopicHud} from '../src/topic-hud.mjs';

const settle=()=>new Promise(resolve=>setImmediate(resolve));
const room={room:'7'.repeat(64),title:'Topic',general:false,direct_available:true};

test('reopening waits for the uncancellable read and discards its stale response',async()=>{
  const requests=[];
  const explorer=new TopicExplorer({readRooms(query){
    return new Promise(resolve=>requests.push({query,resolve}));
  }});
  explorer.open(true);
  await settle();
  explorer.close();
  explorer.open(true);
  await settle();
  assert.equal(requests.length,1);
  requests[0].resolve({rooms:[{...room,title:'Old selection'}],next:null});
  await settle();
  assert.equal(requests.length,2);
  assert.deepEqual(explorer.rooms,[]);
  requests[1].resolve({rooms:[room],next:null});
  await settle();
  assert.deepEqual(explorer.rooms,[room]);
});

test('fallback retains the room and a late entry receipt cannot close a new explorer',async()=>{
  const reads=[];
  const enters=[];
  let admit;
  const selected=new TopicExplorer({async readRooms(query){
    reads.push(query);
    return {rooms:[room],next:null};
  },enterRoom(id){
    enters.push(id);
    return new Promise(resolve=>{admit=resolve;});
  }});
  const rendered=[];
  const hud=new TopicHud({owner:()=>selected,send(type,body){rendered.push([type,body]);if(type==='createSurface')hud.group={};},
    focus:()=>{}});
  selected.open(true);
  await settle();
  hud.update();
  hud.activate({name:'choice',context:{epoch:selected.epoch-1,id:room.room}});
  assert.equal(reads.length,1);
  hud.activate({name:'choice',context:{epoch:selected.epoch,id:room.room}});
  await settle();
  hud.update();
  hud.present(false);
  assert.equal(selected.native,false);
  assert.equal(selected.selected,room);
  assert.equal(reads.length,2);
  void selected.enter();
  void selected.enter();
  assert.deepEqual(enters,[room.room]);
  selected.close();
  selected.open(false);
  await settle();
  admit();
  await settle();
  assert.equal(selected.opened,true);
  assert.deepEqual(selected.rooms,[room]);
});

test('an unavailable room preserves return navigation and never attempts entry',async()=>{
  const explorer=new TopicExplorer({readRooms:async query=>({rooms:query.room?[]:[room],next:null}),
    enterRoom:()=>assert.fail('Unavailable room was entered')});
  explorer.open(true);
  await settle();
  explorer.select(room.room);
  await settle();
  await explorer.enter();
  assert.equal(explorer.details,true);
  assert.equal(explorer.selected,null);
  assert.equal(explorer.status,'Ese topic ya no está disponible.');
  explorer.back();
  await settle();
  assert.equal(explorer.details,false);
  assert.deepEqual(explorer.rooms,[room]);
});

test('the compact and desktop Topics panels share a single open explorer and selection',async()=>{
  const reads=[];
  const explorer=new TopicExplorer({async readRooms(query){
    reads.push(query);
    return {rooms:[room],next:null};
  }});
  const roots=[],focused=[];
  const hud=new TopicHud({owner:()=>explorer,send(type,body){
    if(type==='createSurface')hud.group={};
    if(type==='updateComponents')roots.push(body.components[0]);
  },focus:id=>focused.push(id)});
  explorer.open(true);
  await settle();
  hud.update(true);
  hud.present(true);
  hud.update(true);
  assert.deepEqual(roots.map(root=>root.width),[.94]);
  assert.equal(focused.at(-1),'choice');

  hud.activate({name:'choice',context:{epoch:explorer.epoch,id:room.room}});
  await settle();
  hud.update(false);
  hud.present(true);
  hud.update(true);
  hud.present(true);
  assert.deepEqual(roots.map(root=>root.width),[.94,2.45,.94]);
  assert.equal(explorer.selected,room);
  assert.equal(explorer.native,true);
  assert.deepEqual(reads,[{after:undefined},{room:room.room}]);
  assert.equal(focused.at(-1),'back');
});
