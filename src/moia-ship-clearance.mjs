import {TOROIDAL_TERRAIN,terrainCoordinates,terrainFrame} from './toroidal-terrain.mjs';

// World plants (grass, flowers, fireflies, undergrowth) stay off a mounted
// one-frame ship: its hull footprint and ramp, given as a ship-local box.
// Sampled on the parcel plane like exteriorPlantCover; the ship is unrotated.
const fade=t=>t*t*t*(t*(t*6-15)+10);
const wrapped=(a,b)=>{const d=Math.abs(((a-b)%1+1.5)%1-.5);return d;};

// Distance from (x,z) to a convex polygon; 0 inside.
function polygonDistance(polygon,x,z){
  let inside=true,best=Infinity;
  for(let i=0;i<polygon.length;i++){
    const [ax,az]=polygon[i],[bx,bz]=polygon[(i+1)%polygon.length];
    const ex=bx-ax,ez=bz-az,length=ex*ex+ez*ez||1e-9;
    if(ex*(z-az)-ez*(x-ax)<0)inside=false;
    const t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/length));
    best=Math.min(best,Math.hypot(ax+t*ex-x,az+t*ez-z));
  }
  return inside?0:best;
}

export function shipPlantCover(cover,ship,margin=.6){
  const box=ship?.bounds?.hull;
  if(!box)return cover;
  const {origin}=ship;
  // Prefer the frame's ground outline (convex polygons) over its bounding box.
  const polygons=ship.bounds.footprint?.filter(polygon=>polygon.length>2);
  const outline=polygons?.length?(x,z)=>Math.min(...polygons.map(polygon=>polygonDistance(polygon,x,z))):null;
  const {u:homeU,v:homeV}=terrainCoordinates([origin.x,origin.y,origin.z]);
  const reach=Math.max(...box.min.map(Math.abs),...box.max.map(Math.abs))+margin+2;
  const windowU=reach/(2*Math.PI*TOROIDAL_TERRAIN.majorRadius)*2,windowV=reach/(2*Math.PI*TOROIDAL_TERRAIN.tubeRadius)*2;
  return (u,v,padding=0)=>{
    const outer=cover(u,v,padding);
    if(outer===0||wrapped(u,homeU)>windowU||wrapped(v,homeV)>windowV)return outer;
    const {center,up}=terrainFrame(u,v);
    const distance=origin.y/up[1];
    const x=center[0]+up[0]*distance-origin.x,z=center[2]+up[2]*distance-origin.z;
    const clearance=outline?outline(x,z):Math.hypot(Math.max(box.min[0]-x,0,x-box.max[0]),Math.max(box.min[2]-z,0,z-box.max[2]));
    if(clearance<=padding+margin)return 0;
    return outer*fade(Math.min(1,(clearance-padding-margin)/.8));
  };
}
