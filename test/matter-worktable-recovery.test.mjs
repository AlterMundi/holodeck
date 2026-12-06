import assert from 'node:assert/strict';
import {test} from 'node:test';
import {JSDOM} from 'jsdom';
import {MatterWorktableHud} from '../src/matter-worktable-hud.mjs';

function fixture(t){
  const {window}=new JSDOM(`
    <div id="a11y"><div role="group" aria-label="Mesa de trabajo"><button id="spatial-cut">Corte</button></div></div>
    <section id="table" hidden><button data-close-worktable>Salir</button><input data-section type="range"></section>
    <dialog><button>Otro control</button></dialog>
  `);
  const {document}=window;
  t.after(()=>window.close());
  const panel=document.getElementById('table'),a11y=document.getElementById('a11y');
  const native=panel.querySelector('[data-section]'),spatial=document.getElementById('spatial-cut');
  native.getClientRects=()=>[{}];
  const table={panel,presentFallback:visible=>{panel.hidden=!visible;}};
  const layer={canRender:true};
  const hud=Object.assign(Object.create(MatterWorktableHud.prototype),{
    document,a11y,collectionTable:table,table,layer,mode:'work',windows:{},
    passage:{active:false},tableFallbackClose:panel.querySelector('button'),
    hud:{
      currentFocus:()=>({surfaceId:'matter-worktable',instanceId:'section'}),
      ownsAccessibleInput:target=>a11y.contains(target),
      dismissChoice(){},
      focusAccessibleControl:()=>{spatial.focus();return true;},
    },
  });
  return {hud,document,layer,panel,native,spatial,dialog:document.querySelector('dialog')};
}

test('worktable keeps its control focus between a lost paint and the native fallback',t=>{
  const {hud,document,layer,panel,native,spatial}=fixture(t);
  hud.presentWorktable(true);
  spatial.focus();
  hud.presentWorktable(false);
  assert.equal(panel.hidden,true);
  spatial.blur();
  layer.canRender=false;
  hud.presentWorktable(false,true);
  assert.equal(panel.hidden,false);
  assert.equal(document.activeElement,native);
  layer.canRender=true;
  hud.presentWorktable(false);
  assert.equal(panel.hidden,false);
  hud.presentWorktable(true);
  assert.equal(panel.hidden,true);
  assert.equal(document.activeElement,spatial);
});

test('a dialog can take focus from the fallback without losing focus when the table draws',t=>{
  const {hud,document,layer,panel,native,spatial,dialog}=fixture(t);
  hud.presentWorktable(true);
  spatial.focus();
  layer.canRender=false;
  hud.presentWorktable(false);
  assert.equal(document.activeElement,native);
  dialog.open=true;
  const other=dialog.querySelector('button');
  other.focus();
  hud.presentWorktable(false);
  assert.equal(panel.hidden,true);
  layer.canRender=true;
  hud.presentWorktable(true);
  assert.equal(document.activeElement,other);
});
