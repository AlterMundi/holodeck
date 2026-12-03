import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';

export function assignedAvatarEdition(selection,stateDir){
  if(selection==null)return null;
  const {actorRef,sha256,label}=selection;
  if(!stateDir||typeof actorRef!=='string'||!/^human:[a-zA-Z0-9:_-]{1,112}$/.test(actorRef)||
     typeof sha256!=='string'||!/^[a-f0-9]{64}$/.test(sha256)||
     typeof label!=='string'||!label.trim()||label.length>40)
    throw Error('Select a bounded assigned human avatar');
  const file=join(stateDir,`assigned-avatar-${sha256}.glb`);
  try{
    const stat=statSync(file);
    if(!stat.isFile()||stat.size<20||stat.size>6*1024**2)throw Error('Invalid model size');
    const bytes=readFileSync(file);
    if(bytes.length!==stat.size||bytes.toString('ascii',0,4)!=='glTF'||
       bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length||
       createHash('sha256').update(bytes).digest('hex')!==sha256)
      throw Error('The model differs from the qualified edition');
    return {actorRef,label,bytes,path:`api/appearance/assigned-${sha256}.glb`};
  }catch{
    console.error('The assigned human avatar edition is unavailable');
    return null;
  }
}


const rigs=[
  'avatar-1-bodyA-skin01',
  'avatar-2-bodyB-skin03',
  'avatar-3-bodyA-skin05',
  'avatar-4-bodyB-skin07',
];
const outfits=rigs.map((_,index)=>`avatar-wardrobe-v1-${index+1}.glb`);
const profiles=Object.freeze([...rigs.map(rig=>rig+'.glb'),...outfits]);
export const personalAvatarFile='avatar/explorer-hero-v30.glb';
export const personalAvatarRoute='api/appearance/personal-model.glb';
export const personalAvatarSha256='fdc62b339ae95dee8697239ca35c10f674ce2ab6ddd8d9c78648c75d6df40dbe';
export const avatarModelFiles=Object.freeze([...profiles,personalAvatarFile]);
// Immutable Home version selected by the receiving operator. The asset is
// distributed under its own paired audience, outside the runtime package.
export function personalAvatarEdition(selection,hasPairedIdentity){
  if(selection===null||selection===undefined)return null;
  if(!hasPairedIdentity||typeof selection!=='object'||Object.keys(selection).length!==2||
     typeof selection.resource!=='string'||!/^[a-f0-9]{32}$/.test(selection.resource)||
     typeof selection.version!=='string'||!/^[a-f0-9]{64}$/.test(selection.version))
    throw Error('Select an exact paired Home avatar edition');
  return `/works/${selection.resource}/${selection.version}/assets/explorer-hero-proposal.glb`;
}

const preferenceLimit=64;
const preferenceSchema='holodeck.avatar-choices/v1';
const validSlot=slot=>Number.isInteger(slot)&&slot>=0&&slot<profiles.length;

const actorKey=actor=>createHash('sha256').update(actor.id).digest('hex');

export class HumanAvatarProfiles {
  constructor(state=null,save=null,preferences=null,savePreferences=null,personalOwnerRef=null){
    this.save=save;
    this.savePreferences=savePreferences;
    this.personalOwnerRef=personalOwnerRef;
    this.standardAvatarFor=preferences?.standardAvatarFor??null;
    this.activatedAssignment=preferences?.activatedAssignment??null;
    if(this.activatedAssignment&&(!/^[a-f0-9]{64}$/.test(this.activatedAssignment.actor??'')||
       !/^[a-f0-9]{64}$/.test(this.activatedAssignment.edition??'')||
       this.activatedAssignment.previous!==null&&!validSlot(this.activatedAssignment.previous)))
      throw Error('Invalid assigned avatar activation');
    if(state===null)state={schema:'holodeck.human-avatars/v1',assignments:[]};
    if(state.schema!=='holodeck.human-avatars/v1'||!Array.isArray(state.assignments)||
       state.assignments.length>profiles.length)throw Error('Invalid avatar assignments');
    this.assignments=new Map(state.assignments);
    if(this.assignments.size!==state.assignments.length||
       new Set(this.assignments.values()).size!==this.assignments.size||
       [...this.assignments].some(([key,slot])=>!/^[a-f0-9]{64}$/.test(key)||
         !validSlot(slot)))throw Error('Invalid avatar assignments');
    this.preferences=new Map(preferences?.choices);
    if(preferences&&(preferences.schema!==preferenceSchema||!Array.isArray(preferences.choices)||
       (this.standardAvatarFor!==null&&!/^[a-f0-9]{64}$/.test(this.standardAvatarFor))||
       this.preferences.size!==preferences.choices.length||this.preferences.size>preferenceLimit||
       [...this.preferences].some(([key,slot])=>!/^[a-f0-9]{64}$/.test(key)||!validSlot(slot))))
      throw Error('Invalid avatar choices');
  }

