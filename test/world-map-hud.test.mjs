import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,Texture} from 'three';
import {JSDOM} from 'jsdom';
import {WorldMapHud,terrainPeekId} from '../src/world-map-hud.mjs';

function fixture(panel={open:true,hidden:false,dataset:{},ownerDocument:{},hasAttribute:()=>false}){
  const state={scope:'west',busy:false,canExit:true,map:{
    destinations:[{id:'0',title:'Taller'},{id:'1',title:'Vestíbulo'}],
  }};
  const effects=[];
  let bearing={id:'0',label:'Taller',heading:0,distance:'3 m'};
  const hud=new WorldMapHud({panel,mapState:()=>state,selectDestination:id=>effects.push(id),
    readBearing:()=>bearing,dismissBearing:id=>{effects.push(id);bearing=null;return true;},
    returnOutside:()=>effects.push('exit'),focusLauncher:()=>effects.push('focus'),
    send:type=>effects.push(type),invalidate(){}});
  hud.group={};hud.mapScope=state.scope;hud.scope=4;
  const action=(name,context={})=>hud.activate({name,context:{scope:4,...context}});
  return {hud,panel,state,effects,action,setBearing:value=>{bearing=value;}};
}

test('terrain map format restores from the same browser storage',()=>{
  const {window}=new JSDOM('<dialog open></dialog>',{url:'https://fixture.test'});
  try{
    const panel=window.document.querySelector('dialog');
    const first=fixture(panel);
    assert.equal(first.hud.circular,false);
    first.hud.raster=true;
    first.action('format');
    assert.equal(panel.dataset.terrainFormat,'circle');

    const reopened=fixture(panel);
    assert.equal(reopened.hud.circular,true);
    reopened.hud.raster=true;
    reopened.action('format');
    assert.equal(fixture(panel).hud.circular,false);
  }finally{window.close();}
});

test('map actions retain the exact drawn destination and reject an old room',()=>{
  const {state,effects,action}=fixture();
  action('navigation',{destination:'0'});
  action('next');
  action('navigation',{destination:'0'});
  action('navigation',{destination:'1'});
  state.scope='east';
  action('exit');
  action('navigation',{destination:'1'});
  assert.deepEqual(effects,['0','1']);
});

test('map only acts while open and a busy return keeps the navigation mounted',()=>{
  const {action,effects,state,hud,panel}=fixture();
  state.busy=true;
  action('exit');
  assert.deepEqual(effects,[]);
  assert.equal(panel.open,true);
  action('close');
  assert.equal(panel.open,false);
  assert.deepEqual(effects,['deleteSurface','focus']);
  assert.equal(hud.scope,5);
  action('exit');
  assert.deepEqual(effects,['deleteSurface','focus']);
});

test('a raster paint is retained while a contextual map is suppressed',()=>{
  const {hud,panel}=fixture();
  hud.texture={needsUpdate:false};
  hud.update(false,true);
  assert.equal(hud.texture.needsUpdate,true);
  assert.equal(hud.group,null);
  assert.equal(panel.open,true);
});


test('the read-only terrain preview has its own surface and releases it when suppressed',()=>{
  const {hud}=fixture();
  const messages=[];
  hud.send=(type,content,id)=>messages.push({type,content,id});
  hud.updatePeek(true);
  hud.updatePeek(true);
  hud.updatePeek(false);
  assert.deepEqual(messages.map(({type,id})=>[type,id]),[
    ['createSurface',terrainPeekId],['updateComponents',terrainPeekId],['deleteSurface',terrainPeekId],
  ]);
  assert.ok(messages[1].content.components.every(component=>!component.action));
  assert.equal(hud.scope,4);
  assert.equal(hud.peekGroup,null);
});

test('rotating an open room map keeps its current destination and action scope',()=>{
  const {hud,panel,action}=fixture();
  const updates=[];
  panel.querySelector=()=>({hidden:true});
  hud.send=(type,content)=>updates.push({type,...content});
  hud.update(true,false,'landscape');
  action('next');
  hud.update(true,false,'landscape');
  hud.update(true,false,'portrait');
  hud.update(true,false,'portrait-short');
  hud.update(true,false);
  assert.equal(hud.scope,4);
  assert.equal(hud.index,1);
  assert.deepEqual(updates.map(({type})=>type),[
    'updateComponents','updateDataModel','updateDataModel','updateComponents','updateComponents','updateComponents',
  ]);
  assert.deepEqual(updates[0].components.find(({id})=>id==='body').children,['map','controls']);
  assert.equal(updates[2].value.destination,'1');
  assert.equal(updates[2].value.heading,'2 de 2');
  const portrait=updates[3].components;
  assert.deepEqual(portrait.find(({id})=>id==='title').label,{'@path':'/heading'});
  assert.equal(portrait.find(({id})=>id==='previous').label,'Destino anterior');
  assert.equal(portrait.find(({id})=>id==='next').icon,'nextFrame');

  assert.equal(updates[3].components[0].children.includes('map'),true);
  assert.ok(updates[4].components[0].width<updates[3].components[0].width);
  for(const update of updates.slice(3))assert.deepEqual(update.components.filter(item=>item.action)
    .map(item=>item.id).sort(),['close','exit','format','navigation','next','previous']);
});

