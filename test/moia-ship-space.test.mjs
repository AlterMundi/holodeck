import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMoiaShip} from '../src/moia-ship-space.mjs';

const selection={actorRef:'human:test:1',parcel:'parcel-west-1'};
const base={toroidal:true,route:path=>'/'+path,occupied:()=>false,directory:new URL('file:///nonexistent/moia-trek/')};

test('the ship takes the palace parcel only after the Residencia is retired', async () => {
  await assert.rejects(createMoiaShip({...base,selection}),/Select a free parcel/);
  await assert.rejects(createMoiaShip({...base,selection,palaceRetired:true}),error=>!/Select a free parcel/.test(error.message));
  await assert.rejects(createMoiaShip({...base,selection,palaceRetired:true,occupied:()=>true}),/Select a free parcel/);
});
