import {collectionPlate} from './collection-plate.mjs';

export function mountMatterRoomSignage(room, model, hasResidenceExit){
  // The plate sits against the room-facing side of the authored bench lamp.
  // The interactive offer remains the existing proximity action below it.
  const {mount}=collectionPlate(room.ownerDocument,{
    title:'Mesa de trabajo', width:1.58,height:.16,fontSize:15,padding:3,limit:24,
    x:0,y:2.49,z:-.257,accent:'#559da7',
  });
  mount.setAttribute('data-matter-bench-sign','');
  room.append(mount);

  // The original scene pointed to Vestíbulo. Keep its architectural header
  // and leave the native Residencia plaque as the sole title for this exit.
  let oldHeading=null;
  if(hasResidenceExit){
    model.traverse(part=>{
      if(part.userData.name==='Return heading')oldHeading=part;
    });
  }
  const wasVisible=oldHeading?.visible;
  if(oldHeading)oldHeading.visible=false;
  return ()=>{
    mount.remove();
    if(oldHeading)oldHeading.visible=wasVisible;
  };
}
