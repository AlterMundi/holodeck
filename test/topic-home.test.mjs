import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {RoomStore} from '../src/room-store.mjs';
import {houseId} from '../src/houses.mjs';
import {saiEkoHall,saiEkoLayout} from '../src/sai-eko-house.mjs';

const browserModule=process.env.HOLODECK_PLAYWRIGHT;
const childSource=process.env.HOLODECK_CONVERSATION_SURFACE;

test('the paired house has a public shell, a private hall and independently authorized topic doors',
 {skip:!browserModule||!childSource},async t=>{
  const {chromium}=await import(browserModule);
  const stage=process.env.HOLODECK_STAGE;
  if(stage){
    process.env.HOLODECK_JSDOM_HELPERS=join(stage,'runtime/jsdom/lib/jsdom/living/helpers');
    process.env.HOLODECK_XHR_WORKER=join(stage,'src/xhr-sync-worker.mjs');
  }
  const {createHolodeck}=await import(stage?join(stage,'src/server.mjs'):'../src/server.mjs');
  const actorRef='human:topic-home-fixture',origin='https://conversation.test';
  const explorerRef='human:topic-explorer-fixture';
  const binding='a'.repeat(64),beingRef='dm:being:v1:'+'b'.repeat(43);
  const rooms=[
    {room:'6'.repeat(64),title:'General',general:true,direct_available:true},
    {room:'7'.repeat(64),title:'Topic de prueba',general:false,direct_available:true},
  ];
  const stateDir=await mkdtemp(join(tmpdir(),'holodeck-topic-house-'));
  const owner='dm:being:v1:2wG9cFk2YwACrjlcc6JFGux_lcGN_thQ5lq4WdDefKU';
  const house=houseId(owner),matter='matter-room';
  new RoomStore(join(stateDir,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[
    {id:house,owner,parcel:'parcel-west-1',revision:1,facade:{title:'Casa',color:'#4a746f',width:3,depth:1.5,height:2.5}},
  ]});
  let receiverReady=false;
  const runtime=await createHolodeck({
    stateDir,publicOrigin:'https://world.test',
    worldTerrain:'toroidal-terrain@1',
    interiorSpaces:[{id:matter,house,title:'Materia',entry:true,level:0,guests:[],links:[]}],
    matterCollection:{room:matter,projects:[{id:'fixture',resources:['a'.repeat(32)]}]},
    topicHome:{actorRef,title:'Casa de prueba',parcel:'parcel-east-2',layout:saiEkoLayout},
    conversationOrigins:[origin],
    identityResolver:async req=>{
      const cookies=req.headers.cookie??'';
      const id=cookies.includes('fixture-guest=1')?'human:other-house-fixture':
        cookies.includes('fixture-explorer=1')?explorerRef:actorRef;
      return {id,ref:id,kind:'human',rights:['observe']};
    },
    nativeFactory:()=>({availability:async()=>({available:true}),contexts:{},
      conversationSurface:async actor=>({schema:'holodeck.conversation-surface/v1',actorRef:actor.ref,binding,beingRef,
        homeRef:'home:'+'c'.repeat(32),url:origin+'/interaction/'}),
      async topicRoom(actor,room){
        assert.ok([actorRef,explorerRef].includes(actor.ref));
        if(!receiverReady)throw Object.assign(Error('Unknown operation'),{code:'operation'});
        const selected=rooms.find(row=>row.room===room);
        if(!selected)throw Object.assign(Error('Unavailable'),{code:'topic-room-unavailable'});
        return {schema:'holodeck.topic-room/v1',actorRef:actor.ref,...selected};
      },
    }),
  });
  const server=runtime.app.listen(0,'127.0.0.1');
  server.prependListener('request',req=>{if(req.method==='POST')req.headers.origin='https://world.test';});
  server.prependListener('upgrade',req=>{req.headers.origin='https://world.test';});
  await new Promise(resolve=>server.once('listening',resolve));
  t.after(async()=>{
    runtime.close();server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
    await rm(stateDir,{recursive:true,force:true});
  });
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:700},isMobile:true,hasTouch:true});
  const protocol=await readFile(childSource,'utf8');
  const installConversation=(browserPage,actor=actorRef)=>browserPage.route(url=>url.origin===origin,route=>{
    const address=new URL(route.request().url());
    return route.fulfill({contentType:'text/html',body:`<!doctype html><html><body><script>${protocol}
      document.documentElement.dataset.surfaceParent=${JSON.stringify(address.searchParams.get('surface_parent'))};
      document.documentElement.dataset.surfaceVisit=${JSON.stringify(address.searchParams.get('surface_visit'))};
      const rooms=${JSON.stringify(rooms)};
      const surface=ConversationSurface.create({
        readTopics:async room=>({schema:'daimon.topic-rooms/v1',rooms:room?rooms.filter(row=>row.room===room):rooms})
      });
      surface.identity(${JSON.stringify(actor)});surface.bind(${JSON.stringify(binding)});
    </script></body></html>`});
  });
  await installConversation(page);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?graficos=livianos');
  await page.waitForFunction(()=>window.holodeckDevelopment?.client.getLocalCharacterState()?.position);
  const readSpace=()=>page.evaluate(()=>fetch('api/space?live=1').then(r=>r.json()));
  const outside=await readSpace();
  assert.ok(outside.entrances.some(row=>row.id===saiEkoHall));
  const originURL='http://127.0.0.1:'+server.address().port;
  const guest=await browser.newContext();
  await guest.addCookies([{name:'fixture-guest',value:'1',url:originURL}]);
  await guest.request.get(originURL+'/');
  const guestView=await (await guest.request.get(originURL+'/api/space?live=1')).json();
  assert.ok(guestView.exteriors.some(row=>row.house==='topic-home'&&row.starter));
  assert.equal(guestView.entrances.some(row=>row.id===saiEkoHall),false);
  const guestDestinations=await (await guest.request.get(originURL+'/api/space/destinations')).json();
  assert.ok(guestDestinations.destinations.some(row=>row.id==='house:sai-eko-exterior'&&row.to==='outside'));
  const denied=await guest.request.post(originURL+'/api/space',{data:{from:'outside',to:saiEkoHall,live:1}});
  assert.equal(denied.status(),409);
  await guest.close();
  assert.ok(outside.exteriors.some(row=>row.house==='topic-home'&&row.starter));
  const button=name=>page.getByRole('button',{name,exact:true}).and(page.locator('button:enabled')).last();
  const launcher=page.getByRole('button',{name:'Topics',exact:true});
  const topics=page.getByRole('group',{name:'Explorar topics',exact:true});
  const browserErrors=[];
  page.on('pageerror',error=>browserErrors.push(error.message));
  await launcher.tap();
  const choice=topics.getByRole('combobox',{name:'Elegí un topic'});
  await choice.waitFor();
  await choice.selectOption(rooms[1].room);
  const enter=topics.getByRole('button',{name:'Entrar a la sala'});
  await enter.waitFor();
  const attempted=[];
  page.on('request',request=>{
    if(request.method()==='POST'&&request.url().endsWith('/api/topic-space'))attempted.push(request.postDataJSON());
  });
  await enter.press('Enter');
  await topics.getByText('No pude confirmar la entrada a la sala.').waitFor({timeout:9000}).catch(async error=>{
    console.log({text:await topics.textContent().catch(()=>null),attempted,browserErrors});
    throw error;
  });
  assert.deepEqual(attempted.map(value=>value.topic),[rooms[1].room]);
  assert.equal((await readSpace()).id,'outside');
  await page.setViewportSize({width:320,height:600});
  const fallback=page.getByRole('dialog',{name:'Explorar topics'});
  await fallback.getByRole('button',{name:'Entrar a la sala'}).waitFor();
  assert.equal(await fallback.getByRole('heading',{name:rooms[1].title}).textContent(),rooms[1].title);
  await fallback.getByRole('button',{name:'Cerrar'}).press('Escape');
  await fallback.waitFor({state:'hidden'});
  assert.equal(await launcher.evaluate(element=>element===document.activeElement),true);
  assert.deepEqual(browserErrors,[]);
  await page.setViewportSize({width:390,height:700});
  await button('Herramientas').press('Enter');
  await button('Teletransporte').press('Enter');
  await button('Casas').press('Enter');
  await button('Casa de prueba').press('Enter');
  await button('Viajar').press('Enter');
  const door=button('Topic de prueba');
  await door.waitFor();
  assert.equal((await readSpace()).topicLobby,true);
  const hall=await readSpace();
  assert.equal(hall.id,saiEkoHall);
  assert.match(hall.scene.markup,/width="20"/);
  const egress=hall.exteriorDoor;
  assert.deepEqual(egress.lookAt,{x:egress.x,y:egress.y,z:egress.z+4});
  assert.equal(hall.entryLanding.lookAt,undefined);
  await door.press('Enter');
  assert.equal((await readSpace()).id,saiEkoHall);
  receiverReady=true;
  await door.press('Enter');
  await page.waitForFunction(topic=>fetch('api/space?live=1').then(r=>r.json()).then(space=>space.topic===topic),rooms[1].room);
  const visit=await readSpace();
  assert.equal(visit.title,rooms[1].title);
  const returned=await page.evaluate(async ({from,to})=>{
    const result=await fetch('api/space',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({from,to,live:1})});
    return result.json();
  },{from:visit.id,to:saiEkoHall});
  assert.equal(returned.id,saiEkoHall);
  assert.equal(returned.arrival?.x,-8);
  const visitor=await browser.newPage({viewport:{width:820,height:600}});
  await visitor.context().addCookies([{name:'fixture-explorer',value:'1',url:originURL}]);
  await installConversation(visitor,explorerRef);
  await visitor.addInitScript(()=>localStorage.setItem('holodeck.hudTheme','light'));
  await visitor.goto(originURL+'/?graficos=livianos');
  await visitor.waitForFunction(()=>document.body.hasAttribute('data-a2ui-toolbelt'));
  assert.equal(await visitor.locator('body').getAttribute('data-hud-theme'),'light');
  const received=[];
  visitor.on('request',request=>{
    if(request.method()==='POST'&&request.url().endsWith('/api/topic-space'))received.push(request.postDataJSON());
  });
  const lightLauncher=visitor.getByRole('button',{name:'Topics',exact:true});
  await lightLauncher.waitFor();
  await lightLauncher.press('Enter');
  const lightTopics=visitor.getByRole('group',{name:'Explorar topics',exact:true});
  await lightTopics.getByRole('combobox',{name:'Elegí un topic'}).selectOption(rooms[1].room);
  await lightTopics.getByRole('button',{name:'Entrar a la sala'}).press('Enter');
  await lightTopics.waitFor({state:'hidden'});
  await visitor.waitForFunction(topic=>fetch('api/space?live=1').then(r=>r.json()).then(space=>space.topic===topic),rooms[1].room);
  assert.deepEqual(received,[{from:'outside',topic:rooms[1].room}]);
});
