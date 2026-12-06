import {spatialHudCatalog} from 'proyeccion/spatial-hud';
import {topicAvailability,topicTitle} from './topic-explorer.mjs';

export const topicHudId='world-topics',topicHudWidth=2.45,compactTopicHudWidth=.94;
export const compactTopicScale=286;
// Heading, selector, three options and two in-list page buttons, server pager
// and Proyección panel padding. A stable lane keeps controls still as data loads.
export const compactTopicHeight=1.62*compactTopicScale;
const path=key=>({'@path':'/'+key});
const action=(name,context={})=>({event:{name,context:{epoch:path('epoch'),...context}}});
const button=(id,label,fields={})=>({id,component:'HudButton',label,action:action(id),...fields});
const text=(id,label,fields={})=>({id,component:'HudText',label,...fields});
const components=[
  {id:'root',component:'HudPanel',label:'Explorar topics',width:topicHudWidth,gap:.025,
    children:['heading','choice','pager','room','availability','enter','back','status']},
  {id:'heading',component:'HudRow',children:['title','close']},
  text('title','Explorar topics',{style:'title',weight:3}),
  button('close','Cerrar',{weight:1}),
  {id:'choice',component:'HudChoice',label:'Elegí un topic',options:path('options'),value:path('selection'),
    draft:path('draft'),visible:path('hasRooms'),action:action('choice',{id:path('draft')})},
  {id:'pager',component:'HudRow',children:['previous','next'],visible:path('pager')},
  button('previous','Anterior',{disabled:path('noPrevious')}),
  button('next','Siguiente',{disabled:path('noNext')}),
  text('room',path('room'),{visible:path('hasSelection'),style:'title',lines:2}),
  text('availability',path('availability'),{visible:path('hasSelection'),lines:2}),
  button('enter','Entrar a la sala',{visible:path('canEnter'),disabled:path('enterDisabled')}),
  button('back',path('backLabel'),{visible:path('canGoBack'),disabled:path('busy')}),
  text('status',path('status'),{visible:path('hasStatus'),style:'status',lines:2}),
];

const compactComponents=components.map(component=>{
  if(component.id==='root')return {...component,width:compactTopicHudWidth};
  if(component.id==='title')return {...component,weight:2.1};
  if(component.id==='room'||component.id==='status')return {...component,lines:3};
  return component;
});

export class TopicHud{
  constructor({owner,send,focus}){
    Object.assign(this,{owner,send,focus});
  }

  message(type,content){this.send(type,content,topicHudId);}

  get opened(){return this.owner()?.native===true;}

  update(compact=false){
    const explorer=this.owner();
    if(!this.opened){
      if(this.group)this.message('deleteSurface',{});
      this.group=this.signature=null;
      this.compact=undefined;
      this.focusEpoch=undefined;
      this.firstPaint=false;
      return;
    }
    if(!this.group)this.message('createSurface',{catalogId:spatialHudCatalog.id});
    if(this.compact!==compact){
      this.compact=compact;
      this.message('updateComponents',{components:compact?compactComponents:components});
    }
    const {epoch,selected,busy,details,hasPrevious,hasNext,status}=explorer;
    const value={epoch,busy,status,hasStatus:Boolean(status),selection:'',
      hasRooms:explorer.rooms.length>0,options:explorer.rooms.map(room=>({id:room.room,label:topicTitle(room)})),
      pager:!details&&(hasPrevious||hasNext),noPrevious:busy||!hasPrevious,noNext:busy||!hasNext,
      hasSelection:Boolean(selected),room:selected?topicTitle(selected):'',
      availability:selected?topicAvailability(selected):'',canEnter:Boolean(selected&&explorer.enterRoom),
      enterDisabled:busy||!explorer.canEnter,canGoBack:(details||explorer.retry)&&!busy,backLabel:explorer.retry?'Reintentar':'Volver a los topics'};
    const signature=JSON.stringify(value);
    if(signature===this.signature)return;
    this.signature=signature;
    this.message('updateDataModel',{value});
  }

  present(painted){
    if(!this.opened)return;
    const explorer=this.owner();
    if(!painted){explorer.fallback();return;}
    if(!this.firstPaint){
      this.firstPaint=true;
      this.focus('close');
    }
    if(explorer.busy)return;
    if(this.focusEpoch===explorer.epoch)return;
    this.focusEpoch=explorer.epoch;
    this.focus(explorer.retry?'back':explorer.details?(explorer.canEnter?'enter':'back'):
      explorer.rooms.length?'choice':'close');
  }

  activate({name,context}){
    const explorer=this.owner();
    if(!this.opened||context?.epoch!==explorer.epoch)return;
    if(name==='close')explorer.close();
    else if(name==='choice')explorer.select(context.id);
    else if(name==='previous'||name==='next')explorer.page(name);
    else if(name==='back')explorer.back();
    else if(name==='enter')void explorer.enter();
  }

  close(){this.owner()?.close();}
}
