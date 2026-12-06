import {WebGLRenderer} from 'three';

// CSS coordinates, hit tests and the scene renderer remain independent of the
// HUD framebuffer. Retain the Three.js presentation if a second context fails.
export class HudRenderLayer {
  constructor(world, {onLoss, onRestore, viewport = world?.domElement, mount = viewport.ownerDocument.body} = {}) {
    this.world=world;
    this.onLoss=onLoss;
    this.onRestore=onRestore;
    this.viewport=viewport;
    this.mount=mount;
    this.canvas=world?.domElement??viewport;
    this.window=viewport.ownerDocument.defaultView;
    this.dirty=true;
    this.invalidate=()=>{this.dirty=true;};
  }

  start() {
    if(this.attempted)return;
    this.attempted=true;
    const document=this.viewport.ownerDocument;
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.setAttribute('data-hud-render-layer','');
    Object.assign(canvas.style,{position:'fixed',zIndex:'10',pointerEvents:'none'});
    try{
      this.renderer=new WebGLRenderer({canvas,alpha:true,antialias:false});
    }catch{
      return;
    }
    this.overlay=canvas;
    this.renderer.setClearColor(0,0);
    this.onLost=event=>{event.preventDefault();this.lost=true;this.hide();this.onLoss?.();};
    this.onRestored=()=>{this.lost=false;this.invalidate();this.onRestore?.();};
    canvas.addEventListener('webglcontextlost',this.onLost);
    canvas.addEventListener('webglcontextrestored',this.onRestored);
    this.mount.append(canvas);
  }

  get pixelRatio(){
    return Math.min(2,Math.max(1,this.window.devicePixelRatio||1));
  }

  get canRender(){
    return Boolean(this.overlayReady||this.world&&!this.world.getContext().isContextLost());
  }

  get overlayReady(){
    return Boolean(this.renderer&&!this.lost&&!this.renderer.getContext().isContextLost());
  }

  draw(scene,camera,additional) {
    this.start();
    const {renderer,overlay}=this;
    if(!this.overlayReady){
      if(!this.world||this.world.getContext().isContextLost())return false;
      const autoClear=this.world.autoClear;
      this.world.autoClear=false;
      try{
        this.world.clearDepth();
        this.world.render(scene,camera);
        if(additional){
          this.world.clearDepth();
          this.world.render(additional.scene,additional.camera);
        }
      }
      finally{this.world.autoClear=autoClear;}
      return true;
    }

    const {width,height,left,top}=this.viewport.getBoundingClientRect();
    if(!width||!height){this.hide();return false;}
    const ratio=this.pixelRatio;
    const columns=Math.round((left+width)*ratio)-Math.round(left*ratio);
    const rows=Math.round((top+height)*ratio)-Math.round(top*ratio);
    const placement=[left,top,width,height,columns,rows].join(':');
    if(this.placement!==placement){
      this.placement=placement;
      Object.assign(overlay.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
      renderer.setSize(columns,rows,false);
      this.invalidate();
    }
    if(overlay.hidden){overlay.hidden=false;this.invalidate();}
    if(!this.dirty)return true;
    renderer.render(scene,camera);
    if(additional){
      const autoClear=renderer.autoClear;
      renderer.autoClear=false;
      try{
        renderer.clearDepth();
        renderer.render(additional.scene,additional.camera);
      }finally{renderer.autoClear=autoClear;}
    }
    this.dirty=false;
    return true;
  }

  hide() {
    if(this.overlay)this.overlay.hidden=true;
  }

  dispose() {
    if(!this.renderer)return;
    this.overlay.removeEventListener('webglcontextlost',this.onLost);
    this.overlay.removeEventListener('webglcontextrestored',this.onRestored);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.overlay.remove();
  }
}
