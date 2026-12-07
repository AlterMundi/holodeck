import {BoxGeometry,Color,CylinderGeometry,Float32BufferAttribute,IcosahedronGeometry,Mesh,MeshStandardMaterial,SphereGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

function silhouette(name,draw){
  const parts=[];
  draw((geometry,color,x,y,z,angle=0)=>{
    if(geometry.index){
      const expanded=geometry.toNonIndexed();
      geometry.dispose();
      geometry=expanded;
    }
    geometry.rotateY(angle).translate(x,y,z);
    const tint=new Color(color),positions=geometry.getAttribute('position');
    const colors=new Float32Array(positions.count*3);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    parts.push(geometry);
  });
  const geometry=mergeGeometries(parts);
  for(const part of parts)part.dispose();
  const mesh=new Mesh(geometry,new MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85}));
  mesh.name=name;
  mesh.raycast=()=>{};
  return mesh;
}

export function companionLoadingMesh(mosaic){
  const ceramic=mosaic?0xd9cfc1:0xe9e5dd,brass=0xa57543,dark=0x252a30,teal=0x1e646b,cyan=0x91e4eb;
  const helmet=mosaic?0x65513a:ceramic;
  return silhouette('Navegante loading silhouette',add=>{
    const box=(w,h,d,color,x,y,z)=>add(new BoxGeometry(w,h,d),color,x,y,z);
    add(new IcosahedronGeometry(.235,1),helmet,0,1.04,0);
    box(.29,.09,.073,dark,0,1.06,.197);
    for(const side of [-1,1]){
      const x=side*.115;
      box(.043,.023,.012,cyan,side*.061,1.07,.236);
      box(.11,.25,.12,dark,x,.24,0);
      box(.15,.135,.195,brass,x,.079,.027);
      box(.13,.25,.13,ceramic,side*.259,.62,0);
      box(.115,.07,.12,brass,side*.259,.48,0);
    }
    box(.40,.36,.27,ceramic,0,.646,0);
    box(.33,.085,.28,brass,0,.48,0);
    box(.38,.51,.041,teal,0,.511,-.153);
    box(.029,.10,.029,brass,0,1.265,0);
    add(new IcosahedronGeometry(.026,0),cyan,0,1.322,0);
  });
}

export function houseLoadingMesh({width=4,depth=3,height=3,color='#a69071'}={}){
  return silhouette('House loading silhouette',add=>{
    add(new BoxGeometry(width,height,depth),color,0,height/2,0);
    const roof=new CylinderGeometry(0,1,1,4,1,false,Math.PI/4);
    const rise=Math.min(height*.32,width*.28);
    roof.scale(width/Math.SQRT2,rise,depth/Math.SQRT2);
    add(roof,0x774c3d,0,height+rise/2,0);
    add(new BoxGeometry(width*.23,height*.62,.025),0x453b35,0,height*.31,depth*.5+.014);
  });
}

export function residenceLoadingMesh(){
  const stone=0xe4d8bd,teal=0x255c64,brass=0xbb925f;
  return silhouette('Residence loading silhouette',add=>{
    add(new CylinderGeometry(21,22,1.8,24),stone,0,.9,0);
    add(new CylinderGeometry(19.5,19.5,11,24),stone,0,7.3,0);
    add(new CylinderGeometry(19.8,19.8,.65,24),brass,0,13.1,0);
    add(new CylinderGeometry(11,11,5,20),stone,0,15.5,0);
    add(new SphereGeometry(11,20,6,0,Math.PI*2,0,Math.PI/2).scale(1,.62,1),teal,0,18,0);
    add(new CylinderGeometry(.65,1.1,1.2,8),brass,0,25,0);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=Math.sin(a)*19,z=Math.cos(a)*19;
      add(new CylinderGeometry(1.6,1.75,13.5,8),stone,x,8.55,z);
      add(new CylinderGeometry(0,1.8,1.8,8),teal,x,16.1,z);
    }
    add(new BoxGeometry(7.3,8.4,5.5),stone,0,6,21);
    add(new BoxGeometry(3.3,5.6,.09),0x514132,0,4.6,23.8);
  });
}
