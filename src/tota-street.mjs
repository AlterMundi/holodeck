import {TOROIDAL_PARCEL_Y,TOROIDAL_TERRAIN,terrainFrame,toroidalParcelPoint} from './toroidal-terrain.mjs';

// One Tota table stands beside the ring trail, on the level ground between the
// Moia Trek lot (West 1) and Casa Linterna (East 1). Coordinates are metres on
// the shared parcel plane. The table is scenery with a collider: Tota keeps
// the match, and the station beside it opens the same dialog as the dock.
export const TOTA_STREET_TABLE=Object.freeze({x:-12,z:-14,base:1.9,reach:5});
export const TOTA_TABLE_ORIGIN=Object.freeze(toroidalParcelPoint({x:TOTA_STREET_TABLE.x,y:0,z:TOTA_STREET_TABLE.z}));

const disc=(y,radius,height,color,extra='collide="false"')=>
  `<m-cylinder y="${y}" radius="${radius}" height="${height}" color="${color}" ${extra}></m-cylinder>`;

export function totaTableMarkup(prefix,sourceAttribute='src'){
  // Board pieces are Tota's own art through the existing authorized proxy.
  const piece=(asset,x,z,scale,ring)=>
    `<m-group x="${x}" y="1.01" z="${z}">${disc(.008,.21*scale/.42,.016,ring)}`+
    `<m-model ${sourceAttribute}="${prefix}api/space/tota/asset/${asset}.glb" y=".016" sx="${scale}" sy="${scale}" sz="${scale}" collide="false"></m-model></m-group>`;
  const sides=[['#1f63b8',1],['#b83222',-1]].map(([ring,side])=>
    piece('ancient',.62*side,.62*side,.56,ring)+piece('tower',.24*side,.24*side,.42,ring)).join('');
  return `<m-group id="tota-table" x="${TOTA_STREET_TABLE.x}" z="${TOTA_STREET_TABLE.z}">
    ${disc(.03,TOTA_STREET_TABLE.base,.1,'#45423b')}${disc(.12,.95,.1,'#39352f')}
    ${disc(.5,.42,.74,'#2f2c27')}${disc(.86,1.05,.08,'#39352f')}
    ${disc(.5,1.3,1,'#ffffff','opacity="0" cast-shadows="false" collide="true"')}
    ${disc(.95,1.36,.1,'#3d2513')}${disc(1,1.26,.016,'#1b3320')}
    <m-cube y="1.009" ry="45" width=".2" height=".004" depth="2.3" color="#5c4a2c" collide="false"></m-cube>
    ${sides}</m-group>`;
}

// Grass and shrubs keep off the table's stone base.
export function totaTableCover(cover){
  return (u,v,padding=0)=>{
    const {center,up}=terrainFrame(u,v),radius=TOROIDAL_PARCEL_Y/up[1];
    const x=center[0]+up[0]*radius-TOROIDAL_TERRAIN.majorRadius,z=center[2]+up[2]*radius;
    const gap=Math.hypot(x-TOTA_STREET_TABLE.x,z-TOTA_STREET_TABLE.z)-TOTA_STREET_TABLE.base-padding;
    // up[1] is negative on the far half of the tube, where the plane never meets it.
    return up[1]>0&&gap<.3?0:cover(u,v,padding);
  };
}
