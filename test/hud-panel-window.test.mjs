import assert from 'node:assert/strict';
import test from 'node:test';
import {bindHudPanelWindow,conversationTravelLane,conversationTabShortcut,conversationVoiceShortcut} from '../src/hud-panel-window.mjs';

test('touch Conversation only shares travel controls when the viewport has room',()=>{
  const lane=(width,height,options={},previous='')=>conversationTravelLane({
    width,height,visualHeight:height,touch:true,zoom:1,...options,
  },previous);
  assert.equal(lane(430,782),'bottom');
  assert.equal(lane(360,640),'');
  assert.equal(lane(360,645,{},'bottom'),'bottom');
  assert.equal(lane(782,430),'side');
  assert.equal(lane(685,430,{},'side'),'side');
  assert.equal(lane(650,410,{},'side'),'');
  assert.equal(lane(782,330),'');
  assert.equal(lane(430,782,{visualHeight:424},'bottom'),'');
  assert.equal(lane(430,782,{zoom:1.25},'bottom'),'');
  assert.equal(lane(1060,700,{touch:false}),'');
});

test('a moved panel follows changed host insets without losing its preferred placement',()=>{
  const window=Object.assign(new EventTarget(),{
    innerWidth:800,innerHeight:600,navigator:{maxTouchPoints:0},
    matchMedia:()=>Object.assign(new EventTarget(),{matches:false}),
  });
  const panel={ownerDocument:{defaultView:window},style:{},hidden:false,classList:{contains:()=>true},
    getBoundingClientRect:()=>({left:20,top:35,width:300,height:280})};
  const move=new EventTarget();
  let insets={};
  const fit=bindHudPanelWindow(panel,{move,resize:new EventTarget(),readInsets:()=>insets});
  move.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key:'ArrowRight'}));
  assert.equal(panel.style.left,'28px');
  insets={left:190,top:78};
  fit();
  assert.equal(panel.style.left,'190px');
  assert.equal(panel.style.top,'78px');
  insets={};
  fit();
  assert.equal(panel.style.left,'28px');
  assert.equal(panel.style.top,'35px');
});


test('the keyboard temporarily fits the shared frame inside the scrolled visual viewport',async()=>{
  const viewport=Object.assign(new EventTarget(),{height:780,offsetTop:0,scale:1});
  const window=Object.assign(new EventTarget(),{
    visualViewport:viewport,innerWidth:390,innerHeight:780,navigator:{maxTouchPoints:1},
    matchMedia:()=>Object.assign(new EventTarget(),{matches:true}),
  });
  const frame={},doc=Object.assign(new EventTarget(),{defaultView:window,activeElement:frame});
  const attrs=new Set(),vars=new Map();
  const panel={ownerDocument:doc,style:{setProperty:(k,v)=>vars.set(k,v),removeProperty:k=>vars.delete(k)},
    hidden:false,classList:{contains:()=>true},dataset:{},contains:node=>node===frame,
    toggleAttribute:(name,on)=>on?attrs.add(name):attrs.delete(name),
    getBoundingClientRect:()=>({left:12,top:20,width:366,height:620})};
  const move=new EventTarget();
  bindHudPanelWindow(panel,{move,resize:new EventTarget(),readInsets:()=>({bottom:110,top:10})});
  move.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key:'ArrowDown'}));
  const preferred={top:panel.style.top,height:panel.style.height};
  viewport.height=350;
  viewport.dispatchEvent(new Event('resize'));
  assert.ok(attrs.has('data-keyboard-viewport'));
  assert.equal(vars.get('--conversation-keyboard-bottom'),'438px');
  assert.equal(panel.style.height,'332px');
  viewport.offsetTop=45;
  viewport.dispatchEvent(new Event('scroll'));
  assert.equal(panel.style.top,'53px');
  assert.equal(panel.style.height,'334px');
  const blockedMove=new Event('keydown',{cancelable:true});
  move.dispatchEvent(Object.assign(blockedMove,{key:'ArrowDown'}));
  assert.equal(blockedMove.defaultPrevented,false);

  doc.activeElement=null;
  doc.dispatchEvent(new Event('focusout'));
  await Promise.resolve();
  assert.ok(!attrs.has('data-keyboard-viewport'));
  assert.deepEqual({top:panel.style.top,height:panel.style.height},preferred);
  doc.activeElement=frame;
  doc.dispatchEvent(new Event('focusin'));
  await Promise.resolve();
  assert.ok(attrs.has('data-keyboard-viewport'));
  assert.equal(panel.style.top,'53px');
  Object.assign(viewport,{height:780,offsetTop:0});
  viewport.dispatchEvent(new Event('resize'));
  assert.deepEqual({top:panel.style.top,height:panel.style.height},preferred);
  assert.equal(vars.size,0);
  Object.assign(viewport,{scale:1.4,height:350});
  viewport.dispatchEvent(new Event('resize'));
  assert.ok(!attrs.has('data-keyboard-viewport'));
  assert.deepEqual({top:panel.style.top,height:panel.style.height},preferred);
});

test('C is a world voice shortcut only outside the focused chat or editor',()=>{
  const event={code:'KeyC'};
  const scope={worldAvailable:true};
  assert.equal(conversationVoiceShortcut(event,scope),true);
  for(const claim of [{chatOwns:true},{editorOwns:true},{worldAvailable:false}]){
    assert.equal(conversationVoiceShortcut(event,{...scope,...claim}),false);
  }
  for(const key of ['altKey','ctrlKey','metaKey','shiftKey','isComposing','defaultPrevented']){
    assert.equal(conversationVoiceShortcut({...event,[key]:true},scope),false);
  }
});

test('compact and expanded Conversation preserve their anchor and separately resized heights',()=>{
  const window=Object.assign(new EventTarget(),{
    innerWidth:1000,innerHeight:760,navigator:{maxTouchPoints:0},
    matchMedia:()=>Object.assign(new EventTarget(),{matches:false}),
  });
  const panel={ownerDocument:{defaultView:window},style:{},hidden:false,classList:{contains:()=>true},
    getBoundingClientRect(){
      return Object.fromEntries(Object.entries({left:600,top:32,width:360,height:270})
        .map(([key,value])=>[key,parseFloat(this.style[key])||value]));
    }};
  const move=new EventTarget(),resize=new EventTarget();
  let mode='composer';
  const fit=bindHudPanelWindow(panel,{move,resize,readMode:()=>mode,
    readDefaultHeight:mode=>mode==='composer'?270:540});
  const arrow=(grip,key)=>grip.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key}));
  arrow(move,'ArrowLeft');
  arrow(resize,'ArrowDown');
  assert.equal(panel.style.height,'278px');
  mode='history';
  fit();
  assert.equal(panel.style.height,'540px');
  assert.equal(panel.style.left,'592px');
  assert.equal(panel.style.top,'32px');
  arrow(resize,'ArrowUp');
  mode='composer';
  fit();
  assert.equal(panel.style.height,'278px');
  mode='history';
  fit();
  assert.equal(panel.style.height,'532px');
});


test('plain Tab toggles Conversation while modified and composing Tab stay available',()=>{
  assert.equal(conversationTabShortcut({code:'Tab'}),true);
  for(const flag of ['shiftKey','altKey','metaKey','ctrlKey','isComposing','defaultPrevented'])
    assert.equal(conversationTabShortcut({code:'Tab',[flag]:true}),false);
  assert.equal(conversationTabShortcut({code:'KeyC'}),false);
});
