import {
  BoxGeometry, BufferGeometry, Color, DataTexture, Float32BufferAttribute, Group, IcosahedronGeometry,
  LinearFilter, LinearMipmapLinearFilter, RGFormat, UnsignedByteType,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Vector3,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createWoodlandShade} from './toroidal-woodland-shade.mjs';
import {usePineBark} from './toroidal-pine-bark.mjs';
import {toroidalAirColor} from './toroidal-air.mjs';
import {toroidalRotation} from './toroidal-locomotion.mjs';
import {
  INNER_WOODLANDS, districtLotClearance, linternaGrassCover, unmaskedExterior, TOROIDAL_TERRAIN, residenceCoordinates, residenceLocal, residencePlantClearance, terrainCoordinates, terrainElevation, terrainFrame, terrainPosition, terrainTrail,
  terrainWoodland, woodlandCoordinates,
} from './toroidal-terrain.mjs';

const TAU=2*Math.PI;
const spacing=8;
const trunkDepth=.40;
const trunkWidth=.048;
const chunkSize=42;
const maxRange=640;
const skylineRange=3900;
const skylineTransitionRange=120;
const skylineReturnMargin=8;
const treeNightLightScale=.66;

function sample(x,z,salt){
  let n=Math.imul(x,0x6d2b79f5)^Math.imul(z,0x85ebca6b)^TOROIDAL_TERRAIN.seed^salt;
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}

// Every graphics profile uses these same trunks, roots and silhouette sizes.
export function woodlandTrees(){
  const trees=[];
  for(let row=-41;row<=21;row++)for(let col=-30;col<=29;col++){
    const pick=salt=>sample(col,row,salt);
    const x=(col+.12+.76*pick(17))*spacing;
    const z=(row+.12+.76*pick(41))*spacing;
    const {u,v}=woodlandCoordinates(x,z);
    const h=terrainElevation(u,v);
    const belt=terrainWoodland(u,v,h);
    if(belt<.16||pick(708)>belt*.77||terrainTrail(u,v)>.025||districtLotClearance(x,z,2))continue;
    const rise=(dx,dz)=>{
      const around=woodlandCoordinates(x+dx,z+dz);
      return terrainElevation(around.u,around.v);
    };
    if(Math.hypot(rise(2,0)-rise(-2,0),rise(0,2)-rise(0,-2))>2.8)continue;
    const sapling=pick(71)<.12+.47*(1-belt);
    const height=sapling?3.1+pick(84)*2.6:6.4+pick(94)**.85*6.4;
    trees.push({x,z,u,v,h,height,width:height*(.78+pick(97)*.42),yaw:pick(27)*TAU,tint:pick(21)});
  }
  return trees;
}

export function plantedWoodlandTrees(){
  const trees=woodlandTrees();
  const place=(tree,x,y)=>{
    const {u,v}=residenceCoordinates(x,y);
    const {majorRadius,tubeRadius}=TOROIDAL_TERRAIN;
    return {...tree,u,v,x:(.25-v)*TAU*(tubeRadius+18),z:(u-Math.round(u))*TAU*majorRadius,h:terrainElevation(u,v)};
  };
  const araucarias=[
    [-43,-16,31,29],[42,-24,29,25],[-40,28,36,30],[38,35,34,31],[4,46,32,27],
  ].map(([x,y,height,width],index)=>place({height,width,araucaria:true,yaw:index*.87,tint:.65},x,y));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const open=[],displaced=[];
  for(const tree of trees){
    if(residencePlantClearance(tree.u,tree.v,2.4+tree.width*.28)||
      araucarias.some(tall=>distance(tree,tall)<5.5))displaced.push(tree);
    else open.push(tree);
  }
  const occupied=[...open,...araucarias];
  const candidates=[];
  for(const radius of [39,46,53,60,67,74]){
    const count=Math.floor(TAU*radius/7);
    for(let index=0;index<count;index++){
      const angle=TAU*(index+.38)/count;
      const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
      const position=place({},x,y);
      if((y<-24&&Math.abs(x)<18)||residencePlantClearance(position.u,position.v,6)||
        position.h<TOROIDAL_TERRAIN.waterLevel+4||terrainTrail(position.u,position.v)>.025)continue;
      candidates.push({x,y,position});
    }
  }
  for(const tree of displaced){
    const from=residenceLocal(tree.u,tree.v);
    const ordered=candidates.map(candidate=>({position:candidate.position,distance:Math.hypot(candidate.x-from.x,candidate.y-from.y)}))
      .sort((a,b)=>a.distance-b.distance);
    const next=ordered.find(({position})=>occupied.every(other=>distance(position,other)>6.1));
    if(next)occupied.push({...tree,...next.position});
  }
  return occupied;
}

