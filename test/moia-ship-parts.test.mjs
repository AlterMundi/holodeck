import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {BoxGeometry,Group,Mesh,MeshStandardMaterial,ShaderChunk,ShaderLib,Texture} from 'three';
import {splitShip} from '../src/moia-ship-parts.mjs';
import {SHIP_PARTS,WALK_IN_PARTS,shipPartFor,shipPlacements} from '../src/moia-ship-layout.mjs';
import {MoiaShipView} from '../src/moia-ship-view.mjs';

const kitDir=new URL('../runtime/moia-trek/',import.meta.url);
const handoff=existsSync(new URL('ship.glb',kitDir));

test('every scene is drawn from exactly one derived part',()=>{
  assert.equal(shipPartFor('exterior'),SHIP_PARTS.exterior);
  for(const scene of ['ante','bridge','cabina'])assert.equal(shipPartFor(scene),SHIP_PARTS.interior);
  assert.equal(shipPartFor('cabina','v10'),WALK_IN_PARTS.crew);
});

test('the walk-in hull loads near the visitor and the Bridge only for its audience',()=>{
  const scene=new Group();
  const colliders={added:[],addCollider(part){this.added.push(part);},removeCollider(part){this.added=this.added.filter(item=>item!==part);}};
  const view=new MoiaShipView({scene,colliders});
  const requests=[];
  view.request=(_path,file)=>requests.push(file);
  const origin={x:100,y:10,z:10};
  const bounds={hull:{min:[-15,0,-14.7],max:[10,9,6]},hall:{min:[-5.6,1.35,-6.4],max:[5.6,9,4.7]},mouth:{x:[-2.3,2.3],y:[1.65,4.65],z:-6.05}};
  const shell={path:'/moia/',edition:'v10',scene:'exterior',origin,part:WALK_IN_PARTS.shell,bounds};
  const audience={...shell,bridge:{part:WALK_IN_PARTS.bridge,crew:WALK_IN_PARTS.crew,pilot:{position:[0,3.44,4.3],yawRad:Math.PI,scale:.7},map:[0,2.4,0]}};
  const far={...origin,x:301};

  view.update(shell,far,origin);
  assert.deepEqual(requests,[]);
  view.update(shell,undefined,origin);
  assert.deepEqual(requests.splice(0),[WALK_IN_PARTS.shell]);
  assert.equal(scene.children.length,0);

  // Visible but still arriving: a translucent volume and a footprint blocker.
  view.update(shell,{...origin,x:240});
  assert.deepEqual(requests.splice(0),[WALK_IN_PARTS.shell]);
  assert.equal(scene.children.length,2);
  assert.equal(colliders.added.length,1);

  // A visitor outside the audience never requests the Bridge, even inside the hall.
  view.update(shell,origin);
  assert.deepEqual(requests.splice(0),[WALK_IN_PARTS.shell]);
  view.update(audience,origin);
  assert.deepEqual(requests.splice(0),[WALK_IN_PARTS.shell,WALK_IN_PARTS.bridge,WALK_IN_PARTS.crew]);

  view.update(shell,far);
  assert.deepEqual(requests,[]);
  assert.equal(scene.children.length,0);
  assert.equal(colliders.added.length,0);

  view.update({path:shell.path,edition:'v10',scene:'cabina'},{x:0,y:0,z:0});
  assert.deepEqual(requests.splice(0),[WALK_IN_PARTS.crew]);
  view.update(undefined);
  assert.equal(scene.children.length,0);
});

test('the hull part carries only the exterior and interiors never place it',{skip:!handoff&&'Moia Trek handoff not installed'},async()=>{
  const json=bytes=>JSON.parse(Buffer.from(bytes).subarray(20,20+Buffer.from(bytes).readUInt32LE(12)).toString());
  const source=readFileSync(new URL('ship.glb',kitDir));
  const parts=await splitShip(source);
  const ids=bytes=>new Set(json(bytes).nodes.map(node=>node.extras?.part_id).filter(Boolean));
  assert.deepEqual([...ids(parts[SHIP_PARTS.exterior])],['exterior']);
  assert.ok(!ids(parts[SHIP_PARTS.interior]).has('exterior'));
  assert.ok(parts[SHIP_PARTS.exterior].length<source.length/3);
  const kit=JSON.parse(readFileSync(new URL('kit.json',kitDir)));
  const profile=JSON.parse(readFileSync(new URL('placement.json',kitDir)));
  const inside=ids(parts[SHIP_PARTS.interior]);
  for(const scene of ['ante','bridge','cabina'])
    for(const {asset} of shipPlacements(kit,profile,scene))assert.ok(inside.has(asset),scene+' needs '+asset);
});

