// Smooth a connected CAD surface without rounding across a sharp edge.
// Source vertex identities, triangle winding and triangle order are retained.
const creaseDot=Math.cos(35*Math.PI/180);
const nextCorner=i=>i%3===2?i-2:i+1;

export function creaseMatterNormals(positions,indices){
  const count=indices.length,vertexCount=positions.length/3;
  const parents=new Uint32Array(count),edgeOrder=new Uint32Array(count);
  const edgeKeys=new Float64Array(count);
  const faceNormals=new Float32Array(count),cornerAngles=new Float32Array(count);
  for(let i=0;i<count;i+=3){
    const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2];
    const ax=positions[b]-positions[a],ay=positions[b+1]-positions[a+1],az=positions[b+2]-positions[a+2];
    const bx=positions[c]-positions[a],by=positions[c+1]-positions[a+1],bz=positions[c+2]-positions[a+2];
    const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
    const twiceArea=Math.hypot(x,y,z);
    if(twiceArea){
      faceNormals[i]=x/twiceArea;
      faceNormals[i+1]=y/twiceArea;
      faceNormals[i+2]=z/twiceArea;
      const dot=ax*bx+ay*by+az*bz;
      cornerAngles[i]=Math.atan2(twiceArea,dot);
      cornerAngles[i+1]=Math.atan2(twiceArea,ax*ax+ay*ay+az*az-dot);
      cornerAngles[i+2]=Math.atan2(twiceArea,bx*bx+by*by+bz*bz-dot);
    }
    for(let j=i;j<i+3;j++){
      const first=indices[j],second=indices[nextCorner(j)];
      edgeKeys[j]=Math.min(first,second)*vertexCount+Math.max(first,second);
      parents[j]=edgeOrder[j]=j;
    }
  }

  const root=corner=>{
    while(parents[corner]!==corner){
      parents[corner]=parents[parents[corner]];
      corner=parents[corner];
    }
    return corner;
  };
  const join=(a,b)=>{
    const first=root(a),second=root(b);
    if(first!==second)parents[Math.max(first,second)]=Math.min(first,second);
  };

  edgeOrder.sort((a,b)=>edgeKeys[a]-edgeKeys[b]);
  for(let i=0;i<count;){
    const first=edgeOrder[i];
    let end=i+1;
    while(end<count&&edgeKeys[edgeOrder[end]]===edgeKeys[first])end++;
    // A boundary or non-manifold edge has no single neighboring face.
    if(end-i===2){
      const second=edgeOrder[i+1],j=nextCorner(first),k=nextCorner(second);
      if(indices[first]===indices[k]&&indices[second]===indices[j]){
        const a=first-first%3,b=second-second%3;
        const dot=faceNormals[a]*faceNormals[b]+faceNormals[a+1]*faceNormals[b+1]+faceNormals[a+2]*faceNormals[b+2];
        if(dot>=creaseDot){join(first,k);join(second,j);}
      }
    }
    i=end;
  }

  // Keep the first smoothing island at its source index. Add vertices only
  // for subsequent islands of that same source vertex.
  const assigned=new Uint8Array(vertexCount),island=new Uint32Array(count);
  const splitIndices=new Uint32Array(count);
  let vertexEnd=vertexCount;
  for(let i=0;i<count;i++){
    const r=root(i),vertex=indices[i];
    if(r===i){
      island[i]=assigned[vertex]?vertexEnd++:vertex;
      assigned[vertex]=1;
    }
    splitIndices[i]=island[r];
  }
  const splitPositions=vertexEnd===vertexCount?positions:new Float32Array(vertexEnd*3);
  if(splitPositions!==positions)splitPositions.set(positions);
  const normals=new Float32Array(vertexEnd*3);
  for(let i=0;i<count;i++){
    const index=splitIndices[i],dst=3*index,src=3*indices[i];
    if(index>=vertexCount){
      splitPositions[dst]=positions[src];
      splitPositions[dst+1]=positions[src+1];
      splitPositions[dst+2]=positions[src+2];
    }
    const face=i-i%3,angle=cornerAngles[i];
    normals[dst]+=faceNormals[face]*angle;
    normals[dst+1]+=faceNormals[face+1]*angle;
    normals[dst+2]+=faceNormals[face+2]*angle;
  }
  for(let i=0;i<normals.length;i+=3){
    const length=Math.hypot(normals[i],normals[i+1],normals[i+2]);
    if(length){normals[i]/=length;normals[i+1]/=length;normals[i+2]/=length;}
  }
  return {positions:splitPositions,indices:vertexEnd===vertexCount?indices:splitIndices,normals};
}
