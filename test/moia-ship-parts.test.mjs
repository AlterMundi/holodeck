import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {Group} from 'three';
import {splitShip} from '../src/moia-ship-parts.mjs';
import {SHIP_PARTS,shipPartFor,shipPlacements} from '../src/moia-ship-layout.mjs';
import {MoiaShipView} from '../src/moia-ship-view.mjs';

const kitDir=new URL('../runtime/moia-trek/',import.meta.url);
const handoff=existsSync(new URL('ship.glb',kitDir));

test('every scene is drawn from exactly one derived part',()=>{
  assert.equal(shipPartFor('exterior'),SHIP_PARTS.exterior);
  for(const scene of ['ante','bridge','cabina'])assert.equal(shipPartFor(scene),SHIP_PARTS.interior);
});

test('Moia requests the hull only near the visitor and still prefetches for direct arrivals',()=>{
  const scene=new Group();
  const view=new MoiaShipView({scene});
  const requests=[];
  view.request=(_path,file)=>requests.push(file);
  const origin={x:100,y:10,z:10};
  const selection={path:'/moia/',scene:'exterior',origin};
  const far={...origin,x:301};

  view.update(selection);
  view.update(selection,far,origin);
  assert.deepEqual(requests,[]);
  assert.equal(scene.children.length,0);

  view.update(selection,undefined,origin);
  assert.deepEqual(requests.splice(0),[SHIP_PARTS.exterior]);
  assert.equal(scene.children.length,0);

  view.update(selection,{...origin,x:300});
  assert.deepEqual(requests.splice(0),[SHIP_PARTS.exterior]);
  assert.equal(scene.children.length,0);

  view.update(selection,{...origin,x:240});
  assert.deepEqual(requests.splice(0),[SHIP_PARTS.exterior]);
  assert.equal(scene.children.length,1);

  view.update(selection,origin);
  assert.deepEqual(requests.splice(0),[SHIP_PARTS.exterior,SHIP_PARTS.interior]);

  view.update(selection,far);
  assert.deepEqual(requests,[]);
  assert.equal(scene.children.length,0);

  view.update({path:selection.path,scene:'ante'},{x:0,y:0,z:0});
  assert.deepEqual(requests.splice(0),[SHIP_PARTS.interior]);

  view.update(selection,origin);
  assert.equal(scene.children.length,1);
  view.update(undefined);
  assert.equal(scene.children.length,0);
});

test('the hull part carries only the exterior and interiors never place it',{skip:!handoff&&'Moia Trek handoff not installed'},async()=>{
  const json=bytes=>JSON.parse(Buffer.from(bytes).subarray(20,20+Buffer.from(bytes).readUInt32LE(12)).toString());
  const source=readFileSync(new URL('ship.glb',kitDir));
  const parts=await splitShip(source);
  const ids=bytes=>new Set(json(bytes).nodes.map(node=>node.extras?.part_id).filter(Boolean));
  assert.deepEqual([...ids(parts[SHIP_PARTS.exterior])],['exterior']);
  assert.ok(!ids(parts[SHIP_PARTS.interior]).has('exterior'));
  assert.ok(parts[SHIP_PARTS.exterior].length<source.length/3);
  const kit=JSON.parse(readFileSync(new URL('kit.json',kitDir)));
  const profile=JSON.parse(readFileSync(new URL('placement.json',kitDir)));
  const inside=ids(parts[SHIP_PARTS.interior]);
  for(const scene of ['ante','bridge','cabina'])
    for(const {asset} of shipPlacements(kit,profile,scene))assert.ok(inside.has(asset),scene+' needs '+asset);
});
