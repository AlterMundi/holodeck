// Read state for the Bridge stations: the visitor's topic catalogue page and,
// per topic, the authorized project projection. Every read is bounded, each
// failure is classified, and transient failures retry with backoff while the
// page is visible. Nothing here invents a project or a work state: a station
// shows a catalogue title only with an explicit unconfirmed label.
export const BRIDGE_TIMING=Object.freeze({roomsTimeout:25000,projectTimeout:15000,parallel:2,
  backoff:[4000,8000,16000,30000,60000],fastRetry:1500,hiddenRecheck:5000,retainFor:300000});
const workLabels={idle:'Sin actividad',queued:'En cola',working:'En curso',unknown:'Estado sin confirmar'};

export class BridgeReadError extends Error{
  constructor(code,message){super(message);this.code=code;}
}
// HTTP statuses from bridge-project: 404 means this topic is not available to
// the visitor; 401/403 mean the visit itself lost access; the rest are transient.
export function classifyProjectFailure(error){
  const status=error?.httpStatus;
  if(status===401||status===403)return 'access';
  if(status===404)return 'gone';
  return 'transient';
}
export function classifyRoomsFailure(error){
  return ['access','unsupported','busy','closed'].includes(error?.code)?error.code:'transient';
}

// The deadline ends with the read, its generation or its own timeout.
function bounded(promise,ms,timers,signal,controller){
  let timer,stop;
  return Promise.race([promise,new Promise((_,reject)=>{
    timer=timers.setTimeout(()=>{controller?.abort();reject(new BridgeReadError('timeout','La consulta tardó demasiado.'));},ms);
    stop=()=>reject(new BridgeReadError('stopped','La consulta se canceló.'));
    signal.addEventListener('abort',stop,{once:true});
  })]).finally(()=>{timers.clearTimeout(timer);signal.removeEventListener('abort',stop);});
}

export function projectCards(topic,value,placeholders){
  const {repositories,work}=value;
  const label=workLabels[work?.execution]??workLabels.unknown;
  if(!repositories.length)return placeholders?[{room:topic.room,title:topic.title,summary:[label]}]:[];
  const projects=new Map();
  for(const {project,label:name} of repositories){
    const group=projects.get(project);
    if(group)group.count++;
    else projects.set(project,{project,label:name,count:1});
  }
  return [...projects.values()].map(({project,label:name,count})=>({
    room:topic.room,project,title:projects.size===1?topic.title:name,
    summary:[projects.size===1?label:'Sala: '+label.toLowerCase(),
      work?.question?'Pregunta pendiente':work?.result?'Resultado disponible':
        count===1?'1 repositorio vinculado':count+' repositorios vinculados'],
  }));
}

export class BridgeProjects{
  constructor({readRooms,readProject,lobby=false,placeholders=false,onChange=()=>{},timers=globalThis,
    hidden=()=>false,random=Math.random,timing=BRIDGE_TIMING}){
    Object.assign(this,{readRooms,readProject,lobby,placeholders,onChange,timers,hidden,random,timing});
    this.phase='idle';this.topics=[];this.results=new Map();this.next=null;this.roomFailures=0;this.message=null;
  }

  // A generation covers one catalogue page. Paging, clear() and a new start()
  // abort its reads and timers so a late answer cannot land on another page.
  start(after,seed=null){
    this.stop();
    const life=this.life=new AbortController();
    this.after=after;this.roomFailures=0;this.message=null;this.next=null;
    this.topics=seed?.topics??[];
    // Answers confirmed earlier in this visit stay visible, marked as the last
    // known state, until their refresh answers.
    const now=this.timers.now?.()??Date.now();
    this.results=new Map([...(seed?.results??[])].filter(([,v])=>v.state==='ok'&&now-v.confirmedAt<this.timing.retainFor)
      .map(([room,v])=>[room,{...v,stale:true}]));
    this.phase='rooms';
    this.changed();
    void this.loadRooms(life);
  }

  stop(){
    this.life?.abort();this.life=null;
    for(const timer of this.retries??[])this.timers.clearTimeout(timer);
    this.retries=new Set();
  }

  later(life,ms,run){
    const timer=this.timers.setTimeout(()=>{
      this.retries.delete(timer);
      if(life.signal.aborted)return;
      // A hidden page waits; the visitor sees the next attempt when they return.
      if(this.hidden()){this.later(life,this.timing.hiddenRecheck,run);return;}
      run();
    },ms);
    this.retries.add(timer);
  }

  delay(attempt){
    const {backoff}=this.timing,base=backoff[Math.min(attempt,backoff.length-1)];
    return Math.round(base*(.8+.4*this.random()));
  }

  async loadRooms(life){
    let value;
    try{value=await bounded(this.readRooms({after:this.after}),this.timing.roomsTimeout,this.timers,life.signal);}
    catch(error){
      if(life.signal.aborted)return;
      const kind=classifyRoomsFailure(error);
      if(kind==='access'||kind==='unsupported'||kind==='closed'){
        this.phase=kind;this.changed();return;
      }
      if(kind==='busy'){this.later(life,this.timing.fastRetry,()=>this.loadRooms(life));return;}
      // Later attempts keep the failure on screen until a read succeeds.
      this.phase='rooms-retry';this.roomFailures++;this.changed();
      this.later(life,this.delay(this.roomFailures-1),()=>this.loadRooms(life));
      return;
    }
    if(life.signal.aborted)return;
    const {rooms,next}=value;
    this.roomFailures=0;this.next=next;
    this.topics=rooms.filter(room=>!room.general).map(({room,title})=>({room,title}));
    const previous=this.results;
    this.results=new Map(this.topics.map(topic=>[topic.room,previous.get(topic.room)??{state:'pending',attempts:0}]));
    if(this.lobby){this.phase='ready';this.changed();return;}
    this.phase='projects';
    this.changed();
    this.readProjects(life,this.topics);
  }

