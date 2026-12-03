import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {createHolodeck} from '../src/server.mjs';
import {RoomStore} from '../src/room-store.mjs';
import {houseId} from '../src/houses.mjs';

const browserModule=process.env.HOLODECK_PLAYWRIGHT;
const childSource=process.env.HOLODECK_CONVERSATION_SURFACE;

test('a paired visitor can see the starter house, enter its hall and open a topic door',
 {skip:!browserModule||!childSource},async t=>{
  const {chromium}=await import(browserModule);
  const actorRef='human:topic-home-fixture',origin='https://conversation.test';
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
  const runtime=await createHolodeck({
    stateDir,publicOrigin:'https://world.test',
    worldTerrain:'toroidal-terrain@1',
    interiorSpaces:[{id:matter,house,title:'Materia',entry:true,level:0,guests:[],links:[]}],
    matterCollection:{room:matter,projects:[{id:'fixture',resources:['a'.repeat(32)]}]},
    topicHome:{actorRef,title:'Casa de prueba',parcel:'parcel-east-2'},
    conversationOrigins:[origin],
    identityResolver:async()=>({id:actorRef,ref:actorRef,kind:'human',rights:['observe']}),
    nativeFactory:()=>({availability:async()=>({available:true}),contexts:{},
      conversationSurface:async()=>({schema:'holodeck.conversation-surface/v1',actorRef,binding,beingRef,
        homeRef:'home:'+'c'.repeat(32),url:origin+'/interaction/'}),
      async topicRoom(actor,room){
        assert.equal(actor.ref,actorRef);
        const selected=rooms.find(row=>row.room===room);
        if(!selected)throw Object.assign(Error('Unavailable'),{code:'topic-room-unavailable'});
        return {schema:'holodeck.topic-room/v1',actorRef,...selected};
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
  await page.route(url=>url.origin===origin,route=>{
    const address=new URL(route.request().url());
    return route.fulfill({contentType:'text/html',body:`<!doctype html><html><body><script>${protocol}
      document.documentElement.dataset.surfaceParent=${JSON.stringify(address.searchParams.get('surface_parent'))};
      document.documentElement.dataset.surfaceVisit=${JSON.stringify(address.searchParams.get('surface_visit'))};
      const rooms=${JSON.stringify(rooms)};
      const surface=ConversationSurface.create({
        readTopics:async room=>({schema:'daimon.topic-rooms/v1',rooms:room?rooms.filter(row=>row.room===room):rooms})
      });
      surface.identity(${JSON.stringify(actorRef)});surface.bind(${JSON.stringify(binding)});
    </script></body></html>`});
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/?graficos=livianos');
  await page.waitForFunction(()=>window.holodeckDevelopment?.client.getLocalCharacterState()?.position);
  const readSpace=()=>page.evaluate(()=>fetch('api/space?live=1').then(r=>r.json()));
  const outside=await readSpace();
  assert.ok(outside.entrances.some(row=>row.id==='topic-home'));
  assert.ok(outside.exteriors.some(row=>row.house==='topic-home'&&row.starter));
  const button=name=>page.getByRole('button',{name,exact:true}).and(page.locator('button:enabled')).last();
  await button('Herramientas').press('Enter');
  await button('Teletransporte').press('Enter');
  await button('Casas').press('Enter');
  await button('Casa de prueba').press('Enter');
  await button('Viajar').press('Enter');
  const door=button('Topic de prueba');
  await door.waitFor();
  assert.equal((await readSpace()).topicLobby,true);
  await door.press('Enter');
  await page.waitForFunction(topic=>fetch('api/space?live=1').then(r=>r.json()).then(space=>space.topic===topic),rooms[1].room);
  assert.equal((await readSpace()).title,rooms[1].title);
});
