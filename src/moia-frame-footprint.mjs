import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';

// Ground outline of a one-frame Moia candidate: two convex hulls in the
// ship-local xz plane, one of every exterior LOD0 vertex below the given
// height (legs and their instances included) and one of the ramp collider. World plants
// are kept off this outline instead of the hull's whole bounding box.
const applyMatrix=(m,[x,y,z])=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
function compose([tx,ty,tz],[qx,qy,qz,qw],[sx,sy,sz]){
  const x2=qx+qx,y2=qy+qy,z2=qz+qz,xx=qx*x2,xy=qx*y2,xz=qx*z2,yy=qy*y2,yz=qy*z2,zz=qz*z2,wx=qw*x2,wy=qw*y2,wz=qw*z2;
  return [(1-(yy+zz))*sx,(xy+wz)*sx,(xz-wy)*sx,0,(xy-wz)*sy,(1-(xx+zz))*sy,(yz+wx)*sy,0,(xz+wy)*sz,(yz-wx)*sz,(1-(xx+yy))*sz,0,tx,ty,tz,1];
}
const multiply=(a,b)=>{const o=new Array(16).fill(0);for(let r=0;r<4;r++)for(let c=0;c<4;c++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;};

function convexHull(points){
  const p=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lower=[],upper=[];
  for(const q of p){while(lower.length>1&&cross(lower.at(-2),lower.at(-1),q)<=0)lower.pop();lower.push(q);}
  for(const q of p.reverse()){while(upper.length>1&&cross(upper.at(-2),upper.at(-1),q)<=0)upper.pop();upper.push(q);}
  return lower.slice(0,-1).concat(upper.slice(0,-1));
}

export async function frameFootprint(bytes,height=1.6){
  await MeshoptDecoder.ready;
  const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
  const document=await io.readBinary(new Uint8Array(bytes));
  const shell=[],ramp=[];
  const exterior=node=>{for(let n=node;n;n=n.getParentNode())if(n.getExtras()?.role==='exterior')return n.getExtras().lod===0;return false;};
  for(const node of document.getRoot().listNodes()){
    const mesh=node.getMesh();
    if(!mesh||!(exterior(node)||node.getName()==='collider_ramp'))continue;
    const world=node.getWorldMatrix();
    const instancing=node.getExtension('EXT_mesh_gpu_instancing');
    let matrices=[world];
    if(instancing){
      const t=instancing.getAttribute('TRANSLATION'),r=instancing.getAttribute('ROTATION'),s=instancing.getAttribute('SCALE');
      const count=(t??r??s).getCount();
      matrices=Array.from({length:count},(_,i)=>multiply(world,compose(t?t.getElement(i,[]):[0,0,0],r?r.getElement(i,[]):[0,0,0,1],s?s.getElement(i,[]):[1,1,1])));
    }
    for(const primitive of mesh.listPrimitives()){
      const position=primitive.getAttribute('POSITION');
      for(const m of matrices)for(let i=0;i<position.getCount();i++){
        const [x,y,z]=applyMatrix(m,position.getElement(i,[]));
        if(node.getName()==='collider_ramp')ramp.push([x,z]);else if(y<height)shell.push([x,z]);
      }
    }
  }
  // The visual ramp belongs to the exterior mesh: leave it to the ramp hull.
  const r=ramp.reduce((b,[x,z])=>[Math.min(b[0],x),Math.max(b[1],x),Math.min(b[2],z),Math.max(b[3],z)],[Infinity,-Infinity,Infinity,-Infinity]);
  const body=ramp.length?shell.filter(([x,z])=>!(x>r[0]-.4&&x<r[1]+.4&&z>r[2]-.4&&z<r[3])):shell;
  const round=polygon=>polygon.map(([x,z])=>[Math.round(x*100)/100,Math.round(z*100)/100]);
  return [body,ramp].filter(points=>points.length>2).map(points=>round(convexHull(points)));
}
