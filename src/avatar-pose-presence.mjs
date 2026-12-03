import {danceLead,sharedGesture,validDancePosition} from './dance-cues.mjs';
import {knownGesture} from './avatar-gestures.mjs';
export const avatarPoseBroadcast='holodeck.avatar-pose.v1';
export const avatarPoseModes=new Set(['ground','crouch','fly','fly-fast','table']);
export const poseConnection=id=>Number.isSafeInteger(id)&&id>=0;
export const poseKeyMaterial=token=>avatarPoseBroadcast+'\n'+token;
export const poseProofMessage=({space,connection,pose,gesture,revision,position})=>JSON.stringify(gesture===undefined?
  [space,connection,pose,revision]:[space,connection,gesture,revision,'gesture',...(position?[position]:[])]);

const text=new TextEncoder();

export async function signAvatarPresence(key,message){
  const signature=await crypto.subtle.sign('HMAC',key,text.encode(message));
  return Array.from(new Uint8Array(signature),byte=>byte.toString(16).padStart(2,'0')).join('');
}

export const avatarPoseProof=(key,payload)=>signAvatarPresence(key,poseProofMessage(payload));

// Pose is ephemeral rendering metadata. MML still owns position, movement
// and the base animation, including for clients from earlier releases.
export class AvatarPosePresence {
  constructor(base,token,document=globalThis.document){
    this.url=new URL('api/space/avatar-pose',base);
    const subtle=globalThis.crypto?.subtle;
    this.key=subtle?.digest('SHA-256',text.encode(poseKeyMaterial(token)))
      .then(material=>subtle.importKey('raw',material,{name:'HMAC',hash:'SHA-256'},false,['sign']))
      .catch(()=>null);
    this.document=document;
    this.events=new AbortController();
    const options={signal:this.events.signal};
    const ground=()=>{if(this.world)this.update(this.world,this.space,'ground',true);};
    this.document?.addEventListener('visibilitychange',()=>{if(this.document.hidden)ground();},options);
    this.document?.defaultView.addEventListener('pagehide',ground,options);
    this.peers=new Map();
    this.gestures=new Map();
    this.revision=0;
    this.reset=()=>{this.peers.clear();this.gestures.clear();this.cueStarts?.clear();this.sent=null;if(!this.pending?.keepalive)this.pending?.abort();this.pending=null;};
    this.onEvent=event=>{
      if(['connected','disconnected','reconnecting'].includes(event.type))this.reset();
      if(event.type==='user_left'){this.peers.delete(event.connectionId);this.gestures.delete(event.connectionId);}
    };
  }

  receive({broadcastType,payload}){
    if(!this.world?.isConnected()||broadcastType!==avatarPoseBroadcast||payload?.space!==this.space)return;
    if(poseConnection(payload.connection)&&knownGesture(payload.gesture)){
      if(payload.connection===this.world.getConnectionId()&&payload.revision!==this.gestureRevision)return;
      const existing=this.gestures.get(payload.connection);
      if(existing?.revision>payload.revision)return;
      if(this.gestures.size<128||existing){
        const delay=Number.isFinite(payload.delay)&&payload.delay>=0&&payload.delay<=danceLead?payload.delay:0;
        const timing=Number.isSafeInteger(payload.start)?payload.start:null;
        if(timing){
          this.cueStarts??=new Map();
          if(!this.cueStarts.has(timing)){
            const now=performance.now();
            const measured=this.serverClock&&now-this.serverClock.at<300000?timing-this.serverClock.offset:null;
            this.cueStarts.set(timing,measured!==null&&Math.abs(measured-(now+delay))<500?measured:now+delay);
          }
          if(this.cueStarts.size>32)this.cueStarts.delete(this.cueStarts.keys().next().value);
        }
        this.gestures.set(payload.connection,{id:payload.gesture,revision:payload.revision,timing,
          started:timing===existing?.timing&&timing?existing.started:
            timing?this.cueStarts.get(timing):performance.now()+delay,
          partner:poseConnection(payload.partner)?payload.partner:null,side:payload.side});
      }
    }else if(Array.isArray(payload.poses)){
      if(payload.poses.length>128||!payload.poses.every(row=>Array.isArray(row)&&row.length===2&&
        poseConnection(row[0])&&avatarPoseModes.has(row[1])))return;
      this.peers.clear();
      for(const [connection,pose] of payload.poses)if(pose!=='ground')this.peers.set(connection,pose);
    }else if(poseConnection(payload.connection)&&avatarPoseModes.has(payload.pose)){
      if(payload.pose==='ground')this.peers.delete(payload.connection);
      else if(this.peers.size<128||this.peers.has(payload.connection))this.peers.set(payload.connection,payload.pose);
    }
  }

