// Loopback qualification using the installed canonical web client and real
// Holodeck context ledger, world port and scene. Synthetic participants,
// writer/admission and final events. Can accept an actual model response from
// a foreground participant restricted to this test world. No production requests.
const {createServer}=require('node:https');
const {lstatSync,readFileSync,writeFileSync,renameSync}=require('node:fs');
const {createHash,randomUUID}=require('node:crypto');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const net=require('node:net');
const {execFile:execFileCallback,spawn}=require('node:child_process');
const execFile=require('node:util').promisify(execFileCallback);
const {createInterface}=require('node:readline');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {mkdtempSync,rmSync}=require('node:fs');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const root=join(__dirname,'..');
const {HOLODECK_PLAYWRIGHT,HOLODECK_STAGE,HOLODECK_CONVERSATION_RELEASE,HOLODECK_FIXTURE_TLS,HOLODECK_EVIDENCE_DIR,HOLODECK_MODEL_HANDOFF,HOLODECK_TELECODEX_SOURCE,HOLODECK_TELECODEX_BINARY,HOLODECK_ROUTE_NATIVE}=process.env;
if(!HOLODECK_PLAYWRIGHT||!HOLODECK_STAGE||!HOLODECK_CONVERSATION_RELEASE||!HOLODECK_FIXTURE_TLS||!HOLODECK_EVIDENCE_DIR)
  throw Error('Select the installed browser/Conversation assets, existing package stage, local TLS and bounded evidence directory');
const {chromium}=require(resolve(HOLODECK_PLAYWRIGHT));
const stage=resolve(HOLODECK_STAGE);
const modelHandoff=HOLODECK_MODEL_HANDOFF?resolve(HOLODECK_MODEL_HANDOFF):null;
const realOwner=!!(HOLODECK_TELECODEX_SOURCE||HOLODECK_TELECODEX_BINARY);
if(realOwner&&(!HOLODECK_TELECODEX_SOURCE||!HOLODECK_TELECODEX_BINARY))
  throw Error('Select both the isolated Telecodex source and release binary');
const routed=HOLODECK_ROUTE_NATIVE==='1';
if(routed&&!realOwner)throw Error('The routed trial needs the isolated Telecodex owner');
const playerText=(routed?'#Alpha ':'')+(modelHandoff?
  'Can you come here and complete the garden with me? Place the missing signal and tell me what happened.':
  'The first signal is in this room.');

