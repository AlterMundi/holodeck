import {
  AdditiveBlending, BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Vector3,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import anchors from '../art/collection/anchors.json' with {type:'json'};

const cabinets=Object.entries(anchors).filter(([name])=>name.startsWith('shelf-')).map(([,value])=>value);
const warm=new Color('#ffc78d');
const backWarm=new Color('#df9d61');
// The cabinet back ends at x = -5.725. Leave 8 mm of depth separation.
const backX=-5.717;
const rackTop=2.294;
const shadedMaterials=new WeakSet();

function practical(y,z){
  // The upper opening has no covering shelf. Mount its lamp to the back instead.
  return y>1.8?{x:-5.704,y:rackTop-.047,z}:{x:-5.136,y:y+.613,z};
}

export function mountShelfPracticals(scene){
  const metals=[], glows=[];
  const tint=(geometry,color,alpha)=>{
    const rgb=[];
    for(let i=0;i<geometry.attributes.position.count;i++)rgb.push(color.r,color.g,color.b,alpha(i));
    geometry.setAttribute('color',new Float32BufferAttribute(rgb,4));
    // Batching the bar and the wash needs only positions and RGBA.
    for(const name of Object.keys(geometry.attributes))if(name!=='position'&&name!=='color')geometry.deleteAttribute(name);
    glows.push(geometry);
  };

  for(const [,y,z] of cabinets){
    const lamp=practical(y,z);
    metals.push(new BoxGeometry(.047,.036,1.40).translate(lamp.x,lamp.y,lamp.z));
    // Expose the opal below and just forward of the housing. The front face
    // stays readable at grazing angles on a reduced-resolution canvas.
    tint(new BoxGeometry(.031,.017,1.31).translate(
      lamp.x+.023,lamp.y-.018,lamp.z),warm,()=>.61);

    // Diffuse bounce on the actual recessed cabinet back. Fade to zero
    // before reaching the stiles, deck, and the next lamp.
    const columns=12, rows=7, points=[], indices=[], strengths=[];
    const bottom=y-.018, top=Math.min(y+.576,rackTop-.007);
    for(let row=0;row<=rows;row++){
      const v=row/rows;
      for(let column=0;column<=columns;column++){
        const u=column/columns;
        points.push(backX,bottom+(top-bottom)*v,z+(u-.5)*1.63);
        strengths.push(Math.sin(Math.PI*u)**1.3*Math.sin(Math.PI*v)**.9*(.075+.20*v));
        if(column===columns||row===rows)continue;
        const a=row*(columns+1)+column, b=a+columns+1;
        indices.push(a,b,b+1,a,b+1,a+1);
      }
    }
    const spill=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(points,3));
    spill.setIndex(indices);
    tint(spill,backWarm,i=>strengths[i]);
  }

  const group=new Group();
  group.name='matter-shelf-practicals';
  const metal=new Mesh(mergeGeometries(metals),new MeshStandardMaterial({
    color:0x524031,roughness:.42,metalness:.32,
  }));
  const glow=new Mesh(mergeGeometries(glows),new MeshBasicMaterial({
    vertexColors:true,transparent:true,blending:AdditiveBlending,depthWrite:false,
  }));
  for(const geometry of [...metals,...glows])geometry.dispose();
  for(const mesh of [metal,glow]){mesh.raycast=()=>{};group.add(mesh);}
  scene.add(group);
  return ()=>{
    group.removeFromParent();
    for(const mesh of [metal,glow]){mesh.geometry.dispose();mesh.material.dispose();}
  };
}

export function shadeShelfRepresentative(group,anchor){
  if(!cabinets.some(([x,y,z])=>anchor.x===x&&anchor.y===y&&anchor.z===z))return;
  const {x,y,z}=practical(anchor.y,anchor.z);
  const source={value:new Vector3(x,y-.029,z)};
  const materials=new Set();
  group.traverse(node=>{
    if(node.isMesh)for(const material of [node.material].flat()){
      if(material?.isMeshStandardMaterial||material?.isMeshLambertMaterial)materials.add(material);
    }
  });
  for(const material of materials){
    // GLTFLoader parses each edition into materials owned by this display.
    if(shadedMaterials.has(material))continue;
    shadedMaterials.add(material);
    const compile=material.onBeforeCompile, key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'|matter-practical-v1';
    material.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.matterShelfSource=source;
      shader.fragmentShader='uniform vec3 matterShelfSource;\n'+shader.fragmentShader.replace(
        '#include <lights_fragment_end>',`#include <lights_fragment_end>
        vec3 shelfDelta = (viewMatrix * vec4(matterShelfSource, 1.0)).xyz + vViewPosition;
        float shelfDistanceSquared = max(dot(shelfDelta, shelfDelta), 0.025);
        float shelfCosine = max(dot(normal, shelfDelta * inversesqrt(shelfDistanceSquared)), 0.0);
        float shelfFill = (0.055 + 0.34 * shelfCosine) / (1.0 + 3.0 * shelfDistanceSquared);
        #ifdef STANDARD
          shelfFill *= 1.0 - metalnessFactor;
        #endif
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.79, 0.58) * shelfFill;`);
    };
    material.needsUpdate=true;
  }
}
