import {Group,Mesh,MeshStandardMaterial} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const plaqueStyle={
  y:'2.50',z:'.136',width:'1.10',height:'.23','font-size':'14',padding:'4',
  alignment:'center',color:'#202629','font-color':'#fff0d2',emissive:'.13','cast-shadows':'false',
};

function frameBatch(specs,finish){
  const pieces=specs.map(([x,y,z,width,height,depth,radius])=>
    new RoundedBoxGeometry(width,height,depth,1,radius).translate(x,y,z));
  const geometry=mergeGeometries(pieces);
  for(const piece of pieces)piece.dispose();
  const mesh=new Mesh(geometry,new MeshStandardMaterial(finish));
  mesh.raycast=()=>{};
  return mesh;
}

export function bindMatterReturnFinish(exit){
  const parent=exit?.getContainer?.();
  const plaque=exit?.querySelector(':scope > m-label');
  const nativeParts=exit?.querySelectorAll(':scope > m-cube')??[];
  const leaf=Array.from(nativeParts,cube=>cube.getContainer?.());
  if(!parent||!plaque||leaf.length!==2||leaf.some(part=>!part))return null;

  // The MML marker supplies the door's authored visual origin and title.
  // These parts sit inside its existing dressed stone surround.
  const finish=new Group();
  finish.name='matter-return-finish';
  const jambs=[-.746,.746];
  finish.add(
    frameBatch([
      ...jambs.map(x=>[x,1.5625,.072,.158,2.935,.145,.025]),
      [0,3.01,.075,1.66,.163,.15,.022],
      [0,.113,.174,1.66,.026,.40,.01],
      [0,2.50,.104,1.23,.307,.058,.025],
    ],{color:0x303638,roughness:.47,metalness:.30}),
    frameBatch([
      [0,1.57,-.018,1.46,2.90,.128,.035],
      [0,1.77,.056,1.18,1.60,.044,.019],
      [0,.54,.056,1.18,.73,.044,.019],
    ],{color:0x202e34,roughness:.63,metalness:.12}),
    frameBatch([
      [0,1.17,.080,1.20,.038,.022,.008],
      [.43,1.21,.101,.16,.26,.045,.016],
      [.455,1.22,.147,.124,.042,.064,.014],
    ],{color:0xa77f50,roughness:.41,metalness:.30}),
    frameBatch(jambs.map(x=>[x,1.58,.151,.025,1.99,.024,.008]),
      {color:0xedb774,roughness:.42,emissive:0xffbb69,emissiveIntensity:.27}),
  );

  const oldVisibility=leaf.map(part=>part.visible);
  const oldAttributes=Object.keys(plaqueStyle).map(key=>[key,plaque.getAttribute(key)]);
  for(const part of leaf)part.visible=false;
  for(const [key,value] of Object.entries(plaqueStyle))plaque.setAttribute(key,value);
  parent.add(finish);
  return ()=>{
    finish.removeFromParent();
    for(const part of finish.children){part.geometry.dispose();part.material.dispose();}
    leaf.forEach((part,index)=>{part.visible=oldVisibility[index];});
    for(const [key,value] of oldAttributes){
      if(value===null)plaque.removeAttribute(key);
      else plaque.setAttribute(key,value);
    }
  };
}
