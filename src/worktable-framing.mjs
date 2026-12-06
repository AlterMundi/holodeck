import {Box3,Quaternion,Vector3} from 'three';

const margin=14;
const duration=180;
const neutral=Object.freeze({scale:1,x:0,y:0});

export function worktableViewArea({width,height,work,dockTop,chat,left=0,right=0,top=0,bottom=0}){
  const space={left:left+margin,right:width-right-margin,
    top:Math.max(top+margin,58),bottom:Math.min(height-bottom,dockTop??height)-margin};
  // The Conversation panel and worktable can both be moved. Choose the largest
  // remaining rectangle rather than guessing the side from the viewport size.
  let areas=[space];
  for(const cover of [work,chat]){
    if(!cover)continue;
    areas=areas.flatMap(area=>{
      if(cover.left>=area.right||cover.right<=area.left||cover.top>=area.bottom||cover.bottom<=area.top)return [area];
      return [
        {...area,right:Math.min(area.right,cover.left-margin)},
        {...area,left:Math.max(area.left,cover.right+margin)},
        {...area,bottom:Math.min(area.bottom,cover.top-margin)},
        {...area,top:Math.max(area.top,cover.bottom+margin)},
      ];
    });
  }
  return areas.filter(area=>area.right-area.left>=64&&area.bottom-area.top>=64)
    .reduce((best,area)=>!best||(area.right-area.left)*(area.bottom-area.top)>
      (best.right-best.left)*(best.bottom-best.top)?area:best,null);
}

export function fitWorktableView(camera,box,layout){
  const area=worktableViewArea(layout);
  if(!area||box.isEmpty())return null;
  const {width,height}=layout;
  camera.updateMatrixWorld(true);
  const point=new Vector3();
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const x of [box.min.x,box.max.x]){
    for(const y of [box.min.y,box.max.y]){
      for(const z of [box.min.z,box.max.z]){
        point.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
        if(point.z>=-camera.near)return null;
        point.applyMatrix4(camera.projectionMatrix);
        minX=Math.min(minX,point.x);maxX=Math.max(maxX,point.x);
        minY=Math.min(minY,point.y);maxY=Math.max(maxY,point.y);
      }
    }
  }
  const scale=Math.max(.34,Math.min(1,
    2*(area.right-area.left)/(width*Math.max(.001,maxX-minX)),
    2*(area.bottom-area.top)/(height*Math.max(.001,maxY-minY))));
  return {scale,x:(area.left+area.right)/width-1-scale*(minX+maxX)/2,
    y:1-(area.top+area.bottom)/height-scale*(minY+maxY)/2};
}

export class WorktableFraming{
  constructor(){
    this.box=new Box3();
    this.eye=new Vector3();
    this.orientation=new Quaternion();
    this.from=this.to=this.current=neutral;
    this.assisted=true;
  }

  request(){
    this.requested=true;
  }

  takeControl(){
    this.assisted=false;
    this.requested=false;
  }

  update(camera,{active,model,layout,now,reducedMotion}){
    if(!active){
      this.layoutKey=null;
      this.layoutModel=null;
      this.requested=false;
      this.assisted=true;
      this.fitted=null;
      this.from=this.to=this.current=neutral;
      if(this.applied){camera.clearViewOffset();this.applied=null;}
      return;
    }
    if(this.requested){
      this.requested=false;
      this.assisted=true;
      this.fitted=null;
    }else if(this.fitted&&(camera.position.distanceToSquared(this.eye)>.0001||
      camera.quaternion.angleTo(this.orientation)>.025)){
      this.takeControl();
    }
    if(!this.assisted||!model||!layout||this.fitted?.model!==model){
      this.fitted=null;
      this.transition(neutral,now);
    }
    if(this.assisted&&model&&layout&&this.layoutSettled(model,layout,camera.aspect,now)&&
      (this.fitted?.key!==this.layoutKey||this.fitted?.model!==model)){
      if(this.applied){camera.clearViewOffset();this.applied=null;}
      const frame=fitWorktableView(camera,this.box.setFromObject(model),layout);
      this.fitted={model,key:this.layoutKey};
      this.remember(camera);
      this.transition(frame??neutral,now);
    }
    if(this.current!==this.to){
      const t=reducedMotion?1:Math.max(0,Math.min(1,(now-this.started)/duration));
      const mix=t*t*(3-2*t);
      this.current=t===1?this.to:{
        scale:this.from.scale+(this.to.scale-this.from.scale)*mix,
        x:this.from.x+(this.to.x-this.from.x)*mix,
        y:this.from.y+(this.to.y-this.from.y)*mix,
      };
    }
    if(this.current===neutral){
      if(this.applied)camera.clearViewOffset();
      this.applied=null;
      return;
    }
    if(this.applied===this.current&&this.aspect===camera.aspect)return;
    const {scale,x,y}=this.current;
    const width=camera.aspect*1024,height=1024;
    camera.setViewOffset(width,height,width*(1-(1+x)/scale)/2,
      height*(1-(1-y)/scale)/2,width/scale,height/scale);
    this.applied=this.current;
    this.aspect=camera.aspect;
  }

  layoutSettled(model,layout,aspect,now){
    const {width,height,work,dockTop,chat,left,right,top,bottom}=layout;
    const key=[width,height,aspect,dockTop,left,right,top,bottom,work?.left,work?.top,work?.right,work?.bottom,
      chat?.left,chat?.top,chat?.right,chat?.bottom].join(':');
    if(this.layoutModel!==model||key!==this.layoutKey){
      this.layoutModel=model;
      this.layoutKey=key;
      this.layoutSince=now;
      return false;
    }
    // The first loaded mesh expands the panel. Wait for its actual size before
    // choosing the area, including on slow rendering profiles.
    return now-this.layoutSince>=120;
  }

  remember(camera){
    this.eye.copy(camera.position);
    this.orientation.copy(camera.quaternion);
  }

  transition(target,now){
    if(this.to===target)return;
    this.from=this.current;
    this.to=target;
    this.started=now;
  }
}