test('map focus is restored after the renderer applies the new layout',()=>{
  const {hud,panel}=fixture();
  panel.querySelector=()=>({hidden:true});
  const restored=[];
  hud.currentFocus=()=> 'navigation';
  hud.restoreFocus=control=>restored.push(control);
  hud.update(true,false,'portrait');
  assert.deepEqual(restored,[]);
  hud.restoreLayoutFocus();
  hud.restoreLayoutFocus();
  assert.deepEqual(restored,['navigation']);
});

test('map renderer loss exposes one browser map and restores the focused destination',t=>{
  const {window}=new JSDOM(`
    <details open data-native-map><summary>Mapa</summary><canvas id="world-minimap" hidden></canvas>
    <div class="room-map-destinations"><button>Taller</button><button>Vestíbulo</button></div></details>
    <button id="conversation">Conversar</button>
  `);
  t.after(()=>window.close());
  const {document}=window;
  const {hud,state,action,effects}=fixture(document.querySelector('details'));
  const buttons=document.querySelectorAll('.room-map-destinations button');
  const projection=hud.group;
  hud.currentFocus=()=> 'navigation';
  hud.restoreFocus=(control,fromBrowser)=>effects.push([control,fromBrowser]);
  hud.presented=true;
  hud.index=1;
  assert.equal(hud.setRendererAvailable(false),true);
  assert.equal(hud.group.visible,false);
  assert.equal(document.querySelector('details').hasAttribute('data-native-map'),false);
  assert.equal(document.activeElement,buttons[1]);
  action('navigation',{destination:'1'});
  assert.deepEqual(effects,[]);
  buttons[0].focus();
  state.map.selected='0';
  hud.update(true,false,'portrait');
  assert.equal(hud.index,0);
  assert.equal(hud.group.visible,false);
  assert.equal(hud.setRendererAvailable(true),true);
  assert.equal(hud.group,projection);
  assert.equal(hud.group.visible,true);
  hud.markPresented(true);
  assert.deepEqual(effects.slice(-1),[['navigation',true]]);
  assert.equal(document.querySelector('details').hasAttribute('data-native-map'),true);
  assert.equal(effects.includes('deleteSurface'),false);
  assert.equal(hud.scope,4);
  const conversation=document.querySelector('#conversation');
  conversation.focus();
  hud.currentFocus=()=>undefined;
  hud.setRendererAvailable(false);
  hud.setRendererAvailable(true);
  hud.markPresented(true);
  assert.equal(document.activeElement,conversation);
});

test('the outdoor raster follows a replaced map leaf without recreating its texture',()=>{
  const {hud}=fixture();
  const surface=new Group();
  const first=new Group();
  first.name='map';
  surface.add(first);
  hud.texture=new Texture();
  const texture=hud.texture;
  let textureDisposals=0;
  texture.addEventListener('dispose',()=>textureDisposals++);

  hud.drawTerrain(surface,'mesh',false,true);
  const raster=hud.mesh;
  const replacement=new Group();
  replacement.name='map';
  replacement.position.set(.3,-.2,0);
  replacement.scale.setScalar(.8);
  first.removeFromParent();
  surface.add(replacement);
  hud.drawTerrain(surface,'mesh',false,true);

  assert.equal(hud.mesh,raster);
  assert.equal(raster.parent,surface);
  assert.equal(raster.material.map,texture);
  assert.equal(raster.position.x,replacement.position.x);
  assert.equal(raster.position.y,replacement.position.y);
  assert.ok(raster.scale.equals(replacement.scale));
  hud.releaseTerrain('mesh');
  assert.equal(textureDisposals,0);
  assert.equal(raster.parent,null);
  hud.dispose();
  assert.equal(textureDisposals,1);
});

test('bearing dismissal is bound to the selection, room and presentation epoch',()=>{
  const {hud,panel,state,effects,setBearing}=fixture();
  panel.open=false;
  hud.bearingGroup={};
  hud.bearingSpace='west';
  const dismiss=(destination='0',epoch=0)=>hud.activateBearing({name:'dismiss',context:{destination,epoch}});
  dismiss('0',1);
  panel.open=true;
  dismiss();
  panel.open=false;
  state.scope='east';
  dismiss();
  state.scope='west';
  setBearing({id:'1',label:'Vestíbulo',heading:0,distance:'4 m'});
  dismiss();
  assert.deepEqual(effects,[]);
  dismiss('1');
  assert.deepEqual(effects,['1','deleteSurface','focus']);
  assert.equal(hud.bearingEpoch,1);
});
