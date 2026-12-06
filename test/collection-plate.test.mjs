import assert from 'node:assert/strict';
import test from 'node:test';
import {JSDOM} from 'jsdom';
import {CollectionShelves} from '../src/collection-shelves.mjs';
import {CollectionArchive} from '../src/collection-archive.mjs';

test('the collection retains the label as the pick target and removes its entire mount',()=>{
  const {window}=new JSDOM('<div id="room"></div>');
  try{
    const root=window.document.getElementById('room');
    const shelves=Object.assign(Object.create(CollectionShelves.prototype),{
      root,items:new Map(),worktable:{partTargets(){}},
    });
    const edition={resource:'a'.repeat(32),version:'b'.repeat(64),title:'Estación de escucha y registro del valle central'};
    const project={id:'estacion',anchor:{x:-5.25,y:1.388,z:-1.36},editions:[edition]};
    shelves.sync([project]);
    const item=shelves.items.get(project.id);
    const target={};
    item.label.getContainer=()=>target;
    shelves.nearby=[item];
    assert.equal(shelves.pickTargets().get(target).edition,edition);
    assert.equal(shelves.pickTargets().size,1);
    assert.equal(item.label.getAttribute('data-collection-project'),project.id);
    assert.equal(item.label.getAttribute('aria-label'),edition.title);
    assert.match(item.label.getAttribute('content'),/…$/);
    assert.equal(item.mount.querySelectorAll('m-cube[collide="false"][cast-shadows="false"]').length,2);
    shelves.sync([{...project}]);
    assert.equal(shelves.items.get(project.id).mount,item.mount);
    shelves.sync([]);
    assert.equal(root.children.length,0);
  }finally{
    window.close();
  }
});

test('changing or clearing the archive edition replaces its plate without leaving decoration',()=>{
  const {window}=new JSDOM('<div id="room"></div>');
  try{
    const root=window.document.getElementById('room');
    const archive=Object.assign(Object.create(CollectionArchive.prototype),{
      root,anchor:{x:3.35,y:1.06,z:-3.68},status:{},removeModel(){},controls(){},
    });
    archive.select({resource:'a'.repeat(32),version:'b'.repeat(64),label:'Muestra sur'});
    assert.equal(archive.plate.querySelector('m-label[data-collection-archive]').getAttribute('content'),'Muestra sur');
    archive.select({resource:'c'.repeat(32),version:'d'.repeat(64),label:'Muestra norte'});
    assert.equal(root.children.length,1);
    assert.equal(archive.plate.querySelector('m-label[data-collection-archive]').getAttribute('content'),'Muestra norte');
    archive.select();
    assert.equal(root.children.length,0);
  }finally{
    window.close();
  }
});
