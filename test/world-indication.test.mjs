import {test} from 'node:test';import assert from 'node:assert/strict';
import {Group,Mesh,SphereGeometry,BoxGeometry,MeshBasicMaterial,PerspectiveCamera,Plane,Vector3} from 'three';
import {PublicWorldPicker} from '../src/world-indication.mjs';
function fixture({content=false}={}){
 const scene=new Group(),entity=new Group(),cue=new Group();entity.position.z=-3;cue.position.z=-2;
 entity.add(new Mesh(new SphereGeometry(.5),new MeshBasicMaterial()));cue.add(new Mesh(new BoxGeometry(.3,.3,.3),new MeshBasicMaterial()));scene.add(entity,cue);
 const e={id:'garden-first',getAttribute:()=> '1',getContainer:()=>entity};
 const landmark=new Group();landmark.position.z=-1.5;
 const entrances=[];
 if(content){landmark.add(new Mesh(new SphereGeometry(.35),new MeshBasicMaterial()));scene.add(landmark);
  entrances.push({getAttribute:()=> 'research-fixture',getContainer:()=>landmark});}
 const root={getAttribute:key=>({'data-run':'fixture','data-edition':'edition','data-semantic-sequence':'1'}[key]),
  querySelectorAll:selector=>selector.includes('data-entity-revision')?[e]:selector.includes('data-content-node')?entrances:[{getContainer:()=>cue}]};
 const canvas=new EventTarget();canvas.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100});
 const picks=[];let unavailable=0,hasRoot=true,reads=0,proof={run:'fixture',edition:'edition',sequence:1};
 const picker=new PublicWorldPicker({document:{querySelector:()=>hasRoot?root:null},canvas,scene,cameraState:()=>({position:{x:0,y:0,z:0},rotation:{x:0,y:0,z:0,w:1},fov:60,aspect:1}),proof:()=>{reads++;return proof;},onPick:value=>picks.push(value),onUnavailable:()=>unavailable++});
 const event=(type,extra={})=>{
  const e=new Event(type);
  Object.assign(e,{pointerId:1,clientX:50.25,clientY:50.25,button:0,isPrimary:true,...extra});
  canvas.dispatchEvent(e);
 };
 return {picker,scene,canvas,picks,event,get unavailable(){return unavailable;},get reads(){return reads;},
  invalidate(){proof=null;},setProof(value){proof=value;},removeRoot(){hasRoot=false;}};

}
test('actual Three picking skips communication cues but respects real scenery and private preview occlusion',()=>{
 const f=fixture();assert.equal(f.picker.pick(50.25,50.25).target,'garden-first');
 const wall=new Mesh(new BoxGeometry(1,1,.1),new MeshBasicMaterial());wall.position.z=-1;f.scene.add(wall);
 assert.equal(f.picker.pick(50.25,50.25),null);wall.removeFromParent();
 f.picker.dispose();
});
test('a visible research entrance resolves to a content visit rather than a mutable garden indication',()=>{
 const f=fixture({content:true}),picked=f.picker.pick(50.25,50.25);
 assert.equal(picked.kind,'content');assert.equal(picked.node,'research-fixture');
 assert.equal(picked.target,undefined);assert.equal(picked.revision,undefined);
 const wall=new Mesh(new BoxGeometry(1,1,.1),new MeshBasicMaterial());wall.position.z=-1;f.scene.add(wall);
 assert.equal(f.picker.pick(50.25,50.25),null);f.picker.dispose();
});
test('short stationary pointer gestures select locally, while camera drag/multi-touch/cancel never selects',()=>{
 const f=fixture(),{event}=f;
 event('pointerdown');event('pointermove',{clientX:60});event('pointerup',{clientX:60});assert.equal(f.picks.length,0);
 event('pointerdown');event('pointerdown',{pointerId:2,isPrimary:false});event('pointerup');assert.equal(f.picks.length,0);
 event('pointerdown');event('pointercancel');event('pointerup');assert.equal(f.picks.length,0);
 event('pointerdown');event('pointerup');assert.equal(f.picks.length,1);assert.equal(f.picks[0].revision,1);
 f.picker.dispose();event('pointerdown');event('pointerup');assert.equal(f.picks.length,1);
});
test('an unconfirmed projection only hints for a visible target on an actual pointer gesture',()=>{
 const f=fixture(),tap=(extra={})=>{f.event('pointerdown',extra);f.event('pointerup',extra);};
 const wall=new Mesh(new BoxGeometry(1,1,.1),new MeshBasicMaterial());
 wall.position.z=-1;
 f.scene.add(wall);
 f.invalidate();
 tap({clientX:90,clientY:10});
 tap();
 assert.equal(f.reads,0);
 assert.equal(f.unavailable,0);
 wall.removeFromParent();
 assert.equal(f.picker.pick(50.25,50.25),null);
 assert.equal(f.unavailable,0);
 tap();
 assert.equal(f.unavailable,1);
 assert.deepEqual(f.picks,[]);
 f.removeRoot();
 tap();
 assert.equal(f.unavailable,1);
 assert.equal(f.reads,2);
 f.picker.dispose();
});

