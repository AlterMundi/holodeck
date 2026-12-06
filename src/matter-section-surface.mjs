import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,ShapeUtils,Vector2} from 'three';
import {indexMatterPart} from './matter-contact.mjs';

const segmentLimit=4096;
const contourLimit=192;
const settleTime=90;

function inside(point,loop){
  let contains=false;
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const a=loop[i],b=loop[j];
    if((a.y>point.y)!==(b.y>point.y)&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)contains=!contains;
  }
  return contains;
}

function removeStraightPoints(loop){
  return loop.filter((point,i)=>{
    const before=loop[(i+loop.length-1)%loop.length],after=loop[(i+1)%loop.length];
    const ax=point.x-before.x,az=point.y-before.y;
    const bx=after.x-point.x,bz=after.y-point.y;
    const extent=(Math.abs(ax)+Math.abs(az))*(Math.abs(bx)+Math.abs(bz));
    return ax*bx+az*bz<=0||Math.abs(ax*bz-az*bx)>extent*1e-12;
  });
}

function crossAt(a,b,height){
  if((a.y>=height)===(b.y>=height))return null;
  const low=a.y<b.y?a:b,high=a.y<b.y?b:a;
  if(high.y===height)return [high.x,high.z];
  const ratio=(height-low.y)/(high.y-low.y);
  return [low.x+(high.x-low.x)*ratio,low.z+(high.z-low.z)*ratio];
}

