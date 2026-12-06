import {collectionPlate} from './collection-plate.mjs';

export function mountMatterRoomSignage(room, model, hasResidenceExit){
  // The plate sits against the room-facing side of the authored bench lamp.
  // The interactive offer remains the existing proximity action below it.
  const {mount}=collectionPlate(room.ownerDocument,{
    title:'Mesa de trabajo', width:1.58,height:.104,fontSize:11,padding:2,limit:24,
    x:0,y:2.48,z:-.257,accent:'#559da7',
  });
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
