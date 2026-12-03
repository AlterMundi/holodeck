import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {brotliDecompressSync} from 'node:zlib';

const maxBytes=6*1024**2;

// Studio-only editions are loaded from the protected receiver, outside the
// public package. The same bytes qualify the viewer and its pose catalog.
export function readStudioEdition(stateDir,sha256){
  if(!stateDir||typeof sha256!=='string'||!/^[a-f0-9]{64}$/.test(sha256))return null;
  try{
    const file=join(stateDir,`studio-avatar-${sha256}.glb.br`);
    const stat=statSync(file);
    if(!stat.isFile()||stat.size>1024**2)return null;
    const bytes=brotliDecompressSync(readFileSync(file),{maxOutputLength:maxBytes});
    if(verifiedStudioManifest(bytes,sha256))return {bytes,path:`api/space/character-model/${sha256}`};
  }catch{console.error('The selected studio edition is unavailable');}
  return null;
}

function verifiedStudioManifest(bytes,sha256){
  if(bytes.length<20||bytes.length>maxBytes||bytes.toString('ascii',0,4)!=='glTF'||
     bytes.readUInt32LE(4)!==2||bytes.length!==bytes.readUInt32LE(8)||
     createHash('sha256').update(bytes).digest('hex')!==sha256)return null;
  const size=bytes.readUInt32LE(12);
  if(size>bytes.length-20||bytes.toString('ascii',16,20)!=='JSON')return null;
  return JSON.parse(bytes.toString('utf8',20,20+size));
}

export function receivedStudioRigs(assigned,eko){
  const entries=[];
  if(assigned)entries.push(['sai',{label:'Sai · Capitana',file:assigned.path,stock:true},assigned]);
  if(eko)entries.push(['eko',{label:'Eko',file:eko.path,initial:'eko_idle'},eko]);
  const rigs={},catalog={};
  for(const [id,rig,{bytes}] of entries){
    const sha256=createHash('sha256').update(bytes).digest('hex');
    const glb=verifiedStudioManifest(bytes,sha256);
    if(!glb)continue;
    const own={};
    for(const clip of (glb.animations??[]).slice(0,24)){
      const duration=Math.max(...clip.samplers.map(({input})=>glb.accessors[input].max[0]));
      if(/^[a-z0-9_-]{1,48}$/.test(clip.name)&&duration>0&&duration<=60)
        own[clip.name]={edition:sha256+'.'+sha256,maxFrame:Math.ceil(duration*30)};
    }
    if(!rig.stock&&!Object.hasOwn(own,rig.initial))continue;
    rigs[id]=rig;
    catalog[id]={sha256,own};
  }
  return {rigs,catalog};
}

export function includeStudioPoses(catalog,received){
  for(const [id,{sha256,own}] of Object.entries(received.catalog)){
    const stock=received.rigs[id].stock?Object.fromEntries(Object.entries(catalog.humanoid).map(([name,value])=>
      [name,{...value,edition:sha256+'.'+value.edition.split('.')[1]}])):{};
    catalog[id]={...stock,...own};
  }
}