  retain(sessions){
    const keys=new Set([...sessions].filter(session=>session.actor.kind==='human').map(session=>actorKey(session.actor)));
    if(keys.size>profiles.length)throw Error('Avatar profile capacity reached');
    const selected=new Map([...this.assignments].filter(([key])=>keys.has(key)));
    const used=new Set(selected.values());
    for(const key of keys){
      if(selected.has(key))continue;
      // A stable starting preference with collision resolution for everyone
      // with a retained session. It depends only on the authenticated ID.
      let slot=Number.parseInt(key.slice(0,2),16)%profiles.length;
      while(used.has(slot))slot=(slot+1)%profiles.length;
      selected.set(key,slot);used.add(slot);
    }
    if(selected.size===this.assignments.size&&[...selected].every(([key,slot])=>this.assignments.get(key)===slot))return;
    this.assignments=selected;
    this.save?.({schema:'holodeck.human-avatars/v1',assignments:[...selected]});
  }

  ownsPersonalAvatar(actor){
    return actor.kind==='human'&&actor.id===this.personalOwnerRef;
  }

  usesPersonalAvatar(actor){
    return this.ownsPersonalAvatar(actor)&&this.standardAvatarFor!==actorKey(actor);
  }

  loadingColors(actor){
    const explorer=this.usesPersonalAvatar(actor);
    const wardrobe=[0x2d526b,0x69453b,0x425448,0x594b68];
    const skin=[0xd49672,0xb87d5b,0x936144,0x724c38];
    const slot=(this.preference(actor)??this.assignments.get(actorKey(actor))??0)%wardrobe.length;
    const jacket=explorer?0x183552:wardrobe[slot];
    // MML's animated low-detail instance uses these eight material slots.
    return [explorer?0xbac2ca:0x342a27,jacket,jacket,0x23323b,0x23323b,0x26252a,
      explorer?0xc99576:skin[slot],0x884d47].map(color=>[color>>16,(color>>8)&255,color&255]);
  }

  model(actor){
    if(this.usesPersonalAvatar(actor))return personalAvatarFile;
    return profiles[this.preference(actor)??(actor.kind==='human'?this.assignments.get(actorKey(actor)):0)]??profiles[0];
  }

  preference(actor){
    return actor.kind==='human'&&!this.usesPersonalAvatar(actor)?this.preferences.get(actorKey(actor))??null:null;
  }

  activateAssignment(actor,edition){
    const key=actorKey(actor);
    if(this.activatedAssignment?.actor===key&&this.activatedAssignment.edition===edition)return;
    const choices=new Map(this.preferences);
    const activatedAssignment={actor:key,edition,previous:choices.get(key)??null};
    choices.delete(key);
    this.savePreferences({schema:preferenceSchema,choices:[...choices],
      ...(this.standardAvatarFor?{standardAvatarFor:this.standardAvatarFor}:{}),activatedAssignment});
    this.preferences=choices;
    this.activatedAssignment=activatedAssignment;
  }

