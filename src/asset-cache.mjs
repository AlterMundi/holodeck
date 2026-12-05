import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';

// Browser caching policy for Holodeck bytes.
//
// Every response used to carry `no-store`, so each visit downloaded the
// whole world again. Pages, API state and live documents keep `no-store`.
// Artwork, models and the client bundle are revalidated instead: the browser
// keeps its copy and the server answers 304 when the content tag still
// matches, after the same access checks as a full answer. Tags are content
// hashes, so a release that leaves a file unchanged leaves its tag unchanged.
export const NO_STORE='no-store';
export const REVALIDATE='private, no-cache';
export const IMMUTABLE='private, max-age=31536000, immutable';
// The asset worker carries the tag of its copy in this header. Browsers turn a
// script-supplied If-None-Match into an uncacheable request (adding
// Cache-Control: no-cache), which would disable the 304 path.
export const HELD_TAG_HEADER='x-holodeck-etag';
const MAX_TAG=160;
const MAX_ASSETS=4096;

const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');

export function cachePolicy({revalidated}){
  return (req,res,next)=>{
    const readable=req.method==='GET'||req.method==='HEAD';
    const cacheable=readable&&revalidated.some(prefix=>req.path.startsWith(prefix));
    res.set('Cache-Control',cacheable?REVALIDATE:NO_STORE);
    const held=req.headers[HELD_TAG_HEADER];
    if(cacheable&&typeof held==='string'&&held.length<=MAX_TAG){
      req.headers['if-none-match']=held;
      delete req.headers['cache-control'];
      delete req.headers.pragma;
    }
    next();
  };
}

// Index the public artwork once per process with content tags.
export function publicAssetIndex(directory,urlPrefix){
  const index=new Map();
  const walk=(dir,relative)=>{
    for(const entry of readdirSync(dir,{withFileTypes:true})){
      if(entry.name.startsWith('.'))continue;
      const file=join(dir,entry.name),path=relative+entry.name;
      if(entry.isDirectory())walk(file,path+'/');
      else if(entry.isFile()){
        if(index.size>=MAX_ASSETS)throw Error('Too many public Holodeck assets to index');
        index.set(urlPrefix+path,{file,sha256:sha256(readFileSync(file)),bytes:statSync(file).size});
      }
    }
  };
  try{walk(directory,'');}catch(error){if(error.code!=='ENOENT')throw error;}
  return index;
}

export function publicAssetHandler(index){
  return (req,res,next)=>{
    if(req.method!=='GET'&&req.method!=='HEAD')return next();
    let path;
    try{path=decodeURIComponent(req.path);}catch{return next();}
    const asset=index.get(path);
    if(!asset)return next();
    res.set({'Cache-Control':REVALIDATE,ETag:'"'+asset.sha256+'"'});
    if(req.fresh)return res.status(304).end();
    res.sendFile(asset.file,{etag:false,lastModified:false,cacheControl:false,dotfiles:'deny'});
  };
}

// Content hashes of every world asset that is the same for all admitted
// visitors. The asset worker serves these from its copy without asking the
// network until a release changes the hash. Viewer-specific and gated bytes
// are absent and always revalidate.
export function assetManifest({release,publicAssets,clientFiles}){
  const assets={};
  for(const [path,{sha256:hash}] of publicAssets)assets[path]=hash;
  for(const [path,hash] of clientFiles)assets[path]=hash;
  return {schema:'holodeck.asset-manifest/v1',release:release??null,assets};
}

export const contentHash=sha256;
