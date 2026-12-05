import {OrthographicCamera,Raycaster,Scene,Vector2} from 'three';
import {bindSpatialHudPointer,createSpatialHud,placeHudInViewport,spatialHudCatalog} from 'proyeccion/spatial-hud';
import {hudAppearanceKey,readHudAppearance} from './hud-appearance.mjs';
import {HudRenderLayer} from './hud-render-layer.mjs';
import {createInstrumentGlass} from './hud-material-shell.mjs';

const surfaceId='world-entry';
const path=key=>({'@path':'/'+key});
const button=id=>({id,component:'HudButton',label:path(id+'Label'),
  visible:path(id+'Visible'),disabled:path(id+'Disabled'),action:{event:{name:id}}});
const components=[
  {id:'root',component:'HudPanel',label:'Conexión con Holodeck',width:.80,gap:.025,chrome:'none',
    children:['title','message','retry','graphics']},
  {id:'title',component:'HudText',label:'Holodeck',style:'title'},
  {id:'message',component:'HudText',label:path('message'),lines:2,style:'status'},
  button('retry'),button('graphics'),
];

export class WorldEntryHud{
  constructor(document){
    this.document=document;
    this.window=document.defaultView;
    this.entry=document.getElementById('world-entry');
    this.card=this.entry?.querySelector('.world-entry-card');
    this.status=document.getElementById('world-entry-status');
    this.buttons={retry:document.getElementById('world-entry-retry'),graphics:document.getElementById('world-entry-graphics')};
    // A cached page may still carry the earlier DOM-only entry.
    if(!this.card||!this.status||!this.buttons.retry||!this.buttons.graphics)return;

    this.observer=new MutationObserver(this.schedule);
    this.observer.observe(this.entry,{attributes:true,attributeFilter:['hidden','data-graphics-unavailable']});
    this.observer.observe(this.card,{childList:true,characterData:true,subtree:true,
      attributes:true,attributeFilter:['hidden','disabled']});
    this.observer.observe(document.body,{attributes:true,attributeFilter:['data-hud-theme','data-hud-look','data-room-look']});
    this.window.addEventListener('resize',this.schedule);
    this.window.visualViewport?.addEventListener('resize',this.schedule);
    this.window.addEventListener('pagehide',()=>{
      if(this.frame!==undefined)this.window.cancelAnimationFrame(this.frame);
      this.frame=undefined;
      this.leave();
    });
    this.window.addEventListener('pageshow',event=>{
      if(event.persisted)this.failed=false;
      this.schedule();
    });
    this.schedule();
  }

  schedule=()=>{
    if(this.frame!==undefined)return;
    this.frame=this.window.requestAnimationFrame(()=>{
      this.frame=undefined;
      try{this.update();}
      catch{this.failed=true;this.leave();}
    });
  };

  mount(){
    this.portal=this.document.createElement('div');
    this.portal.className='world-entry-spatial';
    this.portal.inert=true;
    this.portal.setAttribute('aria-hidden','true');
    this.entry.append(this.portal);
    this.layer=new HudRenderLayer(null,{viewport:this.portal,mount:this.portal,onLoss:()=>this.present(false)});
    this.layer.start();
    const canvas=this.layer.overlay;
    if(!canvas){this.failed=true;this.leave();return;}
    canvas.hidden=true;
    this.scope=new AbortController();
    const options={signal:this.scope.signal};
    canvas.addEventListener('webglcontextrestored',this.schedule,options);
    for(const type of ['pointermove','pointerdown','pointerup','pointerleave','pointercancel'])
      canvas.addEventListener(type,this.schedule,options);
    this.portal.addEventListener('focusin',this.schedule,options);
    this.portal.addEventListener('focusout',this.schedule,options);
    this.scene=new Scene();
    this.camera=new OrthographicCamera(-1,1,1,-1,.1,12);
    this.camera.position.z=4;
    this.camera.updateMatrixWorld();
    this.glass=createInstrumentGlass();
    this.hud=createSpatialHud({parent:this.scene,document:this.document,accessibilityRoot:this.portal,
      placeSurface:group=>{this.group=group;group.add(this.glass.group);},
      send:({action})=>{
        const button=Object.hasOwn(this.buttons,action?.name)&&this.buttons[action.name];
        if(this.presented&&!this.entry.hidden&&button&&!button.hidden&&!button.disabled)button.click();
      }});
    const pointer=new Vector2(),ray=new Raycaster();
    this.unbind=bindSpatialHudPointer({element:canvas,hud:this.hud,rayForPointer:event=>{
      if(!this.presented)return;
      const {left,top,width,height}=canvas.getBoundingClientRect();
      if(!width||!height)return;
      pointer.set((event.clientX-left)/width*2-1,1-(event.clientY-top)/height*2);
      ray.setFromCamera(pointer,this.camera);
      return {ray:ray.ray};
    }});
    this.send('createSurface',{catalogId:spatialHudCatalog.id});
    this.send('updateComponents',{components});
  }

