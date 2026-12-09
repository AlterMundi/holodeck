// Keeps the shared world renderer usable when the browser restores its WebGL
// context. Three rebuilds its own GL state; the world still owns an environment
// cube and instanced avatar buffers that must be made again. A restored context
// that keeps rejecting draws gets at most one reload per session, and never
// while the visitor has a draft, recording or open workspace to lose.
export const worldContextRecoveryKey='holodeck.worldContextRecovery';

export class WorldContextRecovery{
  constructor({renderer,onLost,onRestored,canReload=()=>true,storage=()=>globalThis.sessionStorage,
    location=globalThis.location,document=globalThis.document,clock=()=>Date.now(),
    schedule=(callback,ms)=>setTimeout(callback,ms),cancel=id=>clearTimeout(id),
    checkMs=1000,checks=3,maxReloads=1}={}){
    Object.assign(this,{composer:renderer.composer,webgl:renderer.composer.renderer,
      scene:renderer.scene??renderer.composer.scene,onLost,onRestored,canReload,storage,location,document,
      clock,schedule,cancel,checkMs,checks,maxReloads});
    this.canvas=this.webgl.domElement;
    this.losses=0;this.restores=0;this.state='stable';this.timer=null;
    this.record=this.readRecord();
    this.lost=()=>{
      this.losses++;
      this.state='lost';
      this.stopChecks();
      this.onLost?.();
    };
    this.restored=()=>{
      this.restores++;
      this.state='checking';
      let repaired=true;
      try{
        this.redrawEnvironment();
        this.rebuildInstancing();
      }catch{
        repaired=false;
      }
      this.onRestored?.();
      this.failures=repaired?0:1;
      this.remaining=this.checks;
      this.lastFrame=this.frame();
      this.stopChecks();
      this.timer=this.schedule(this.check,this.checkMs);
    };
    this.check=()=>{
      this.timer=null;
      const gl=this.webgl.getContext();
      if(gl.isContextLost())return;
      // A hidden tab draws nothing, so its error flags prove nothing yet.
      const frame=this.frame();
      if(this.document?.hidden||frame===this.lastFrame){
        this.timer=this.schedule(this.check,this.checkMs);
        return;
      }
      this.lastFrame=frame;
      // Error flags are sticky: one restore-time error clears after the first
      // poll, while a broken renderer raises them again on every frame.
      let failed=false;
      for(let read=0;read<8&&gl.getError()!==gl.NO_ERROR;read++)failed=true;
      if(failed)this.failures++;
      if(--this.remaining>0){
        this.timer=this.schedule(this.check,this.checkMs);
        return;
      }
      if(this.failures<this.checks){
        this.state='restored';
        return;
      }
      this.state='failed';
      this.reload();
    };
    this.canvas.addEventListener('webglcontextlost',this.lost);
    this.canvas.addEventListener('webglcontextrestored',this.restored);
  }

  frame(){
    return this.webgl.info?.render?.frame;
  }

  // MML draws its sky into the environment cube once at startup. Holodeck
  // hides that sky behind its own atmosphere, so the restored, empty cube must
  // be drawn with the source sky briefly visible or lit materials go dark.
  redrawEnvironment(){
    const {sky,skyCubeCamera}=this.composer??{};
    if(!sky||!skyCubeCamera)return;
    const visible=sky.visible;
    sky.visible=true;
    try{skyCubeCamera.update(this.webgl,sky);}finally{sky.visible=visible;}
  }

  // Instanced avatars keep a raw index buffer from the lost context. Replace it
  // before the next frame registers the geometry (see the MML adaptation).
  rebuildInstancing(){
    this.scene?.traverse?.(object=>object.holodeckRebuildIndex?.(this.webgl));
  }

  readRecord(){
    try{return JSON.parse(this.storage()?.getItem(worldContextRecoveryKey)??'null');}catch{return null;}
  }

  reload(){
    const reloads=this.record?.reloads??0;
    if(reloads>=this.maxReloads||!this.canReload())return false;
    const record={reloads:reloads+1,at:this.clock(),losses:this.losses};
    try{this.storage().setItem(worldContextRecoveryKey,JSON.stringify(record));}catch{return false;}
    this.record=record;
    this.state='reloading';
    this.location.reload();
    return true;
  }

  get summary(){
    if(this.state==='lost')return 'Contexto WebGL perdido · esperando al navegador';
    if(this.state==='checking')return 'Contexto WebGL restaurado · comprobando';
    if(this.state==='failed')return 'Contexto WebGL restaurado con errores';
    if(this.state==='reloading')return 'Contexto WebGL con errores · recargando';
    if(this.restores)return `Contexto WebGL restaurado ${this.restores} ${this.restores===1?'vez':'veces'}`;
    if(this.record?.reloads){
      const minutes=Math.max(0,Math.round((this.clock()-this.record.at)/60000));
      return `Recargado tras errores del contexto WebGL hace ${minutes} min`;
    }
    return 'Contexto WebGL sin pérdidas desde la carga';
  }

  stopChecks(){
    if(this.timer!==null)this.cancel(this.timer);
    this.timer=null;
  }

  dispose(){
    this.stopChecks();
    this.canvas.removeEventListener('webglcontextlost',this.lost);
    this.canvas.removeEventListener('webglcontextrestored',this.restored);
  }
}