test('the Bridge bounce stays on its fittings and is released with the view',()=>{
  const scene=new Group();
  const view=new MoiaShipView({scene,colliders:{addCollider(){},removeCollider(){}}});
  view.request=()=>{};
  const origin={x:0,y:0,z:0};
  const shell={path:'/moia/',scene:'exterior',origin,part:WALK_IN_PARTS.shell};
  const owner={...shell,bridge:{part:WALK_IN_PARTS.bridge,crew:WALK_IN_PARTS.crew,map:[0,2.4,0]}};
  const material=new MeshStandardMaterial({
    name:'Moia Surface',envMap:new Texture(),map:new Texture(),envMapIntensity:.62,roughness:.34,metalness:.72,
  });
  const add=(model,name,material)=>{
    const mesh=new Mesh(new BoxGeometry(),material);
    mesh.name=name;
    model.add(mesh);
  };
  const hull=new Group(),bridge=new Group();
  add(hull,'hull',material);
  add(bridge,'station',material);
  add(bridge,'table',material);

  view.update(shell,{x:300,y:0,z:0});
  view.parts.set(shell.part,{model:hull});
  view.parts.set(owner.bridge.part,{model:bridge});
  view.update(shell,origin);
  assert.equal(view.bridgeReady(),false);
  view.update(owner,origin,undefined,0);
  const finish=bridge.getObjectByName('station').material;
  assert.equal(finish,bridge.getObjectByName('table').material);
  const hullSurface=hull.getObjectByName('hull').material;
  assert.equal(hullSurface,material);
  assert.notEqual(finish,hullSurface);
  assert.notEqual(finish.customProgramCacheKey(),hullSurface.customProgramCacheKey());
  for(const property of ['map','envMap','envMapIntensity','roughness','metalness'])
    assert.equal(finish[property],hullSurface[property]);
  assert.match(ShaderChunk.lights_physical_pars_fragment,/vec3 diffuseContribution;/);
  assert.match(ShaderChunk.lights_physical_pars_fragment,/vec3 specularColorBlended;/);
  assert.match(ShaderChunk.lights_fragment_begin,/vec3 geometryNormal/);
  assert.match(ShaderChunk.lights_fragment_begin,/vec3 geometryViewDir/);
  const shader={uniforms:{},fragmentShader:ShaderLib.standard.fragmentShader};
  finish.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/uniform float holodeckBridgeNight;/);
  assert.match(shader.fragmentShader,/indirectSpecular\+=material.specularColorBlended/);
  assert.equal(shader.uniforms.holodeckBridgeNight.value,1);
  view.update(owner,origin,undefined,1);
  assert.equal(shader.uniforms.holodeckBridgeNight.value,0);

  view.update(shell,origin);
  assert.equal(bridge.parent,null);
  assert.equal(hull.getObjectByName('hull').material,hullSurface);
  let disposed=0;
  finish.addEventListener('dispose',()=>{disposed++;});
  view.dispose();
  assert.equal(disposed,1);
  material.envMap.dispose();
});

test('the public ramp bounce follows both trim LODs without changing the shared material',()=>{
  const view=new MoiaShipView({scene:new Group(),colliders:{addCollider(){},removeCollider(){}}});
  view.request=()=>{};
  const origin={x:100,y:10,z:10};
  const selected={path:'/moia/',scene:'exterior',origin,part:WALK_IN_PARTS.shell};
  const shell=new Group(),material=new MeshStandardMaterial({name:'Moia Surface',map:new Texture()});
  const create=(parent,name,surface=material)=>{
    const mesh=new Mesh(new BoxGeometry(),surface);
    mesh.name=name;
    parent.add(mesh);
  };
  const far=new Group();
  far.name='exterior_trimlod1';
  shell.add(far);
  create(shell,'exterior_trimlod0');
  create(shell,'hull');
  create(far,'trim primitive');
  create(far,'rail lens',new MeshStandardMaterial({name:'Amber'}));
  view.update(selected,{x:300,y:0,z:0});
  view.parts.set(selected.part,{model:shell});
  view.update(selected,origin,undefined,0);

  const trim=shell.getObjectByName('exterior_trimlod0').material;
  assert.equal(trim,far.getObjectByName('trim primitive').material);
  assert.notEqual(trim,material);
  assert.equal(trim.map,material.map);
  assert.equal(shell.getObjectByName('hull').material,material);
  assert.equal(far.getObjectByName('rail lens').material.name,'Amber');
  const shader={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};
  trim.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/moiaRampPoint=position/);
  assert.match(ShaderChunk.normal_fragment_begin,/vec3 nonPerturbedNormal = normal/);
  assert.match(shader.fragmentShader,/indirectDiffuse\+=material.diffuseContribution/);
  assert.equal(shader.uniforms.holodeckMoiaNight.value,1);
  view.update(selected,origin,undefined,1);
  assert.equal(shader.uniforms.holodeckMoiaNight.value,0);

  let disposed=0;
  trim.addEventListener('dispose',()=>{disposed++;});
  view.dispose();
  assert.equal(disposed,1);
});
