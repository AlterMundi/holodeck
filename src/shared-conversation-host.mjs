import {conversationTabShortcut} from './hud-panel-window.mjs';

// Only correlation and immutable machine context cross this boundary.
// Canonical Conversation retains all human content, drafts, media and sends.
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const topicKey=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const SCHEMA='conversation.surface/v1';
const microphoneLifetime=300;
const machineMode='owner-journal/v1';
const bounded=value=>{try{return JSON.stringify(value).length<=8192;}catch{return false;}};
export class SharedConversationHost{
  constructor({window,document,container,api,capture,captureRender,currentActor,onDismiss,onToggle,onVoiceControls=()=>{},onStatus=()=>{},onContext=()=>{},onError=()=>{},onSpeechLevel,avatarMicrophone=false,onTopicModeReset=()=>{}}){
    Object.assign(this,{window,document,container,api,capture,captureRender,currentActor,onDismiss,onToggle,onVoiceControls,onStatus,onContext,onError,onSpeechLevel,avatarMicrophone,onTopicModeReset});
    this.records=new Map();this.topicReady=[];this.visit=window.crypto.randomUUID();this.receive=this.receive.bind(this);
    window.addEventListener('message',this.receive);
    this.clearMicrophone=()=>{this.microphoneSample=null;};
    if(avatarMicrophone)document.addEventListener('visibilitychange',this.clearMicrophone);
  }
  async mount(){
    if(this.mounting)return this.mounting;
    this.mounting=this.install();
    try{return await this.mounting;}catch(error){this.mounting=null;throw error;}
  }
  async install(){
    const selected=await this.api('conversation-surface',undefined,{signal:AbortSignal.timeout(4500)}).catch(error=>{
      if(error.name==='TimeoutError')throw Error('La conversación tardó en abrir. Probá de nuevo.');
      throw error;
    });
    if(this.closed)throw Object.assign(Error('La conversación se cerró.'),{code:'closed'});
    if(selected.schema!=='holodeck.conversation-surface/v1'||selected.actorRef!==this.currentActor()
      ||!/^[a-f0-9]{64}$/.test(selected.binding||''))throw Object.assign(Error('Tu acceso cambió. Volvé a entrar al mundo.'),{code:'access'});
    const target=new URL(selected.url);
    if(target.protocol!=='https:'||target.username||target.password||target.hash||target.search)throw Error('No pude abrir tu conversación.');
    this.selected=selected;this.origin=target.origin;
    target.searchParams.set('view','conversation');target.searchParams.set('client','standalone');
    target.searchParams.set('surface','holodeck');target.searchParams.set('surface_parent',this.window.location.origin);
    target.searchParams.set('surface_visit',this.visit);
    const frame=this.document.createElement('iframe');frame.title='Conversación con tu daimon';
    frame.allow=`microphone ${this.origin}; autoplay ${this.origin}`;frame.referrerPolicy='origin';
    if(target.origin===this.window.location.origin&&typeof this.onDismiss==='function')
      frame.addEventListener('load',()=>this.bindLocalDismiss(frame));
    this.target=target;this.frame=frame;frame.src=target.href;this.container.append(frame);
  }
  bindLocalDismiss(frame){
    this.localDismiss?.abort();
    if(this.closed||frame!==this.frame)return;
    this.voiceObserver?.disconnect();
    const page=this.composerDocument();
    if(!page)return;
    page.body?.toggleAttribute('data-holodeck-composer',this.composerOnly===true);
    this.voiceObserver=new page.defaultView.MutationObserver(()=>this.syncVoiceControls());
    for(const node of page.querySelectorAll('#conversation-talk,#conversation-send,#conversation-voice-replies'))
      this.voiceObserver.observe(node,{attributes:true,attributeFilter:['aria-pressed','disabled','aria-label','type','data-capture-phase','data-capture-opening-error']});
    this.syncVoiceControls();
    // Older same-origin shells can share the shortcut without forwarding any
    // data. Once the child negotiates dismissal it owns the key.
    this.localDismiss=new page.defaultView.AbortController();
    page.defaultView.addEventListener('keydown',event=>{
      if(this.closed||event.isComposing)return;
      const toggle=conversationTabShortcut(event)&&this.onToggle;
      if(!toggle&&event.key!=='Escape')return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if(!event.repeat)(toggle||this.onDismiss)();
    },{capture:true,signal:this.localDismiss.signal});
  }
  composerDocument(){
    if(this.closed||!this.frame||this.origin!==this.window.location.origin)return null;
    const page=this.frame.contentDocument;
    if(!page)return null;
    const url=new URL(page.URL);
    return url.origin===this.origin&&url.pathname===this.target.pathname&&
      url.searchParams.get('surface_visit')===this.visit?page:null;
  }