  send(type,body){this.hud.receive({version:'1.0',[type]:{surfaceId,...body}});}

  update(){
    if(this.entry.hidden||this.entry.hasAttribute('data-graphics-unavailable')||this.failed){this.leave();return;}
    if(!this.layer)this.mount();
    if(!this.hud||this.layer.lost)return;
    const {width,height}=this.portal.getBoundingClientRect();
    const appearance=hudAppearanceKey(this.document);
    if(this.appearance!==appearance){
      this.appearance=appearance;
      const look=readHudAppearance(this.document);
      this.hud.setPalette(look.palette);
      this.glassColors=look.glass;
    }
    const value={message:this.status.textContent};
    for(const [id,button] of Object.entries(this.buttons)){
      value[id+'Label']=button.textContent;
      value[id+'Visible']=!button.hidden;
      value[id+'Disabled']=button.disabled;
    }
    const signature=JSON.stringify(value);
    if(signature!==this.value){this.value=signature;this.send('updateDataModel',{value});}
    this.hud.update();
    const bounds=this.hud.getSurfaceBounds(surfaceId);
    if(!bounds||width<=0||height<=0){this.hide();return;}
    const glassWidth=bounds.right-bounds.left+.096;
    const glassHeight=bounds.top-bounds.bottom+.096;
    const scale=Math.min(300,(width-6)/glassWidth,(height-6)/glassHeight);
    if(scale<286){this.hide();return;}
    const side=(width-glassWidth*scale)/2;
    this.layer.overlay.style.clipPath=`inset(3px ${side}px ${height-3-glassHeight*scale}px round ${.092*scale}px)`;
    placeHudInViewport(this.group,this.camera,{width,height,
      x:width/2,y:3+(bounds.top+.048)*scale,pixelsPerUnit:scale,depth:1});
    this.glass.update(bounds,{colors:this.glassColors,effects:false});
    this.hud.setTextDensity(surfaceId,{cssPixelsPerUnit:Math.round(scale),pixelRatio:this.layer.pixelRatio,fontSize:16});
    this.hud.update();
    this.layer.invalidate();
    this.present(this.layer.draw(this.scene,this.camera));
  }

  hide(){
    this.present(false);
    this.layer.hide();
  }

  present(visible){
    if(Boolean(this.presented)===visible)return;
    this.presented=visible;
    const active=this.document.activeElement;
    this.entry.toggleAttribute('data-native-entry',visible);
    this.card.inert=visible;
    this.portal.inert=!visible;
    if(visible)this.portal.removeAttribute('aria-hidden');
    else this.portal.setAttribute('aria-hidden','true');
    if(visible){
      const focused=Object.keys(this.buttons).find(id=>this.buttons[id]===active);
      if(focused)this.hud.focusAccessibleControl(surfaceId,focused);
    }else if(!this.entry.hidden&&this.portal.contains(active)){
      this.buttons.retry.focus({preventScroll:true});
    }
  }

  leave(){
    if(!this.portal)return;
    this.present(false);
    this.scope?.abort();
    this.unbind?.();
    this.glass?.dispose();
    this.hud?.dispose();
    this.layer?.dispose();
    this.portal.remove();
    this.scope=this.unbind=this.group=this.layer=this.hud=this.portal=this.glass=this.glassColors=this.appearance=this.value=null;
  }
}
