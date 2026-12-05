import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {BoxGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial} from 'three';
import {splitShip} from '../src/moia-ship-parts.mjs';
import {SHIP_PARTS,shipPartFor,shipPlacements} from '../src/moia-ship-layout.mjs';
import {MoiaShipView} from '../src/moia-ship-view.mjs';

const kitDir=new URL('../runtime/moia-trek/',import.meta.url);
const handoff=existsSync(new URL('ship.glb',kitDir));

test('every scene is drawn from exactly one derived part',()=>{
  assert.equal(shipPartFor('exterior'),SHIP_PARTS.exterior);
  for(const scene of ['ante','bridge','cabina'])assert.equal(shipPartFor(scene),SHIP_PARTS.interior);
});

test('walkthrough LOD changes keep the same collision registration',()=>{
  const scene=new Group(), model=new Group();
  const added=[], removed=[];
  const view=new MoiaShipView({scene,colliders:{addCollider:mesh=>added.push(mesh),removeCollider:mesh=>removed.push(mesh)}});
  const floor=new Mesh(new BoxGeometry(),new MeshBasicMaterial());
  floor.userData.collider=true;
  const sharedMaterial=new MeshStandardMaterial();
  const hull=new Mesh(floor.geometry,sharedMaterial);
  model.add(floor,hull);
  const levels=[0,1].map(lod=>{
    const node=new Group();
    node.userData={role:'bridge',lod};
    node.add(new Mesh(floor.geometry,sharedMaterial));
    model.add(node);
    return node;
  });
  view.request=(_path,file)=>{
    assert.equal(file,'walkthrough.glb');
    if(!view.parts.has(file))view.parts.set(file,{model});
  };
  const origin={x:0,y:0,z:0}, selection={path:'/preview/',scene:'walkthrough',origin};
  view.update(selection,origin);
  assert.deepEqual(levels.map(node=>node.visible),[true,false]);
  assert.equal(floor.visible,false);
  assert.equal(hull.material,sharedMaterial);
  assert.notEqual(levels[0].children[0].material,sharedMaterial);
  assert.equal(levels[0].children[0].material,levels[1].children[0].material);
  const shader={fragmentShader:'#include <lights_fragment_end>'};
  levels[0].children[0].material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/reflectedLight\.indirectSpecular \*=/);
  view.update(selection,{x:100,y:0,z:0});
  assert.deepEqual(levels.map(node=>node.visible),[false,true]);
  assert.deepEqual(scene.children,[model]);
  assert.deepEqual(added,[floor]);
  assert.deepEqual(removed,[]);
  view.dispose();
  assert.deepEqual(removed,[floor]);
  assert.deepEqual(scene.children,[]);
  assert.equal(levels[0].children[0].material,sharedMaterial);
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
