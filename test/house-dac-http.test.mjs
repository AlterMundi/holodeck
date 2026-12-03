import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHolodeck} from '../src/server.mjs';
import {houseId} from '../src/houses.mjs';
import {RoomStore} from '../src/room-store.mjs';
import {spatialCatalog} from '../src/house-dac.mjs';

test('the house mounts a DAC surface as its visitor and leaves publication access to Home',async t=>{
  const directory=mkdtempSync(join(tmpdir(),'holodeck-house-dac-'));
  t.after(()=>rmSync(directory,{recursive:true,force:true}));
  const owner='dm:being:v1:'+'A'.repeat(43),house=houseId(owner),room='house-dac-fixture';
  const guest='human:dac-guest',other='human:dac-other';
  const cardsAdapter=process.env.DAIMON_CARDS_DAC;
  const project=randomUUID(),card=randomUUID(),resource=cardsAdapter?card:'cards:'+project;
  const surface=cardsAdapter?'card':'journal';
  const homeRef='home:'+'a'.repeat(32);
  new RoomStore(join(directory,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[
    {id:house,owner,revision:1,parcel:'parcel-east-1',facade:{title:'Fixture',color:'#369963',width:3,depth:1,height:2}},
  ]});
  const label='One published result';
  let messages=[
    {version:'1.0',createSurface:{surfaceId:'cards',catalogId:spatialCatalog}},
    {version:'1.0',updateComponents:{surfaceId:'cards',components:[{id:'root',component:'HudText',label}]}},
  ];
  let fixtureHome;
  if(cardsAdapter){
    const {createCardsDac}=await import(cardsAdapter);
    const invoke=request=>JSON.parse(execFileSync(process.env.DAIMON_CARDS_BIN,[join(directory,'cards.sqlite')],{
      input:JSON.stringify(request),encoding:'utf8',
    }));
    const applied=invoke({project,actor:{kind:'daimon',subject:owner},can_write:true,
      input:{type:'apply',command:{operation:randomUUID(),card,expected_revision:0,action:{type:'create',title:label}}}});
    assert.equal(applied.result.status,'applied');
    const handle=createCardsDac({invoke,interval:100,resolveAccess:req=>{
      if(req.headers.authorization!==guest||!allowed)return 403;
      return {project,actor:{kind:'human',subject:guest},can_write:true};
    }});
    const server=createServer((req,res)=>void handle(req,res,req.url));
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    fixtureHome='http://127.0.0.1:'+server.address().port+'/';
    t.after(()=>{server.closeAllConnections();return new Promise(resolve=>server.close(resolve));});
  }else if(process.env.DAIMON_CARDS_BIN){
    const tool=input=>JSON.parse(execFileSync(process.env.DAIMON_CARDS_BIN,[join(directory,'cards.sqlite')],{
      input:JSON.stringify({project,actor:{kind:'daimon',subject:owner},can_write:true,input}),encoding:'utf8',
    }));
    assert.equal(tool({type:'apply',command:{operation:randomUUID(),card,expected_revision:0,
      action:{type:'create',title:label}}}).result.status,'applied');
    const labels={claim:'Accept',mark_done:'Complete',open:'Open',in_progress:'Active',
      done:'Done',assigned:'Assigned',unassigned:'Unassigned'};
    const mount=tool({type:'mount_questbook',selected:card,labels,journal:'Journal',missions:'Cards'});
    assert.equal(mount.ok,true);
    messages=mount.result;
  }
  let revision='first',allowed=true,homeAccesses=[],action;
  const listener=createServer();
  listener.listen(0,'127.0.0.1');
  await once(listener,'listening');
  const origin='https://world.test';
  let runtime;
  t.after(()=>{runtime?.close();listener.closeAllConnections();return new Promise(resolve=>listener.close(resolve));});
  runtime=await createHolodeck({production:true,basePath:'/holodeck/',stateDir:directory,publicOrigin:origin,
    identityResolver:async req=>{
      const match=/\btest-actor=(guest|other)\b/.exec(req.headers.cookie??'');
      if(match)return {id:match[1]==='guest'?guest:other,kind:'human',name:match[1],rights:['observe','edit']};
    },
    interiorSpaces:[{id:room,house,title:'Fixture',level:0,entry:true,links:[],guests:[guest,other]}],
    resolveHouseHome:async selection=>{
      assert.equal(selection.owner,owner);
      return {owner,homeRef,resource,surface,request:async(path,{method,body,signal})=>{
        homeAccesses.push({actor:selection.actor.id,path});
        if(fixtureHome)return fetch(new URL(path,fixtureHome),{method,signal,
          headers:{Authorization:selection.actor.id,'Content-Type':'application/json'},
          ...(body?{body:JSON.stringify(body)}:{})});
        if(selection.actor.id!==guest||!allowed)return Response.json({ok:false,reason:'forbidden'},{status:403});
        const url=new URL(path,'https://home.test/');
        if(url.pathname==='/resources/'+encodeURIComponent(resource))return Response.json({ref:resource,type:'home',revision,data:{}});
        if(url.pathname==='/daimon-app.json')return Response.json({dac:'0',id:'cards',
          projections:{surface:[{id:surface,catalogs:[spatialCatalog]}]},actions:[{name:'revision.test'}]});
        if(url.pathname==='/surfaces/'+surface){
          assert.equal(url.searchParams.get('ref'),resource);
          assert.equal(url.searchParams.get('catalog'),spatialCatalog);
          return Response.json({ref:resource,revision,messages});
        }
        if(url.pathname==='/events'){
          assert.equal(url.searchParams.get('ref'),resource);
          return new Response('event: revision\ndata: '+JSON.stringify({ref:resource,revision})+'\n\n',
            {headers:{'Content-Type':'text/event-stream'}});
        }
        assert.equal(url.pathname,'/actions/revision.test');
        if(body.expectedRevision!==revision)return Response.json({ok:false,reason:'stale'},{status:409});
        action=body;
        revision='second';
        return Response.json({ok:true,revision});
      }};
    },
  });
  listener.on('request',runtime.app);
  const base='http://127.0.0.1:'+listener.address().port+'/holodeck/';
  async function seat(kind){
    const Cookie='test-actor='+kind;
    const root=await fetch(base,{headers:{Cookie}});
    assert.equal(root.status,200);
    await root.text();
    return {Cookie:Cookie+'; '+root.headers.get('set-cookie').split(';')[0],Origin:origin,'Content-Type':'application/json'};
  }
  const visitor=await seat('guest'),denied=await seat('other');
  const get=(path,headers=visitor)=>fetch(base+'api/space/home/'+path,{headers});
  const post=(path,body,headers=visitor)=>fetch(base+'api/space'+path,{headers,method:'POST',body:JSON.stringify(body)});
  assert.equal((await get('surface')).status,404);
  // Before entering, Holodeck only asks Home whether this viewer is authorized.
  const accessPath='resources/'+encodeURIComponent(resource);
  assert.deepEqual(homeAccesses,[{actor:guest,path:accessPath}]);
  const enter=await post('',{from:'outside',to:room,live:1});
  assert.equal(enter.status,200);
  assert.equal((await enter.json()).homeSurface,true);
  // The other visitor is on the room's guest list, but Home does not authorize
  // them: a Holodeck guest list only narrows Home's decision, so they cannot enter.
  assert.equal((await post('',{from:'outside',to:room,live:1},denied)).status,409);
  assert.equal((await get('surface',denied)).status,404);
  assert.ok(homeAccesses.filter(({actor})=>actor===other).every(({path})=>path===accessPath));
  const loaded=await get('surface');
  assert.equal(loaded.status,200);
  assert.equal(loaded.headers.get('cache-control'),'private, no-store');
  const snapshot=await loaded.json();
  if(!cardsAdapter){
    assert.deepEqual(snapshot.messages,messages);
    const intent={mount:snapshot.mount,name:'revision.test',expectedRevision:snapshot.revision,
      idempotencyKey:'fixture-operation',args:{newValue:'saved'}};
    assert.equal((await post('/home/action',{...intent,mount:'stale'})).status,409);
    assert.equal(action,undefined);
    assert.deepEqual(await (await post('/home/action',intent)).json(),{ok:true,revision:'second'});
    assert.deepEqual(action,{target:resource,expectedRevision:'first',idempotencyKey:'fixture-operation',args:{newValue:'saved'}});
    assert.equal((await post('/home/action',intent)).status,409);
    assert.match(await (await get('events')).text(),/"revision":"second"/);
  }else{
    const direct=new URL('surfaces/card',fixtureHome);
    direct.search=new URLSearchParams({ref:card,catalog:snapshot.messages[0].createSurface.catalogId});
    const webSnapshot=await (await fetch(direct,{headers:{Authorization:guest}})).json();
    assert.deepEqual(snapshot.messages,webSnapshot.messages);
  }
  assert.ok(JSON.stringify(snapshot).includes(label));
  if(process.env.HOLODECK_PLAYWRIGHT){
    const {chromium}=await import(process.env.HOLODECK_PLAYWRIGHT);
    const {build}=await import('esbuild');
    const {readFileSync}=await import('node:fs');
    const pageHtml=readFileSync('public/index.html','utf8');
    const dialog=pageHtml.match(/<dialog id="house-home-dialog"[\s\S]*?<\/dialog>/)[0];
    const compiled=await build({stdin:{resolveDir:process.cwd(),contents:`
      import {HouseDacPanel} from './src/house-dac-client.mjs';
      const api=async(path,body,options)=> {
        const response=await fetch('api/'+path,{...options,...(body?{method:'POST',
          headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
        if(!response.ok)throw Error(response.status);
        return response.json();
      };
      const panel=new HouseDacPanel(document,api,'api/space/home/events');
      document.querySelector('#open-fixture').onclick=()=>panel.open();`},
      platform:'browser',format:'esm',bundle:true,write:false,logLevel:'silent'});
    const browser=await chromium.launch({executablePath:'/usr/bin/chromium',
      args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    try{
      const context=await browser.newContext();
      await context.addCookies(visitor.Cookie.split('; ').map(cookie=>{
        const [name,value]=cookie.split('=');
        return {name,value,url:base};
      }));
      const page=await context.newPage();
      page.setDefaultTimeout(6500);
      const errors=[];
      page.on('pageerror',error=>errors.push(error));
      await page.route(base+'fixture',route=>route.fulfill({contentType:'text/html',body:
        '<style>canvas{width:460px;height:350px}canvas[hidden]{display:none}.house-home-viewport{position:relative;width:460px;height:350px;overflow:hidden}</style>'+
        '<button id="open-fixture">Publicaciones</button>'+dialog+'<script type="module" src="./fixture.js"></script>'}));
      await page.route(base+'fixture.js',route=>route.fulfill({contentType:'text/javascript',body:compiled.outputFiles[0].text}));
      // Exercise the production Origin check through the fixture's HTTP edge.
      await page.route(base+'api/space/home/action',async route=>{
        const headers=await route.request().allHeaders();
        const reply=await post('/home/action',route.request().postDataJSON(),{...headers,origin});
        await route.fulfill({status:reply.status,contentType:'application/json',body:await reply.text()});
      });
      await page.goto(base+'fixture');
      await page.getByRole('button',{name:'Publicaciones',exact:true}).click();
      await page.getByText(label,{exact:true}).waitFor({state:'attached',timeout:6500})
        .catch(async error=>{throw Error(String(error)+' '+await page.locator('#house-home-dialog').ariaSnapshot()+' '+errors.join(' | '));});
      if(cardsAdapter){
        await page.getByRole('textbox').fill('Edited in Holodeck');
        const sent=page.waitForResponse(response=>response.url().endsWith('/home/action'),{timeout:4000});
        await page.getByRole('button',{name:'Save title'}).click();
        const receipt=await sent.catch(error=>{throw Error(String(error)+' '+errors.join(' | '));});
        assert.equal(receipt.status(),200);
        await page.getByText('Edited in Holodeck',{exact:true}).waitFor({timeout:6500});
        const native=await fetch(fixtureHome+'resources/'+card,{headers:{Authorization:guest}});
        assert.equal((await native.json()).data.title,'Edited in Holodeck');
        allowed=false;
        await page.getByText('Edited in Holodeck',{exact:true}).waitFor({state:'detached'});
      }else await page.locator('#house-home-dialog canvas').waitFor({state:'visible'});
      assert.equal(await page.locator('#house-home-dialog [role=status]').textContent(),
        cardsAdapter?'Las publicaciones de esta casa no están disponibles.':'');
      assert.deepEqual(errors,[]);
      await page.getByRole('button',{name:'Volver al mundo'}).click();
      await page.locator('#house-home-dialog').waitFor({state:'hidden'});
    }finally{await browser.close();}
  }
  allowed=false;
  assert.equal((await get('surface')).status,403);
  assert.ok(homeAccesses.some(({actor})=>actor===other));
  assert.ok(homeAccesses.every(({actor})=>actor!==owner));
});