  setComposerOnly(value){
    this.composerOnly=value===true;
    this.composerDocument()?.body?.toggleAttribute('data-holodeck-composer',this.composerOnly);
  }

  voiceControls(){
    const page=this.composerDocument();
    return {page,mic:page?.querySelector('#conversation-talk'),send:page?.querySelector('#conversation-send'),speaker:page?.querySelector('#conversation-voice-replies')};
  }

  audioSendControl(mic,send){
    const phase=mic?.dataset.capturePhase;
    if(send?.type!=='button'||send.disabled)return null;
    const voice=phase===undefined?send.getAttribute('aria-label')==='Send voice message':
      ['recording','editing','ready'].includes(phase);
    return voice?send:null;
  }

  syncVoiceControls(){
    const {mic,send,speaker}=this.voiceControls();
    const recording=mic?.getAttribute('aria-pressed')==='true';
    const owned=this.toolbarCaptureActive;
    const phase=mic?.dataset.capturePhase??
      (recording?'recording':mic?.getAttribute('aria-label')==='Send recording'?'ready':mic?.disabled?'permission':'idle');
    const openingError=owned&&phase==='idle'?mic?.dataset.captureOpeningError:undefined;
    this.onVoiceControls({
      recording,phase,openingError,
      canSendAudio:Boolean(this.audioSendControl(mic,send)),
      audioBusy:['permission','finalizing','sending'].includes(phase),
      needsReview:owned&&mic?.title==='Retry sending the same recording',
      speaking:speaker?.getAttribute('aria-pressed')==='true',
      speakerReady:!!speaker&&!this.closed,
    });
    if(owned&&(phase==='idle'||phase==='ready')){
      this.toolbarCaptureActive=false;this.toolbarRecording=false;this.toolbarFocus=null;
    }
    if(mic&&this.channel)this.toolbarVoiceReady?.();
  }

  async pressToolbarMic(intent='start',signal,focus=null){
    await this.mount();
    if(signal?.aborted)return;
    if(intent==='send'){
      const {page,mic,send}=this.voiceControls();
      if(this.toolbarChannel!==this.channel||!this.channel||this.currentActor()!==this.selected?.actorRef||!this.audioSendControl(mic,send))return;
      page.defaultView.PcmSpeech?.unlock();
      send.click();
      this.syncVoiceControls();
      return;
    }
    const start=()=>{
      const {page,mic}=this.voiceControls();
      if(this.toolbarChannel!==this.channel||!this.channel||!mic||this.currentActor()!==this.selected?.actorRef)return false;
      // Starting never submits an existing capture. A send needs its own toolbar action.
      if(mic.getAttribute('aria-pressed')==='true'||
        ['permission','recording','editing','ready','finalizing','sending'].includes(mic.dataset.capturePhase)||
        mic.title==='Retry sending the same recording')return true;
      if(mic.disabled)return false;
      page.defaultView.PcmSpeech?.unlock();
      this.toolbarRecording=true;this.toolbarCaptureActive=true;this.toolbarFocus=focus;
      mic.click();
      if(mic.dataset.capturePhase==='idle'&&!mic.dataset.captureOpeningError){
        this.syncVoiceControls();
        throw Error('No se inició la grabación. Probá de nuevo.');
      }
      this.syncVoiceControls();
      return true;
    };
    if(start())return;
    await new Promise((resolve,reject)=>{
      const cancel=()=>{done();resolve();};
      const done=()=>{
        clearTimeout(timer);this.toolbarVoiceReady=null;this.cancelToolbarVoice=null;
        signal?.removeEventListener('abort',cancel);
      };
      const timer=setTimeout(()=>{done();reject(Error('El micrófono todavía no está disponible.'));},3500);
      const ready=()=>{
        this.toolbarVoiceReady=null;
        try{
          if(start()){done();resolve();}
          else this.toolbarVoiceReady=ready;
        }catch(error){done();reject(error);}
      };
      this.toolbarVoiceReady=ready;
      signal?.addEventListener('abort',cancel,{once:true});
      this.cancelToolbarVoice=()=>{done();reject(Error('Se cerró la conversación antes de grabar.'));};
    });
  }

