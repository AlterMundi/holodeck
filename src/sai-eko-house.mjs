import {attribute} from './workshop-projection.mjs';

export const saiEkoHall='sai-eko-hall';
export const saiEkoLayout='sai-eko-v1';
const ivory='#eee0be',sage='#9bae83',brass='#d5af67',burgundy='#632a3d',blue='#91b8d1',clay='#a55f3d';
const box=(color,size,position,rotation=0,collide=true)=>({color,size,position,rotation,collide});
// Design uses inward +Z; Holodeck's exterior doors face +Z.
export const saiEkoEntry={x:0,y:.1,z:5.33,yaw:180,doorway:true};
export const saiEkoExit={x:0,y:.1,z:6.32,yaw:0};
export const saiEkoTopicDoors=[-1,1].flatMap(side=>[4.5,0,-4.5].map(z=>({
  x:side*9.53,z,yaw:side===-1?90:-90,
  arrival:{x:side*8,y:.11,z,yaw:side===-1?-90:90,doorway:true},
})));

const shell=(wall,roof)=>[
  box(clay,[20,.14,14],[0,-.07,0]),
  box(wall,[20,4.6,.35],[0,2.3,-6.825]),
  ...[-1,1].flatMap(side=>[
    box(wall,[.35,4.6,13.3],[side*9.825,2.3,0]),
    box(wall,[8.6,4.6,.35],[side*5.7,2.3,6.825]),
    box(brass,[.13,3.2,.1],[side*1.45,1.6,7.04],0,false),
  ]),
  box(wall,[2.8,1.4,.35],[0,3.9,6.825]),
  box(brass,[3.12,.13,.1],[0,3.26,7.04],0,false),
  ...[-1,1].flatMap(side=>{
    const spans=[[0,7.1,6.8,6.24],[6.8,6.24,10,4.95]];
    return spans.map(([a,top,b,bottom])=>box(roof,
      [Math.hypot(b-a,bottom-top)+.18,.35,14],[side*(a+b)/2,(top+bottom)/2,0],
      side*Math.atan2(bottom-top,b-a)*180/Math.PI));
  }),
];
export const saiEkoExterior=[
  ...shell(burgundy,burgundy),box(ivory,[4,.03,4],[0,.005,9],0,false),
  ...[-1,1].flatMap(side=>[
    box(brass,[5.55,.085,.10],[side*5.4,3.66,7.02],0,false),
    box(brass,[.45,.45,.12],[side*4.9,2.45,7.04],45,false),
    box(blue,[.28,.28,.12],[side*4.9,2.45,7.06],45,false),
    box(brass,[.22,.22,.12],[side*6.0,2.45,7.04],45,false),
    box(brass,[.22,.22,.12],[side*3.8,2.45,7.04],45,false),
  ]),
];

// Project every exterior piece onto the lot plane, including decorative trim
// and the entrance apron. The terrain scatter consumes the same geometry.
export const saiEkoFootprints=saiEkoExterior.map(({size:[width,height,depth],position:[x,,z],rotation})=>{
  const radians=rotation*Math.PI/180;
  const halfWidth=(Math.abs(width*Math.cos(radians))+Math.abs(height*Math.sin(radians)))/2;
  return [x-halfWidth,x+halfWidth,z-depth/2,z+depth/2];
});

export function saiEkoHallDocument(id,title,wall=ivory){
  const trim=saiEkoTopicDoors.flatMap(({x,z})=>[
    box(sage,[.085,2.65,1.8],[x,1.325,z],0,false),
    box(brass,[.095,.11,1.96],[x,2.69,z],0,false),
    ...[-1,1].map(side=>box(clay,[.11,2.65,.09],[x,1.325,z+side*.94],0,false)),
  ]);
  const interior=[
    ...shell(wall,sage),...trim,
    box(ivory,[19.3,.035,13.3],[0,.018,0],0,false),
    box(clay,[2.4,.007,13.3],[0,.041,0],0,false),
    ...[-1,1].map(side=>box(brass,[.06,.008,13.3],[side*1.2,.045,0],0,false)),
  ];
  return `<m-group id="${id}">${interior.map(({color,size:[width,height,depth],position:[x,y,z],rotation,collide})=>
    `<m-cube x="${x}" y="${y}" z="${z}" rz="${rotation}" width="${width}" depth="${depth}" height="${height}" color="${color}" collide="${collide}"></m-cube>`).join('')}
    <m-label y="2.9" z="-6.62" width="5" height=".43" font-size="24" color="${sage}" font-color="#302936"
      content="${attribute(title)}" collide="false"></m-label>
    <m-label y="3.45" z="6.6" ry="180" width="2.6" height=".36" font-size="23"
      content="Salida al mundo" collide="false"></m-label>
  </m-group>`;
}
