import {PerspectiveCamera, Scene} from 'three';
import {basicCatalog, createProyeccion} from 'proyeccion';
import {SpatialPanel} from './spatial-panel.mjs';

export class HouseDacPanel {
  constructor(document,api,eventsUrl,afterSave){
    this.afterSave=afterSave;
    this.api=api;
    this.eventsUrl=eventsUrl;
    this.dialog=document.querySelector('#house-home-dialog');
    this.status=this.dialog.querySelector('[role=status]');
    this.spatial=new SpatialPanel(document,this.dialog,this.dialog.querySelector('.spatial-panel'),action=>{void this.act(action);});
    this.viewport=this.dialog.querySelector('.house-home-viewport');
    this.camera=new PerspectiveCamera(42,1,.01,50);
    this.observer=new ResizeObserver(()=>this.draw());
    this.observer.observe(this.viewport);
    this.dialog.addEventListener('close',()=>{if(!this.dialog.open)this.release();});
  }

  open(){
    if(this.dialog.open)return;
    this.dialog.showModal();
    const signal=(this.scope=new AbortController()).signal;
    this.status.textContent='Cargando publicaciones…';
    void this.read();
    const events=new EventSource(this.eventsUrl);
    this.events=events;
    events.addEventListener('open',()=>{if(!signal.aborted)void this.read();});
    events.addEventListener('revision',()=>{if(!signal.aborted)void this.read();});
    events.addEventListener('error',()=>{if(!signal.aborted)void this.read();});

  }

  async read(){
    const scope=this.scope;
    if(!scope||scope.signal.aborted)return;
    this.reading?.abort();
    const reading=this.reading=new AbortController();
    const signal=AbortSignal.any([scope.signal,reading.signal]);
    try{
      const snapshot=await this.api('space/home/surface',undefined,{signal});
      if(signal.aborted)return;
      const current=this.snapshot;
      if(current?.mount===snapshot.mount&&current.revision===snapshot.revision&&
        JSON.stringify(current.messages)===JSON.stringify(snapshot.messages))return;
      // Set the revision only once its controls are presented.
      this.snapshot=undefined;
      await this.present(snapshot.messages);
      if(signal.aborted)return;
      this.snapshot=snapshot;
      this.status.textContent='';
    }catch{
      if(signal.aborted)return;
      this.snapshot=undefined;
      this.clearSurface();
      this.status.textContent='Las publicaciones de esta casa no están disponibles.';
    }
  }

  async present(messages){
    this.clearSurface();
    const create=messages[0].createSurface;
    if(create.catalogId!==basicCatalog.id)return this.spatial.present(messages,{strictCatalog:true});
    this.viewport.hidden=false;
    const projection=createProyeccion({parent:new Scene(),viewport:this.viewport,
      send:({action})=>{if(action)void this.act(action);}});
    this.projection=projection;
    await projection.receiveBatch(messages,{strictCatalog:true});
    if(this.projection!==projection)return;
    if(!projection.hasSurface(create.surfaceId))throw Error('DAC surface');
    this.draw();
  }

  draw(){
    const {clientWidth:width,clientHeight:height}=this.viewport;
    if(!this.projection||!width||!height)return;
    this.camera.aspect=width/height;
    this.camera.position.z=Math.max(3.4,3.15*height/width);
    this.camera.updateProjectionMatrix();
    this.projection.render(this.camera);
  }

  clearSurface(){
    this.projection?.dispose();
    this.projection=undefined;
    this.viewport.hidden=true;
    this.spatial.unmount();
  }

  async act({surfaceId,name,context}){
    const selected=this.snapshot;
    const scope=this.scope;
    if(this.sending||!scope||!selected||surfaceId!==selected.messages[0].createSurface.surfaceId)return;
    const signal=scope.signal;
    const args=context?.args;
    if(!args||typeof args!=='object'||Array.isArray(args))return;
    const intent={mount:selected.mount,name,expectedRevision:selected.revision,idempotencyKey:crypto.randomUUID(),args};
    this.sending=true;
    try{
      await this.api('space/home/action',intent,{signal});
      if(!signal.aborted){
        await this.afterSave?.(name,signal).catch(()=>{});
        await this.read();
      }
    }catch(error){
      if(signal.aborted)return;
      if(error.httpStatus===409||error.httpStatus===403||error.httpStatus===401)await this.read();
      else this.status.textContent='No pude confirmar la acción.';
    }finally{if(this.scope===scope)this.sending=false;}
  }

  close(){
    this.release();
    if(this.dialog.open)this.dialog.close();
  }

  release(){
    this.scope?.abort();
    this.events?.close();
    this.scope=this.events=this.snapshot=undefined;
    this.sending=false;
    this.clearSurface();
  }
}
