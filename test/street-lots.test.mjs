import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Room} from '../src/room.mjs';
import {selectLotTitles,streetLots} from '../src/street-lots.mjs';
import {worldDocument} from '../src/world.mjs';

test('lot titles are bounded and mark only unoccupied toroidal street lots', () => {
  const titles=selectLotTitles({'parcel-west-2':' Lote de prueba ','parcel-east-3':'Otro lote'});
  assert.deepEqual(streetLots(titles,parcel=>parcel==='parcel-east-3'),[{parcel:'parcel-west-2',title:'Lote de prueba'}]);
  assert.equal(selectLotTitles(undefined).size,0);
  for (const bad of [[],{'parcel-west-1':'x'},{'parcel-nowhere':'x'},{'parcel-west-2':''},{'parcel-west-2':'x'.repeat(61)},{'parcel-west-2':7}])
    assert.throws(()=>selectLotTitles(bad),/Select bounded lot titles/);
  const ring=worldDocument(new Room(),{toroidalHouse:'none',streetLots:streetLots(titles,()=>false)});
  assert.match(ring,/<m-group id="lot-parcel-west-2" x="-105" z="-116\.5\d*">/);
  assert.match(ring,/content="Lote de prueba"/);
  assert.match(ring,/id="lot-parcel-east-3"/);
  assert.doesNotMatch(ring,/collide="true"/);
});