test('content gestures stay fenced across run and edition changes and recover on confirmation',()=>{
 const f=fixture({content:true});
 const tap=()=>{f.event('pointerdown');f.event('pointerup');};
 for(const correction of [{run:'old-run'},{edition:'old-edition'}]){
  f.setProof({run:'fixture',edition:'edition',sequence:1,...correction});
  f.event('pointerdown');f.event('pointermove',{clientX:64});f.event('pointerup',{clientX:64});
  f.event('pointerdown');f.event('pointercancel');f.event('pointerup');
  tap();
 }
 assert.equal(f.unavailable,2);
 assert.deepEqual(f.picks,[]);
 f.setProof({run:'fixture',edition:'edition',sequence:1});
 tap();
 assert.equal(f.picks[0].kind,'content');
 assert.equal(f.picks[0].run,'fixture');
 assert.equal(f.picks[0].edition,'edition');
 f.picker.dispose();
});

test('gallery picks require an authorized visible model or sign and respect opaque room geometry',()=>{
 const f=fixture(),entry={id:'house-exhibit',nodeRevision:2},target=f.scene.children[0],front=f.scene.children[1];
 f.picker.gallery=()=>new Map([[target,entry]]);
 f.invalidate();
 assert.equal(f.picker.pick(50.25,50.25),null);
 front.visible=false;
 assert.deepEqual(f.picker.pick(50.25,50.25),{kind:'gallery',entry});
 f.picker.gallery=()=>new Map();
 assert.equal(f.picker.pick(50.25,50.25),null);
 assert.equal(f.unavailable,0);
 f.picker.dispose();
});

test('a clipped worktable part gives way to the next visible part and scenery still occludes it',()=>{
 const f=fixture(),first=f.scene.children[1].children[0],behind=f.scene.children[0].children[0];
 const front={kind:'worktable-part',id:'front',mesh:first},back={kind:'worktable-part',id:'back',mesh:behind};
 f.picker.collection=()=>new Map([[first,front],[behind,back]]);
 f.invalidate();
 assert.equal(f.picker.pick(50.25,50.25),front);
 first.material.clippingPlanes=[new Plane(new Vector3(0,0,-1),-2.3)];
 assert.equal(f.picker.pick(50.25,50.25),back);
 const wall=new Mesh(new BoxGeometry(1,1,.1),new MeshBasicMaterial());
 wall.position.z=-1;f.scene.add(wall);
 assert.equal(f.picker.pick(50.25,50.25),null);
 f.picker.dispose();
});

test('raycasts use the rendered off-axis projection during tabletop framing',()=>{
 const f=fixture(),camera=new PerspectiveCamera(60,1,.01,200);
 const target=f.scene.children[0].children[0];
 f.scene.children[1].visible=false;
 f.picker.tabletop=()=>true;
 f.picker.collection=()=>new Map([[target,{kind:'worktable-part'}]]);
 camera.setViewOffset(100,100,32,0,100,100);
 camera.updateMatrixWorld(true);
 f.picker.renderCamera=()=>camera;
 const projected=target.getWorldPosition(new Vector3()).project(camera);
 assert.equal(f.picker.pick((1+projected.x)*50,(1-projected.y)*50)?.kind,'worktable-part');
 f.picker.renderCamera=()=>null;
 assert.equal(f.picker.pick((1+projected.x)*50,(1-projected.y)*50),null);
 f.picker.dispose();
});

test('a visible derived section selects its source part while its hole exposes the scene behind',()=>{
 const f=fixture();
 const original=f.scene.children[0].children[0],nearby=f.scene.children[1].children[0];
 f.scene.children[1].visible=false;
 original.geometry=new BoxGeometry(.9,.9,.9);
 original.material.clippingPlanes=[new Plane(new Vector3(0,0,-1),-3.2)];
 const surface=new Mesh(new BoxGeometry(.15,.9,.01),new MeshBasicMaterial());
 surface.position.set(.28,0,-.2);
 surface.userData.matterSection=true;
 original.add(surface);
 f.picker.tabletop=()=>true;
 const originalRecord={kind:'worktable-part',id:'sectioned',mesh:original};
 f.picker.collection=()=>new Map([[original,originalRecord],[nearby,{kind:'worktable-part',id:'nearby',mesh:nearby}]]);
 assert.equal(f.picker.pick(50,50),null);
 assert.equal(f.picker.pick(57.6,50)?.id,'sectioned');
 nearby.parent.position.z=-4;
 nearby.parent.visible=true;
 assert.equal(f.picker.pick(50,50)?.id,'nearby');
 surface.visible=false;
 assert.equal(f.picker.pick(57.6,50),null);
 f.picker.dispose();
});
