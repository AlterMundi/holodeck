import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {createHolodeck} from '../src/server.mjs';
import {houseId} from '../src/houses.mjs';
import {RoomStore} from '../src/room-store.mjs';
import {saiEkoHall,saiEkoLayout} from '../src/sai-eko-house.mjs';

test('the selected owner alone can publish and read back a house appearance',async t=>{
  const stateDir=await mkdtemp(join(tmpdir(),'holodeck-house-appearance-'));
  const owner='human:house-owner',fixture='https://fixture.test';
  const being='dm:being:v1:2wG9cFk2YwACrjlcc6JFGux_lcGN_thQ5lq4WdDefKU';
  const house=houseId(being),matter='matter-room';
  new RoomStore(join(stateDir,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[
    {id:house,owner:being,parcel:'parcel-west-1',revision:1,facade:{title:'Casa',color:'#4a746f',width:3,depth:1.5,height:2.5}},
  ]});
  const runtime=await createHolodeck({stateDir,publicOrigin:fixture,worldTerrain:'toroidal-terrain@1',
    interiorSpaces:[{id:matter,house,title:'Materia',entry:true,level:0,guests:[],links:[]}],
    matterCollection:{room:matter,projects:[{id:'fixture',resources:['a'.repeat(32)]}]},
    topicHome:{actorRef:owner,title:'Mi casa',parcel:'parcel-east-2',layout:saiEkoLayout},
    identityResolver:async req=>({
      id:req.headers.cookie?.includes('owner=1')?owner:'human:visitor',kind:'human',rights:['observe'],
    }),
  });
  const listener=runtime.app.listen(0,'127.0.0.1');
  await once(listener,'listening');
  t.after(async()=>{
    runtime.close();listener.closeAllConnections();
    await new Promise(resolve=>listener.close(resolve));
    await rm(stateDir,{recursive:true,force:true});
  });
  listener.prependListener('request',req=>{if(req.method==='POST')req.headers.origin=fixture;});
  listener.prependListener('upgrade',req=>{req.headers.origin=fixture;});
  const origin='http://127.0.0.1:'+listener.address().port+'/';
  let browser,page;
  const browserModule=process.env.HOLODECK_PLAYWRIGHT;
  if(browserModule){
    const {chromium}=await import(browserModule);
    browser=await chromium.launch({executablePath:'/usr/bin/chromium',
      args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
    try{
      const context=await browser.newContext({viewport:{width:900,height:700}});
      await context.addCookies([{name:'owner',value:'1',url:origin}]);
      page=await context.newPage();
      page.on('console',msg=>{
        if(msg.text().includes('Shader Error'))t.diagnostic(msg.text());
      });
      await page.goto(origin+'?graficos=livianos');
      await page.waitForFunction(()=>{
        const renderer=window.holodeckDevelopment?.client.getRenderer()?.composer.renderer;
        const program=renderer?.info.programs.find(program=>program.cacheKey.includes('terrain-voronoi'));
        if(!program?.program)return false;
        const gl=renderer.getContext();
        return gl.getProgramParameter(program.program,gl.LINK_STATUS);
      });
    }catch(error){await browser.close();throw error;}
    t.after(()=>browser.close());
  }
  async function session(isOwner){
    const tag='owner='+Number(isOwner);
    const entry=await fetch(origin,{headers:{Cookie:tag}});
    assert.equal(entry.status,200);
    const cookie=tag+'; '+entry.headers.get('set-cookie').split(';')[0];
    return (path,body)=>fetch(origin+path,{method:body?'POST':'GET',headers:{
      Cookie:cookie,Origin:fixture,'Content-Type':'application/json',
    },...(body?{body:JSON.stringify(body)}:{})});
  }
  const guest=await session(false),author=await session(true);
  const surface='api/space/home/surface',action='api/space/home/action';
  assert.equal((await author(surface)).status,404);
  assert.equal((await guest(surface)).status,404);
  const arrival=await author('api/space',{from:'outside',to:saiEkoHall,live:1});
  assert.equal(arrival.status,200);
  assert.equal((await arrival.json()).homeSurface,true);
  const {mount,revision}=await (await author(surface)).json();
  const next=(name,args,expectedRevision)=>({mount,name,args,expectedRevision:String(expectedRevision)});
  const change=next('saveAppearance',{field:'title',value:'Casa restaurada'},revision);
  assert.equal((await guest(action,change)).status,404);
  assert.equal((await author(action,next('saveAppearance',{field:'facade',value:'red'},revision))).status,400);
  assert.equal((await author(action,change)).status,200);
  assert.equal((await author(action,change)).status,409);
  // The common API limits bursts. These are distinct actions an editor
  // would normally take on separate interactions.
  await new Promise(resolve=>setTimeout(resolve,1050));
  assert.equal((await author(action,next('saveAppearance',{field:'facade',value:'#314b6c'},1))).status,200);
  assert.equal((await author(action,next('saveAppearance',{field:'hall',value:'#e7d5ad'},2))).status,200);
  const own=await (await author('api/space?live=1')).json();
  assert.equal(own.title,'Casa restaurada');
  assert.match(own.scene.markup,/#e7d5ad/);
  const outside=await (await guest('api/space?live=1')).json();
  assert.equal(outside.exteriors.find(value=>value.house==='topic-home').facadeColor,'#314b6c');
  assert.equal(outside.entrances.some(value=>value.id===saiEkoHall),false);
  assert.equal((await author(action,next('toggleVisitors',{visitors:true},3))).status,200);
  const guestArrival=await guest('api/space',{from:'outside',to:saiEkoHall,live:1});
  assert.equal(guestArrival.status,200);
  const guestView=await guestArrival.json();
  assert.equal(guestView.topicLobby,false);
  assert.equal(guestView.homeSurface,undefined);
  assert.equal((await guest(surface)).status,404);
  assert.equal((await author(action,next('toggleVisitors',{visitors:false},4))).status,200);
  assert.equal((await (await guest('api/space?live=1')).json()).id,'outside');
  assert.equal(new RoomStore(join(stateDir,'topic-house-appearance')).load().title,'Casa restaurada');
  if(page){
    await page.reload();
    await page.waitForFunction(()=>window.holodeckDevelopment?.client.getLocalCharacterState());
    const tools=page.getByRole('button',{name:'Herramientas',exact:true}).and(page.locator('button:enabled')).last();
    await tools.press('Enter');
    const open=page.getByRole('button',{name:'Mi casa',exact:true}).and(page.locator('button:enabled')).last();
    await open.press('Enter');
    const editor=page.locator('#house-home-dialog');
    await editor.getByRole('button',{name:'Nombre de la casa',exact:true}).press('Enter');
    const input=page.getByRole('textbox',{name:'Nombre de la casa',exact:true});
    await input.fill('Casa de Sai');
    const saved=page.waitForResponse(response=>response.url().endsWith('/api/space/home/action'));
    await input.press('Enter');
    assert.equal((await saved).status(),200);
    await page.waitForFunction(()=>document.querySelector('#hud h1').textContent==='Casa de Sai');
    assert.equal(new RoomStore(join(stateDir,'topic-house-appearance')).load().title,'Casa de Sai');
  }
});
