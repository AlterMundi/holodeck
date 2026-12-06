import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';

// The verified Moia Trek kit is one resident catalog of every ship part. The
// exterior view uses one of its 59 parts, so derive two independently cached
// parts from the exact selected bytes: the hull (about a fifth of the kit) and
// everything placed inside. A later kit edition that changes only interior
// parts leaves the hull bytes, and therefore its cached copy, unchanged.
import {SHIP_PARTS,WALK_IN_PARTS} from './moia-ship-layout.mjs';

async function io(){
  await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
  return new NodeIO().registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
}

function drop(node){
  for(const child of node.listChildren())drop(child);
  node.dispose();
}

function prune(root){
  const unused=property=>property.listParents().every(parent=>parent===root);
  for(let pass=0;pass<4;pass++){
    for(const mesh of root.listMeshes())if(unused(mesh)){
      for(const primitive of mesh.listPrimitives())primitive.dispose();
      mesh.dispose();
    }
    for(const material of root.listMaterials())if(unused(material))material.dispose();
    for(const texture of root.listTextures())if(unused(texture))texture.dispose();
    for(const accessor of root.listAccessors())if(unused(accessor))accessor.dispose();
  }
}

async function part(reader,bytes,keep){
  const document=await reader.readBinary(bytes);
  const root=document.getRoot();
  for(const node of root.listNodes()){
    const id=node.isDisposed()?null:node.getExtras()?.part_id;
    if(typeof id==='string'&&!keep(id))drop(node);
  }
  prune(root);
  return Buffer.from(await reader.writeBinary(document));
}

export async function splitShip(bytes){
  const reader=await io();
  const source=new Uint8Array(bytes);
  const [exterior,interior]=await Promise.all([
    part(reader,source,id=>id==='exterior'),
    part(reader,source,id=>id!=='exterior'),
  ]);
  return {[SHIP_PARTS.exterior]:exterior,[SHIP_PARTS.interior]:interior};
}

// The v10 walk-in keeps only the parts the selected Bridge still draws from
// the 1.1 kit: the Pilot cradle with its appendages, and the cabin fittings.
export async function crewPart(bytes,ids){
  const keep=new Set(ids);
  return part(await io(),new Uint8Array(bytes),id=>keep.has(id));
}

// Moia Trek v10 is one walk-in frame: the hull, its open mouth and the hall,
// which is the Bridge. The public part is what every admitted visitor walks
// through; the private part is what only the ship's own audience sees.
const PUBLIC_ANCHORS=new Set(['anchor_ground','anchor_floor','anchor_hatch','anchor_threshold','anchor_ramp_foot']);
const PRIVATE_GROUPS=new Set(['cabin_doors','chairs','lamps','stations']);
// bridge_fittings carries the hall floor, dais, pit, ribs, partitions and bow
// window together with three pieces of furniture. Its connected components
// are split by these ship-local boxes: a component wholly inside one is
// private furniture, every other component is part of the walkable hall.
export const PRIVATE_FITTINGS=Object.freeze([
  {name:'map table',min:[-1.5,1.39,-1.5],max:[1.5,2.45,1.5]},
  {name:'command console',min:[-1.5,2,2.7],max:[1.5,3.1,3.9]},
  {name:'lounge',min:[-5.6,1.6,.9],max:[-3.2,3,3.9]},
]);
const baseName=name=>name.replace(/\.lod\d$/,'');

function triangleComponents(primitive,matrix){
  const position=primitive.getAttribute('POSITION'),indices=primitive.getIndices();
  const count=position.getCount(),parent=Int32Array.from({length:count},(_,index)=>index);
  const find=index=>{while(parent[index]!==index){parent[index]=parent[parent[index]];index=parent[index];}return index;};
  const join=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[Math.max(a,b)]=Math.min(a,b);};
  const points=[],welded=new Map();
  for(let index=0;index<count;index++){
    const [x,y,z]=position.getElement(index,[]);
    const point=[0,1,2].map(row=>matrix[row]*x+matrix[4+row]*y+matrix[8+row]*z+matrix[12+row]);
    points.push(point);
    const key=point.map(value=>Math.round(value*1000)).join(',');
    if(welded.has(key))join(index,welded.get(key));else welded.set(key,index);
  }
  const triangles=indices?indices.getCount()/3:count/3,vertex=corner=>indices?indices.getScalar(corner):corner;
  for(let triangle=0;triangle<triangles;triangle++){
    join(vertex(3*triangle),vertex(3*triangle+1));join(vertex(3*triangle),vertex(3*triangle+2));
  }
  const bounds=new Map();
  for(let index=0;index<count;index++){
    const root=find(index),point=points[index];
    const box=bounds.get(root)??{min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
    for(let axis=0;axis<3;axis++){box.min[axis]=Math.min(box.min[axis],point[axis]);box.max[axis]=Math.max(box.max[axis],point[axis]);}
    bounds.set(root,box);
  }
  return {triangles,vertex,component:triangle=>bounds.get(find(vertex(3*triangle)))};
}

