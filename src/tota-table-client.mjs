import {AmbientLight,BoxGeometry,Color,ConeGeometry,CylinderGeometry,DirectionalLight,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  MeshStandardMaterial,OctahedronGeometry,PerspectiveCamera,PlaneGeometry,Scene,SphereGeometry,Vector3,WebGLRenderer} from 'three';
import {SpatialPanel} from './spatial-panel.mjs';

// The Tota table: Tota owns the match; this view draws its confirmed board in
// Three.js and mounts Tota's A2UI surface with the shared spatial renderer.
// Every control sends the same typed action a daimon sends from the CLI.
const TEAM={radiant:new Color('#5aa9ff'),dire:new Color('#ff6a55'),neutral:new Color('#6aa56a')};
const EFFECT={fireball:'#ff9a2e',heal:'#5ef0e0',stun:'#d66bff',tower_attack:'#ffe066'};

class TotaBoard {
  constructor(canvas){
    this.canvas=canvas;this.scene=new Scene();this.scene.background=new Color('#10262b');
    this.camera=new PerspectiveCamera(45,1,.1,400);this.distance=16;this.pan=new Vector3();this.overview=false;
    this.scene.add(new AmbientLight('#ffffff',.75));
    const sun=new DirectionalLight('#fff4dc',1.6);sun.position.set(-20,40,25);this.scene.add(sun);
    this.units=new Group();this.effects=new Group();this.scene.add(this.units,this.effects);
    this.materials=new Map();
    try{this.renderer=new WebGLRenderer({canvas,antialias:true});}catch{this.renderer=null;}
    this.observer=new ResizeObserver(()=>this.draw());this.observer.observe(canvas);
    let drag=null;
    canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;const k=this.distance/400;this.pan.x-=(e.clientX-drag.x)*k;this.pan.z-=(e.clientY-drag.y)*k;drag={x:e.clientX,y:e.clientY};this.draw();});
    canvas.addEventListener('pointerup',()=>{drag=null;});
    canvas.addEventListener('wheel',e=>{e.preventDefault();this.distance=Math.min(70,Math.max(6,this.distance*(e.deltaY>0?1.12:.89)));this.draw();},{passive:false});
    canvas.addEventListener('dblclick',()=>{this.pan.set(0,0,0);this.distance=16;this.draw();});
  }
  material(color,options={}){
    const key=color+JSON.stringify(options);
    if(!this.materials.has(key))this.materials.set(key,new MeshStandardMaterial({color,roughness:.7,...options}));
    return this.materials.get(key);
  }
  update(view){
    this.view=view;
    const [w,h]=view.size;
    if(!this.ground||this.size!==w+'x'+h){
      this.ground?.removeFromParent();this.size=w+'x'+h;
      this.ground=new Mesh(new PlaneGeometry(w,h),this.material('#3f5f3a'));
      this.ground.rotation.x=-Math.PI/2;this.ground.position.set((w-1)/2,0,(h-1)/2);this.scene.add(this.ground);
    }
    const trees=view.trees.join('\n');
    if(trees!==this.treeKey){
      this.treeKey=trees;this.trees?.removeFromParent();this.trees?.dispose();
      const cells=[];view.trees.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='T')cells.push([x,y]);}));
      this.trees=new InstancedMesh(new ConeGeometry(.42,1.1,6),this.material('#2f6b3a'),Math.max(1,cells.length));
      const m=new Matrix4();cells.forEach(([x,y],i)=>this.trees.setMatrixAt(i,m.makeTranslation(x,.55,y)));
      this.trees.count=cells.length;this.scene.add(this.trees);
    }
    for(const child of [...this.units.children,...this.effects.children]){child.removeFromParent();child.geometry?.dispose();}
    for(const u of view.units){
      const color=TEAM[u.team]??TEAM.neutral;
      let mesh;
      if(u.kind==='hero')mesh=new Mesh(new CylinderGeometry(.34,.34,1.3,12),this.material('#'+color.getHexString(),{emissive:u.id===view.you?'#ffffff':'#000000',emissiveIntensity:u.id===view.you?.35:0}));
      else if(u.kind==='creep')mesh=new Mesh(new SphereGeometry(.27,10,8),this.material('#'+color.getHexString()));
      else if(u.kind==='tower')mesh=new Mesh(new BoxGeometry(.8,1.9,.8),this.material('#'+color.getHexString()));
      else mesh=new Mesh(new OctahedronGeometry(.85),this.material('#'+color.getHexString(),{metalness:.3}));
      const height=u.kind==='hero'?1.3:u.kind==='creep'?.54:u.kind==='tower'?1.9:1.7;
      mesh.position.set(u.x,height/2,u.y);if(u.stunned)mesh.rotation.z=.35;this.units.add(mesh);
      if(u.kind!=='creep'||u.life<u.max){
        const ratio=Math.max(0,Math.min(1,u.life/u.max));
        const bar=new Mesh(new BoxGeometry(.9*ratio+.02,.08,.08),new MeshBasicMaterial({color:ratio>.5?'#7dff7a':ratio>.25?'#ffd24a':'#ff4a4a'}));
        bar.position.set(u.x-.45*(1-ratio),height+.25,u.y);this.units.add(bar);
      }
    }
    for(const {position:[x,y],effect} of view.effects??[]){
      const tile=new Mesh(new PlaneGeometry(.96,.96),new MeshBasicMaterial({color:EFFECT[effect]??'#ffffff',transparent:true,opacity:.55}));
      tile.rotation.x=-Math.PI/2;tile.position.set(x,.03,y);this.effects.add(tile);
    }
    this.draw();
  }
  focus(){
    const v=this.view;if(!v)return new Vector3();
    const me=v.heroes?.find(h=>h.id===v.you);
    const anchor=me?.position??(v.units.find(u=>u.kind==='ancient'&&u.team==='radiant')&&[v.units.find(u=>u.kind==='ancient'&&u.team==='radiant').x,v.units.find(u=>u.kind==='ancient'&&u.team==='radiant').y])??[v.size[0]/2,v.size[1]/2];
    return new Vector3(anchor[0],0,anchor[1]).add(this.pan);
  }
  draw=()=>{
    if(!this.renderer)return;
    const {width,height}=this.canvas.getBoundingClientRect();
    if(!width||!height)return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.setSize(width,height,false);
    this.camera.aspect=width/height;this.camera.updateProjectionMatrix();
    const target=this.focus();
    this.camera.position.set(target.x,this.distance*.85,target.z+this.distance*.62);this.camera.lookAt(target);
    this.renderer.render(this.scene,this.camera);
  };
  dispose(){this.observer.disconnect();this.renderer?.dispose();this.trees?.dispose();}
}

