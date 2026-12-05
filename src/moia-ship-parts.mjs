import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';

// The verified Moia Trek kit is one resident catalog of every ship part. The
// exterior view uses one of its 59 parts, so derive two independently cached
// parts from the exact selected bytes: the hull (about a fifth of the kit) and
// everything placed inside. A later kit edition that changes only interior
// parts leaves the hull bytes, and therefore its cached copy, unchanged.
import {SHIP_PARTS} from './moia-ship-layout.mjs';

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