  stopToolbarCapture(){
    const {page,mic}=this.voiceControls();
    if(!page||!this.toolbarCaptureActive||this.currentActor()!==this.selected?.actorRef)return;
    const permission=mic?.dataset.capturePhase==='permission';
    // The canonical stop action also cancels permission before any audio exists.
    const stop=[...page.querySelectorAll('#conversation-voice button')].find(button=>
      button.textContent==='Detener'&&(permission||!button.hidden)&&!button.disabled);
    stop?.click();
    this.syncVoiceControls();
  }

  waitForComposerConnection(d){
    const composer=this.composerDocument()?.defaultView;
    if(!composer||this.toolbarChannel===d.channel)return;
    this.composerConnection?.abort();
    const listener=new AbortController();
    this.composerConnection=listener;
    // ready comes from the child before it receives the asynchronous connect
    // message. A synchronous click here would enter the recorder too early.
    composer.addEventListener('message',event=>{
      const value=event.data;
      if(event.source!==this.window||event.origin!==this.origin||value?.type!=='connect'||
        value.visit!==this.visit||value.channel!==d.channel||this.channel!==d.channel)return;
      listener.abort();
      this.toolbarChannel=d.channel;
      this.syncVoiceControls();
    },{signal:listener.signal});
  }

  toggleToolbarSpeaker(){
    const {speaker}=this.voiceControls();
    if(speaker&&!speaker.disabled&&this.currentActor()===this.selected?.actorRef)speaker.click();
  }

