import {ActivityError} from './activity.mjs';
import net from 'node:net';
import { chmodSync,lstatSync } from 'node:fs';
import { DaimonPort } from './daimon-port.mjs';
import {situatedGardenCommandId} from './indoor-gardens.mjs';
import {MAX_WORLD_REQUEST_BYTES} from './world-limits.mjs';
import {CHARACTER_STUDIO} from './house-review-rooms.mjs';

const atelierActions=new Map([['atelier.read','read'],['atelier.smooth','smooth'],['atelier.result','result'],
  ['atelier.dac.surface','dac.surface'],['atelier.dac.action','dac.action']]);

const characterReviewCommands=new Set(['character-review.current','character-review.focus',
  'character-review.notes','character-review.add-note']);
const characterReviewWrites=new Set(['character-review.focus','character-review.add-note']);

function situatedInterior({request,verified,actor,room,conversationPlace,indoorGarden,approachSpace,moveSpace,describeSpace,reviewCharacter}){
  const {operation,args}=request;
  const captured=conversationPlace?.(actor,verified.capturedSpace);
  if(!captured)throw Error('The current being has no access to that room');
  const fields=Object.keys(args).sort().join(',');
  const next=()=>verified.working&&actor.rights.includes('edit')?approachSpace?.(actor,captured.id):null;
  const reference=captured.id===CHARACTER_STUDIO&&verified.working?verified.referredCharacterPose:null;
  const pose=reference&&{rig:reference.rig,clip:reference.clip,edition:reference.edition,frame:reference.frame};
  const atCharacterReview=pose&&describeSpace?.(actor)?.id===captured.id;
  if(verified.receiptOnly&&operation!=='result')throw Error('The completed turn only supports receipt recovery');
  if(operation==='observe'&&!fields){
    const approach=next(),activity=captured.activity;
    const actions=[];
    if(approach)actions.push({operation:'act',args:{type:'space.move',...approach}});
    if(atCharacterReview){
      actions.push({operation:'act',args:{type:'character-review.notes',pose}});
      if(actor.rights.includes('edit'))
        actions.push({operation:'act',args:{type:'character-review.add-note',pose},required:['id','text']});
    }
    if(verified.working&&activity?.canPlay&&!activity.progress.complete){
      // An incomplete garden with all targets matched still needs another
      // contributor. The live writer checks the supplied command and revision.
      const allFilled=activity.progress.filledTargets===activity.progress.totalTargets;
      for(const {index,entity} of activity.progress.targets){
        if(allFilled||entity===null)actions.push({operation:'act',
          args:{type:'garden.signal',room:captured.id,expectedRevision:activity.revision,index,color:activity.targets[index].color},
          required:['id']});
      }
    }
    return {schema:'holodeck.space-observation/v1',run:room.run,edition:room.edition,
      observer:actor.id,space:captured,actions,...(approach?{approach}:{}),
      // This is the selection attached to the admitted original. Ordinary room
      // observation does not grant the participant access to a Home review.
      ...(verified.referredWorktable?{referredWorktable:verified.referredWorktable}:{}),
      ...(reference?{referredCharacterPose:reference}:{})};
  }
  const {nativeRequest,...command}=args;
  const commandFields=Object.keys(command).sort().join(',');
  const currentOriginal=!Object.hasOwn(args,'nativeRequest')||nativeRequest===verified.nativeRequest;
  if(operation==='act'&&command.type==='space.move'&&commandFields==='from,to,type'&&currentOriginal){
    const step=next();
    if(!step||step.from!==command.from||step.to!==command.to)throw Error('The admitted room approach changed');
    const arrived=moveSpace?.(actor,step);
    if(!arrived||arrived.id!==step.to)throw Error('The admitted room move could not be confirmed');
    return {from:step.from,to:arrived.id};
  }
  if(operation==='act'&&['character-review.notes','character-review.add-note'].includes(command.type)){
    const {type,...input}=command;
    const writing=type==='character-review.add-note';
    if(!atCharacterReview||!currentOriginal||!Object.keys(pose).every(key=>input.pose?.[key]===pose[key])||
      commandFields!==(writing?'id,pose,text,type':'pose,type')||writing&&!actor.rights.includes('edit'))
      throw Error('The referred Character pose or room grant changed');
    const result=reviewCharacter?.(actor,type,input);
    if(!result)throw Error('The referred Character review is unavailable');
    return result;
  }

  const id=situatedGardenCommandId(verified.nativeRequest,command.id);
  let result;
  if(id&&verified.working&&operation==='act'&&command.type==='garden.signal'&&command.room===captured.id&&
     commandFields==='color,expectedRevision,id,index,room,type'&&currentOriginal)
    result=indoorGarden?.(actor,{...command,id});
  else if(id&&operation==='result'&&fields==='id')
    result=indoorGarden?.(actor,{type:'garden.result',id});
  if(!result||result.room!==captured.id)throw Error('Situated garden operation unavailable');
  return result;
}

