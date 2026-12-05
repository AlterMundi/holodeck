import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping,RGFormat} from 'three';

export function createShoreCaustics(){
  const size=128,cells=7;
  const random=(x,y,seed)=>{
    let n=Math.imul((x+cells)%cells,374761393)^Math.imul((y+cells)%cells,668265263)^seed;
    n=Math.imul(n^(n>>>13),1274126177);
    return (n>>>0)/4294967296;
  };
  const data=new Uint8Array(size*size*2);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(x+.5)*cells/size,v=(y+.5)*cells/size;
    for(let channel=0;channel<2;channel++){
      const seed=channel?98771:57129;
      let first=Infinity,second=Infinity;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
        const cx=Math.floor(u)+i,cy=Math.floor(v)+j;
        const d=Math.hypot(u-cx-.15-.7*random(cx,cy,seed),v-cy-.15-.7*random(cx,cy,seed^61391));
        if(d<first){second=first;first=d;}
        else if(d<second)second=d;
      }
      data[(y*size+x)*2+channel]=Math.round(255*(1-Math.min((second-first)/.18,1)));
    }
  }
  const texture=new DataTexture(data,size,size,RGFormat);
  texture.wrapS=texture.wrapT=RepeatWrapping;
  texture.minFilter=LinearMipmapLinearFilter;
  texture.magFilter=LinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

export const shoreCaustics=waterLevel=>`
  float holoWaterDepth=${waterLevel.toFixed(4)}-vHoloHeight;
  if(holoWaterDepth>.025&&holoWaterDepth<2.8&&holodeckDaylight>.05){
    vec2 chart=vHoloWorld.xz*.14;
    float seconds=holodeckCausticsSeconds;
    float webA=texture(holodeckCaustics,chart+vec2(.047,-.022)*seconds).r;
    float webB=texture(holodeckCaustics,chart*.86+vec2(-.029,.043)*seconds).g;
    float overlap=webA*webB;
    float glow=.52*smoothstep(.22,.41,overlap)+.48*smoothstep(.58,.72,overlap);
    float fade=smoothstep(.025,.16,holoWaterDepth)*(1.0-smoothstep(.95,2.8,holoWaterDepth));
    fade*=1.0-smoothstep(18.0,38.0,length(vViewPosition));
    outgoingLight+=vec3(.22,.38,.30)*glow*fade*holodeckDaylight;
  }
`;
