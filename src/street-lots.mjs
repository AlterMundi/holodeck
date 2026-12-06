import {TOROIDAL_HOUSE_PLOTS} from './toroidal-terrain.mjs';

// Optional receiving selection naming reserved toroidal lots for people.
// It is separate from parcel grants so earlier releases keep reading them.
export function selectLotTitles(titles){
  if(titles===undefined||titles===null)return new Map();
  if(typeof titles!=='object'||Array.isArray(titles)||Object.keys(titles).length>TOROIDAL_HOUSE_PLOTS.length)
    throw Error('Select bounded lot titles');
  const selected=new Map();
  for(const [parcel,title] of Object.entries(titles)){
    if(!TOROIDAL_HOUSE_PLOTS.some(plot=>plot.id===parcel)||parcel==='parcel-west-1'||typeof title!=='string'||
      !title.trim()||title.length>60)throw Error('Select bounded lot titles');
    selected.set(parcel,title.trim());
  }
  return selected;
}

// A titled lot shows its sign until a house or another place stands there.
export function streetLots(titles,occupied){
  return [...titles].filter(([parcel])=>!occupied(parcel)).map(([parcel,title])=>({parcel,title}));
}
