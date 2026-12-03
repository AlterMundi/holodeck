import {Mesh,MeshBasicMaterial,RingGeometry} from 'three';
import {spatialHudCatalog} from 'proyeccion/spatial-hud';
import {wheelCapacity} from './favorite-actions.mjs';

const prefix='favorite-wheel-';
const center=prefix+'center';
export const isActionWheelSurface=id=>typeof id==='string'&&id.startsWith(prefix);
const position=(index,count,radius,x,y)=>{
  const angle=index*Math.PI*2/count;
  return [x+Math.sin(angle)*radius,y-Math.cos(angle)*radius];
};

export class ActionWheel {
  groups=new Map();
  selection=-1;
  constructor({document,canvas,scene,send,place,actions,execute}){
    Object.assign(this,{canvas,send,place,actions,execute});
    this.ring=new Mesh(new RingGeometry(.971,1.025,64),
      new MeshBasicMaterial({color:0xc6a66c,opacity:.64,transparent:true,depthWrite:false}));
    this.ring.visible=false;
    scene.add(this.ring);
    this.events=new AbortController();
    const options={capture:true,signal:this.events.signal};
    const consume=event=>{event.preventDefault();event.stopImmediatePropagation();};
    document.addEventListener('pointermove',event=>{
      if(!this.active)return;
      const {left,top,width,height}=canvas.getBoundingClientRect();
      const x=event.clientX-left-width/2,y=event.clientY-top-height/2;
      const radius=Math.hypot(x,y),count=this.items.length;
      const index=Math.round(Math.atan2(x,-y)*count/(2*Math.PI));
      this.select(radius>45&&radius<Math.min(width,height)*.56&&count?(index+count)%count:-1);
      consume(event);
    },options);
    for(const type of ['pointerdown','pointerup','click','wheel','contextmenu'])document.addEventListener(type,event=>{
      if(!this.active)return;
      if(type==='wheel'&&event.deltaY){
        const now=performance.now();
        if(now-(this.scrolledAt??-Infinity)>250){
          this.scrolledAt=now;
          this.changePage(Math.sign(event.deltaY));
        }
      }
      consume(event);
    },options);
    document.defaultView.addEventListener('keyup',event=>{
      if(event.code!=='KeyE'||!this.ownsPress)return;
      this.ownsPress=false;
      consume(event);
      this.close(true);
    },options);
    document.defaultView.addEventListener('blur',()=>this.cancel(),options);
    document.addEventListener('visibilitychange',()=>this.cancel(),options);
    document.addEventListener('focusin',event=>{
      if(event.target?.closest?.('iframe,input,textarea,select,[contenteditable]'))this.cancel();
    },options);
  }
  open(){
    if(this.active||this.ownsPress)return false;
    const actions=this.actions();
    const favorites=actions.filter(action=>action.favorite).slice(0,wheelCapacity);
    const catalog=actions.filter(action=>!favorites.includes(action));
    this.pages=[favorites];
    for(let index=0;index<catalog.length;index+=wheelCapacity)
      this.pages.push(catalog.slice(index,index+wheelCapacity));
    this.active=this.ownsPress=true;
    this.scrolledAt=-Infinity;
    this.items=[];
    this.showPage(favorites.length||this.pages.length===1?0:1);
    return true;
  }
  changePage(direction){
    if(this.pages.length<2)return;
    const index=(this.page+direction+this.pages.length)%this.pages.length;
    this.clearPage();
    this.showPage(index);
  }
  showPage(index){
    this.page=index;
    this.items=this.pages[index];
    this.ring.visible=this.items.length>0;
    this.selection=-1;
    const hint=this.pages.length>1?'Ruedita · más gestos':this.items.length?'Soltá E para elegir':'Agregá gestos en el Taller';
    this.surface(center,index===0?'Favoritos':'Más gestos',hint,false);
    this.items.forEach((item,slot)=>this.surface(prefix+slot,item.label,item.icon+' '+item.label,true));
  }
  clearPage(){
    for(const id of [center,...this.items.map((_,index)=>prefix+index)])this.send('deleteSurface',{},id);
    this.groups.clear();
  }
  surface(id,label,caption,button){
    this.send('createSurface',{catalogId:spatialHudCatalog.id},id);
    this.send('updateComponents',{components:[
      {id:'root',component:'HudPanel',label,width:button?1.12:1.6,children:['action']},
      button?{id:'action',component:'HudButton',label:{'@path':'/label'},pressed:{'@path':'/selected'},
        action:{event:{name:'choose'}}}:{id:'action',component:'HudText',label:caption,style:'status'},
    ]},id);
    if(button)this.send('updateDataModel',{value:{label:caption,selected:false}},id);
  }
  select(index){
    if(index===this.selection)return;
    const previous=this.selection;
    this.selection=index;
    for(const current of [previous,index]){
      const action=this.items[current];
      if(action)this.send('updateDataModel',{value:{label:action.icon+' '+action.label,
        selected:current===index}},prefix+current);
    }
  }
  key(event){
    if(!this.active)return this.ownsPress&&event.code==='KeyE';
    if(event.key==='Escape')this.close();
    if(!event.repeat&&['PageUp','PageDown'].includes(event.key))this.changePage(event.key==='PageUp'?-1:1);
    if(this.items.length&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab'].includes(event.key)&&!event.repeat){
      const count=this.items.length;
      const reverse=event.key==='ArrowLeft'||event.key==='ArrowUp'||event.shiftKey;
      this.select(this.selection<0?(reverse?count-1:0):(this.selection+(reverse?-1:1)+count)%count);
    }
    return true;
  }
  layout(viewport){
    if(!this.active)return;
    const {width,height}=viewport,scale=Math.min(154,width/4.25,height/3.15);
    const radius=Math.min(width*.32,height*.32,200);
    if(this.ring.visible)this.place(this.ring,prefix+'ring',viewport,width/2,height/2,radius);
    for(const [id,group] of this.groups){
      const [x,y]=id===center?[width/2,height/2]:position(Number(id.slice(prefix.length)),
        this.items.length,radius,width/2,height/2);
      this.place(group,id,viewport,x,y-scale*.16,scale);
    }
  }
  close(commit=false){
    if(!this.active)return;
    const action=this.items[this.selection];
    this.active=false;
    this.ring.visible=false;
    this.clearPage();
    if(commit&&action)this.execute(action);
  }
  cancel(){this.ownsPress=false;this.close();}
  dispose(){
    this.cancel();
    this.events.abort();
    this.ring.removeFromParent();
    this.ring.geometry.dispose();
    this.ring.material.dispose();
  }
}
