export const topicTitle=room=>room.general?'Nuestra conversación general':room.title;
export const topicAvailability=room=>room.direct_available?'Esta conversación está disponible.':
  'La conversación de este topic todavía no está disponible.';

export class TopicExplorer{
  constructor({readRooms,enterRoom,onChange=()=>{}}){
    Object.assign(this,{readRooms,enterRoom,onChange,epoch:0});
  }

  open(native){
    if(this.opened)return;
    Object.assign(this,{opened:true,native,pages:[undefined]});
    void this.load();
  }

  close(restoreFocus=true){
    if(!this.opened)return;
    this.epoch++;
    this.opened=this.native=false;
    this.pending=null;
    this.rooms=[];
    this.selected=null;
    this.onChange(restoreFocus?'launcher':undefined);
  }

  fallback(){
    if(!this.native)return;
    this.native=false;
    this.onChange(this.selected&&this.enterRoom&&!this.entering?'enter':'close');
  }

  get busy(){return Boolean(this.pending);}
  get hasPrevious(){return this.pages?.length>1;}
  get hasNext(){return Boolean(this.next);}

  page(direction){
    if(!this.opened||this.busy||this.details)return;
    if(direction==='previous'&&this.hasPrevious)this.pages.pop();
    else if(direction==='next'&&this.hasNext)this.pages.push(this.next);
    else return;
    void this.load();
  }

  select(id){
    if(!this.opened||this.busy||this.details||!this.rooms.some(room=>room.room===id))return;
    void this.load(id);
  }

  back(){
    if(this.opened&&!this.busy&&(this.details||this.retry))void this.load();
  }

  async load(room){
    const epoch=++this.epoch;
    this.pending=epoch;
    this.entering=false;
    this.details=Boolean(room);
    this.rooms=[];
    this.selected=null;
    this.next=null;
    this.retry=false;
    this.status=room?'Abriendo el topic…':'Cargando tus topics…';
    this.onChange();
    const after=this.pages.at(-1);
    try{
      // The shared Conversation host permits one catalog read at a time.
      await this.request;
      if(this.pending!==epoch)return;
      this.request=Promise.resolve().then(()=>this.readRooms(room?{room}:{after})).then(
        value=>({value}),()=>({value:null}));
      const {value}=await this.request;
      if(this.pending!==epoch)return;
      if(room){
        this.selected=value?.rooms.find(entry=>entry.room===room)??null;
        this.status=this.selected?'':'Ese topic ya no está disponible.';
      }else{
        this.rooms=value?.rooms??[];
        this.next=value?.next??null;
        this.retry=!value;
        this.status=!value?'No pude cargar tus topics.':this.rooms.length?'':'No hay topics para mostrar en esta página.';
      }
    }finally{
      if(this.pending===epoch){
        this.pending=null;
        this.onChange(this.retry?'back':this.details?(this.canEnter?'enter':'back'):'choice');
      }
    }
  }

  get canEnter(){return Boolean(this.selected&&this.enterRoom&&!this.activeEntry);}

  async enter(){
    if(!this.opened||this.busy||!this.canEnter)return;
    const epoch=++this.epoch;
    this.pending=this.activeEntry=epoch;
    this.entering=true;
    this.status='Entrando a la sala…';
    this.onChange();
    try{
      await this.enterRoom(this.selected.room);
      if(this.pending===epoch)this.close(false);
    }catch(error){
      if(this.pending!==epoch)return;
      this.pending=null;
      this.entering=false;
      this.status=error.message||'No pude confirmar la entrada a la sala.';
    }finally{
      this.activeEntry=null;
      if(this.opened)this.onChange(this.epoch===epoch?'enter':undefined);
    }
  }
}

export function mountTopicExplorer(document, readRooms, enterRoom, {canOpenNative,releaseInput}={}){
  const get=id=>document.getElementById(id);
  const launcher=get('topics-open'),dialog=get('topic-explorer'),status=get('topic-explorer-status');
  const list=get('topic-explorer-list'),back=get('topics-back'),next=get('topics-next');
  const details=get('topic-room-details'),roomBack=get('topic-room-back'),enter=get('topic-room-enter');
  const close=dialog.querySelector('form button');
  const model=new TopicExplorer({readRooms,enterRoom,onChange:focus=>{
    if(!model.opened||model.native){
      if(dialog.open)dialog.close();
      if(focus==='launcher'&&!launcher.hidden)launcher.focus({preventScroll:true});
      return;
    }
    if(!dialog.open)dialog.showModal();
    status.textContent=model.status;
    list.replaceChildren(...model.rooms.map(entry=>{
      const row=document.createElement('li'),button=document.createElement('button');
      button.type='button';
      button.textContent=topicTitle(entry);
      button.onclick=()=>model.select(entry.room);
      row.append(button);
      return row;
    }));
    back.hidden=model.details||!model.hasPrevious;
    next.hidden=model.details||!model.hasNext;
    back.disabled=next.disabled=model.busy;
    details.hidden=!model.retry&&(!model.details||(model.busy&&!model.selected));
    if(!details.hidden){
      details.querySelector('h3').textContent=model.selected?topicTitle(model.selected):'';
      details.querySelector('p').textContent=model.selected?topicAvailability(model.selected):'';
    }
    enter.hidden=!model.selected||!enterRoom;
    enter.disabled=model.busy||!model.canEnter;
    roomBack.disabled=model.busy;
    roomBack.textContent=model.retry?'Reintentar':'Volver a los topics';
    const target={enter,back:roomBack,choice:list.querySelector('button'),close}[focus];
    if(target||!dialog.contains(document.activeElement)||document.activeElement.disabled)
      (target??close).focus({preventScroll:true});
  }});
  launcher.onclick=()=>{
    if(launcher.hidden||model.opened)return;
    releaseInput?.();
    model.open(canOpenNative?.()===true);
  };
  close.onclick=event=>{event.preventDefault();model.close();};
  dialog.addEventListener('cancel',event=>{event.preventDefault();model.close();});
  back.onclick=()=>model.page('previous');
  next.onclick=()=>model.page('next');
  roomBack.onclick=()=>model.back();
  enter.onclick=()=>void model.enter();
  return model;
}
