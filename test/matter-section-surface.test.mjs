import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,BufferGeometry,Color,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,Plane,Raycaster,Vector3} from 'three';
import {closedMatterPart} from '../src/matter-contact.mjs';
import {matterSectionGeometry,MatterSectionSurface} from '../src/matter-section-surface.mjs';

function solid(shells,{closed=true}={}){
  const positions=[],indices=[];
  for(const {size,shift=0,inside=false} of shells){
    const box=new BoxGeometry(...size).translate(shift,0,0);
    const offset=positions.length/3;
    positions.push(...box.getAttribute('position').array);
    const ids=box.index.array;
    for(let i=0;i<ids.length;i+=3)indices.push(offset+ids[i],offset+ids[i+(inside?2:1)],offset+ids[i+(inside?1:2)]);
    box.dispose();
  }
  const geometry=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(positions,3)).setIndex(indices);
  geometry.computeBoundingBox();
  const mesh=new Mesh(geometry,new MeshBasicMaterial());
  mesh.userData.matterClosed=closed&&closedMatterPart(geometry.attributes.position.array,geometry.index.array);
  mesh.userData.matterColour=new Color('#86a3a4');
  return mesh;
}

function pick(geometry,x,z){
  const cap=new Mesh(geometry,new MeshBasicMaterial());
  const hits=new Raycaster(new Vector3(x,3,z),new Vector3(0,-1,0)).intersectObject(cap);
  cap.material.dispose();
  return hits[0];
}

test('a closed slice fills its islands and keeps the enclosed cavity open',()=>{
  const mesh=solid([{size:[4,2,4]},{size:[2,1.5,2],inside:true},{size:[1,2,1],shift:5}]);
  assert.equal(mesh.userData.matterClosed,true);
  const cap=matterSectionGeometry(mesh,0);
  assert.ok(cap);
  assert.equal(pick(cap,0,0),undefined);
  assert.equal(pick(cap,1.5,.12).point.y,0);
  assert.equal(pick(cap,5.12,.14).point.y,0);
  assert.equal(pick(cap,3,0),undefined);
  const normals=cap.attributes.normal;
  for(let i=0;i<normals.count;i++)assert.ok(normals.getY(i)===1||normals.getY(i)===0);
  const inverted=matterSectionGeometry(mesh,0,{faceUp:false});
  assert.ok(inverted.attributes.normal.getY(0)<0);
  mesh.geometry.dispose();mesh.material.dispose();cap.dispose();inverted.dispose();
});

test('open, tangent and expired sections do not invent a surface',()=>{
  const mesh=solid([{size:[2,2,2]}]);
  assert.equal(matterSectionGeometry(mesh,1),null);
  assert.equal(matterSectionGeometry(mesh,-1),null);
  assert.equal(matterSectionGeometry(mesh,0,{expired:()=>true}),null);
  mesh.userData.matterClosed=false;
  assert.equal(matterSectionGeometry(mesh,0),null);
  mesh.geometry.dispose();mesh.material.dispose();
});

test('the preview waits for a settled cut and clears when the model or cut changes',t=>{
  t.mock.method(performance,'now',()=>0);
  const preview=new MatterSectionSurface();
  const create=()=>{
    const mesh=solid([{size:[2,2,2]}]),group=new Group();
    group.add(mesh);
    mesh.material.clippingPlanes=[new Plane(new Vector3(0,-1,0),0)];
    return {group,parts:new Map([['box',mesh]]),cutHeight:0,frameRevision:1};
  };
  const first=create(),second=create();
  const graphite=first.parts.get('box').userData.matterColour.set('#282c32');
  const ivory=second.parts.get('box').userData.matterColour.set('#fff5e7');
  preview.update(first,2);
  assert.equal(preview.caps.size,0);
  preview.update(first,100);
  const initial=preview.caps.values().next().value;
  assert.ok(initial?.visible);
  assert.equal(initial.userData.matterSection,true);
  assert.equal(initial.castShadow,false);
  assert.ok(initial.material.color.b>graphite.b);
  assert.ok(Math.abs(initial.material.color.r/initial.material.color.b-graphite.r/graphite.b)<1e-8);
  first.group.position.y=.25;
  preview.update(first,101);
  assert.equal(initial.visible,false);
  preview.update(first,200);
  assert.ok(initial.visible);
  assert.equal(initial.geometry.attributes.position.getY(0),-.25);
  first.mixer={};
  preview.update(first,201);
  assert.equal(initial.visible,false);
  delete first.mixer;
  first.cutHeight=null;
  preview.update(first,202);
  assert.equal(initial.visible,false);
  preview.update(second,220);preview.update(second,315);
  const replacement=preview.caps.values().next().value;
  assert.ok(replacement?.visible&&replacement!==initial);
  assert.ok(replacement.material.color.r<=.92);
  assert.ok(Math.abs(replacement.material.color.g/replacement.material.color.r-ivory.g/ivory.r)<1e-8);
  for(const model of [first,second])model.group.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
});
