import {OrthographicCamera,Raycaster,Scene,Vector2,WebGLRenderer} from 'three';
import {bindSpatialHudPointer,createSpatialHud,placeHudInViewport} from 'proyeccion/spatial-hud';
// A world panel and its keyboard-accessible controls share one A2UI renderer.
export class SpatialPanel {
  constructor(document,dialog,stage,onAction) {
    Object.assign(this,{document,dialog,stage,onAction});
    this.canvas=stage.querySelector('canvas');
  }

  async present(messages, options) {
    const next=messages[0]?.createSurface?.surfaceId;
    if(next && this.surface && this.surface!==next)this.unmount();
    this.mount();
    const update=next===this.surface?messages.slice(1):messages;
    if(next)this.surface=next;
    await this.hud.receiveBatch(update,options);
    this.draw();
  }

  mount() {
    if (this.hud) return;
    this.scene = new Scene();
    this.camera = new OrthographicCamera(-1,1,1,-1,.1,12);
    this.camera.position.z = 4;
    this.camera.updateMatrixWorld();
    this.hud = createSpatialHud({
      document:this.document, parent:this.scene, accessibilityRoot:this.stage,
      placeSurface:group => { this.group = group; },
      send:({action}) => { if (action) this.onAction(action); },
    });
    this.mirror = this.stage.querySelector('[data-spatial-hud-accessibility]');
    try {
      this.renderer = new WebGLRenderer({canvas:this.canvas,alpha:true,antialias:true});
      this.canvas.hidden = false;
      this.canvas.addEventListener('pointerup',this.drawAfterInput,true);
      const ray = new Raycaster(), pointer = new Vector2();
      this.unbind = bindSpatialHudPointer({element:this.canvas,hud:this.hud,rayForPointer:event => {
        const bounds = this.canvas.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        pointer.set(2*(event.clientX-bounds.left)/bounds.width-1,1-2*(event.clientY-bounds.top)/bounds.height);
        ray.setFromCamera(pointer,this.camera);
        return {ray:ray.ray};
      }});
      this.observer = new ResizeObserver(() => this.draw());
      this.observer.observe(this.canvas);
    } catch {
      this.fallback();
    }
    this.canvas.addEventListener('webglcontextlost',this.fallback);
    this.dialog.addEventListener('focusin',this.draw);
  }

  fallback = () => {
    this.canvas.hidden = true;
    this.mirror?.classList.add('spatial-panel-accessible');
  };

  draw = () => {
    if (!this.hud) return;
    this.hud.update();
    if (!this.renderer || !this.group || this.canvas.hidden) return;
    const {width,height} = this.canvas.getBoundingClientRect();
    const bounds = this.hud.getSurfaceBounds(this.surface);
    if (!bounds || !width || !height) return;
    const scale = Math.min((width-12)/(bounds.right-bounds.left),(height-12)/(bounds.top-bounds.bottom),285);
    const density = Math.min(devicePixelRatio,2);
    this.renderer.setPixelRatio(density);
    this.renderer.setSize(width,height,false);
    placeHudInViewport(this.group,this.camera,{width,height,x:width/2,y:6+bounds.top*scale,pixelsPerUnit:scale,depth:1});
    this.hud.setTextDensity(this.surface,{cssPixelsPerUnit:scale,pixelRatio:density,fontSize:16});
    this.hud.update();
    this.renderer.render(this.scene,this.camera);
  };

  drawAfterInput = () => requestAnimationFrame(this.draw);

  unmount() {
    this.observer?.disconnect();
    this.unbind?.();
    this.canvas.removeEventListener('webglcontextlost',this.fallback);
    this.dialog.removeEventListener('focusin',this.draw);
    this.canvas.removeEventListener('pointerup',this.drawAfterInput,true);
    this.renderer?.dispose();
    this.hud?.dispose();
    this.renderer = this.hud = this.group = this.surface = null;
    this.canvas.hidden = true;
  }

}
