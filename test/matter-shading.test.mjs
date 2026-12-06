import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BufferAttribute,BufferGeometry,FrontSide,Ray,Vector3} from 'three';
import {MeshBVH} from 'three-mesh-bvh/src/index.js';
import {closedMatterPart,indexMatterPart} from '../src/matter-contact.mjs';
import {creaseMatterNormals} from '../src/matter-shading.mjs';

function assertSameFaces(original,result){
  assert.equal(result.indices.length,original.indices.length);
  for(let i=0;i<result.indices.length;i++){
    const before=3*original.indices[i],after=3*result.indices[i];
    assert.deepEqual(result.positions.subarray(after,after+3),original.positions.subarray(before,before+3));
  }
}

test('manifold neighbors smooth below the crease and split above it',()=>{
  for(const degrees of [30,40]){
    const angle=degrees*Math.PI/180;
    const positions=new Float32Array([0,0,0,1,0,0,0,1,0,0,-Math.cos(angle),Math.sin(angle)]);
    const indices=new Uint32Array([0,1,2,1,0,3]);
    const result=creaseMatterNormals(positions,indices);
    assertSameFaces({positions,indices},result);
    assert.equal(result.indices[0]===result.indices[4],degrees===30);
    assert.equal(result.indices[1]===result.indices[3],degrees===30);
    const normal=new Vector3().fromArray(result.normals,3*result.indices[0]);
    assert.ok(Math.abs(normal.y-(degrees===30?Math.sin(angle/2):0))<1e-6);
  }
});

test('a capped cylinder retains smooth sides, a crisp rim and original contact faces',()=>{
  const sides=24,points=[],faces=[];
  for(const y of [-1,1]){
    for(let i=0;i<sides;i++){
      const theta=i*2*Math.PI/sides;
      points.push(Math.cos(theta),y,Math.sin(theta));
    }
  }
  points.push(0,-1,0,0,1,0);
  for(let i=0;i<sides;i++){
    const j=(i+1)%sides;
    faces.push(i,i+sides,j,i+sides,j+sides,j);
    faces.push(sides*2,i,j,sides*2+1,j+sides,i+sides);
  }
  const original={positions:new Float32Array(points),indices:new Uint32Array(faces)};
  const result=creaseMatterNormals(original.positions,original.indices);
  assertSameFaces(original,result);
  assert.equal(result.positions.length/3,4*sides+2);
  assert.equal(closedMatterPart(original.positions,original.indices),true);
  assert.equal(closedMatterPart(result.positions,result.indices),true);
  const normal=new Vector3().fromArray(result.normals,result.indices[0]*3);
  assert.ok(normal.distanceTo(new Vector3(1,0,0))<1e-6);
  assert.deepEqual(Array.from(result.normals.slice(result.indices[10]*3,result.indices[10]*3+3)),[0,1,0]);
  const geometry=({positions,indices})=>new BufferGeometry()
    .setAttribute('position',new BufferAttribute(positions,3)).setIndex(new BufferAttribute(indices,1));
  const source=geometry(original),display=geometry(result);
  const canonical=indexMatterPart(source);
  const serialized=MeshBVH.serialize(canonical);
  const mesh=indexMatterPart(display,serialized);
  for(const ray of [
    new Ray(new Vector3(2,.28,.19),new Vector3(-1,0,0)),
    new Ray(new Vector3(.16,3,.28),new Vector3(0,-1,0)),
  ]){
    const first=canonical.raycastFirst(ray,FrontSide),second=mesh.raycastFirst(ray,FrontSide);
    assert.equal(first.faceIndex,second.faceIndex);
    assert.equal(first.distance,second.distance);
  }
  source.dispose();display.dispose();
});

test('coincident edges with separate source vertices retain the authored seam',()=>{
  const positions=new Float32Array([0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,0,-1,.2]);
  const indices=new Uint32Array([0,1,2,3,4,5]);
  const result=creaseMatterNormals(positions,indices);
  assertSameFaces({positions,indices},result);
  assert.equal(result.indices,indices);
  assert.equal(result.positions,positions);
  assert.deepEqual(Array.from(result.normals.subarray(0,3)),[0,0,1]);
  assert.ok(result.normals[4*3+1]>.1);
});