  choose(actor,slot){
    if(actor.kind!=='human'||(slot!==null&&!validSlot(slot)))return false;
    const key=actorKey(actor);
    const standardAvatarFor=this.ownsPersonalAvatar(actor)?(slot===null?null:key):this.standardAvatarFor;
    if(this.preference(actor)===slot&&standardAvatarFor===this.standardAvatarFor)return true;
    const choices=new Map(this.preferences);
    if(slot===null)choices.delete(key);
    else {
      choices.delete(key);
      choices.set(key,slot);
    }
    if(choices.size>preferenceLimit)choices.delete(choices.keys().next().value);
    this.savePreferences?.({schema:preferenceSchema,choices:[...choices],...(standardAvatarFor?{standardAvatarFor}:{}),
      ...(this.activatedAssignment?{activatedAssignment:this.activatedAssignment}:{})});
    this.preferences=choices;
    this.standardAvatarFor=standardAvatarFor;
    return true;
  }
}

function aligned(length){
  return Math.ceil(length/4)*4;
}

function wardrobeModel(model,atlas){
  const jsonLength=model.readUInt32LE(12);
  const binaryStart=28+jsonLength;
  if(model.toString('ascii',0,4)!=='glTF'||model.readUInt32LE(4)!==2||
     model.readUInt32LE(8)!==model.length||model.toString('ascii',16,20)!=='JSON'||
     model.toString('ascii',binaryStart-4,binaryStart)!=='BIN\0')throw Error('Invalid avatar rig');
  const document=JSON.parse(model.toString('utf8',20,20+jsonLength));
  const image=document.images[document.textures[document.materials[0].pbrMetallicRoughness.baseColorTexture.index].source];
  if(document.buffers.length!==1||image.name!=='atlas-base'||image.mimeType!=='image/jpeg')
    throw Error('Expected embedded avatar colour atlas');
  const view=document.bufferViews[image.bufferView];
  const binary=model.subarray(binaryStart);
  const start=view.byteOffset??0,offset=start+Math.ceil(view.byteLength/8)*8;
  if(document.bufferViews.some(other=>other!==view&&
    (other.byteOffset??0)<offset&&(other.byteOffset??0)+other.byteLength>start))
    throw Error('Expected a standalone avatar atlas');
  const nextOffset=start+Math.ceil(atlas.length/8)*8;
  const nextBinaryLength=nextOffset+binary.length-offset;
  document.buffers[0].byteLength=nextBinaryLength;
  view.byteLength=atlas.length;
  for(const other of document.bufferViews){
    if(other!==view&&(other.byteOffset??0)>=offset)other.byteOffset+=nextOffset-offset;
  }
  const json=Buffer.from(JSON.stringify(document));
  const nextJsonLength=aligned(json.length);
  const output=Buffer.alloc(28+nextJsonLength+nextBinaryLength);
  output.write('glTF');output.writeUInt32LE(2,4);output.writeUInt32LE(output.length,8);
  output.writeUInt32LE(nextJsonLength,12);output.write('JSON',16);
  output.fill(32,20,20+nextJsonLength);json.copy(output,20);
  const nextBinaryStart=28+nextJsonLength;
  output.writeUInt32LE(nextBinaryLength,nextBinaryStart-8);output.write('BIN\0',nextBinaryStart-4);
  binary.copy(output,nextBinaryStart,0,start);
  atlas.copy(output,nextBinaryStart+start);
  binary.copy(output,nextBinaryStart+nextOffset,offset);
  return output;
}

// The archive keeps only a second small colour map per rig. The browser
// receives an ordinary self-contained GLB for either wardrobe, without a
// custom renderer, animation path or duplicated rig in the release.
let wardrobeAssets;
export function humanWardrobeAssets(){
  wardrobeAssets??=new Map(outfits.map((name,index)=>[name,wardrobeModel(
    readFileSync(new URL(`../public/assets/${rigs[index]}.glb`,import.meta.url)),
    readFileSync(new URL(`../public/assets/human-outfits/${rigs[index]}.jpg`,import.meta.url)),
  )]));
  return wardrobeAssets;
}
