import assert from 'node:assert/strict';
import test from 'node:test';
import {BoxGeometry, Group, Mesh, MeshLambertMaterial, MeshStandardMaterial, Scene} from 'three';
import {mountShelfPracticals,shadeShelfRepresentative} from '../src/matter-shelf-practicals.mjs';

test('the six shelf fixtures share two non-interactive batches and release both on teardown',()=>{
  const scene=new Scene();
  const remove=mountShelfPracticals(scene);
  const group=scene.children[0];
  assert.equal(group.children.length,2);
  assert.ok(group.children.every(node=>node.isMesh&&!node.castShadow));
  assert.equal(group.children[1].material.depthWrite,false);
  const hits=[];
  group.children[0].raycast({},hits);
  group.children[1].raycast({},hits);
  assert.deepEqual(hits,[]);
  let releases=0;
  for(const mesh of group.children){
    mesh.geometry.addEventListener('dispose',()=>releases++);
    mesh.material.addEventListener('dispose',()=>releases++);
  }
  remove();
  assert.equal(scene.children.length,0);
  assert.equal(releases,4);
});

test('full and simplified representatives receive shelf-local fill with a shared shader key',()=>{
  const standard=new MeshStandardMaterial();
  const low=new MeshLambertMaterial();
  const another=new MeshStandardMaterial();
  const geometry=new BoxGeometry();
  const first=new Group();
  first.add(new Mesh(geometry,standard),new Mesh(geometry,low));
  const second=new Mesh(geometry,another);
  const anchor={x:-5.25,y:.688,z:-1.36};
  shadeShelfRepresentative(first,anchor);
  shadeShelfRepresentative(first,anchor);
  shadeShelfRepresentative(second,{x:-5.25,y:2.088,z:.52});
  const compile=material=>{
    const shader={uniforms:{},fragmentShader:'#include <lights_fragment_end>'};
    material.onBeforeCompile(shader);
    assert.equal(shader.fragmentShader.match(/uniform vec3 matterShelfSource/g).length,1);
    assert.match(shader.fragmentShader,/diffuseColor\.rgb/);
    assert.match(shader.fragmentShader,/reflectedLight\.directDiffuse \+=/);
    return shader.uniforms.matterShelfSource.value.toArray();
  };
  assert.deepEqual(compile(standard),compile(low));
  assert.notDeepEqual(compile(standard),compile(another));
  assert.equal(standard.customProgramCacheKey(),another.customProgramCacheKey());
  assert.equal(standard.emissive.getHex(),0);
  const offShelf=new Mesh(geometry,new MeshStandardMaterial());
  shadeShelfRepresentative(offShelf,{x:3.35,y:1.061,z:-3.68});
  assert.doesNotMatch(offShelf.material.customProgramCacheKey(),/matter-practical/);
});