  readProjects(life,topics){
    const queue=[...topics];
    let active=0;
    const pump=()=>{
      while(active<this.timing.parallel&&queue.length&&!life.signal.aborted){
        const topic=queue.shift();
        active++;
        this.readTopic(life,topic).finally(()=>{active--;pump();if(!active&&!queue.length)this.settle(life);});
      }
    };
    pump();
    if(!queue.length&&!active)this.settle(life);
  }

  async readTopic(life,topic){
    const controller=new AbortController(),abort=()=>controller.abort();
    life.signal.addEventListener('abort',abort,{once:true});
    const current=this.results.get(topic.room);
    try{
      const value=await bounded(this.readProject(topic.room,controller.signal),this.timing.projectTimeout,this.timers,life.signal,controller);
      if(life.signal.aborted)return;
      if(!Array.isArray(value?.repositories))throw new BridgeReadError('invalid','Respuesta inválida.');
      this.results.set(topic.room,{state:'ok',cards:projectCards(topic,value,this.placeholders),attempts:0,confirmedAt:this.timers.now?.()??Date.now()});
    }catch(error){
      if(life.signal.aborted)return;
      const kind=classifyProjectFailure(error);
      if(kind==='access'){this.phase='access';this.stop();this.changed();return;}
      // A failed refresh replaces an earlier answer: its state is no longer confirmed.
      const attempts=(current?.attempts??0)+1;
      this.results.set(topic.room,{state:kind==='gone'?'gone':'failed',attempts});
    }finally{life.signal.removeEventListener('abort',abort);}
    this.changed();
  }

  settle(life){
    if(life.signal.aborted||this.phase!=='projects')return;
    const failed=this.topics.filter(topic=>this.results.get(topic.room).state==='failed');
    this.phase='ready';
    this.changed();
    if(!failed.length)return;
    const attempt=Math.min(...failed.map(topic=>this.results.get(topic.room).attempts))-1;
    this.later(life,this.delay(attempt),()=>{this.phase='projects';this.changed();this.readProjects(life,failed);});
  }

  changed(){this.onChange(this.view());}

  snapshot(){return {topics:this.topics,results:this.results};}

  view(){
    const roomsPending=this.phase==='rooms'||this.phase==='rooms-retry';
    const base={phase:this.phase,next:this.next,roomsPending};
    // Without access, or without the topic channel, no station claims anything.
    if(['access','unsupported','closed'].includes(this.phase))return {...base,cards:[],status:this.status(0,0,0,0)};
    if(this.lobby)return {...base,cards:this.phase==='ready'?this.topics.map(({room,title})=>({room,title,summary:[]})):[],
      status:this.status(0,0,0,this.topics.length)};
    const cards=[];
    let pending=0,failed=0,gone=0;
    for(const topic of this.topics){
      const value=this.results.get(topic.room);
      if(!value||value.state==='pending'){
        pending++;
        // Only a read in progress says so; a seeded topic waits for the catalogue.
        if(this.placeholders)cards.push({room:topic.room,title:topic.title,
          summary:[roomsPending?'Estado sin confirmar':'Consultando estado…'],unconfirmed:true});
        continue;
      }
      if(value.state==='ok'){
        cards.push(...(value.stale?value.cards.map(card=>({...card,summary:['Último estado conocido',card.summary[0]],unconfirmed:true})):value.cards));
        continue;
      }
      if(value.state==='gone'){gone++;continue;}
      failed++;
      if(this.placeholders)cards.push({room:topic.room,title:topic.title,summary:['Estado sin confirmar','Reintento automático'],unconfirmed:true});
    }
    return {...base,cards,status:this.status(roomsPending?0:pending,failed,gone,cards.length)};
  }

  status(pending,failed,gone,count){
    switch(this.phase){
    case 'idle':case 'rooms':return [this.results.size?'Actualizando proyectos…':'Cargando tus topics…'];
    case 'rooms-retry':return this.roomFailures>=2?['No pude conectar con tus topics','Reintento automático','Tocá para abrir la conversación']:
      ['No pude consultar tus topics','Reintento automático'];
    case 'access':return ['Tu acceso cambió','Volvé a entrar al mundo'];
    case 'unsupported':return ['Tus topics no están disponibles acá'];
    case 'closed':return ['La conversación se cerró','Recargá la página para reconectar'];
    }
    if(this.lobby)return [count?'Elegí una puerta':'Sin topics en esta página'];
    if(pending)return ['Consultando proyectos…'];
    if(failed)return [failed===1?'No pude confirmar 1 proyecto':`No pude confirmar ${failed} proyectos`,'Reintento automático'];
    if(!count&&gone)return [gone===1?'1 topic no disponible':`${gone} topics no disponibles`];
    return [count?'Seleccioná un proyecto':'Sin proyectos vinculados en esta página'];
  }
}