// Fixed angular cells make the far crowns and walkable trunks use the same
// roots. Overlapping stands cover one set of cells without duplicate trees.
export function innerWoodlandTrees(){
  const trees=[],visited=new Set();
  const columns=460,rows=160;
  for(const stand of INNER_WOODLANDS){
    const west=Math.floor((stand.u-stand.along)*columns);
    const east=Math.ceil((stand.u+stand.along)*columns);
    const south=Math.floor((stand.v-stand.across)*rows);
    const north=Math.ceil((stand.v+stand.across)*rows);
    for(let row=south;row<north;row++)for(let col=west;col<east;col++){
      const key=row*columns+col;
      if(visited.has(key))continue;
      visited.add(key);
      const pick=salt=>sample(col,row,salt^0x2b5863);
      const u=(col+.1+.8*pick(17))/columns,v=(row+.1+.8*pick(41))/rows;
      const h=terrainElevation(u,v),belt=terrainWoodland(u,v,h);
      if(belt<.25||pick(708)>belt*.87)continue;
      const riseU=terrainElevation(u+.00022,v)-terrainElevation(u-.00022,v);
      const riseV=terrainElevation(u,v+.00060)-terrainElevation(u,v-.00060);
      if(Math.hypot(riseU,riseV)>2.8)continue;
      const height=6+10*pick(94)**.8;
      trees.push({u,v,h,height,width:height*(.82+.46*pick(97)),yaw:pick(27)*TAU,tint:pick(21),inner:true});
    }
  }
  return trees;
}