const insideBox=(box,zone)=>[0,1,2].every(axis=>box.min[axis]>=zone.min[axis]-.01&&box.max[axis]<=zone.max[axis]+.01);
export const privateFitting=box=>PRIVATE_FITTINGS.some(zone=>insideBox(box,zone));

// Keep only the selected triangles of a primitive and only the vertices
// they use. Raw element storage is copied, so quantized attributes stay exact.
function keepTriangles(document,primitive,selected){
  const {triangles,vertex}=selected;
  const remap=new Map(),order=[];
  for(let triangle=0;triangle<triangles;triangle++){
    if(!selected.keep(triangle))continue;
    for(let corner=0;corner<3;corner++){
      const old=vertex(3*triangle+corner);
      if(!remap.has(old)){remap.set(old,remap.size);}
      order.push(remap.get(old));
    }
  }
  if(!order.length){primitive.dispose();return 0;}
  const buffer=document.getRoot().listBuffers()[0];
  for(const semantic of primitive.listSemantics()){
    const source=primitive.getAttribute(semantic),size=source.getElementSize(),raw=source.getArray();
    const array=new raw.constructor(remap.size*size);
    for(const [old,next] of remap)array.set(raw.subarray(old*size,old*size+size),next*size);
    primitive.setAttribute(semantic,document.createAccessor().setType(source.getType()).setArray(array)
      .setNormalized(source.getNormalized()).setBuffer(buffer));
  }
  const indices=remap.size<65536?Uint16Array.from(order):Uint32Array.from(order);
  primitive.setIndices(document.createAccessor().setType('SCALAR').setArray(indices).setBuffer(buffer));
  return order.length/3;
}

function textureFree(material){
  material.setBaseColorTexture(null).setMetallicRoughnessTexture(null).setNormalTexture(null)
    .setOcclusionTexture(null).setEmissiveTexture(null);
  material.setExtras({...material.getExtras(),moiaSharedMaterial:true});
}

async function walkInPart(reader,bytes,audience,sharedMaterials){
  const document=await reader.readBinary(bytes);
  const root=document.getRoot();
  const keepPublic=audience==='public';
  for(const node of root.listNodes()){
    if(node.isDisposed())continue;
    const name=node.getName();
    if(name.startsWith('anchor_')){
      if(PUBLIC_ANCHORS.has(name)!==keepPublic)drop(node);
      continue;
    }
    if(name.startsWith('collider_')){
      if((name==='collider_table')===keepPublic)drop(node);
      continue;
    }
    const role=node.getExtras()?.role,base=baseName(name);
    if(role==='exterior'&&!keepPublic){drop(node);continue;}
    if(node.getParentNode()?.getExtras()?.role!=='bridge')continue;
    if(base==='bridge_vault'&&!keepPublic){drop(node);continue;}
    if(PRIVATE_GROUPS.has(base)&&keepPublic){drop(node);continue;}
    if(base==='bridge_fittings'){
      const matrix=node.getWorldMatrix();
      let kept=0;
      for(const primitive of node.getMesh().listPrimitives()){
        const selected=triangleComponents(primitive,matrix);
        selected.keep=triangle=>privateFitting(selected.component(triangle))!==keepPublic;
        kept+=keepTriangles(document,primitive,selected);
      }
      if(!kept)drop(node);
    }
  }
  if(!keepPublic)for(const material of root.listMaterials())if(sharedMaterials.has(material.getName()))textureFree(material);
  prune(root);
  // Drop groups left without content after the split.
  for(let pass=0;pass<3;pass++)for(const node of root.listNodes())
    if(!node.isDisposed()&&!node.getMesh()&&!node.listChildren().length&&!node.getName().startsWith('anchor_')&&node.getParentNode())node.dispose();
  return {bytes:Buffer.from(await reader.writeBinary(document)),materials:new Set(root.listMaterials().map(material=>material.getName()))};
}

// Deterministic split of the pinned v10 bytes. Materials present in the public
// part travel there with their textures; the private part keeps the same
// names without textures and the client binds them to the public ones.
export async function splitWalkIn(bytes){
  const reader=await io();
  const source=new Uint8Array(bytes);
  const shell=await walkInPart(reader,source,'public',new Set());
  const bridge=await walkInPart(reader,source,'private',shell.materials);
  return {[WALK_IN_PARTS.shell]:shell.bytes,[WALK_IN_PARTS.bridge]:bridge.bytes};
}
