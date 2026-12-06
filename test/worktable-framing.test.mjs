import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,BoxGeometry,Mesh,MeshBasicMaterial,PerspectiveCamera,Vector3} from 'three';
import {fitWorktableView,worktableViewArea,WorktableFraming} from '../src/worktable-framing.mjs';

const desktop={width:860,height:560,work:{left:450,right:850,top:82,bottom:397},dockTop:461};
const portrait={width:360,height:760,work:{left:12,right:348,top:82,bottom:355},dockTop:654};
const landscape={width:740,height:360,work:{left:365,right:730,top:14,bottom:247},dockTop:276};
const box=new Box3(new Vector3(-.7,-.3,-2.4),new Vector3(.72,.63,-1.3));

test('worktable framing fits the bounds in the available left side and above the dock',()=>{
  for(const layout of [desktop,portrait,landscape]){
    const {width,height}=layout;
    const camera=new PerspectiveCamera(52,width/height,.01,100);
    assert.ok(fitWorktableView(camera,box,layout));
    const model=new Mesh(new BoxGeometry(1.42,.93,1.1),new MeshBasicMaterial());
    model.position.copy(box.getCenter(new Vector3()));
    const framer=new WorktableFraming();
    framer.update(camera,{active:true,model,layout,now:1,reducedMotion:true});
    assert.equal(camera.view,null);
    framer.update(camera,{active:true,model,layout,now:121,reducedMotion:true});
    assert.equal(camera.view.enabled,true);
    const area=worktableViewArea(layout);
    for(const x of [box.min.x,box.max.x]){
      for(const y of [box.min.y,box.max.y]){
        for(const z of [box.min.z,box.max.z]){
          const p=new Vector3(x,y,z).project(camera);
          const screenX=(1+p.x)*width/2,screenY=(1-p.y)*height/2;
          assert.ok(screenX>=area.left-.001&&screenX<=area.right+.001);
          assert.ok(screenY>=area.top-.001&&screenY<=area.bottom+.001);
        }
      }
    }
    assert.deepEqual(camera.position.toArray(),[0,0,0]);
    framer.update(camera,{active:false});
    assert.equal(camera.view.enabled,false);
    model.geometry.dispose();model.material.dispose();
  }
});

test('manual input cancels pending framing and explicit reframing stays available',()=>{
  const camera=new PerspectiveCamera(52,860/560,.01,100),framer=new WorktableFraming();
  const model=new Mesh(new BoxGeometry(.9,.9,.6),new MeshBasicMaterial());
  model.position.z=-2;
  framer.update(camera,{active:true,now:1});
  framer.takeControl();
  camera.position.x=.15;
  framer.update(camera,{active:true,model,layout:desktop,now:2,reducedMotion:true});
  assert.equal(camera.view,null);
  framer.request();
  framer.update(camera,{active:true,model,layout:desktop,now:3,reducedMotion:true});
  framer.update(camera,{active:true,model,layout:desktop,now:123,reducedMotion:true});
  assert.equal(camera.view.enabled,true);
  camera.position.x=.3;
  framer.takeControl();
  framer.update(camera,{active:true,model,layout:desktop,now:124,reducedMotion:true});
  assert.equal(camera.view.enabled,false);
  framer.update(camera,{active:true,model,layout:desktop,now:245,reducedMotion:true});
  assert.equal(camera.view.enabled,false);
  model.geometry.dispose();model.material.dispose();
});

test('entry settling, a model change and a resized panel still frame until manual movement',()=>{
  const camera=new PerspectiveCamera(52,860/560,.01,100),framer=new WorktableFraming();
  const first=new Mesh(new BoxGeometry(.9,.6,.6),new MeshBasicMaterial());
  first.position.z=-2;
  framer.update(camera,{active:true,now:0});
  camera.position.x=.12;
  framer.update(camera,{active:true,model:first,layout:desktop,now:10,reducedMotion:true});
  framer.update(camera,{active:true,model:first,layout:desktop,now:130,reducedMotion:true});
  assert.equal(camera.view.enabled,true);
  const firstOffset=camera.view.offsetX;
  const resized={...desktop,work:{...desktop.work,left:380}};
  framer.update(camera,{active:true,model:first,layout:resized,now:145,reducedMotion:true});
  framer.update(camera,{active:true,model:first,layout:resized,now:265,reducedMotion:true});
  assert.notEqual(camera.view.offsetX,firstOffset);
  const second=first.clone();
  second.position.x=.2;
  framer.update(camera,{active:true,model:second,layout:resized,now:280,reducedMotion:true});
  assert.equal(camera.view.enabled,false);
  framer.update(camera,{active:true,model:second,layout:resized,now:400,reducedMotion:true});
  assert.equal(camera.view.enabled,true);
  first.geometry.dispose();first.material.dispose();
});

test('framing does not cross the eye or use a viewport covered by controls',()=>{
  const camera=new PerspectiveCamera(52,1,.01,100);
  assert.equal(fitWorktableView(camera,
    new Box3(new Vector3(-1,-1,-1),new Vector3(1,1,1)),desktop),null);
  assert.equal(worktableViewArea({...desktop,work:{left:0,right:900,top:0,bottom:600}}),null);
  const area=worktableViewArea({...desktop,chat:{left:0,right:218,top:0,bottom:560}});
  assert.ok(area.left>218&&area.right<450);
});

test('visible geometry changes refit only after settling and leave a manually owned view alone',()=>{
  const camera=new PerspectiveCamera(52,860/560,.01,100),framer=new WorktableFraming();
  const model={};
  let reads=0;
  const readBounds=(_model,target)=>{
    reads++;
    return target.copy(box);
  };
  const draw=(revision,now)=>framer.update(camera,{active:true,model,revision,readBounds,layout:desktop,now,reducedMotion:true});
  draw(1,0);draw(1,120);draw(1,150);
  assert.equal(reads,1);
  draw(2,180);draw(3,250);draw(3,370);
  assert.equal(reads,2);
  framer.takeControl();
  draw(4,400);draw(4,525);
  assert.equal(reads,2);
  assert.equal(camera.view.enabled,false);
  framer.request();
  draw(4,550);draw(4,670);
  assert.equal(reads,3);
  assert.equal(camera.view.enabled,true);
});