async function readModelAnswer(request){
  const target=join(modelHandoff,'request.json');
  writeFileSync(target+'.stage',JSON.stringify(request),{flag:'wx',mode:0o600});
  renameSync(target+'.stage',target);
  console.error('Model handoff is ready');
  const response=join(modelHandoff,'answer.json'),deadline=Date.now()+240000;
  while(Date.now()<deadline){
    try{
      const stats=lstatSync(response);
      if(!stats.isFile()||stats.size>2048)throw Error('Invalid model handoff answer file');
      const value=JSON.parse(readFileSync(response,'utf8'));
      if(value.original!==request.original||typeof value.answer!=='string'||!value.answer.trim()||
        typeof value.commandId!=='string'||!/^[a-zA-Z0-9._-]{1,64}$/.test(value.commandId))
        throw Error('The model answer must identify the current original and exact command');
      return value;
    }catch(error){if(error.code!=='ENOENT')throw error;}
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw Error('The model handoff ended without an answer');
}

// This child owns only the temporary Telecodex receiver and its fixture peer.
function openCanonicalOwner(socket){
  const child=spawn('/usr/bin/python3',[join(root,'tools/canonical-conversation-fixture.py'),
    '--telecodex-source',resolve(HOLODECK_TELECODEX_SOURCE),
    '--telecodex-binary',resolve(HOLODECK_TELECODEX_BINARY),'--actor','human:player','--world-socket',socket,
    ...(routed?['--routed']:[])],
    {stdio:['pipe','pipe','inherit']});
  const ended=new Promise(resolve=>child.once('close',resolve));
  const rows=createInterface({input:child.stdout});
  const pending=new Map();
  let next=0;
  let settleReady,failReady;
  const ready=new Promise((resolve,reject)=>{settleReady=resolve;failReady=reject;});
  const startup=setTimeout(()=>failReady(Error('Isolated Conversation owner did not start')),40000);
  function fail(error){
    clearTimeout(startup);failReady(error);
    for(const {reject,timer} of pending.values()){clearTimeout(timer);reject(error);}
    pending.clear();
  }
  child.on('error',fail);
  child.stdin.on('error',fail);
  child.on('close',code=>fail(Error('Isolated Conversation owner exited: '+code)));
  rows.on('line',line=>{
    try{
      if(Buffer.byteLength(line)>196608)throw Error('Owner response exceeds fixture bound');
      const message=JSON.parse(line);
      if(message.ready===true){clearTimeout(startup);settleReady(message.frozen);return;}
      const call=pending.get(message.id);
      if(!call)return;
      pending.delete(message.id);clearTimeout(call.timer);
      if(message.ok===true)call.resolve(message.result);
      else call.reject(Error(message.error?.message||'Fixture owner refused the operation'));
    }catch(error){fail(error);}
  });
  function call(operation,args={}){
    if(child.exitCode!==null||child.stdin.destroyed||pending.size>=12)
      return Promise.reject(Error('Isolated Conversation owner is unavailable'));
    return new Promise((resolve,reject)=>{
      const id=++next;
      const payload=JSON.stringify({id,operation,args})+'\n';
      if(Buffer.byteLength(payload)>131072){reject(Error('Owner request exceeds fixture bound'));return;}
      const timer=setTimeout(()=>{pending.delete(id);reject(Error('Fixture owner deadline: '+operation));},30000);
      pending.set(id,{resolve,reject,timer});
      child.stdin.write(payload);
    });
  }
  return {ready,call,async close(){
    child.stdin.end();
    const timer=setTimeout(()=>child.kill(),6000);
    try{await ended;}finally{clearTimeout(timer);rows.close();}
  }};
}

const owner='dm:being:v1:'+'m'.repeat(43), guest='human:guest';

(async()=>{
  Object.assign(process.env,{HOLODECK_JSDOM_HELPERS:stage+'/runtime/jsdom/lib/jsdom/living/helpers',
    HOLODECK_XHR_WORKER:stage+'/src/xhr-sync-worker.mjs'});
  const [{createHolodeck},{RoomStore},{houseId}]=await Promise.all([
    import(stage+'/src/server.mjs'),import(root+'/src/room-store.mjs'),import(root+'/src/houses.mjs')]);
  const dir=mkdtempSync(join(tmpdir(),'holodeck-kits-browser-'));
  const path=join(dir,'world.sock'),house=houseId(owner);
  new RoomStore(join(dir,'houses')).save({schema:'holodeck.houses/v1',houses:[{
    id:house,owner,revision:1,parcel:'parcel-west-1',facade:{title:'Casa de prueba',color:'#355b62',width:2.1,depth:1.3,height:2.15},
  }],receipts:[]});
  let runtime,listener,conversation,canonical;
  const browsers=[],originals=[],situations=[],finals=[];
  let uploads=0,canonicalPosts=0;
  const canonicalRequests=[],presentationReads=[];
  let freeze=Object.freeze({actorRef:'human:player',beingRef:owner,homeRef:'home:'+'c'.repeat(32),
    binding:'b'.repeat(64),entry:[1,{},1,'synthetic-native-turn']});
  let releaseContext;
  const holdContext=new Promise(resolve=>{releaseContext=resolve});
  let binding=freeze.binding,home=freeze.homeRef;
  let frameOrigin,worldOrigin;
  const web=join(process.env.HOLODECK_CONVERSATION_RELEASE,'dashboard/web');
  const headers={'Content-Type':'application/json'};
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
  const cursor={delivery:0,native:0,matrix:0,inbox:0,responses:0,publications:0};
  const {createConversationContexts}=await import(pathToFileURL(join(root,'src/conversation-context.mjs')));
  const worldRequest=async(operation,args,interactionId)=>{
    if(interactionId){
      const cli=join(root,'integrations/world_port.py');
      const argv=[cli,'--socket',path,'--interaction',interactionId,operation,'--json',JSON.stringify(args)];
      try{
        const {stdout}=await execFile('/usr/bin/python3',argv,{timeout:10000});
        return JSON.parse(stdout);
      }catch(error){
        if(error.code!==1||!error.stdout)throw error;
        const refusal=JSON.parse(error.stdout);
        if(refusal.ok!==false)throw error;
        return refusal;
      }
    }
    const stream=net.createConnection(path);
    await once(stream,'connect');stream.write(JSON.stringify({...(interactionId?{interactionId}:{ownNative:true}),operation,args})+'\n');
    let text='';for await(const block of stream)text+=block;
    return JSON.parse(text);
  };
  const act=args=>worldRequest('act',args);
  try{
    if(realOwner){
      canonical=openCanonicalOwner(path);
      freeze=await canonical.ready;
      assert.equal(freeze.actorRef,'human:player');
      assert.equal(freeze.beingRef,owner);
      ({binding,homeRef:home}=freeze);
      console.error('Isolated canonical Conversation owner is ready');
    }
    // Gateway client API v1 serves the same original bodies as the legacy routes;
    // the hosted page may use either while the live release changes.
    const legacyConversationPath=path=>path.replace(/^\/api\/gateway\/v1\/originals(?=\/|$)/,'/api/interaction/inputs');
    const handleConversation=async(req,res)=>{
      const url=new URL(req.url,frameOrigin),route=legacyConversationPath(url.pathname);
      if(canonicalRequests.length<160)canonicalRequests.push(req.method+' '+url.pathname);
      if(url.pathname==='/'){
        const html=readFileSync(join(web,'index.html'),'utf8')
          .replace('<html lang="en"',`<html lang="en" data-shared-auth="true" data-style-policy="authored" data-surface-parent="${worldOrigin}" data-surface-visit="${url.searchParams.get('surface_visit')}"`)
          .replace('<body>','<body class="conversation-mode standalone-conversation conversation-surface">')
          .replace('<section id="conversation" hidden','<section id="conversation"')
          .replace(/<script src="https:\/\/telegram.org[^>]*><\/script>/,'');
        return res.writeHead(200,{'Content-Type':'text/html'}).end(html);
      }
      if(/^\/assets\/[a-z0-9._-]+$/.test(url.pathname)){
        const name=url.pathname.slice(8);
        return res.writeHead(200,{'Content-Type':name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'application/octet-stream'}).end(readFileSync(join(web,name)));
      }
      let result={binding,csrf:'fixture-csrf',items:[],cursor:0,newest:0,more:false,state:'available'};
      if(url.pathname==='/api/interaction/access')result={csrf:'fixture-csrf',actor_ref:'human:player',label:'Simulated player'};
      if(url.pathname==='/api/interaction'){
        const pageArgs={direction:url.searchParams.get('direction')??'after'};
        for(const key of ['delivery','native','matrix','inbox','responses','publications'])
          if(url.searchParams.has(key))pageArgs[key]=Number(url.searchParams.get(key));
        const nativePage=canonical?await canonical.call('presentation',pageArgs):null;
        const newest=nativePage?.newest??{...cursor,native:finals.length};
        if(presentationReads.length<60)presentationReads.push({direction:url.searchParams.get('direction'),count:nativePage?.items.length??finals.length});
        result={...result,...nativePage,items:nativePage?.items??finals.map(({originalId,...card})=>card),cursor:nativePage?.cursor??newest,newest,
          can_send:true,can_speak:true,can_listen:true,activity:{state:'idle'},presentation_profile:'simple'};
      }
      if(route==='/api/interaction/inputs'&&req.method==='POST'){
        canonicalPosts++;
        const chunks=[];let size=0;
        for await(const chunk of req){size+=chunk.length;if(size>65536)return res.writeHead(413).end();chunks.push(chunk);}
        const original=JSON.parse(Buffer.concat(chunks));
        const source=situations.find(entry=>entry.id===original.id);
        if(original.binding!==binding||!source||originals.length>=2||originals.some(row=>row.id===original.id)||
          original.files?.length!==1||original.files[0].sha256!==source.file.sha256||
          original.files[0].file_id!==source.file.file_id){
          console.error('Canonical fixture refused',JSON.stringify({matchedSource:!!source,fileCount:original.files?.length,actorBinding:original.binding===binding}));
          return res.writeHead(409).end();
        }
        result=canonical?await canonical.call('submit',original):
          {...original,phase:'accepted',received_at:new Date().toISOString(),entry:originals.length+1};
        originals.push(result);
      }
      if(route==='/api/interaction/inputs'&&req.method==='GET'){
        const items=canonical?await Promise.all(originals.map(row=>canonical.call('original',{id:row.id}))):originals;
        result={...result,items,cursor:items.length,newest:items.length,routing_choices:[]};
      }
      res.writeHead(200,headers).end(JSON.stringify(result));
    };
    conversation=createServer({key:readFileSync(join(HOLODECK_FIXTURE_TLS,'key.pem')),
      cert:readFileSync(join(HOLODECK_FIXTURE_TLS,'cert.pem'))},(req,res)=>{
      handleConversation(req,res).catch(error=>{
        console.error('Isolated Conversation HTTP:',error.message);
        if(!res.headersSent)res.writeHead(500);
        res.end();
      });
    });
    conversation.listen(0,'127.0.0.1');await once(conversation,'listening');
    frameOrigin='https://127.0.0.1:'+conversation.address().port;
    runtime=await createHolodeck({basePath:'/holodeck/',stateDir:dir,ownNative:true,worldSocket:path,
      worldSocketBeingRef:owner,nativeRoomAuthority:async()=>['observe','edit'],
      conversationOrigins:[frameOrigin],
      nativeFactory:async({room,stateDir,allowInteriorSource})=>{
        const transport={
          inspect:async actor=>{
            assert.equal(actor,freeze.actorRef);
            return canonical?canonical.call('inspect',{actorRef:actor}):structuredClone(freeze);
          },
          lookup:async request=>canonical?canonical.call('lookup',request):({state:originals.some(row=>row.id===request.id)?'observed':'absent'}),
          prepareContext:async request=>{
            const {id,observation}=request;
            assert.equal(observation.inputAssociation.humanInputId,id);
            const bytes=Buffer.from(JSON.stringify(observation));
            const prepared=canonical?await canonical.call('prepareContext',request):{
              schema:'holodeck.prepared-conversation-context/v1',id,binding,entry_binding:freeze.entry,
              observation_id:observation.id,work_admitted:false,
              file:{file_id:randomUUID(),sha256:digest(bytes),name:'holodeck-situation.json',mime:'application/json',size:bytes.length},
            };
            situations.push({id,capture:observation,file:prepared.file});uploads++;
            await holdContext;
            return prepared;
          },
          status:async request=>{
            if(canonical)return canonical.call('status',request);
            const original=originals.find(row=>row.id===request.id), source=situations.find(row=>row.id===request.id);
            const retained=!!original&&source?.capture.id===request.observationId&&
              original.files[0].file_id===request.contextFile.file_id&&original.files[0].sha256===request.contextFile.sha256;
            const finished=retained&&finals.some(card=>card.originalId===request.id);
            return {phase:finished?'completed':'working',nativeAcceptance:retained?'observed':'unavailable',
              retainedOriginal:retained,tracking:!finished};
          },
        };
        const contexts=await createConversationContexts({room,stateDir:join(stateDir,'contexts'),transport,allowInteriorSource});
        return {contexts,availability:async()=>({available:true}),authorizeWorldRequest:contexts.authorizeWorldRequest,
          conversationSurface:async actor=>({schema:'holodeck.conversation-surface/v1',
            actorRef:actor.id,beingRef:owner,homeRef:home,binding,url:frameOrigin+'/'})};
      },
      identityResolver:async req=>{
        const name=req.headers.cookie?.match(/(?:^|; )fixture=(guest|player)(?:;|$)/)?.[1];
        return name?{id:'human:'+name,ref:'human:'+name,kind:'human',rights:['observe','edit'],name}:null;
      }});
    listener=runtime.app.listen(0,'127.0.0.1');await once(listener,'listening');
    const base='http://127.0.0.1:'+listener.address().port+'/holodeck/';
    worldOrigin=new URL(base).origin;
    const definitions=[
      {id:'owned-entry',house,title:'Entrada de prueba',level:0,entry:true,guests:[guest,'human:player'],
        links:[{kind:'door',to:'owned-foyer'}]},
      {id:'owned-foyer',house,title:'Sala de prueba',level:0,entry:false,guests:[guest,'human:player'],
        links:[{kind:'door',to:'owned-entry'}]},
    ];
    assert.equal((await act({type:'layout.publish',id:'trial-layout-01',house,expectedRevision:null,rooms:definitions})).ok,true);
    const publication={type:'design.put',id:'trial-design-01',room:'owned-foyer',kit:'listening-workshop',expectedRevision:null};
    assert.equal((await act(publication)).ok,true);
    const game={type:'garden.put',id:'trial-game-01',room:'owned-foyer',expectedRevision:null,title:'Jardín interior',
      play:{schema:'signal-garden/v1',minContributors:2,
        targets:[{x:0,z:1.3,radius:.45,color:'mint'},{x:0,z:2.6,radius:.45,color:'amber'}]}};
    assert.equal((await act(game)).ok,true);
    const launch=()=>chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disk-cache-size=8388608','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
    const errors=[];
    const open=async(who,mobile)=>{
      const browser=await launch();browsers.push(browser);
      const context=await browser.newContext({ignoreHTTPSErrors:true,...(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1000,height:700}})});
      await context.addInitScript(()=>{
        window.fixtureSurfaceEvents=[];
        addEventListener('message',e=>{
          if(e.data?.schema==='conversation.surface/v1'&&window.fixtureSurfaceEvents.length<30)
            window.fixtureSurfaceEvents.push(e.data.type);
        });
      });
      await context.addCookies([{name:'fixture',value:who,url:base}]);
      const page=await context.newPage();
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base,{waitUntil:'domcontentloaded'});
      assert.deepEqual(await page.evaluate(async()=>{
        const moves=[];
        for(const [from,to] of [['outside','owned-entry'],['owned-entry','owned-foyer']]){
          const response=await fetch('api/space',{method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({from,to,live:1})});
          moves.push(response.status);
        }
        return moves;
      }),[200,200]);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.bringToFront();
      await page.waitForFunction(()=>document.querySelector('#hud h1')?.textContent==='Sala de prueba'&&
        !!window.holodeckDevelopment?.client.getLocalCharacterState()?.position&&!document.body.classList.contains('room-transition'),null,{timeout:45000}).catch(async error=>{
        console.error(who,await page.evaluate(()=>({heading:document.querySelector('#hud h1')?.textContent,
          className:document.body.className,visible:document.visibilityState,pose:globalThis.holodeckDevelopment?.client.getLocalCharacterState()?.position})),errors);
        throw error;
      });
      await page.locator('#indoor-garden summary').waitFor({timeout:15000});
      return page;
    };
    const touch=await open('guest',true),keyboard=await open('player',false);
    console.error('Desktop and touch browser participants are ready');
    await touch.bringToFront();
    await touch.locator('#indoor-garden summary').tap();
    await touch.locator('#indoor-garden-colors button').filter({hasText:'ámbar'}).tap();
    await touch.locator('#indoor-garden-targets button').filter({hasText:'Círculo 2'}).tap();
    const progress=(page,value)=>page.waitForFunction(value=>document.querySelector('#indoor-garden-progress')?.textContent.includes(value),value,{timeout:20000}).catch(async e=>{
      console.error(await page.evaluate(async()=>({visible:document.visibilityState,
        hud:document.querySelector('#indoor-garden-progress')?.textContent,
        garden:await (await fetch('api/space/garden?room=owned-foyer')).json()})));
      throw e;
    });
    await progress(touch,'1/2 señales');
    await keyboard.bringToFront();
    await progress(keyboard,'1/2 señales');
    await keyboard.locator('#talk').click();
    const topic=keyboard.getByRole('combobox',{name:'Tema de la conversación'});
    await topic.selectOption({label:'Mesa de escucha'});
    const compose=keyboard.frameLocator('#shared-conversation iframe');
    await compose.locator('body').evaluate(async()=>{
      const until=performance.now()+10000;
      while(!fixtureSurfaceEvents.includes('connect')&&performance.now()<until)
        await new Promise(resolve=>setTimeout(resolve,50));
      if(!fixtureSurfaceEvents.includes('connect'))throw Error('World context handshake unavailable');
    });
    const listedOriginals=()=>canonicalRequests.some(request=>
      request==='GET /api/interaction/inputs'||request==='GET /api/gateway/v1/originals');
    for(let step=0;!listedOriginals()&&step<150;step++)
      await new Promise(resolve=>setTimeout(resolve,100));
    assert.ok(listedOriginals());
    await compose.locator('#conversation-message').fill(playerText);
    await compose.locator('#conversation-compose').evaluate(form=>form.requestSubmit());
    await keyboard.waitForFunction(()=>document.querySelector('#companion-status'),null);
    for(let attempt=0;!situations.length&&attempt<100;attempt++)await new Promise(r=>setTimeout(r,100));
    if(!situations.length)console.error('surface',await compose.locator('body').evaluate(el=>({
      events:window.fixtureSurfaceEvents, text:el.innerText.slice(-1400)
    })),await keyboard.evaluate(()=>window.fixtureSurfaceEvents),errors,canonicalRequests);
    assert.equal(situations.length,1);
    const original=situations[0];
    assert.equal(original.capture.place.id,'owned-foyer');
    assert.deepEqual(original.capture.referredRoomObject,{id:'left-bench',kind:'fixture',title:'Mesa de escucha',revision:1,
      position:{x:-1.55,y:.64,z:.25},evidence:'client-reported reference matched the current authorized room object'});
    await topic.selectOption({label:'Banco de prototipos'});
    assert.equal(original.capture.place.activity.progress.contributors,1);
    assert.equal(original.capture.place.activity.revision,1);
    assert.deepEqual([...new Set(original.capture.participants.map(p=>p.actor))].sort(),['human:guest','human:player']);
    assert.equal(originals.length,0);
    await keyboard.locator('#conversation-close').click();
    const frameHandle=await keyboard.locator('#shared-conversation iframe').elementHandle({timeout:10000});

    await keyboard.evaluate(()=>{holodeckDevelopment.client.getCameraManager().setOrbitAngle(Math.PI/2);});
    const before=await keyboard.evaluate(()=>holodeckDevelopment.client.getLocalCharacterState().position.z);
    await keyboard.keyboard.down('w');
    try{await keyboard.waitForFunction(before=>holodeckDevelopment.client.getLocalCharacterState().position.z<before-.9,before,{timeout:7500});}
    finally{await keyboard.keyboard.up('w');}
    releaseContext();
    for(let attempt=0;!originals.length&&attempt<100;attempt++)await new Promise(r=>setTimeout(r,100));
    assert.equal(originals.length,1);
    const admission=canonical?await canonical.call('admission',{id:original.id}):null;
    if(admission)console.error('The native turn received the exact situated original and attachment');
    if(admission){
      assert.equal(admission.id,original.id);
      assert.equal(admission.text,playerText);
      assert.deepEqual(admission.file,original.file);
      assert.deepEqual(admission.source,original.capture);
      if(routed)assert.match(admission.instruction,/^[a-f0-9-]{36}$/);
      else assert.equal(admission.instruction,null);
      assert.deepEqual(admission.worldInterface.argv_prefix,[join(root,'integrations/world_port.py'),'--socket',path,'--interaction',original.id]);
    }
    const nativeApproach=[];
    if(!modelHandoff)for(const expected of [{from:'outside',to:'owned-entry'},{from:'owned-entry',to:'owned-foyer'}]){
      const observation=await worldRequest('observe',{},original.id);
      assert.equal(observation.result.space.activity.canPlay,false);
      assert.deepEqual(observation.result.approach,expected);
      assert.deepEqual(observation.result.actions,[{operation:'act',args:{type:'space.move',...expected}}]);
      const move=observation.result.actions[0];
      const moved=await worldRequest(move.operation,move.args,original.id);
      assert.deepEqual(moved,{ok:true,result:expected});
      nativeApproach.push(moved.result);
    }
    let offeredSignal=null;
    if(!modelHandoff){
      const current=(await worldRequest('observe',{},original.id)).result;
      assert.equal(current.space.activity.canPlay,true);
      assert.deepEqual(current.actions,[{operation:'act',
        args:{type:'garden.signal',room:'owned-foyer',expectedRevision:1,index:0,color:'mint'},required:['id']}]);
      offeredSignal=current.actions[0];
    }
    const whileWalking=await keyboard.evaluate(()=>document.querySelector('#shared-conversation iframe')!==null&&
      document.querySelector('#conversation-panel').hidden);
    assert.equal(whileWalking,true);
    // The second synthetic input uses the ordinary context endpoint with the
    // same authorized browser. Retain it as a separate record in the fixture.
    const sibling=randomUUID();
    const siblingContext=await keyboard.evaluate(async({id,binding})=>{
      const reply=await fetch('api/conversation-contexts',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id,binding,view:{spaceId:'owned-foyer'}})});
      return {status:reply.status,body:await reply.json()};
    },{id:sibling,binding});
    assert.equal(siblingContext.status,200,JSON.stringify(siblingContext.body));
    assert.equal(siblingContext.body.work_admitted,false);
    const siblingOriginal={id:sibling,binding,text:'Fixture sibling original.',files:siblingContext.body.files};
    if(!canonical)originals.push({...siblingOriginal,phase:'accepted',entry:2,received_at:new Date().toISOString()});
    const modelAnswer=modelHandoff?await readModelAnswer({
      original:original.id,input:admission?.text??originals[0].text,source:admission?.source??original.capture,socket:path,
      cli:join(root,'integrations/world_port.py'),
      ...(admission?{canonicalAdmission:{file:admission.file,localTurn:admission.localTurn,nativeTurn:admission.nativeTurn},
        worldInterface:admission.worldInterface}:{}),
    }):null;
    const command={...(offeredSignal?.args??{type:'garden.signal',room:'owned-foyer',expectedRevision:1,index:0,color:'mint'}),
      id:modelAnswer?.commandId??'readable-native-signal'};
    const effect=modelAnswer?await worldRequest('result',{id:command.id},original.id):await worldRequest(offeredSignal.operation,command,original.id);
    assert.equal(effect.ok,true);
    assert.deepEqual(await worldRequest('result',{id:command.id},original.id),effect);
    if(!modelAnswer)assert.deepEqual(await worldRequest('act',command,original.id),effect);
    assert.equal((await worldRequest('result',{id:command.id},sibling)).ok,false);
    const solved=(await worldRequest('observe',{},original.id)).result;
    assert.equal(solved.space.activity.progress.complete,true);
    assert.deepEqual(solved.actions,[]);
    await progress(keyboard,'¡Jardín completado!');
    await touch.bringToFront();
    await progress(touch,'¡Jardín completado!');
    for(const page of [touch,keyboard]){
      await page.bringToFront();
      await page.waitForFunction(()=>document.querySelectorAll('#indoor-garden-markers m-sphere').length===2,
        null,{timeout:12000});
    }
    const primaryText=modelAnswer?.answer??'I reached the listening room through both authorized passages and placed the missing mint signal beside the amber one. Both circles are filled, two contributors are recorded, and the garden is complete.';
    const siblingText='Fixture sibling result: read-only question completed.';
    async function final(originalId,text){
      if(canonical){
        const completion=await canonical.call('final',{id:originalId,text});
        const source=completion.presentation.id??completion.presentation.source;
        assert.equal(completion.id,originalId);
        assert.equal(completion.status.phase,'completed');
        assert.equal(completion.presentation.preview,text);
        const answer=completion.status.updates.find(item=>item.source===source);
        assert.equal(answer?.sha256,digest(text));
        if(completion.workerFinal){
          assert.equal(completion.presentation.kind,'worker_result');
          assert.equal(answer.instruction,admission.instruction);
          assert.equal(completion.workerFinal.nativeTurn,admission.nativeTurn);
          return {source,...completion.workerFinal};
        }
        if(originalId===original.id)assert.equal(answer.nativeTurn,admission.nativeTurn);
        return {source,nativeTurn:answer.nativeTurn,nativeItem:answer.nativeItem};
      }
      const entry=originals.find(row=>row.id===originalId);
      assert.ok(entry);
      entry.phase='completed';
      finals.push({originalId,id:'native:'+entry.entry,kind:'integrator_answer',revision:digest(text),
        sequence:finals.length+1,local_turn:entry.entry,native_turn:'synthetic-turn-'+entry.entry,
        native_item:'synthetic-final-'+entry.entry,label:'Controlled Conversation',preview:text,
        text_sha256:digest(text),text_characters:text.length,native_binding_current:true,current:true,
        observed_at:new Date().toISOString(),artifacts:[]});
      return {source:'native:'+entry.entry};
    }
    if(!canonical)await final(sibling,siblingText);
    await keyboard.bringToFront();
    await keyboard.locator('#talk').click();
    assert.ok(await frameHandle.evaluate(frame=>frame===document.querySelector('#shared-conversation iframe')));
    const answer=text=>compose.getByText(text,{exact:true});
    async function waitForAnswer(text){
      try{
        await compose.locator('#conversation-refresh').evaluate(button=>button.click());
        await answer(text).waitFor({timeout:25000});
      }catch(error){
        console.error('Canonical reply',JSON.stringify({presentationReads,errors,view:await compose.locator('body').evaluate(el=>({
          text:el.innerText.slice(-2000),cards:[...el.querySelectorAll('article.reply')].map(node=>[node.dataset.sourceId,node.innerText.slice(0,160)]),
          visibility:document.visibilityState
        }))}));
        throw error;
      }
    }
    if(!canonical){
      await waitForAnswer(siblingText);
      assert.equal(originals[0].phase,'accepted');
    }
    assert.equal(await answer(primaryText).count(),0,'a reply was displayed before completion');
    assert.equal(runtime.native.contexts.has(original.id),true);
    await keyboard.locator('#conversation-close').click();
    const primary=await final(original.id,primaryText);
    assert.match(primary.source,routed?/^(?:native:[0-9]+|delivery:[a-f0-9-]{36})$/:/^native:[0-9]+$/);
    assert.equal((await worldRequest('act',command,original.id)).ok,false);
    assert.deepEqual(await worldRequest('result',{id:command.id},original.id),effect);
    await keyboard.locator('#talk').click();
    await waitForAnswer(primaryText);
    const nextRoomTopic=await topic.inputValue();
    assert.equal(nextRoomTopic,'right-bench');
    assert.equal(original.capture.referredRoomObject.id,'left-bench');
    assert.equal(await answer(primaryText).count(),1);
    assert.equal(await answer(siblingText).count(),canonical?0:1);
    const reply=compose.locator('article[data-source-id="'+primary.source+'"]');
    assert.equal(await reply.count(),1);
    assert.equal(await reply.locator('.reply-text').innerText(),primaryText);
    assert.equal(originals[0].text,playerText);
    assert.equal(originals[0].files[0].sha256,original.file.sha256);
    assert.equal(await touch.locator('#shared-conversation iframe').count(),0);
    assert.ok(!(await touch.locator('body').innerText()).includes(primaryText));
    const replyText=reply.locator('.reply-text'),replyLayout=[];
    for(const viewport of [{width:1000,height:700},{width:390,height:844},{width:375,height:667},{width:844,height:430}]){
      await keyboard.setViewportSize(viewport);
      await keyboard.locator('#conversation-close').waitFor();
      await replyText.scrollIntoViewIfNeeded();
      const lines=await replyText.evaluate(el=>{
        const range=document.createRange();range.selectNodeContents(el);
        const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>1);
        const visible=rects.filter(r=>[r.top+1,r.bottom-1].every(y=>
          el.contains(document.elementFromPoint(r.x+r.width/2,y)))).length;
        return {visible,total:rects.length};
      });
      const controls=await keyboard.locator('#conversation-panel').evaluate(panel=>{
        const close=panel.querySelector('#conversation-close').getBoundingClientRect(),r=panel.getBoundingClientRect();
        return {withinViewport:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
          closeReachable:document.elementFromPoint(close.x+close.width/2,close.y+close.height/2)?.id==='conversation-close'};
      });
      replyLayout.push({viewport,lines,controls});
      assert.ok(lines.total>2&&lines.visible===lines.total,JSON.stringify(replyLayout));
      assert.ok(controls.withinViewport&&controls.closeReachable,JSON.stringify(replyLayout));
      assert.ok(await compose.locator('#conversation-message').isVisible());
      if(viewport.width===1000)await keyboard.screenshot({path:join(HOLODECK_EVIDENCE_DIR,'canonical-reply.png')});
      if(viewport.width===375)await keyboard.screenshot({path:join(HOLODECK_EVIDENCE_DIR,'canonical-reply-phone.png')});
    }
    await keyboard.setViewportSize({width:1000,height:700});
    const draft=compose.locator('#conversation-message');
    const draftText='Una idea para cuando vuelva a esta sala.';
    await draft.fill(draftText);
    await keyboard.locator('#conversation-close').click();
    await keyboard.locator('#talk').click();
    assert.ok(await frameHandle.evaluate(frame=>frame===document.querySelector('#shared-conversation iframe')));
    assert.equal(await draft.inputValue(),draftText);
    await draft.fill('');
    await keyboard.locator('#conversation-close').click();
    const released=await keyboard.evaluate(async id=>{
      const result=await fetch('api/conversation-contexts/'+id+'/release',{
        method:'POST',headers:{'Content-Type':'application/json'},body:'{}',
      });
      return {status:result.status,body:await result.json()};
    },original.id);
    assert.deepEqual(released,{status:200,body:{released:true,canonicalOriginalPreserved:true}});
    assert.equal(runtime.native.contexts.has(original.id),false);
    assert.deepEqual(await worldRequest('result',{id:command.id},original.id),effect);
    assert.equal((await worldRequest('result',{id:command.id},sibling)).ok,false);
    assert.equal((await worldRequest('observe',{},original.id)).ok,false);
    if(canonical){
      const storedSibling=await canonical.call('submit',siblingOriginal);
      originals.push(storedSibling);
      await canonical.call('admission',{id:sibling});
      assert.equal((await worldRequest('result',{id:command.id},sibling)).ok,false);
      const second=await final(sibling,siblingText);
      assert.notEqual(second.source,primary.source);
      await keyboard.locator('#talk').click();
      await waitForAnswer(siblingText);
      assert.equal(await answer(primaryText).count(),1);
      assert.equal(await answer(siblingText).count(),1);
      await keyboard.locator('#conversation-close').click();
    }
    await touch.reload({waitUntil:'domcontentloaded'});await touch.bringToFront();
    await progress(touch,'¡Jardín completado!');
    assert.equal(await touch.locator('#hud h1').textContent(),'Sala de prueba');
    const recovered=await touch.evaluate(()=>fetch('api/space/garden?room=owned-foyer').then(r=>r.json()));
    assert.equal(recovered.revision,1);
    assert.equal(recovered.progress.contributors,2);
    assert.equal(recovered.progress.complete,true);
    assert.equal(original.capture.place.activity.progress.contributors,1);
    assert.equal(originals.length,2);
    assert.equal(uploads,2);
    assert.equal(canonicalPosts,1);
    console.error('The original garden effect and Conversation reply were verified');
    await touch.screenshot({path:join(HOLODECK_EVIDENCE_DIR,'reconnected-game.png')});
    assert.deepEqual(errors,[]);
    const evidence={replyLayout,draftAfterReturn:true,simulatedActors:true,actualModel:!!modelAnswer,canonicalTransportSimulated:!canonical,canonicalNativePeerSimulated:true,routedConversation:routed,canonicalAttachmentFromNativePacket:!!admission,touchActions:true,keyboardMovement:true,matchingProgress:true,
      retainedRoomTopic:original.capture.referredRoomObject.id,nextRoomTopic,
      situatedRoom:original.capture.place.id,initialContributors:original.capture.place.activity.progress.contributors,
      ...(admission?{canonicalLocalTurn:admission.localTurn,canonicalNativeTurn:primary.nativeTurn,canonicalNativeItem:primary.nativeItem,
        canonicalFinalSource:primary.source,canonicalInstruction:primary.instruction??null,canonicalContextSha256:admission.file.sha256,canonicalReplySha256:digest(primaryText)}:{}),
      canonicalOriginals:originals.length,canonicalPosts,machineAttachments:uploads,replyRenderedOnce:true,siblingCompletedFirst:!canonical,
      sameConversationFrame:true,foreignReceiptDenied:true,receiptRecoveredAfterRelease:true,harnessNativeApproach:modelAnswer?null:nativeApproach,worldReceipt:effect.result,recoveredComplete:recovered.progress.complete};
    writeFileSync(join(HOLODECK_EVIDENCE_DIR,'result.json'),JSON.stringify(evidence,null,2)+'\n');
    console.log(JSON.stringify(evidence));
  }finally{
    conversation?.closeAllConnections();conversation?.close();
    for(const browser of browsers)await browser.close();runtime?.close();
    if(listener){listener.closeAllConnections();await new Promise(done=>listener.close(done));}
    await canonical?.close();
    rmSync(dir,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1});