// The receiving operator owns the directory/socket filesystem capability.
// Native identity and current room rights are independently rechecked per request.
export async function createWorldPort({socketPath,room,native,resolveRights,expectedBeingRef=null,resolveOwnNativeRights=null,describeSpace,moveSpace,approachSpace,conversationPlace,readRenderedView,putExhibit,exhibitResult,currentLayout,draftLayout,previewLayout,publishLayout,layoutResult,roomDesign,indoorGarden,authorGarden=indoorGarden,reviewCharacter,houseAccess,ownsRoom,ownsHouse,houseWritesAllowed,atelierWorkshop=null,questbook=null}){
  if(!socketPath?.startsWith('/')||!native?.authorizeWorldRequest||typeof resolveRights!=='function')
    throw Error('Select the installed native world port and authority resolver');
  let active=0;
  const server=net.createServer(socket=>{
    if(active>=4){socket.end(JSON.stringify({ok:false,message:'El mundo está ocupado; consultá el resultado antes de repetir una acción.'})+'\n');return;}
    active++;let bytes=Buffer.alloc(0),handled=false;
    socket.setTimeout(55000,()=>socket.destroy());
    socket.once('close',()=>active--);
    socket.on('error',()=>{});
    socket.on('data',async data=>{
      if(handled)return;
      bytes=Buffer.concat([bytes,data]);
      if(bytes.length>MAX_WORLD_REQUEST_BYTES){handled=true;socket.destroy();return;}
      const end=bytes.indexOf(10);if(end<0)return;handled=true;
      try{
        const request=JSON.parse(bytes.subarray(0,end));
        const own=request?.ownNative===true;
        if(!request||Object.keys(request).sort().join(',')!==(own?'args,operation,ownNative':'args,interactionId,operation')
          ||!['observe','activity','project','act','result','questbook'].includes(request.operation)
          ||!request.args||typeof request.args!=='object'||Array.isArray(request.args))throw Error('Invalid world operation');
        if(request.operation==='questbook'&&(!own||!questbook))throw Error('Use the existing own-native project lane');
        let verified,rights;
        if(own){
          // The private receiving lane selects identity; current Home authority
          // supplies access. Neither is a signature on the supplied command.
          if(!/^dm:being:v1:[A-Za-z0-9_-]{43}$/.test(expectedBeingRef||'')
            ||typeof resolveOwnNativeRights!=='function')throw Error('Own native authority is unavailable');
          if(Object.hasOwn(request.args,'nativeRequest'))throw Error('Own commands cannot borrow an input reference');
          verified={actor:{id:expectedBeingRef,ref:expectedBeingRef,kind:'daimon'}};
          rights=await resolveOwnNativeRights(verified);
        }else{
          verified=await native.authorizeWorldRequest(request.interactionId,expectedBeingRef);
          if(expectedBeingRef!==null&&verified.actor?.ref!==expectedBeingRef)throw Error('Native return lane identity changed');
          rights=await resolveRights(verified);
        }
        if(expectedBeingRef!==null&&verified.actor?.ref!==expectedBeingRef)throw Error('Native return lane identity changed');
        if(!rights?.includes('observe'))throw Error('Room admission expired');
        if(!own&&verified.capturedSpace&&verified.activeExecution&&request.operation==='act'){
          const original=verified;
          const current=await native.authorizeWorldRequest(request.interactionId,expectedBeingRef);
          if(!current.working||current.receiptOnly||current.actor?.ref!==original.actor.ref||
            current.nativeRequest!==original.nativeRequest||current.humanRef!==original.humanRef||
            current.capturedSpace!==original.capturedSpace||
            current.activeExecution?.instruction!==original.activeExecution.instruction||
            current.activeExecution?.local_turn!==original.activeExecution.local_turn)
            throw Error('The selected routed execution changed');
          verified=current;
        }
        const actor={...verified.actor,rights};
        const mayEditHouse=id=>rights.includes('edit')||ownsHouse?.(actor,id);
        const mayEditRoom=id=>rights.includes('edit')||ownsRoom?.(actor,id);
        if(request.operation==='act'&&['house.claim','house.publish'].includes(request.args.type)&&
          houseWritesAllowed?.()===false)throw Error('House publishing is temporarily unavailable');
        const port=new DaimonPort(room,async()=>actor);
        const space=verified.capturedSpace?null:describeSpace?.(actor);
        let result;
        const savedExhibit=own&&request.operation==='result'?exhibitResult?.(actor,request.args.id):null;
        if(request.operation==='questbook'){
          const outcome=await questbook.native(actor,request.args);
          if(!outcome.ok){socket.end(JSON.stringify(outcome)+'\n');return;}
          result=outcome.result;
        }else if(request.operation==='act'&&atelierActions.has(request.args.type)){
          const {type,...args}=request.args;
          if(!own||!atelierWorkshop||space?.id!==atelierWorkshop.description.room)throw Error('Atelier requires its admitted own-native room');
          const operation=atelierActions.get(type);
          result=await atelierWorkshop.dispatch(actor,space,operation,operation==='smooth'?{type:'smooth',...args}:args);
        }else if(request.operation==='observe'&&request.args.view===true){
          if(own||Object.keys(request.args).length!==1||!verified.humanRef||
            verified.capturedSpace&&!conversationPlace?.(actor,verified.capturedSpace))
            throw Error('The frame requires its original and current room access');
          result=readRenderedView?.({id:request.interactionId,verified});
          if(!result)throw new ActivityError('view-unavailable',404,'La vista guardada de ese mensaje no está disponible.');
        }else if(verified.capturedSpace){
          result=situatedInterior({request,verified,actor,room,conversationPlace,indoorGarden,approachSpace,moveSpace,describeSpace,reviewCharacter});
        }else if(request.operation==='act'&&characterReviewCommands.has(request.args.type)){
          const {type,...input}=request.args;
          if(!own||characterReviewWrites.has(type)&&!rights.includes('edit'))
            throw Error('Character review requires the selected own-native access');
          result=reviewCharacter?.(actor,type,input);
          if(!result)throw Error('Character review unavailable');
        }else if(request.operation==='act'&&['house.access.current','house.access.put'].includes(request.args.type)){
          if(!own)throw Error('House access requires the selected own-native route');
          result=houseAccess?.(actor,request.args);
          if(!result)throw Error('House access unavailable');
        }else if(request.operation==='act'&&request.args.type==='layout.current'){
          if(!own||!mayEditHouse()||Object.keys(request.args).length!==1)throw Error('Reading the draft base requires an own-native editor route');
          result=currentLayout?.(actor)??null;
        }else if(request.operation==='act'&&request.args.type==='layout.result'){
          if(!own||Object.keys(request.args).sort().join(',')!=='id,type')throw Error('Layout receipts require an own-native route');
          result=layoutResult?.(actor,request.args.id);
          if(!result)throw Error('Layout receipt unavailable');
        }else if(request.operation==='act'&&request.args.type==='layout.draft'){
          if(!own||!mayEditHouse())throw Error('Layout drafting requires an own-native route');
          result=draftLayout?.(actor,request.args);
          if(!result)throw Error('Layout draft unavailable');
        }else if(request.operation==='act'&&['layout.preview','layout.publish','layout.revise.preview','layout.revise'].includes(request.args.type)){
          if(!own||!mayEditHouse(request.args.house))throw Error('Layout authoring requires an own-native route');
          const {type}=request.args;
          const preview=type==='layout.preview'||type==='layout.revise.preview';
          result=preview?previewLayout?.(actor,{...request.args,type:type==='layout.preview'?'layout.publish':'layout.revise'}):
            publishLayout?.(actor,request.args);
          if(!result)throw Error('Layout unavailable');
        }else if(request.operation==='act'&&['design.current','design.preview','design.put','design.result'].includes(request.args.type)){
          if(!own||(request.args.type==='design.result'?!mayEditHouse():!mayEditRoom(request.args.room)))throw Error('Room design requires an own-native editor route');
          const fields=Object.keys(request.args).sort().join(',');
          if((request.args.type==='design.current'&&fields!=='room,type')||
             (request.args.type==='design.result'&&fields!=='id,type'))throw Error('Invalid room design lookup');
          result=roomDesign?.(actor,request.args);
          if(!result)throw Error('Room design unavailable');
        }else if(request.operation==='act'&&['garden.templates','garden.draft','garden.preview','garden.put','garden.signal','garden.result',
          'garden.editor.current','garden.editor.set'].includes(request.args.type)){
          if(!own||(request.args.type==='garden.result'&&Object.keys(request.args).sort().join(',')!=='id,type'))
            throw Error('Indoor gardens require an own-native route');
          result=authorGarden?.(actor,request.args);
          if(!result)throw Error('Indoor garden unavailable');
        }else if(request.operation==='act'&&['exhibit.current','exhibit.preview','exhibit.put','exhibit.history','exhibit.archive'].includes(request.args.type)){
          if(!own||!mayEditRoom(request.args.room))throw Error('Exhibit authoring requires an own-native editor route');
          if(['exhibit.current','exhibit.history'].includes(request.args.type)&&Object.keys(request.args).sort().join(',')!=='room,type')
            throw Error('Invalid exhibit lookup');
          result=await putExhibit?.(actor,request.args);
          if(!result)throw Error('Exhibit authoring unavailable');
        }else if(savedExhibit)result=savedExhibit;
        else if(request.operation==='act'&&request.args.type==='space.move'){
          const {from,to}=request.args;
          const ownTransition=ownsRoom?.(actor,to)||to==='outside'&&ownsRoom?.(actor,from);
          if(!own||!rights.includes('edit')&&!ownTransition||Object.keys(request.args).sort().join(',')!=='from,to,type')
            throw Error('Room transitions require an own-native route');
          result=moveSpace?.(actor,{from:request.args.from,to:request.args.to});
          if(!result)throw Error('Room transition unavailable');
        }else if(own&&request.operation==='act'&&request.args.type==='house.publish'){
          result=await port.act(null,{...request.args,nativeRequest:'own-native:'+request.args.id});
        }else if(space&&space.id!=='outside'){
          if(!own||request.operation!=='observe')throw Error('Exterior operation unavailable inside');
          result={schema:'holodeck.space-observation/v1',run:room.run,edition:room.edition,
            observer:actor.id,space,...(atelierWorkshop?.description.room===space.id?{atelier:atelierWorkshop.description}:{})};
        }else if(request.operation==='observe'){
          result=await port.observe(null,request.args);
          if(space?.entrances.length)result.space=space;
        }
        else if(request.operation==='activity')result=await port.activity(null,request.args);
        else if(request.operation==='project')result=await port.project(null,request.args);
        else if(request.operation==='result')result=await port.result(null,request.args.id);
        else{
          if(request.args.nativeRequest&&request.args.nativeRequest!==verified.nativeRequest)throw Error('Native request changed');
          result=await port.act(null,{...request.args,nativeRequest:own?'own-native:'+request.args.id:verified.nativeRequest});
        }
        const response=JSON.stringify({ok:true,result,...(own?{authoritySource:{identity:'receiving-lane',access:'current-being-grant'}}:{})});
        if(Buffer.byteLength(response)>131072)throw Error('World response exceeds its bound');
        socket.end(response+'\n');
      }catch(error){
        if(error instanceof ActivityError){socket.end(JSON.stringify({ok:false,code:error.code,message:error.message,...(error.code==='stale-run'?{run:room.run}:{})})+'\n');return;}
        socket.end(JSON.stringify({ok:false,message:'No pude confirmar esa operación. Revisá el turno, el acceso y el estado del mundo antes de intentar otra acción.'})+'\n');}
    });
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(socketPath,resolve);});
  chmodSync(socketPath,0o660);
  const stat=lstatSync(socketPath);
  if(!stat.isSocket()||stat.uid!==process.getuid()){server.close();throw Error('World port ownership changed');}
  return {close:()=>new Promise(resolve=>server.close(resolve))};
}
