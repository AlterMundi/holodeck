import assert from 'node:assert/strict';
import test from 'node:test';
import {JSDOM} from 'jsdom';
import {Group} from 'three';
import {bindMatterReturnFinish} from '../src/matter-return-finish.mjs';

test('Matter return dressing keeps the existing marker and title and restores their native finish',()=>{
  const {window}=new JSDOM('<m-group id="house-exit" x="-3" z="-5.86">'+
    '<m-cube collide="false"></m-cube><m-cube collide="false"></m-cube>'+
    '<m-label y="3.51" content="Residencia"></m-label></m-group>');
  try{
    const exit=window.document.getElementById('house-exit');
    const marker=new Group();
    const cubes=[...exit.querySelectorAll('m-cube')].map(node=>{
      const group=new Group();
      node.getContainer=()=>group;
      return group;
    });
    const plaque=exit.querySelector('m-label');
    exit.getContainer=()=>marker;
    const release=bindMatterReturnFinish(exit);
    assert.ok(release);
    assert.deepEqual(cubes.map(cube=>cube.visible),[false,false]);
    assert.equal(plaque.getAttribute('content'),'Residencia');
    assert.equal(plaque.getAttribute('y'),'2.50');
    assert.equal(exit.getAttribute('z'),'-5.86');
    const finish=marker.children[0];
    assert.equal(finish.children.length,4);
    let releases=0;
    for(const mesh of finish.children){
      const hits=[];
      mesh.raycast({},hits);
      assert.deepEqual(hits,[]);
      mesh.geometry.addEventListener('dispose',()=>releases++);
      mesh.material.addEventListener('dispose',()=>releases++);
    }
    release();
    assert.equal(marker.children.length,0);
    assert.deepEqual(cubes.map(cube=>cube.visible),[true,true]);
    assert.equal(plaque.getAttribute('y'),'3.51');
    assert.equal(plaque.hasAttribute('z'),false);
    assert.equal(releases,8);
  }finally{
    window.close();
  }
});
