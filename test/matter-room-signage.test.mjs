import assert from 'node:assert/strict';
import test from 'node:test';
import {JSDOM} from 'jsdom';
import {Group} from 'three';
import {mountMatterRoomSignage} from '../src/matter-room-signage.mjs';

test('Matter mounts passive bench lettering and only replaces the obsolete Residence heading',()=>{
  const {window}=new JSDOM('<m-group id="room"><m-group id="house-exit"><m-label content="Residencia"></m-label></m-group></m-group>');
  try{
    const room=window.document.getElementById('room');
    const exit=room.querySelector('#house-exit');
    const model=new Group();
    const heading=new Group();
    heading.userData.name='Return heading';
    model.add(heading);
    const release=mountMatterRoomSignage(room,model,true);
    const plate=room.querySelector('[data-matter-bench-sign]');
    assert.equal(plate.querySelector('m-label').getAttribute('content'),'Mesa de trabajo');
    assert.equal(plate.querySelectorAll(':scope > [collide="false"]').length,4);
    assert.equal(plate.hasAttribute('data-collection-plate'),false);
    const center=Number(plate.getAttribute('y'));
    const [riser,backplate]=plate.querySelectorAll('m-cube');
    const bounds=node=>{
      const middle=center+Number(node.getAttribute('y'));
      const halfHeight=Number(node.getAttribute('height'))/2;
      return [middle-halfHeight,middle+halfHeight];
    };
    assert.ok(bounds(riser)[0]<2.55&&bounds(riser)[1]>=bounds(backplate)[0]);
    assert.ok(bounds(backplate)[0]>2.55);
    assert.equal(heading.visible,false);
    assert.equal(exit.querySelector('m-label').getAttribute('content'),'Residencia');
    release();
    assert.equal(heading.visible,true);
    assert.equal(room.querySelector('[data-matter-bench-sign]'),null);
    const releaseOtherExit=mountMatterRoomSignage(room,model,false);
    assert.equal(heading.visible,true);
    releaseOtherExit();
  }finally{
    window.close();
  }
});