// A render-only plane intersection of a known closed part. A dangling,
// touching or oversized contour falls back to the original clipped mesh.
export function matterSectionGeometry(mesh,height,{expired=()=>false,faceUp=true}={}){
  const source=mesh.geometry;
  if(!mesh.userData.matterClosed)return null;
  if(!source.boundingBox)source.computeBoundingBox();
  if(height<=source.boundingBox.min.y||height>=source.boundingBox.max.y)return null;
  const nodes=new Map();
  const node=([x,z])=>{
    const key=x+','+z;
    let value=nodes.get(key);
    if(!value){
      value={point:new Vector2(x,z),neighbors:[]};
      nodes.set(key,value);
    }
    return value;
  };
  let visited=0,segments=0,rejected=false;
  indexMatterPart(source).shapecast({
    intersectsBounds:box=>box.min.y<height&&box.max.y>=height,
    intersectsTriangle:({a,b,c})=>{
      if((++visited%64===0&&expired())||segments>=segmentLimit)return rejected=true;
      const hits=[crossAt(a,b,height),crossAt(b,c,height),crossAt(c,a,height)].filter(Boolean);
      if(hits.length!==2)return false;
      const first=node(hits[0]),second=node(hits[1]);
      if(first===second)return false;
      if(first.neighbors.includes(second)||first.neighbors.length>=2||second.neighbors.length>=2)return rejected=true;
      first.neighbors.push(second);
      second.neighbors.push(first);
      segments++;
      return false;
    },
  });
  if(rejected||!segments||expired())return null;
  const contours=[],seen=new Set();
  for(const start of nodes.values()){
    if(seen.has(start)||!start.neighbors.length)continue;
    if(contours.length>=contourLimit||expired())return null;
    let prior=null,current=start;
    const loop=[];
    do{
      if(seen.has(current)||current.neighbors.length!==2)return null;
      seen.add(current);
      loop.push(current.point);
      const next=current.neighbors.find(neighbor=>neighbor!==prior);
      prior=current;
      current=next;
    }while(current!==start);
    const corners=removeStraightPoints(loop);
    const area=Math.abs(ShapeUtils.area(corners));
    if(corners.length<3||area<=0)return null;
    contours.push({loop:corners,area,parent:null,depth:0});
  }
  contours.sort((a,b)=>b.area-a.area);
  for(let i=1;i<contours.length;i++){
    const current=contours[i];
    for(let j=i-1;j>=0;j--){
      if(expired())return null;
      if(inside(current.loop[0],contours[j].loop)){
        current.parent=contours[j];
        current.depth=current.parent.depth+1;
        break;
      }
    }
  }
  const positions=[],indices=[];
  for(const contour of contours){
    if(expired())return null;
    if(contour.depth%2)continue;
    const holes=contours.filter(other=>other.parent===contour).map(other=>other.loop);
    const faces=ShapeUtils.triangulateShape(contour.loop,holes);
    if(!faces.length)return null;
    const points=[...contour.loop,...holes.flat()],offset=positions.length/3;
    for(const {x,y} of points)positions.push(Math.fround(x),height,Math.fround(y));
    for(const [a,b,c] of faces){
      const p=(offset+a)*3,q=(offset+b)*3,r=(offset+c)*3;
      const normal=(positions[q+2]-positions[p+2])*(positions[r]-positions[p])-
        (positions[q]-positions[p])*(positions[r+2]-positions[p+2]);
      if(!normal)continue;
      const order=(normal>0)===faceUp;
      indices.push(offset+a,offset+(order?b:c),offset+(order?c:b));
    }
  }
  if(expired()||!indices.length)return null;
  const geometry=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(positions,3)).setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export class MatterSectionSurface{
  constructor(){
    this.caps=new Map();
    this.slices=new Map();
  }

  invalidate(){
    for(const cap of this.caps.values())cap.visible=false;
    this.slices.clear();
  }

  clear(){
    // The model owner disposes attached geometry and materials.
    this.model=null;
    this.caps.clear();
    this.slices.clear();
  }

  update(model,now){
    if(model!==this.model){this.clear();this.model=model;}
    if(!model||model.cutHeight==null||model.presentation||model.mixer){
      this.invalidate();
      return;
    }
    // CAD parts are rigid, with an upright, uniformly scaled display frame.
    // Update the world heights before considering existing caps or queued work.
    model.group.updateMatrixWorld();
    let ready;
    for(const mesh of model.parts.values()){
      const material=mesh.material,plane=material.clippingPlanes?.[0];
      const matrix=mesh.matrixWorld.elements;
      const scaleY=matrix[5],planeOriginY=matrix[13];
      const usable=mesh.visible&&mesh.userData.matterClosed&&!mesh.isSkinnedMesh&&
        !mesh.morphTargetInfluences&&material.visible&&!material.transparent&&
        plane&&Math.abs(plane.normal.y)===1&&scaleY>0;
      const localHeight=usable?(-plane.constant/plane.normal.y-planeOriginY)/scaleY:null;
      const faceUp=usable&&plane.normal.y<0;
      let slice=this.slices.get(mesh);
      if(slice?.height!==localHeight||slice.faceUp!==faceUp){
        const cap=this.caps.get(mesh);
        if(cap)cap.visible=false;
        slice={mesh,height:localHeight,faceUp,start:now,attempts:0,done:!usable};
        this.slices.set(mesh,slice);
      }
      if(!ready&&!slice.done&&now-slice.start>=settleTime)ready=slice;
    }
    if(!ready)return;
    const {mesh,height,faceUp}=ready;
    const limit=performance.now()+7;
    let timedOut=false;
    const geometry=matterSectionGeometry(mesh,height,{faceUp,expired:()=>timedOut||=performance.now()>limit});
    ready.done=!!geometry||!timedOut||++ready.attempts>=2;
    if(!geometry)return;
    let cap=this.caps.get(mesh);
    if(cap){
      cap.geometry.dispose();
      cap.geometry=geometry;
    }else{
      const color=mesh.userData.matterColour.clone();
      const brightest=Math.max(color.r,color.g,color.b);
      // Adjust the exposed matte value without tinting the original finish.
      // Keep pale finishes below the linear RGB ceiling.
      const lift=1.5-.32*brightest;
      color.multiplyScalar(brightest*lift>.92?.92/brightest:lift);
      const material=new MeshStandardMaterial({color,
        roughness:.82,metalness:.03,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
      cap=new Mesh(geometry,material);
      cap.name='worktable-section-surface';
      cap.userData.matterSection=true;
      mesh.add(cap);
      this.caps.set(mesh,cap);
    }
    cap.visible=true;
  }
}
