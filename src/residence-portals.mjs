// Chamber thresholds of the Residencia that open existing rooms of CompAII's house.
// Centres come from the Blender export (residencia-holodeck.json, palace-local
// metres); a visitor stands on the corridor side, facing the threshold.
import {residenceWorld, terrainCoordinates, terrainFrame, TOROIDAL_RESIDENCE} from './toroidal-terrain.mjs';

export const RESIDENCE_PORTALS=Object.freeze([
  Object.freeze({portal:'camara-07',role:'matter',centre:[7.47,-16.79]}),
  Object.freeze({portal:'camara-08',role:'character',centre:[-13.66,-12.3]}),
  Object.freeze({portal:'camara-06',role:'lab',centre:[13.66,-12.3]}),
  Object.freeze({portal:'camara-09',role:'perillas',centre:[-17.49,-5.68]}),
]);
const STAND=1.1;
const floor=TOROIDAL_RESIDENCE.floor;
export const RESIDENCE_BRIDGE=Object.freeze({x:-2.45,z:21,yaw:90,reach:5});
const bridgePosition=residenceWorld(RESIDENCE_BRIDGE.x,-RESIDENCE_BRIDGE.z,floor+.03);

export function residenceBridgeDistance(position){
  return Math.hypot(position.x-bridgePosition[0],position.y-bridgePosition[1],position.z-bridgePosition[2]);
}

// The public hall is the house destination in Teleport.
export function residenceHouseDoor(){
  const [x,y,z]=residenceWorld(0,-21,TOROIDAL_RESIDENCE.floor);
  return {x,y,z,yaw:180};
}

export function residencePortalDoor({centre:[x,y]}){
  const r=Math.hypot(x,y),k=(r-STAND)/r;
  const [wx,wy,wz]=residenceWorld(x*k,y*k,TOROIDAL_RESIDENCE.floor);
  return {x:wx,y:wy,z:wz,portal:true};
}

export function residencePortalReturn(portal){
  const {x,y,z}=residencePortalDoor(portal);
  const {u,v}=terrainCoordinates([x,y,z]);
  const {alongRing,aroundTube}=terrainFrame(u,v);
  const centre=residenceWorld(0,0,TOROIDAL_RESIDENCE.floor);
  const direction=centre.map((value,index)=>value-[x,y,z][index]);
  const along=axis=>direction.reduce((sum,value,index)=>sum+value*axis[index],0);
  const yaw=Math.atan2(along(alongRing),along(aroundTube))*180/Math.PI;
  return {x,y,z,yaw};
}

// Room roles present in this house edition.
export function residenceEntrances(rooms,titleOf){
  return RESIDENCE_PORTALS.filter(item=>rooms[item.role]).map(item=>({
    id:rooms[item.role],title:titleOf(rooms[item.role]),door:residencePortalDoor(item),portal:item.portal,
  }));
}
