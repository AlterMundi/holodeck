import assert from 'node:assert/strict';
import {test} from 'node:test';
import {JSDOM} from 'jsdom';
import {AtelierTable} from '../src/atelier-table.mjs';
import {ContentVisitor} from '../src/content-visitor.mjs';
import {PlayableHUD} from '../src/playable-hud.mjs';
import {WorldIndication} from '../src/world-indication.mjs';

function observe(t,html){
  const {window}=new JSDOM(html);
  const {document}=window;
  const records=new window.MutationObserver(()=>{});
  records.observe(document.body,{subtree:true,attributes:true,childList:true,characterData:true});
  t.after(()=>{records.disconnect();window.close();});
  return {
    document,
    expectStable(update){
      records.takeRecords();
      update();
      assert.deepEqual(records.takeRecords(),[]);
    },
  };
}

test('pointing avoids steady mutations and still hides, blurs and clears a stale selection',t=>{
  const {document,expectStable}=observe(t,`
    <section id="pointing"><p id="point-label"></p><button id="point-send"></button>
    <button id="point-clear"></button><button id="point-edit"></button><button id="point-visit"></button></section>
    <section id="conversation-panel" hidden></section><section id="creator" hidden></section>`);
  const record={run:'one',target:'exhibit',revision:1};
  const state={run:'one',actorRef:'actor',focus:[],nodes:{exhibit:{title:'Exhibit',revision:1}}};
  const hud=new WorldIndication({document,getState:()=>state,visit:()=>{}});
  hud.selected=record;
  let current=true;
  hud.current=()=>current;
  hud.update();
  assert.equal(hud.panel.hidden,false);
  assert.equal(hud.send.hidden,false);
  assert.match(document.querySelector('#point-label').textContent,/Exhibit/);
  expectStable(()=>hud.update());

  hud.send.focus();
  state.focus=[{actor:'actor',target:'exhibit',revision:1,status:'current'}];
  hud.update();
  assert.equal(hud.send.hidden,true);
  assert.notEqual(document.activeElement,hud.send);
  assert.equal(hud.cancel.textContent,'Dejar de señalar');
  expectStable(()=>hud.update());

  state.focus=[];
  current=false;
  hud.update();
  assert.match(document.querySelector('#point-label').textContent,/objeto cambió/);
  expectStable(()=>hud.update());

  hud.cancel.focus();
  document.querySelector('#conversation-panel').hidden=false;
  state.run='two';
  hud.update();
  assert.equal(hud.panel.hidden,true);
  assert.notEqual(document.activeElement,hud.cancel);
  assert.equal(hud.selected,null);
});

test('visit launcher keeps browse, nearby and resume labels without steady mutations',t=>{
  const {document,expectStable}=observe(t,'<button id="visit-near"></button><div id="content-visit"></div>');
  const entry={id:'exhibit',title:'Exhibit',position:{x:0,y:0,z:0}};
  const button=document.querySelector('#visit-near');
  const visitor=Object.assign(Object.create(ContentVisitor.prototype),{
    scoped:true,button,panel:document.querySelector('#content-visit'),
    entries:[entry],closeButtons:[],frame:null,
  });
  const far={x:9,z:0},near={x:0,z:0};
  visitor.update(far);
  assert.equal(button.textContent,'Exposiciones');
  assert.equal(button.getAttribute('aria-haspopup'),'dialog');
  expectStable(()=>visitor.update(far));

  visitor.update(near);
  assert.equal(button.textContent,'Visitar Exhibit');
  assert.equal(button.hasAttribute('aria-haspopup'),false);
  expectStable(()=>visitor.update(near));

  Object.assign(visitor,{frame:{},entry,canUseFrame:()=>true});
  visitor.update(far);
  assert.equal(button.textContent,'Volver al contenido');
  expectStable(()=>visitor.update(far));

  Object.assign(visitor,{frame:null,entries:[]});
  visitor.update(far);
  assert.equal(button.hidden,true);
  expectStable(()=>visitor.update(far));
});

test('play and Atelier fallback controls only write when visibility or text changes',t=>{
  const {document,expectStable}=observe(t,`
    <details id="play-near"><span id="play-title"></span><span id="play-progress"></span>
    <span id="play-instruction"></span><button id="play-edit"></button></details>
    <p id="atelier-widget"></p><button id="atelier-table"></button>
    <dialog id="atelier-panel"><button></button><div id="atelier-panel-stage"></div></dialog>`);
  const play=new PlayableHUD(document);
  const atelier=new AtelierTable(document,'https://fixture.test/atelier');
  const near={x:0,z:0},far={x:20,z:0};
  play.sync({game:{id:'game',title:'Play',position:near,play:{},owner:'actor'}},'actor',true);
  const space={id:'atelier',atelierTable:'table',objects:[{id:'table',position:near}]};
  const update=position=>{play.update(position);atelier.update(space,position);};
  update(near);
  assert.equal(document.querySelector('#play-near').hidden,false);
  assert.equal(document.querySelector('#play-edit').hidden,false);
  assert.equal(document.querySelector('#atelier-table').hidden,false);
  expectStable(()=>update(near));
  update(far);
  assert.equal(document.querySelector('#play-near').hidden,true);
  assert.equal(document.querySelector('#atelier-table').hidden,true);
  expectStable(()=>update(far));
});