  observeClock(response,sent){
    const epoch=Number(response.headers.get('X-Holodeck-Server-Time'));
    if(!Number.isSafeInteger(epoch)||epoch<=0)return;
    const now=performance.now(),rtt=now-sent;
    const last=this.serverClock;
    if(!last||now-last.at>300000||rtt<last.rtt)
      this.serverClock={at:now,rtt,offset:epoch-(sent+now)/2};
  }

  update(world,space,pose,keepalive=false){
    if(this.world!==world||this.space!==space){
      this.world?.removeEventListener(this.onEvent);
      this.reset();
      this.world=world;
      this.space=space;
      this.world?.addEventListener(this.onEvent);
    }
    const connection=world?.getConnectionId();
    if(!this.key||!world?.isConnected()||!poseConnection(connection))return;
    if(this.document?.hidden)pose='ground';
    const key=connection+':'+pose;
    if(this.sent?.key===key){
      if(this.sent.done||this.pending||performance.now()<this.sent.retryAt)return;
    }else{
      this.pending?.abort();
      this.sent={key,tries:0,retryAt:0};
    }
    const selected=this.sent,revision=++this.revision;
    const signal=new AbortController();
    if(keepalive)signal.keepalive=true;
    this.pending=signal;
    selected.tries++;
    const deadline=setTimeout(()=>signal.abort(),2500);
    const body={connection,pose,revision,space};
    void this.key.then(key=>key&&avatarPoseProof(key,body)).then(proof=>{
      if(!proof){selected.done=true;return;}
      if(signal.signal.aborted)return;
      const sent=performance.now();
      return fetch(this.url,{method:'POST',redirect:'error',
        headers:{'Content-Type':'application/json','X-Holodeck-Pose-Proof':proof},
        body:JSON.stringify(body),signal:signal.signal,keepalive}).then(response=>{
        if(response.ok)this.observeClock(response,sent);
        return response;
      });
    }).then(response=>{
      if(response)selected.done=response.ok||[400,401,403,404,405].includes(response.status);
    })
      .catch(()=>{})
      .finally(()=>{
        clearTimeout(deadline);
        if(this.pending!==signal)return;
        this.pending=null;
        selected.retryAt=performance.now()+Math.min(30000,450*2**Math.min(7,selected.tries-1));
      });
  }

  playGesture(id,point){
    const world=this.world,connection=world?.getConnectionId();
    if(!knownGesture(id)||!world?.isConnected()||!poseConnection(connection))return false;
    const position=point&&[point.x,point.y,point.z];
    const shared=sharedGesture(id)&&validDancePosition(position);
    this.gestureRevision=++this.revision;
    this.gestures.set(connection,{id,revision:this.gestureRevision,started:performance.now()+(shared?danceLead:0)});
    const body={connection,gesture:id,revision:this.gestureRevision,space:this.space,...(shared?{position}:{})};
    void this.key?.then(key=>key&&avatarPoseProof(key,body)).then(proof=>{
      if(!proof||this.world!==world||this.space!==body.space||world.getConnectionId()!==connection)return;
      return fetch(this.url,{method:'POST',redirect:'error',headers:{
        'Content-Type':'application/json','X-Holodeck-Pose-Proof':proof,
      },body:JSON.stringify(body),signal:AbortSignal.timeout(2500)});
    }).catch(()=>{});
    return true;
  }

  dispose(){
    this.events.abort();
    this.world?.removeEventListener(this.onEvent);
    this.world=null;
    this.reset();
  }
}
