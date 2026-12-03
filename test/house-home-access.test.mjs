import assert from 'node:assert/strict';
import {test} from 'node:test';
import {HouseHomeAccess} from '../src/house-home-access.mjs';
import {InteriorSpaces} from '../src/interior-spaces.mjs';

const owner='dm:being:v1:'+'A'.repeat(43);
const bound={id:'house-'+'a'.repeat(64),owner,parcel:'parcel-east-1'};
const other={id:'house-'+'b'.repeat(64),owner:'dm:being:v1:'+'B'.repeat(43),parcel:'parcel-east-2'};
const human=id=>({id,ref:id,kind:'human',rights:['observe']});

function fixture({authorized,status=null}){
  let now=0;
  const calls=[];
  const resolveHome=async({owner:selected,actor})=>({owner:selected,homeRef:'home:'+'c'.repeat(32),
    resource:'pair-home',surface:'house-publications',request:async path=>{
      calls.push([actor.id,path]);
      if(status)return new Response(null,{status});
      return new Response(null,{status:authorized.has(actor.id)?200:403});
    }});
  resolveHome.supportsOwner=candidate=>candidate===owner;
  const revoked=[];
  const access=new HouseHomeAccess({resolveHome,houses:()=>[bound,other],clock:()=>now,
    onRevoked:actor=>revoked.push(actor.id)});
  return {access,calls,revoked,advance:ms=>{now+=ms;}};
}

test('a Home-bound house admits only viewers authorized by Home',async()=>{
  const authorized=new Set(['human:reader']);
  const {access,calls,revoked,advance}=fixture({authorized});
  const reader=human('human:reader'),stranger=human('human:stranger');
  assert.equal(access.decision(reader,other),null,'houses Home does not govern keep their own rules');
  assert.equal(access.decision(reader,bound),false,'unchecked viewers are refused');
  await access.refresh({actor:reader,cookie:'__Host-home=reader'});
  await access.refresh({actor:stranger,cookie:'__Host-home=stranger'});
  assert.equal(access.decision(reader,bound),true);
  assert.equal(access.decision(stranger,bound),false);
  assert.deepEqual(calls,[['human:reader','resources/pair-home'],['human:stranger','resources/pair-home']]);
  await access.refresh({actor:reader});
  assert.equal(calls.length,2,'a fresh decision is reused');
  authorized.delete('human:reader');
  advance(20000);
  await access.refresh({actor:reader});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(access.decision(reader,bound),false,'revocation in Home removes entry');
  assert.deepEqual(revoked,['human:reader']);
});

test('an unavailable Home never grants a new entry',async()=>{
  const {access}=fixture({authorized:new Set(),status:503});
  const visitor=human('human:visitor');
  await access.refresh({actor:visitor});
  assert.equal(access.decision(visitor,bound),false);
});

test('room guest lists only narrow what Home authorizes',async()=>{
  const authorized=new Set(['human:reader','human:unlisted']);
  const {access}=fixture({authorized});
  const room=(id,guests,entry,to)=>({id,house:bound.id,title:id,level:0,entry,links:[{kind:'door',to}],guests});
  const spaces=new InteriorSpaces({houses:{directory:()=>[bound,other]},
    definitions:[room('open-room',['*'],true,'listed-room'),
      room('listed-room',['human:reader','human:stranger'],false,'open-room')],
    homeAccess:(actor,house)=>access.decision(actor,house)});
  const reader=human('human:reader'),unlisted=human('human:unlisted'),stranger=human('human:stranger');
  for(const actor of [reader,unlisted,stranger])await access.refresh({actor});
  assert.equal(spaces.allows(reader,'open-room'),true);
  assert.equal(spaces.allows(unlisted,'open-room'),true,'an authorized viewer can enter');
  assert.equal(spaces.allows(reader,'listed-room'),true);
  assert.equal(spaces.allows(unlisted,'listed-room'),false,'the guest list may restrict');
  assert.equal(spaces.allows(stranger,'listed-room'),false,'the guest list cannot widen Home');
  assert.equal(spaces.allows(stranger,'open-room'),false);
  assert.equal(spaces.allows({id:owner,kind:'daimon',rights:['observe']},'listed-room'),true);
});
