import assert from 'node:assert/strict';
import test from 'node:test';
import {createSelfAvatarFilter} from '../src/self-avatar-filter.mjs';

test('a second connection never renders as a second local body',()=>{
  const profiles=new Map([[1,{userId:'same'}],[2,{userId:'same'}],[3,{userId:'other'}]]);
  const filter=createSelfAvatarFilter(id=>profiles.get(id));
  const state={localCharacterId:1,characters:new Map([[1,{}],[2,{}],[3,{}]]),removedConnectionIds:[4]};
  const initial=filter(state);
  assert.deepEqual([...initial.characters.keys()],[1,3]);
  assert.deepEqual(initial.removedConnectionIds,[4,2]);
  assert.deepEqual(filter(state).removedConnectionIds,[4]);
  assert.deepEqual([...state.characters.keys()],[1,2,3]);

  const switched=filter({...state,localCharacterId:2,removedConnectionIds:[]});
  assert.deepEqual([...switched.characters.keys()],[2,3]);
  assert.deepEqual(switched.removedConnectionIds,[1]);
  assert.equal(filter({...state,localCharacterId:null}).characters,state.characters);
});
