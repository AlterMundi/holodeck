import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {instancerPropertyReplacements} from '../tools/mml-instancer-properties.mjs';

// Apply the build adaptation to the pinned dependency and exercise the
// instancer's own methods against two property stores, as Three creates
// when it restores a lost WebGL context.
async function patchedInstancer(){
  let source=await readFile(new URL('../node_modules/@mml-io/3d-web-threejs/build/index.js',import.meta.url),'utf8');
  for(const [before,after] of instancerPropertyReplacements){
    assert.equal(source.split(before).length,2,'the pinned instancer source still matches');
    source=source.replace(before,()=>after);
  }
  const method=name=>{
    const start=source.indexOf('\n  '+name+'(');
    assert.ok(start>0,name);
    const end=source.indexOf('\n  }\n',start);
    return source.slice(start,end+4);
  };
  const body=['patchMaterial','holodeckRebuildIndex','unpatchMaterial','initIndexAttribute'].map(method).join('');
  return new Function('GLInstancedBufferAttribute',`return class {
    _propertiesGetBase = null;
    _propertiesGetMap = new WeakMap();
    _properties = new WeakMap();
    _capacity = 3;
${body}}`)(FakeIndexAttribute);
}

class FakeIndexAttribute{
  constructor(gl,type,itemSize,elementSize,array,meshPerAttribute=1){
    Object.assign(this,{gl,type,itemSize,elementSize,array,meshPerAttribute,buffer:gl.createBuffer()});
  }
}
function context(){let buffers=0;return {UNSIGNED_INT:5125,createBuffer:()=>({id:++buffers})};}
function store(){
  const entries=new WeakMap();
  return {entries,get(object){if(!entries.has(object))entries.set(object,{});return entries.get(object);}};
}
function instanced(Instancer){
  const instancer=new Instancer(),attributes=new Map(),gl=context();
  const renderer={properties:store(),getContext:()=>gl};
  instancer._geometry={setAttribute:(name,value)=>attributes.set(name,value)};
  instancer._renderer=renderer;
  instancer.initIndexAttribute();
  return {instancer,attributes,renderer,gl};
}

test('a restored renderer keeps its own property store across instanced draws',async()=>{
  const Instancer=await patchedInstancer();
  const instancer=new Instancer();
  const material={},texture={};
  const before=store(),renderer={properties:before};
  const pristineBefore=before.get;
  instancer.patchMaterial(renderer,material);
  assert.notEqual(renderer.properties.get,pristineBefore);
  const instanced=renderer.properties.get(material);
  instancer.unpatchMaterial(renderer,material);
  assert.equal(renderer.properties.get,pristineBefore);

  // Three's context restore installs a fresh store on the same renderer.
  const after=store();
  renderer.properties=after;
  const pristineAfter=after.get;
  instancer.patchMaterial(renderer,material);
  assert.notEqual(renderer.properties.get(material),instanced,'the restored context compiles the instanced material again');
  assert.equal(renderer.properties.get(texture),after.entries.get(texture),'other objects read the restored store');
  assert.equal(before.entries.has(texture),false);
  instancer.unpatchMaterial(renderer,material);
  assert.equal(renderer.properties.get,pristineAfter,'the pre-loss getter is never written onto the restored store');
});

test('an instancer drawn by two renderers restores each renderer to its own getter',async()=>{
  const Instancer=await patchedInstancer();
  const instancer=new Instancer(),material={};
  const a={properties:store()},b={properties:store()};
  const getA=a.properties.get,getB=b.properties.get;
  instancer.patchMaterial(a,material);instancer.unpatchMaterial(a,material);
  instancer.patchMaterial(b,material);instancer.unpatchMaterial(b,material);
  instancer.patchMaterial(a,material);instancer.unpatchMaterial(a,material);
  assert.equal(a.properties.get,getA);
  assert.equal(b.properties.get,getB);
});

test('the restore handler gives the index a fresh buffer with the same order',async()=>{
  const {instancer,attributes,renderer}=instanced(await patchedInstancer());
  const original=instancer.instanceIndex;
  original.array.set([2,0,1]);
  instancer.holodeckRebuildIndex(renderer);
  assert.equal(instancer.instanceIndex,original,'the creating context keeps its buffer');
  renderer.properties=store();
  instancer.holodeckRebuildIndex(renderer);
  assert.notEqual(instancer.instanceIndex.buffer,original.buffer);
  assert.deepEqual([...instancer.instanceIndex.array],[2,0,1]);
  assert.equal(attributes.get('instanceIndex'),instancer.instanceIndex);
});

test('a draw never swaps the index mid-frame; a missed mesh swaps after its draw',async()=>{
  const {instancer,renderer}=instanced(await patchedInstancer());
  const original=instancer.instanceIndex,material={};
  renderer.properties=store();
  instancer.patchMaterial(renderer,material);
  assert.equal(instancer.instanceIndex,original,'three already registered this attribute for the current frame');
  instancer.unpatchMaterial(renderer,material);
  assert.notEqual(instancer.instanceIndex,original);
  const rebuilt=instancer.instanceIndex;
  instancer.patchMaterial(renderer,material);instancer.unpatchMaterial(renderer,material);
  assert.equal(instancer.instanceIndex,rebuilt);
});
