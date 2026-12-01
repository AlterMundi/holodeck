import {createHash} from 'node:crypto';
import {open} from 'node:fs/promises';
import {isAbsolute,join} from 'node:path';

const names=new Set(['input.mjs','hands-worker.js','vision_bundle.mjs','hand_landmarker.task','LICENSE.txt','NOTICE.txt',
  ...['','module_','nosimd_'].flatMap(variant=>['js','wasm'].map(ext=>'vision_wasm_'+variant+'internal.'+ext))]);
const optional='brush-preview.mjs';
const types={mjs:'text/javascript',js:'text/javascript',wasm:'application/wasm',task:'application/octet-stream',txt:'text/plain'};

export function selectAtelierCameraAssets(selection){
  if(!selection)return null;
  const {directory,files}=selection;
  if(typeof directory!=='string'||!isAbsolute(directory)||!files||Object.keys(files).some(name=>!names.has(name)&&name!==optional)||
     (Object.hasOwn(files,optional)&&!/^[a-f0-9]{64}$/.test(files[optional]))||
     [...names].some(name=>typeof files[name]!=='string'||!/^[a-f0-9]{64}$/.test(files[name])))
    throw Error('Select the exact Atelier hand-input asset set');
  return async function cameraAsset(name){
    if(!names.has(name)&&!(name===optional&&Object.hasOwn(files,optional)))return null;
    const file=await open(join(directory,files[name]+'.bin'),'r');
    try{
      const stat=await file.stat();
      if(!stat.isFile()||stat.size<20||stat.size>8*1024**2)throw Error('Atelier detector asset exceeds its bound');
      const body=await file.readFile();
      if(body.length!==stat.size||createHash('sha256').update(body).digest('hex')!==files[name])
        throw Error('Atelier detector asset failed verification');
      return {body,type:types[name.split('.').at(-1)]};
    }finally{await file.close();}
  };
}
