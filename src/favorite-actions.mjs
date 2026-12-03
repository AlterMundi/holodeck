import {avatarGestures,knownGesture} from './avatar-gestures.mjs';

export const favoriteIcons=['✦','◆','✸','♥','☀','♪'];
export const wheelCapacity=6;
const libraryCapacity=24;
const gestureDefaults=Object.entries(avatarGestures).map(([id,{label,icon}])=>
  ({id,type:'gesture',clip:id,label,icon,favorite:Object.keys(avatarGestures).indexOf(id)<wheelCapacity}));
const valid=action=>action?.type==='gesture'&&knownGesture(action.clip)&&
  typeof action.id==='string'&&/^[a-z0-9-]{1,36}$/.test(action.id)&&
  typeof action.label==='string'&&action.label.length>0&&action.label.length<=24&&
  favoriteIcons.includes(action.icon)&&typeof action.favorite==='boolean';

export class FavoriteActions {
  constructor(storage,actor){
    this.storage=storage;
    this.key=actor?'holodeck.favorite-actions.v1:'+actor:null;
  }
  read(){
    if(this.key)try{
      const raw=this.storage.getItem(this.key);
      const actions=raw?.length<=8192?JSON.parse(raw):null;
      // The first release saved an array and knew only these three IDs.
      if(Array.isArray(actions)){
        const previous=actions.filter(valid).slice(0,libraryCapacity);
        let remaining=wheelCapacity-previous.filter(item=>item.favorite).length;
        const added=gestureDefaults.filter(action=>!['wave','bow','cheer'].includes(action.id)&&
          !previous.some(item=>item.id===action.id)).map(action=>({...action,favorite:remaining-- > 0}));
        return [...previous,...added].slice(0,libraryCapacity);
      }
      if([2,3].includes(actions?.version)&&Array.isArray(actions.entries)){
        const previous=actions.entries.filter(valid);
        const newCatalog=actions.version===2?gestureDefaults.slice(wheelCapacity)
          .filter(action=>!previous.some(item=>item.id===action.id)):[];
        return [...previous,...newCatalog].slice(0,libraryCapacity);
      }
    }catch{}
    return gestureDefaults.map(action=>({...action}));
  }
  save(actions){
    if(!this.key)throw Error('Entrá a Holodeck para guardar tus gestos.');
    this.storage.setItem(this.key,JSON.stringify({version:3,entries:actions}));
  }
  add(clip,label,icon,id){
    const actions=this.read();
    if(actions.length>=libraryCapacity)throw Error('Borrá un gesto para guardar otro.');
    const action={id,type:'gesture',clip,label:label.trim(),icon,
      favorite:actions.filter(item=>item.favorite).length<wheelCapacity};
    if(!valid(action))throw Error('Elegí una animación y escribí un nombre de hasta 24 caracteres.');
    this.save([...actions,action]);
    return action;
  }
  toggle(id){
    const actions=this.read(),action=actions.find(item=>item.id===id);
    if(!action)return;
    if(!action.favorite&&actions.filter(item=>item.favorite).length>=wheelCapacity)
      throw Error('Sacá un gesto de favoritos para hacer lugar en la rueda.');
    action.favorite=!action.favorite;
    this.save(actions);
  }
  remove(id){this.save(this.read().filter(item=>item.id!==id));}
}