  envelope(d){return {schema:SCHEMA,type:d.type,visit:this.visit,channel:d.channel,actor:this.selected.actorRef,binding:this.selected.binding};}
  send(d,type,fields={}){if(!this.closed)this.frame.contentWindow.postMessage({...this.envelope(d),type,...fields},this.origin);}
  valid(event){
    const d=event.data;
    return !this.closed&&this.frame&&event.source===this.frame.contentWindow&&event.origin===this.origin
      &&d&&typeof d==='object'&&bounded(d)&&d.schema===SCHEMA&&d.visit===this.visit
      &&d.actor===this.selected.actorRef&&d.actor===this.currentActor()&&d.binding===this.selected.binding&&UUID.test(d.channel||'');
  }
  receive(event){
    if(!this.valid(event))return;
    const d=event.data;
    if(d.type==='ready'){
      // A reload establishes a fresh channel; old async replies stay on the old channel.
      this.onSpeechLevel?.(0);
      this.clearMicrophone();
      this.dismissBound=typeof this.onDismiss==='function'&&d.features?.dismiss===true;
      this.microphoneBound=this.avatarMicrophone&&d.features?.avatarMicrophone===true;
      if(this.channel!==d.channel){
        this.finishTopicRead(Error('La conexión cambió.'));
        this.closeTopicItem();
        this.finishTopicMode(Object.assign(Error('La conversación volvió al modo general.'),{reset:true}));
        if(this.channel)this.onTopicModeReset();
        this.composerConnection?.abort();
        this.toolbarChannel=null;
        this.channel=d.channel;
        this.contextCapture=null;this.onContext(null);
        this.toolbarRecording=false;this.toolbarFocus=null;this.lastAudioRecord=null;
        this.mode=d.features?.machineSource===true&&this.selected.machineSource===machineMode?machineMode:undefined;
      }
      this.supportsTopics=d.features?.topicRooms===true;
      this.supportsDirect=d.features?.topicDirect===true;
      this.supportsResult=d.features?.topicResult===true;
      this.supportsQuestion=d.features?.topicQuestion===true;
      const features={...(this.supportsTopics?{topicRooms:true}:{}),...(this.supportsDirect?{topicDirect:true}:{}),...(this.supportsResult?{topicResult:true}:{}),...(this.supportsQuestion?{topicQuestion:true}:{})};
      this.waitForComposerConnection(d);
      this.send(d,'connect',{features:{...features,...(this.onSpeechLevel?{avatarPlayback:true}:{}),...(this.microphoneBound?{avatarMicrophone:true}:{}),...(this.mode?{machineSource:this.mode}:{}),...(this.dismissBound?{dismiss:true}:{})}});this.syncVoiceControls();
      for(const ready of this.topicReady.splice(0))ready();
      return;
    }
    if(d.channel!==this.channel)return;
    if(d.type==='dismiss'&&this.dismissBound&&Object.keys(d).length===6){
      this.onDismiss();
    }else if(d.type==='avatar-playback'&&typeof d.level==='number'&&Number.isFinite(d.level)&&d.level>=0&&d.level<=1){
      this.onSpeechLevel?.(d.level);
    }else if(d.type==='avatar-microphone'){
      if(this.microphoneBound&&!this.document.hidden&&Object.keys(d).length===7&&typeof d.level==='number'&&
        Number.isInteger(d.level*4)&&d.level>=0&&d.level<=1){
        this.microphoneSample=d.level?{level:d.level,at:this.window.performance.now()}:null;
      }
    }else if(d.type==='topic-direct-readback'){
      if(this.topicMode?.request!==d.request)return;
      if(d.unavailable===true)this.finishTopicMode(Object.assign(Error('No pude cambiar el destinatario.'),{refused:true}));
      else if(d.room===this.topicMode.room)this.finishTopicMode(null);
      else this.finishTopicMode(Error('No pude confirmar el destinatario.'));
    }
    else if(d.type==='topic-result-readback'||d.type==='topic-question-readback'){
      const result=this.topicResult;
      if(!result||d.type!==`topic-${result.kind}-readback`||result.request!==d.request||result.room!==d.room||!result.resolve)return;
      if(d.opened===true){
        clearTimeout(result.timer);
        result.resolve();
        result.resolve=result.reject=undefined;
      }else this.closeTopicItem();
    }
    else if(d.type==='topic-rooms-readback')this.receiveTopicRead(d);
    else if(d.type==='prepare')this.prepare(d).catch(()=>{});
    else if(d.type==='status'&&this.records.has(d.id)&&typeof d.phase==='string'&&d.phase.length<=64&&typeof d.busy==='boolean'){
      this.onStatus({phase:d.phase,busy:d.busy});
      const record=this.records.get(d.id);
      if(['accepted','queued','foreground','routed','working','completed','matrix_requested'].includes(d.phase))
        this.updateContext(d.id,{state:'accepted'});
      else if(d.phase==='problem'&&this.contextCapture?.state!=='accepted')this.updateContext(d.id,{state:'error'});
      if(record.toolbarMic&&['accepted','queued','foreground','routed','completed','matrix_requested'].includes(d.phase)){
        record.toolbarMic=false;
        const {speaker}=this.voiceControls();
        if(speaker&&speaker.getAttribute('aria-pressed')!=='true')this.toggleToolbarSpeaker();
      }
      // This is a UI hint only. The server verifies real canonical terminal state.
      if(!d.busy)this.api(`conversation-contexts/${d.id}/release`,{}).then(value=>{if(value.released)this.records.delete(d.id);}).catch(()=>{});
    }else if(d.type==='discard'&&this.records.has(d.id)&&['capture-cancelled','preparation-failed'].includes(d.reason)){
      const record=this.records.get(d.id);record.discarded=true;record.reason=d.reason;
      this.updateContext(d.id,{state:'cancelled',observation:null});
      this.api(`conversation-contexts/${d.id}/discard`,{binding:d.binding,reason:d.reason})
        .then(value=>{if(value.released)this.records.delete(d.id);}).catch(()=>{});
    }
  }
  selectTopicMode(room){
    if(this.closed||!this.supportsDirect||!this.channel||this.topicMode||
      this.currentActor()!==this.selected?.actorRef||room!==null&&!topicKey(room))
      return Promise.reject(Object.assign(Error('El modo directo todavía no está disponible.'),{refused:true}));
    const request=this.window.crypto.randomUUID();
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>this.finishTopicMode(Error('No pude confirmar el destinatario.')),8000);
      this.topicMode={request,room,resolve,reject,timer};
      this.send({channel:this.channel},'topic-direct-select',{request,room});
    });
  }
  finishTopicMode(error){
    const selection=this.topicMode;
    if(!selection)return;
    this.topicMode=undefined;
    clearTimeout(selection.timer);
    if(error)selection.reject(error);
    else selection.resolve();
  }
  async waitForTopicChannel(){
    await this.mount();
    if(!this.channel)await new Promise((resolve,reject)=>{
      const ready=()=>{clearTimeout(timeout);resolve();};
      const timeout=setTimeout(()=>{
        this.topicReady=this.topicReady.filter(item=>item!==ready);
        reject(Error('No pude conectar con tus topics.'));
      },8000);
      this.topicReady.push(ready);
    });
  }
  async openTopicItem(kind,room,current){
    if(!['result','question'].includes(kind)||!topicKey(room))throw Error('Seleccioná un topic válido.');
    await this.waitForTopicChannel();
    const supported=kind==='question'?this.supportsQuestion:this.supportsResult;
    if(this.closed||!supported||this.currentActor()!==this.selected.actorRef||!current())
      throw Error('No pude abrir ese elemento del topic.');
    this.closeTopicItem();
    const request=this.window.crypto.randomUUID();
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>this.closeTopicItem(),8000);
      this.topicResult={request,room,resolve,reject,timer,kind};
      this.send({channel:this.channel},`topic-${kind}-open`,{request,room});
    });
  }
  closeTopicItem(){
    const result=this.topicResult;
    if(!result)return;
    this.topicResult=undefined;
    clearTimeout(result.timer);
    this.send({channel:this.channel},`topic-${result.kind}-cancel`,{request:result.request});
    result.reject?.(Error('Ese elemento del topic ya no está disponible.'));
  }
  async readTopicRooms({room,after}={}){
    if(room!==undefined&&!topicKey(room)||after!==undefined&&!topicKey(after)||
      room!==undefined&&after!==undefined)throw Error('Seleccioná un topic válido.');
    await this.waitForTopicChannel();
    if(this.closed||!this.supportsTopics||this.currentActor()!==this.selected.actorRef)
      throw Object.assign(Error('Tus topics todavía no están disponibles acá.'),
        {code:this.closed?'closed':this.currentActor()!==this.selected.actorRef?'access':'unsupported'});
    if(this.topicRead)throw Object.assign(Error('La lectura anterior sigue pendiente.'),{code:'busy'});
    const request=this.window.crypto.randomUUID();
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>this.finishTopicRead(Error('No pude confirmar tus topics.')),8000);
      this.topicRead={request,room,after,resolve,reject,timer};
      this.send({channel:this.channel},'topic-rooms-read',{request,...(room?{room}:{}),...(after?{after}:{})});
    });
  }
  receiveTopicRead(d){
    const wanted=this.topicRead;
    if(!wanted||d.request!==wanted.request)return;
    const rows=d.rooms;
    if(d.unavailable||!Array.isArray(rows)||rows.length>12||
      rows.some((row,index)=>!row||Object.keys(row).sort().join(',')!=='direct_available,general,room,title'||
        !topicKey(row.room)||typeof row.title!=='string'||Array.from(row.title).length>80||
        typeof row.general!=='boolean'||typeof row.direct_available!=='boolean'||
        row.room<=(index>0?rows[index-1].room:wanted.after??''))||
      !(d.next===null||rows.length===12&&d.next===rows.at(-1).room)||
      wanted.room&&(rows.length!==1||rows[0].room!==wanted.room||d.next!==null)){
      this.finishTopicRead(Error('Ese topic no está disponible.'));
      return;
    }
    this.finishTopicRead(null,{rooms:rows,next:d.next});
  }
  finishTopicRead(error,value){
    const read=this.topicRead;
    if(!read)return;
    this.topicRead=undefined;
    clearTimeout(read.timer);
    if(error)read.reject(error);
    else read.resolve(value);
  }
  updateContext(id,change){
    if(this.contextCapture?.id!==id)return;
    if(this.contextCapture.state==='accepted'&&change.state==='prepared')change={observation:change.observation};
    Object.assign(this.contextCapture,change);
    this.onContext(this.contextCapture);
  }
  async prepare(d){
    const inline=d.mode===machineMode;
    if(!UUID.test(d.id||'')||!UUID.test(d.request||'')||!['text','audio'].includes(d.modality)
      ||!Number.isSafeInteger(d.capacity?.files)||d.capacity.files<(inline?0:1)||d.capacity.files>8
      ||!Number.isSafeInteger(d.capacity?.bytes)||d.capacity.bytes<(inline?0:65536)||d.capacity.bytes>40*1024*1024
      ||d.capacity.context_bytes!==65536)return;
    if(d.mode!==this.mode){this.send(d,'error',{request:d.request,id:d.id,message:'La conexión del contexto cambió. Conservá tu borrador.'});return;}
    let record=this.records.get(d.id);
    if(record&&(record.request!==d.request||record.channel!==d.channel||record.modality!==d.modality||record.mode!==d.mode))return;
    if(!record){
      if(this.records.size>=128){const old=[...this.records].find(([,value])=>value.prepared&&!value.discarded);if(old)this.records.delete(old[0]);}
      if(this.records.size>=128){this.send(d,'error',{request:d.request,id:d.id,message:'Hay intervenciones por confirmar. Conservá tu borrador.'});return;}
      // capture() copies world position synchronously before its first await.
      record={request:d.request,channel:d.channel,modality:d.modality,mode:d.mode};this.records.set(d.id,record);
      this.contextCapture={id:d.id,state:'preparing'};this.onContext(this.contextCapture);
      let focus;
      if(d.modality==='audio'){
        record.toolbarMic=this.toolbarRecording===true;
        if(record.toolbarMic)focus=this.toolbarFocus;
        this.toolbarRecording=false;this.toolbarFocus=null;this.lastAudioRecord=record;
      }
      record.work=(async()=>{
        const frozenView=this.capture(focus);
        const frozenRender=this.captureRender?.();
        const view=await frozenView;
        const frame=await frozenRender;
        if(record.discarded||this.currentActor()!==d.actor||this.closed)throw Error('El acceso al mundo cambió.');
        const result=await this.api('conversation-contexts',{id:d.id,binding:d.binding,displayedSequence:null,view,...(frame?{frame}:{}),...(inline?{mode:machineMode}:{})});
        if(result.id!==d.id||result.binding!==d.binding||result.work_admitted!==false||(inline?
          !UUID.test(result.machine_source||'')||result.files?.length!==0:
          result.files?.length!==1||result.machine_source!==undefined))throw Error('No pude conservar el contexto.');
        record.prepared=true;
        if(!record.discarded&&!this.closed&&this.channel===d.channel&&this.currentActor()===d.actor)
          this.updateContext(d.id,{state:'prepared',observation:result.observation});
        if(record.discarded)this.api(`conversation-contexts/${d.id}/discard`,{binding:d.binding,reason:record.reason}).then(value=>{if(value.released)this.records.delete(d.id);}).catch(()=>{});
        return inline?{machine_source:result.machine_source}:{file:result.files[0]};
      })();
    }
    try{
      const source=await record.work;
      if(!record.discarded&&this.channel===d.channel&&this.currentActor()===d.actor)this.send(d,'prepared',{request:d.request,id:d.id,...source});
    }catch{
      if(!record.discarded&&!this.closed&&this.channel===d.channel&&this.currentActor()===d.actor){
        this.updateContext(d.id,{state:'error',observation:null});
        this.send(d,'error',{request:d.request,id:d.id,message:'No pude conservar el contexto de este lugar. Tu borrador sigue en la conversación.'});
      }
    }
  }
  microphoneLevel(){
    if(this.closed||this.document.hidden||!this.microphoneBound||this.currentActor()!==this.selected.actorRef){
      this.clearMicrophone();
      return null;
    }
    const sample=this.microphoneSample;
    return sample&&this.window.performance.now()-sample.at<microphoneLifetime?sample.level:0;
  }
  dispose(){
    this.closeTopicItem();
    this.closed=true;
    this.contextCapture=null;this.onContext(null);
    this.finishTopicMode(Error('La conversación se cerró.'));
    this.finishTopicRead(Error('La conversación se cerró.'));
    for(const ready of this.topicReady.splice(0))ready();
    this.localDismiss?.abort();
    this.voiceObserver?.disconnect();
    this.composerConnection?.abort();
    this.cancelToolbarVoice?.();
    this.clearMicrophone();
    if(this.avatarMicrophone)this.document.removeEventListener('visibilitychange',this.clearMicrophone);
    this.onSpeechLevel?.(0);this.window.removeEventListener('message',this.receive);this.frame?.remove();}
}