export class TotaTable {
  constructor(document,api,eventsUrl){
    this.api=api;this.eventsUrl=eventsUrl;
    this.dialog=document.querySelector('#tota-dialog');
    this.status=this.dialog.querySelector('[role=status]');
    this.boardCanvas=this.dialog.querySelector('.tota-board canvas');
    this.spatial=new SpatialPanel(document,this.dialog,this.dialog.querySelector('.spatial-panel'),action=>{void this.act(action);});
    this.dialog.addEventListener('close',()=>{if(!this.dialog.open)this.release();});
  }
  get opened(){return this.dialog.open;}
  open(){
    if(this.dialog.open)return;
    this.dialog.showModal();
    this.board??=new TotaBoard(this.boardCanvas);
    const signal=(this.scope=new AbortController()).signal;
    this.status.textContent='Cargando la mesa de Tota…';
    void this.read();
    const events=this.events=new EventSource(this.eventsUrl);
    events.addEventListener('revision',()=>{if(!signal.aborted)void this.read();});
  }
  async read(){
    const scope=this.scope;if(!scope||scope.signal.aborted)return;
    this.reading?.abort();
    const reading=this.reading=new AbortController(),signal=AbortSignal.any([scope.signal,reading.signal]);
    try{
      const [snapshot,resource]=await Promise.all([this.api('space/tota/surface',undefined,{signal}),this.api('space/tota/resource',undefined,{signal})]);
      if(signal.aborted)return;
      this.resource=resource;this.board.update(resource.data);
      this.dialog.dataset.revision=resource.revision;this.dialog.dataset.t=String(resource.data.t);
      if(this.snapshot?.revision!==snapshot.revision||JSON.stringify(this.snapshot.messages)!==JSON.stringify(snapshot.messages)){
        this.snapshot=undefined;this.spatial.unmount();
        await this.spatial.present(snapshot.messages,{strictCatalog:true});
        if(signal.aborted)return;
        this.snapshot=snapshot;
      }
      if(!this.sending)this.status.textContent='';
    }catch{
      if(signal.aborted)return;
      this.status.textContent='La mesa de Tota no está disponible.';
    }
  }
  async act({surfaceId,name,context}){
    const selected=this.snapshot,scope=this.scope;
    if(this.sending||!scope||!selected||surfaceId!=='tota')return;
    const args=context?.args;
    if(!args||typeof args!=='object'||Array.isArray(args))return;
    const intent={name,expectedRevision:selected.revision,idempotencyKey:crypto.randomUUID(),args};
    this.sending=true;this.status.textContent='…';
    try{
      const receipt=await this.api('space/tota/action',intent,{signal:scope.signal});
      this.lastReceipt={...intent,receipt};this.dialog.dataset.lastAction=name;
      this.status.textContent='';
      await this.read();
    }catch(error){
      if(scope.signal.aborted)return;
      this.status.textContent=error.httpStatus===409?'La partida cambió; actualizo la mesa.':error.message&&error.message!=='La acción no se pudo completar.'?error.message:'No pude confirmar la acción.';
      await this.read();
    }finally{if(this.scope===scope)this.sending=false;}
  }
  close(){this.release();if(this.dialog.open)this.dialog.close();}
  release(){
    this.scope?.abort();this.events?.close();
    this.scope=this.events=this.snapshot=undefined;this.sending=false;this.spatial.unmount();
  }
}
