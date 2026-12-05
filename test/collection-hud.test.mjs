import assert from 'node:assert/strict';
import {test} from 'node:test';
import {CollectionHud} from '../src/collection-hud.mjs';
import {CollectionWorktable} from '../src/collection-worktable.mjs';
import {MatterWorktableHud} from '../src/matter-worktable-hud.mjs';

test('collection actions follow the displayed edition and room',()=>{
  const panel={toggleAttribute(){},hasAttribute:()=>false};
  const state={room:'matter',entries:[{id:'model',label:'Modelo',canArchive:true}],
    archive:{id:'first',label:'Inicial',page:'1 / 2',canStep:true,canRestore:true}};
  const actions=[];
  const owner={panel,hudCollection:()=>state,archiveShelfEdition:id=>actions.push(['rearchive',id]),
    placeShelfEdition:id=>actions.push(['place',id]),shelfViewerPath:id=>'/view/'+id,
    archive:{panel,step:()=>{
      actions.push(['step',state.archive.id]);
      state.archive={...state.archive,id:'second',label:'Revisión',page:'2 / 2'};
    },returnToShelf:()=>actions.push(['restore',state.archive.id])}};
  const hud=new CollectionHud({owner,focusControl(){},currentFocus(){},openViewer:path=>actions.push(['view',path]),
    send:type=>{if(type==='createSurface')hud.group={};}});
  const act=(name,context)=>hud.activate({name,context});
  hud.update(true);
  const shelf={scope:hud.scope,mode:'shelf',edition:'model'};
  act('place',{...shelf,edition:'other'});
  act('viewShelf',shelf);
  act('rearchive',shelf);
  state.entries[0].canArchive=false;
  act('rearchive',shelf);
  act('showArchive',shelf);
  const archive={scope:hud.scope,mode:'archive',edition:'first'};
  act('next',archive);
  act('restore',archive);
  const current={scope:hud.scope,mode:'archive',edition:'second'};
  state.room='elsewhere';
  act('restore',current);
  state.room='matter';
  act('restore',current);
  hud.update(false);
  act('restore',current);
  assert.deepEqual(actions,[['view','/view/model'],['rearchive','model'],['step','first'],['restore','second']]);
});

test('an active worktable keeps its view during a catalog retry and accepts only exit',()=>{
  const table=Object.assign(Object.create(CollectionWorktable.prototype),{
    editions:[],discuss:{},panel:{hasAttribute:()=>true},
    publishSelection:()=>assert.fail('A recovering table must not write'),
  });
  const modes=[];
  const hud=Object.assign(Object.create(MatterWorktableHud.prototype),{
    table,mode:'work',scope:3,appearance:'::',
    document:{body:{dataset:{},toggleAttribute(){}}},
    settings:{sync(){}},syncToolbelt(){},sync(){},
    leave(){modes.push('leave');this.mode=null;},setMode(mode){modes.push(mode);this.mode=mode;},
  });
  const anchor={x:0,z:0},near={x:0.5,z:0};
  const act=name=>hud.handleAction({name,context:{scope:3,revision:2}});
  table.update(near,anchor,false,true);
  assert.equal(table.available,false);
  assert.equal(table.recovering,true);
  hud.update(false,true);
  assert.equal(hud.active,true);
  act('clear');
  act('close');
  assert.deepEqual(modes,['leave']);
  hud.update(false,true);
  assert.equal(hud.nearbyTableAvailable,false);
  hud.mode='work';
  table.update({x:3,z:0},anchor,false,true);
  hud.update(false,true);
  assert.equal(hud.active,false);
  hud.mode='work';
  table.update(near,anchor,false,false);
  hud.update(false,true);
  assert.equal(hud.active,false);
});

test('catalog recovery restores only the previously selected exact local edition',()=>{
  const original={resource:'alpha',version:'original',gallerySha256:'review',title:'Alfa'};
  const published={resource:'beta',version:'published',gallerySha256:'other',title:'Beta'};
  const select={ownerDocument:{createElement:()=>({})},replaceChildren(){}};
  const table=Object.assign(Object.create(CollectionWorktable.prototype),{
    project:select,editions:[],share:{},clearTable:{},follow:{},
    choose(selection){this.selection=selection;},
    closeModel(){this.selection='';},
    load(){},
  });
  const shared={resource:published.resource,revision:1,canShare:true};
  const sync=(editions,retrying=false)=>table.sync([{editions}],shared,retrying);
  sync([original,published]);
  table.chooseLocal(original.resource);
  sync([],true);
  assert.equal(table.selection,'');
  assert.equal(table.share.hidden,true);
  sync([original,published]);
  assert.equal(table.selection,original.resource);
  assert.equal(table.local,true);
  assert.equal(table.share.hidden,false);
  sync([],true);
  sync([{...original,version:'replacement'},published]);
  assert.equal(table.selection,published.resource);
  assert.equal(table.local,false);
  assert.equal(table.share.hidden,true);
});
