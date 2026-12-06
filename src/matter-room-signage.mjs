import {collectionPlate} from './collection-plate.mjs';

export function mountMatterRoomSignage(room, model, hasResidenceExit){
  // A metal riser seats the plate on the lamp housing, above its opal lens.
  // The interactive offer remains the existing proximity action below it.
  const {mount}=collectionPlate(room.ownerDocument,{
    title:'Mesa de trabajo', width:1.72,height:.174,fontSize:16,padding:3,limit:24,
    x:0,y:2.659,z:-.25,accent:'#559da7',
  });
  const riser=room.ownerDocument.createElement('m-cube');
  for(const [key,value] of Object.entries({
    y:-.082,z:-.050,width:1.74,height:.108,depth:.084,color:'#2e3336',
    collide:false,'cast-shadows':false,
  }))riser.setAttribute(key,String(value));
  mount.prepend(riser);
  mount.removeAttribute('data-collection-plate');
  mount.setAttribute('data-matter-bench-sign','');
  room.append(mount);

  // The original scene pointed to Vestíbulo. Keep its architectural header
  // and leave the native Residencia plaque as the sole title for this exit.
  const headings=new Map();
  if(hasResidenceExit)model.traverse(part=>{
    if(part.userData.name!=='Return heading')return;
    headings.set(part,part.visible);
    part.visible=false;
  });
  return ()=>{
    mount.remove();
    for(const [heading,visible] of headings)heading.visible=visible;
  };
}