function evergreenGeometry(detail,spreading=false,araucaria=false){
  const positions=[],colors=[],needles=[],bark=[];
  const shade=new Color();
  const trunk=0x534134;
  const foliage=[0x375443,0x425d45,0x4a674a,0x587348,0x668155,0x738c58];
  const triangle=(a,b,c,tint,value,chart,barkChart)=>{
    positions.push(...a,...b,...c);
    bark.push(...(barkChart??[0,-1,0,-1,0,-1]));
    if(detail===2)needles.push(...(chart??[0,-1,0,-1,0,-1]));
    shade.setHex(tint);
    for(const light of typeof value==='number'?[value,value,value]:value){
      colors.push(shade.r*light,shade.g*light,shade.b*light);
    }
  };
  const sides=[5,7,9][detail];
  const whorls=(araucaria?[4,5,7]:spreading?[3,4,5]:[3,5,6])[detail];
  const whorlBase=t=>araucaria?.43+.48*t:spreading?.27+.45*t:.21+.51*t;
  const whorlLean=t=>spreading?.12*t*t:0;
  const stemHeight=araucaria?.99:detail?.88:trunkDepth+.12;
  const stem=[{height:-.055,x:0,z:0}];
  if(detail&&spreading){
    for(let band=0;band<whorls;band++){
      const t=band/(whorls-1),lean=whorlLean(t);
      stem.push({height:whorlBase(t)+.008,x:lean,z:-.4*lean});
    }
  }
  stem.push({height:stemHeight,x:detail&&spreading?.132:0,z:detail&&spreading?-.058:0});
  const ring=({height,x,z},angle)=>{
    const taper=(height+.055)/(stemHeight+.055);
    const radius=(1-taper)*trunkWidth*.68+taper*.008;
    return [x+Math.cos(angle)*radius,height,z+Math.sin(angle)*radius];
  };
  for(let segment=1;segment<stem.length;segment++){
    for(let i=0;i<sides;i++){
      const a=i*TAU/sides,b=(i+1)*TAU/sides;
      const foot=ring(stem[segment-1],a),nextFoot=ring(stem[segment-1],b);
      const top=ring(stem[segment],a),nextTop=ring(stem[segment],b);
      const u=i/sides,right=(i+1)/sides;
      const baseV=stem[segment-1].height+.055,topV=stem[segment].height+.055;
      triangle(foot,top,nextFoot,trunk,.95,undefined,[u,baseV,u,topV,right,baseV]);
      triangle(top,nextTop,nextFoot,trunk,.95,undefined,[u,topV,right,topV,right,baseV]);
    }
  }
  for(let band=0;band<whorls;band++){
    const t=band/(whorls-1);
    const base=whorlBase(t);
    const radius=araucaria?.34*(.60+.40*Math.sin(Math.PI*t))*(1-.55*t**4):
      spreading?.345*(1-.76*t**1.6):.254*(1-.79*t);
    const lean=whorlLean(t);
    const crown=(r,y,a)=>[Math.cos(a)*r+lean,y,Math.sin(a)*r-.4*lean];
    const apex=[lean+.025*t,band===whorls-1?1:base+(araucaria?.054:spreading?.18:.23),-.026*t-.4*lean];
    const spokeCount=detail===2?10:detail===1?7:4;
    const turn=(araucaria?.47:2.399963)*band;
    const tint=foliage[Math.round(t*(foliage.length-1))];
    const canopyShade=.68+.32*t;
    for(let i=0;i<spokeCount;i++){
      const a=turn+i*TAU/spokeCount;
      // Sample the same broad limb shapes in every pine mesh. Spoke
      // numbers change with detail, while azimuth and crown height do not.
      const crownPhase=2*a+2.4*t;
      const spread=araucaria?.88+.17*Math.sin(i*3.7+band*4.4):
        spreading?.95+.17*Math.cos(a-.7)+.105*Math.sin(crownPhase):
        .91+.065*Math.cos(a+.8)+.115*Math.sin(crownPhase);
      const drop=araucaria?.032*Math.sin(i*3.7+band*4.4):
        (spreading?-.069:-.047)+.03*Math.cos(crownPhase+.8);
      const tip=crown(radius*spread,base+drop,a);
      const span=TAU/spokeCount;
      const left=crown(radius*(spreading?.73:.64),base+.042,a-span*.5);
      const right=crown(radius*(spreading?.73:.64),base+.042,a+span*.5);
      const scale=canopyShade*(.81+.25*Math.sin(i*2.71+band)**2);
      if(detail&&band<whorls-1){
        // Offset the needle lobes from their branch so the sky breaks
        // through the whorl. The low tier still carries the original trunk.
        const branchLength=radius*spread;
        const cos=Math.cos(a),sin=Math.sin(a);
        const point=(along,side,lift)=>[
          lean+branchLength*(along*cos-side*sin),
          base+.042+along*drop+lift,
          -.4*lean+branchLength*(along*sin+side*cos),
        ];
        if(detail===2){
          const startLeft=point(0,-.018,-.034),startRight=point(0,.018,-.034);
          const branchTip=point(.79,0,-.043);
          triangle(startLeft,startRight,branchTip,trunk,.42);
          triangle(startRight,startLeft,branchTip,trunk,.53);
        }
        const lobes=detail===2?[[.37,-.06,.20],[.65,.08,.18],[.96,-.02,.13]]:
          [[.45,-.035,.21],[.94,.06,.20]];
        for(const [order,[reach,offset,width]] of lobes.entries()){
          const flip=(i+band)%2?1:-1;
          const side=offset*flip;
          const ridge=point(reach-.29,side,.103-.018*order);
          const tipOffset=.025*(araucaria?Math.sin(i*4+band+order):Math.sin(3*a+4*t+order));
          const lobeTip=point(reach+tipOffset,side,(araucaria?-.035:-.048)-.011*order);
          // Carry the width forward along the outer twigs so the
          // needle clusters taper at the tip rather than forming wedges.
          const left=point(reach-(araucaria?.21:.15),side-width,-.025);
          const right=point(reach-(araucaria?.18:.13),side+width,-.011);
          const belly=point(reach-.29,side,.020);
          const value=scale*(.91+.09*Math.sin(i*4.71+band+order*2.2));
          triangle(ridge,lobeTip,left,tint,[.74*value,1.22*value,.96*value],[.5,0,.5,1,0,.32]);
          triangle(ridge,right,lobeTip,tint,[.74*value,.99*value,1.22*value],[.5,0,1,.40,.5,1]);
          triangle(belly,left,lobeTip,tint,[.56*value,.86*value,1.06*value],[.5,0,0,.32,.5,1]);
          triangle(belly,lobeTip,right,tint,[.56*value,1.06*value,.86*value],[.5,0,.5,1,1,.40]);
        }
        continue;
      }
      triangle(apex,tip,left,tint,scale);
      triangle(apex,right,tip,tint,scale*1.13);
      const center=[lean,base+.047,-.4*lean];
      triangle(center,left,tip,tint,scale*.70);
      triangle(center,tip,right,tint,scale*.70);
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setAttribute('pineBarkUV',new Float32BufferAttribute(bark,2));
  if(detail===2)geometry.setAttribute('pineNeedleUV',new Float32BufferAttribute(needles,2));
  geometry.computeVertexNormals();
  const normal=geometry.getAttribute('normal');
  const stemSlope=(trunkWidth*.68-.008)/(stemHeight+.055);
  const radial=new Vector3();
  for(let index=0;bark[index*2+1]>=0;index++){
    const angle=bark[index*2]*TAU;
    radial.set(Math.cos(angle),stemSlope,Math.sin(angle)).normalize();
    normal.setXYZ(index,radial.x,radial.y,radial.z);
  }
  return geometry;
}

function pineNeedleTexture(){
  const size=128,pixels=new Uint8Array(size*size*2);
  const draw=(x,y,endX,endY,width,tone)=>{
    const dx=endX-x,dy=endY-y,span=dx*dx+dy*dy;
    for(let row=Math.max(0,Math.floor(size*(Math.min(y,endY)-width)));row<size&&row<size*(Math.max(y,endY)+width);row++){
      for(let col=Math.max(0,Math.floor(size*(Math.min(x,endX)-width)));col<size&&col<size*(Math.max(x,endX)+width);col++){
        const offsetX=(col+.5)/size-x,offsetY=(row+.5)/size-y;
        const t=Math.max(0,Math.min(1,(offsetX*dx+offsetY*dy)/span));
        const distance=Math.hypot(offsetX-t*dx,offsetY-t*dy);
        const coverage=Math.round(255*Math.max(0,Math.min(1,(width*(1-.72*t)-distance)*size+1)));
        const at=(row*size+col)*2;
        if(coverage>pixels[at]){
          pixels[at]=coverage;
          pixels[at+1]=tone;
        }
      }
    }
  };
  for(let tuft=0;tuft<18;tuft++){
    for(const side of [-1,1]){
      const seed=sample(tuft,side,8201);
      const root=.028+tuft*.048+.025*seed;
      const reach=(.40-.24*root)*(.71+.29*sample(tuft,side,957));
      draw(.5,root,.5+side*reach,Math.min(.996,root+.16+.09*seed),.019+.005*seed,100+Math.round(141*seed));
    }
  }
  draw(.5,0,.5,.996,.032,110);
  const texture=new DataTexture(pixels,size,size,RGFormat,UnsignedByteType);
  texture.magFilter=LinearFilter;
  texture.minFilter=LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

function usePineNeedles(material,atlas){
  const compile=material.onBeforeCompile;
  material.customProgramCacheKey=()=> 'toroidal-pine-needle-chart';
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer);
    atlas.value??=pineNeedleTexture();
    shader.uniforms.pineNeedles=atlas;
    const chart='varying vec2 pineNeedleChart;';
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\n'+chart+'\nattribute vec2 pineNeedleUV;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\npineNeedleChart=pineNeedleUV;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\n'+chart+'\nuniform sampler2D pineNeedles;')
      .replace('#include <alphatest_fragment>',`
        #include <alphatest_fragment>
        vec2 needleDX=dFdx(pineNeedleChart),needleDY=dFdy(pineNeedleChart);
        float needleDetail=1.0-smoothstep(.025,.105,max(length(needleDX),length(needleDY)));
        if(pineNeedleChart.y>=0.0&&needleDetail>.001){
          vec2 needle=textureGrad(pineNeedles,pineNeedleChart,needleDX,needleDY).rg;
          if(needle.r<mix(0.0,.38,needleDetail))discard;
          diffuseColor.rgb*=mix(1.0,mix(.77,1.28,needle.g),needleDetail);
        }`);
  };
}

// Offset the two closed skirts so the lower branches and the leader
// stay distinct from several angles without adding silhouette triangles.
function skylineGeometry(spreading=false){
  const positions=[],colors=[];
  const base=new Color(),leader=new Color();
  for(const [tier,height,radius,tipY,baseTint,tipTint] of [
    [0,.19,.224,.74,0x344d3d,0x567348],
    [1,.53,.146,1.00,0x465f44,0x70905a],
  ]){
    base.setHex(baseTint);leader.setHex(tipTint);
    const rim=side=>{
      const angle=(side+tier*.5)*TAU/5;
      const width=radius*(spreading?1.32:1)*(1+.12*Math.sin(side*TAU/5*2+tier));
      const lean=spreading?height*.13:0;
      return [lean+width*Math.cos(angle),height+.04*Math.sin(side*TAU/5+tier),width*Math.sin(angle)-lean*.4];
    };
    const lead=spreading?tipY*.145:0;
    const apex=[lead,tipY,-lead*.50];
    const under=spreading?height*.13:0;
    for(let side=0;side<5;side++){
      const east=rim(side),west=rim(side+1);
      positions.push(...east,...apex,...west,...west,under,height,-under*.4,...east);
      colors.push(base.r,base.g,base.b,leader.r,leader.g,leader.b,base.r,base.g,base.b);
      for(let vertex=0;vertex<3;vertex++)colors.push(base.r*.68,base.g*.68,base.b*.68);
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const {center,radius}=geometry.boundingSphere;
  // Include the widest point of the vertex shader's transition.
  geometry.boundingSphere.radius=1.13*radius+.13*Math.hypot(center.x,center.z);
  return geometry;
}

function skylineMaterial(daylight,sun,viewer){
  const material=new MeshBasicMaterial({vertexColors:true,fog:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.woodlandDaylight=daylight;
    shader.uniforms.woodlandSun=sun;
    shader.uniforms.woodlandViewer=viewer;
    const varyings='varying vec4 vWoodlandAir;';
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\n'+varyings+'\nuniform vec3 woodlandSun;\nuniform vec3 woodlandViewer;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 root=(modelMatrix*instanceMatrix[3]).xyz;
        // The low lit mesh has a wider envelope. Ease it into the
        // existing skyline silhouette without moving the tree's root.
        float nearCrown=1.0-smoothstep(640.0,900.0,distance(root,woodlandViewer));
        transformed.xz*=1.0+.13*nearCrown;`)
      .replace('#include <project_vertex>',`#include <project_vertex>
        float radial=max(length(root.xz),.001);
        vec2 ring=root.xz/radial;
        vec2 tube=normalize(vec2(radial-${TOROIDAL_TERRAIN.majorRadius.toFixed(1)},root.y));
        vec3 along=vec3(-ring.y,0.0,ring.x);
        vec3 up=vec3(ring.x*tube.x,tube.y,ring.y*tube.x);
        vec3 around=vec3(-ring.x*tube.y,tube.x,-ring.y*tube.y);
        vec3 sun=woodlandSun.x*along+woodlandSun.y*up+woodlandSun.z*around;
        vec3 eye=normalize(cameraPosition-root);
        vec3 normalWorld=normalize(mat3(modelMatrix*instanceMatrix)*normal);
        vWoodlandAir=vec4(length(mvPosition.xyz),dot(-eye,sun),dot(normalWorld,sun),nearCrown);`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\n'+varyings+'\nuniform float woodlandDaylight;'+toroidalAirColor)
      .replace('#include <opaque_fragment>',`
        float haze=(1.0-exp(-vWoodlandAir.x/2650.0))*.56;
        float wrap=clamp(vWoodlandAir.z*.5+.5,0.0,1.0);
        float sunlight=mix(.84,1.08,wrap);
        // The lit crown is darker after sunset at the handoff. Ease back
        // to the original night palette with the same envelope as the crown.
        float night=1.0-smoothstep(0.0,.24,woodlandDaylight);
        float nightBalance=mix(.28,.16,vWoodlandAir.w*night);
        vec3 crown=outgoingLight*mix(nightBalance,.94*sunlight,woodlandDaylight);
        outgoingLight=mix(crown,toroidalAir(vWoodlandAir.y,woodlandDaylight),haze);
        #include <opaque_fragment>`);
  };
  return material;
}

function placeTree(transform,tree){
  transform.position.fromArray(terrainPosition(tree.u,tree.v,tree.h));
  toroidalRotation(transform.position,tree.yaw,transform.quaternion);
  transform.scale.set(tree.width,tree.height,tree.width);
  transform.updateMatrix();
}

const undergrowthBudget=384;

function undergrowthGeometry(){
  const lobes=[
    [-.39,.28,.10,.47,.39,.36,0x42663d],
    [.32,.32,-.20,.52,.43,.41,0x456f43],
    [-.15,.47,-.21,.44,.44,.34,0x567d47],
    [.22,.20,.38,.43,.27,.34,0x355936],
    [-.47,.16,-.32,.38,.29,.30,0x4c7040],
  ];
  const pieces=lobes.map(([x,y,z,w,h,d,tint],index)=>{
    const geometry=new IcosahedronGeometry(1,0).rotateY(index*.76).scale(w,h,d).translate(x,y,z);
    const vertices=geometry.getAttribute('position');
    const color=new Color(tint),colors=[];
    for(let vertex=0;vertex<vertices.count;vertex++){
      const light=.57+.48*Math.max(0,vertices.getY(vertex));
      colors.push(color.r*light,color.g*light,color.b*light);
    }
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    return geometry;
  });
  const geometry=mergeGeometries(pieces);
  for(const piece of pieces)piece.dispose();
  return geometry;
}

function fernGeometry(){
  const positions=[],colors=[];
  const root=new Color(0x2c4b34),tip=new Color(0x93ac64),color=new Color();
  const vertex=(point,t,value)=>{
    positions.push(...point);
    colors.push(...color.copy(root).lerp(tip,t).multiplyScalar(value).toArray());
  };
  const triangle=(a,b,c,t,values)=>{
    const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    vertex(a,t,values[0]);
    vertex(up>=0?b:c,t,values[up>=0?1:2]);
    vertex(up>=0?c:b,t,values[up>=0?2:1]);
  };
  for(let i=0;i<7;i++){
    const angle=i*2.39996+.26*(sample(i,31,97)-.5);
    const x=Math.cos(angle),z=Math.sin(angle);
    const length=.57+.24*sample(i,19,63);
    const lift=i<2?.43+.12*sample(i,25,81):.61+.32*sample(i,25,81);
    const curve=.20*(sample(i,26,91)-.5);
    const point=(t,side=0,fold=0)=>{
      const radius=length*t;
      const cross=side+curve*t*t;
      const height=lift*(.24*t+.79*Math.sin(Math.PI*.97*t));
      return [x*radius-z*cross,height+fold+side*.19*t,z*radius+x*cross];
    };
    // A narrow curved rib connects staggered pinnae to the same grounded crown.
    const rib=[0,.20,.42,.65,.84,1];
    for(let station=1;station<rib.length;station++){
      const j=rib[station-1],k=rib[station];
      const a=point(j,-.021*(1-j)),b=point(j,.021*(1-j));
      const c=point(k,-.021*(1-k)),d=point(k,.021*(1-k));
      triangle(a,b,c,k*.72,[.74,.88,.88]);
      if(k<1)triangle(c,b,d,k*.72,[.83,.94,.92]);
    }
    const rows=i<2?4:5;
    for(let leaf=0;leaf<rows;leaf++)for(const side of [-1,1]){
      const t=.18+leaf*.137+(side===1?.022:0);
      const span=side*(.073+.164*Math.sin(Math.PI*t))*Math.sqrt(1-t);
      const base=point(t);
      const outer=point(t+.087*(1-t)+.028,span,.012);
      const lead=point(t+.075,span*.48,-.026);
      const trail=point(t-.034,span*.57,-.035);
      // Fold the leaflet across the rib-to-tip line. Adjacent opaque faces
      // carry two values and the gaps between leaves keep a notched outline.
      const maturity=.32+t*.62;
      triangle(base,lead,outer,maturity,[.76,.90,1.03]);
      triangle(base,outer,trail,maturity,[.73,1.03,.78]);
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const normal=geometry.getAttribute('normal');
  const value=new Vector3();
  for(let index=0;index<normal.count;index++){
    value.fromBufferAttribute(normal,index);
    value.y=Math.abs(value.y)+.38;
    value.normalize();
    normal.setXYZ(index,value.x,value.y,value.z);
  }
  return geometry;
}

function undergrowthFor(trees,exteriorCover){
  const plants=[],transform=new Object3D();
  for(const {u,v,h,tint,point,yaw} of trees){
    if(tint<.25)continue;
    const {alongRing,aroundTube}=terrainFrame(u,v);
    const pick=salt=>sample(Math.round(u*1e6),Math.round(v*1e6),salt);
    const angle=yaw+pick(73);
    const count=pick(86)>.38?2:1;
    for(let index=0;index<count;index++){
      const radius=(1.25+pick(301+index)*1.45)*(index+1);
      const a=angle+index*2.21;
      const offset=point.toArray().map((value,axis)=>value+
        radius*(alongRing[axis]*Math.cos(a)+aroundTube[axis]*Math.sin(a)));
      const at=terrainCoordinates(offset);
      const elevation=terrainElevation(at.u,at.v);
      if(linternaGrassCover(at.u,at.v)*exteriorCover(at.u,at.v,.6)<.99||residencePlantClearance(at.u,at.v,1.5)||Math.abs(elevation-h)>radius*.59||terrainTrail(at.u,at.v)>.012||
         terrainWoodland(at.u,at.v,elevation)<.22)continue;
      const width=.85+pick(141+index)*.92;
      const ground=terrainPosition(at.u,at.v,elevation);
      const frame=terrainFrame(at.u,at.v);
      const nearbyHeight=(direction,sign)=>{
        const sample=terrainCoordinates(ground.map((value,axis)=>value+direction[axis]*width*sign));
        return terrainElevation(sample.u,sample.v);
      };
      const slope=Math.hypot(nearbyHeight(frame.alongRing,1)-nearbyHeight(frame.alongRing,-1),
        nearbyHeight(frame.aroundTube,1)-nearbyHeight(frame.aroundTube,-1))/(2*width);
      if(slope>.21)continue;
      transform.position.fromArray(terrainPosition(at.u,at.v,elevation-.08));
      toroidalRotation(transform.position,a,transform.quaternion);
      transform.scale.set(width,.46+pick(414+index)*.67,width*.78);
      transform.updateMatrix();
      plants.push({matrix:transform.matrix.clone(),point:transform.position.clone(),
        tint:.73+pick(911+index)*.35,primary:index===0,fern:pick(1241+index)>.45});
    }
  }
  return plants;
}

export class ToroidalWoodland{
  constructor(scene,colliders,useDaylight,daylight,exteriorCover=unmaskedExterior){
    this.colliders=colliders;
    this.exteriorCover=exteriorCover;
    this.group=new Group();
    this.group.name='Rooted woodland';
    this.geometry=[
      ...[0,1,2].map(detail=>evergreenGeometry(detail)),skylineGeometry(),
      ...[0,1,2].map(detail=>evergreenGeometry(detail,true)),skylineGeometry(true),
      ...[0,1,2].map(detail=>evergreenGeometry(detail,false,true)),
    ];
    this.material=new MeshStandardMaterial({vertexColors:true,roughness:.95});
    useDaylight(this.material,daylight,.95,treeNightLightScale);
    this.nearMaterial=this.material.clone();
    useDaylight(this.nearMaterial,daylight,.95,treeNightLightScale);
    this.needles={value:null};
    usePineNeedles(this.nearMaterial,this.needles);
    this.bark={value:null};
    usePineBark(this.material,this.bark);
    usePineBark(this.nearMaterial,this.bark);
    this.sun={value:new Vector3(0,1,0)};
    this.viewer={value:new Vector3()};
    this.skylineMaterial=skylineMaterial(daylight,this.sun,this.viewer);
    const trees=[...plantedWoodlandTrees(),...innerWoodlandTrees()]
      .filter(({u,v,height})=>exteriorCover(u,v,height*.32)>.99).map(tree=>{
      const u=Math.round(tree.u*1e6),v=Math.round(tree.v*1e6);
      const switchDistance=maxRange-skylineTransitionRange*sample(u,v,8467);
      return {...tree,spreading:!tree.araucaria&&tree.height>=7.8&&sample(u,v,3941)>.59,
        skylineDistanceSq:switchDistance**2,returnDistanceSq:(switchDistance-skylineReturnMargin)**2};
    });
    this.shadeTexture=createWoodlandShade(trees);
    const broad=trees.filter(tree=>tree.spreading).length;
    const tall=trees.filter(tree=>tree.araucaria).length;
    this.meshes=this.geometry.map((geometry,index)=>{
      const capacity=index<4?trees.length-broad-tall:index<8?broad:tall;
      const level=index%4;
      const material=level===3?this.skylineMaterial:level===2?this.nearMaterial:this.material;
      const mesh=new InstancedMesh(geometry,material,capacity);
      mesh.name=['Woodland distant','Woodland middle','Woodland near','Inner arc canopy',
        'Woodland spreading distant','Woodland spreading middle','Woodland spreading near','Inner arc spreading canopy',
        'Araucarias distant','Araucarias middle','Araucarias near'][index];
      mesh.count=0;
      this.group.add(mesh);
      return mesh;
    });
    const understoryMaterial=new MeshStandardMaterial({vertexColors:true,roughness:.96});
    useDaylight(understoryMaterial,daylight,.38);
    this.undergrowthDistance={value:112};
    const compile=understoryMaterial.onBeforeCompile;
    understoryMaterial.customProgramCacheKey=()=> 'toroidal-understory';
    understoryMaterial.onBeforeCompile=shader=>{
      compile.call(understoryMaterial,shader);
      shader.uniforms.undergrowthDistance=this.undergrowthDistance;
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>','#include <common>\nuniform float undergrowthDistance;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vec3 root=(modelMatrix*instanceMatrix[3]).xyz;
          float fade=1.0-smoothstep(undergrowthDistance-22.0,undergrowthDistance,distance(cameraPosition,root));
          transformed*=fade;`);
    };
    this.undergrowth=new InstancedMesh(undergrowthGeometry(),understoryMaterial,undergrowthBudget);
    this.undergrowth.name='Woodland understory';
    this.undergrowth.count=0;
    this.ferns=new InstancedMesh(fernGeometry(),understoryMaterial,undergrowthBudget);
    this.ferns.name='Woodland ferns';
    this.ferns.count=0;
    this.undergrowthSelection=[];
    this.group.add(this.undergrowth,this.ferns);
    const transform=new Object3D();
    this.chunks=new Map();
    for(const tree of trees){
      const col=Math.floor(tree.inner?tree.u*192:tree.x/chunkSize);
      const row=Math.floor(tree.inner?tree.v*75:tree.z/chunkSize);
      const key=[tree.inner,col,row].join(':');
      if(!this.chunks.has(key)){
        const {u,v}=tree.inner?{u:(col+.5)/192,v:(row+.5)/75}:
          woodlandCoordinates((col+.5)*chunkSize,(row+.5)*chunkSize);
        const center=new Vector3().fromArray(terrainPosition(u,v,terrainElevation(u,v)));
        this.chunks.set(key,{center,trees:[],inner:tree.inner});
      }
      placeTree(transform,tree);
      this.chunks.get(key).trees.push({...tree,matrix:transform.matrix.clone(),point:transform.position.clone()});
    }
    this.last=new Vector3(Infinity,0,0);
    this.tint=new Color();
    scene.add(this.group);
  }

  update(position,lightweight,sunDirection){
    if(sunDirection)this.sun.value.fromArray(sunDirection);
    this.viewer.value.copy(position);
    if(this.last.distanceToSquared(position)<36&&this.lightweight===lightweight)return;
    this.last.copy(position);
    this.lightweight=lightweight;
    for(const mesh of this.meshes)mesh.count=0;
    const undergrowthRange=lightweight?66:112;
    const undrawn=this.undergrowthSelection;
    undrawn.length=0;
    for(const chunk of this.chunks.values()){
      const range=chunk.center.distanceToSquared(position);
      if(this.colliders){
        if(range<74**2&&!chunk.collider)this.addCollision(chunk);
        else if(range>96**2&&chunk.collider)this.removeCollision(chunk);
      }
      if(range<(undergrowthRange+58)**2){
        chunk.undergrowth??=undergrowthFor(chunk.trees,this.exteriorCover);
        for(const plant of chunk.undergrowth){
          if(lightweight&&!plant.primary)continue;
          plant.distance=plant.point.distanceToSquared(position);
          if(plant.distance<(undergrowthRange+16)**2)undrawn.push(plant);
        }
      }
      const limit=chunk.inner?skylineRange:maxRange;
      if(range>(limit+chunkSize)**2)continue;
      for(const tree of chunk.trees){
        const distance=tree.point.distanceToSquared(position);
        if(distance>limit**2)continue;
        // Switch at stable per-tree distances, with one mesh per tree.
        // Returning across the band takes a slightly closer approach.
        if(tree.inner){
          const threshold=tree.skyline?tree.returnDistanceSq:tree.skylineDistanceSq;
          tree.skyline=distance>threshold;
        }
        const level=tree.skyline?3:distance<(lightweight?23:39)**2?2:distance<(lightweight?81:126)**2?1:0;
        const mesh=this.meshes[level+(tree.araucaria?8:tree.spreading?4:0)];
        mesh.setMatrixAt(mesh.count,tree.matrix);
        const light=.85+.29*tree.tint;
        mesh.setColorAt(mesh.count,this.tint.setRGB(light,light,.94*light+.06));
        mesh.count++;
      }
    }
    this.undergrowthDistance.value=undergrowthRange;
    if(undrawn.length>undergrowthBudget){
      undrawn.sort((a,b)=>a.distance-b.distance);
      this.undergrowthDistance.value=Math.min(undergrowthRange,Math.max(22,Math.sqrt(undrawn[undergrowthBudget-1].distance)-7));
    }
    this.undergrowth.count=this.ferns.count=0;
    for(let index=0;index<Math.min(undrawn.length,undergrowthBudget);index++){
      const plant=undrawn[index];
      const mesh=plant.fern?this.ferns:this.undergrowth;
      mesh.setMatrixAt(mesh.count,plant.matrix);
      mesh.setColorAt(mesh.count,this.tint.setRGB(plant.tint,plant.tint,plant.tint));
      mesh.count++;
    }
    for(const mesh of [...this.meshes,this.undergrowth,this.ferns]){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
  }

  addCollision(chunk){
    const offset=chunk.center.clone().negate().toArray();
    const pieces=chunk.trees.map(tree=>new BoxGeometry(trunkWidth,trunkDepth,trunkWidth)
      .translate(0,trunkDepth/2-.028,0).applyMatrix4(tree.matrix).translate(...offset));
    const geometry=mergeGeometries(pieces);
    for(const piece of pieces)piece.dispose();
    const collider=new Mesh(geometry,this.material);
    collider.name='Woodland trunks';
    collider.visible=false;
    collider.position.copy(chunk.center);
    this.group.add(collider);
    collider.updateWorldMatrix(true,false);
    this.colliders.addCollider(collider);
    chunk.collider=collider;
  }

  removeCollision(chunk){
    this.colliders.removeCollider(chunk.collider);
    chunk.collider.removeFromParent();
    chunk.collider.geometry.dispose();
    chunk.collider=null;
  }

  dispose(){
    for(const chunk of this.chunks.values())if(chunk.collider)this.removeCollision(chunk);
    this.group.removeFromParent();
    for(const mesh of this.meshes)mesh.dispose();
    for(const geometry of this.geometry)geometry.dispose();
    this.material.dispose();
    this.nearMaterial.dispose();
    this.needles.value?.dispose();
    this.bark.value?.dispose();
    this.shadeTexture.dispose();
    this.skylineMaterial.dispose();
    this.undergrowth.dispose();
    this.undergrowth.geometry.dispose();
    this.ferns.dispose();
    this.ferns.geometry.dispose();
    this.undergrowth.material.dispose();
  }
}
