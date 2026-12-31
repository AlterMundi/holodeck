import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Room} from '../src/room.mjs';
import {worldDocument} from '../src/world.mjs';
import {TOTA_STREET_TABLE,TOTA_TABLE_ORIGIN,totaTableCover} from '../src/tota-street.mjs';
import {TOROIDAL_HOUSE_PLOTS,TOROIDAL_PARCEL_Y,TOROIDAL_TERRAIN,terrainCoordinates,terrainElevation,terrainPosition,terrainTrail} from '../src/toroidal-terrain.mjs';

const at=(x,z)=>terrainCoordinates([x+TOROIDAL_TERRAIN.majorRadius,TOROIDAL_PARCEL_Y,z]);

test('the Tota table stands on level ground in the street between West 1 and East 1',()=>{
  const {x,z,base}=TOTA_STREET_TABLE;
  for(const [dx,dz] of [[0,0],[base,0],[-base,0],[0,base],[0,-base]]){
    const {u,v}=at(x+dx,z+dz),ground=terrainPosition(u,v,terrainElevation(u,v));
    assert.ok(Math.abs(ground[1]-TOROIDAL_PARCEL_Y)<.03,'the ground is level under the base: '+(ground[1]-TOROIDAL_PARCEL_Y));
    assert.equal(terrainTrail(u,v),0,'the trail stays clear');
  }
  for(const plot of TOROIDAL_HOUSE_PLOTS)
    assert.ok(Math.abs(x-plot.x)>plot.width/2+base||Math.abs(z-plot.z)>plot.depth/2+base,'outside '+plot.id);
  const [west,east]=['parcel-west-1','parcel-east-1'].map(id=>TOROIDAL_HOUSE_PLOTS.find(plot=>plot.id===id));
  assert.ok(west.x<x&&x<east.x&&west.z<z&&z<east.z);
});

test('only a selected Tota installation adds the table, with Tota-owned art and one collider',()=>{
  const options={toroidalHouse:'none',basePath:'/holodeck/'};
  assert.doesNotMatch(worldDocument(new Room(),options),/tota/);
  const ring=worldDocument(new Room(),{...options,totaTable:true});
  assert.match(ring,/id="tota-table" x="-12" z="-14"/);
  assert.equal(ring.match(/src="\/holodeck\/api\/space\/tota\/asset\/(?:tower|ancient)\.glb"/g).length,4);
  assert.equal(ring.match(/collide="true"/g).length,1);
  assert.match(worldDocument(new Room(),{...options,totaTable:true,deferDressing:true}),/data-deferred-src="\/holodeck\/api\/space\/tota\/asset\/tower\.glb"/);
});

test('plants keep off the table base and nowhere else',()=>{
  const cover=totaTableCover(()=>.7),{x,z,base}=TOTA_STREET_TABLE;
  const here=(px,pz,padding)=>{const {u,v}=at(px,pz);return cover(u,v,padding);};
  assert.equal(here(x,z),0);
  assert.equal(here(x+base,z),0);
  assert.equal(here(x+base+1,z),.7);
  assert.equal(here(x+base+1,z,1),0);
  assert.equal(cover(.5,.75),.7);
  assert.ok(Math.abs(TOTA_TABLE_ORIGIN.x-(x+TOROIDAL_TERRAIN.majorRadius))<1e-9);
});
