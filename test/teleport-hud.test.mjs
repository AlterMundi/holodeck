import test from 'node:test';
import assert from 'node:assert/strict';
import {TeleportHud} from '../src/teleport-hud.mjs';

test('the teleport graph opens branches, returns one level and travels only on confirmation',async()=>{
  const house={id:'house:home',house:'home',houseTitle:'Casa',title:'Entrada exterior'};
  const room={...house,id:'room:lab',title:'Laboratorio',to:'lab',icon:'/icon/lab'};
  const table={...room,id:'object:lab:worktable',title:'Mesa de trabajo'};
  const plaza={id:'terrain:arrival',title:'Plaza'};
  const residence={id:'terrain:residence',title:'Residencia',icon:'/icon/residence',links:[room.id,'room:hidden']};
  const trips=[];
  let state;
  const hud=new TeleportHud({
    storage:{getItem:()=>null},send:(type,{value})=>{if(type==='updateDataModel')state=value;},
    onOpen:()=>{hud.group={};},onClose:()=>{},focus:()=>{},
    read:async()=>({space:'outside',destinations:[house,room,table,plaza,residence]}),go:entry=>trips.push(entry),
  });
  await hud.open({id:'outside',actorRef:'human:visitor'});
  const act=(name,context={})=>hud.activate({name,context:{epoch:state.epoch,level:state.level,...context}});
  const choose=()=>act('slot0',{selected:state.slot0Key});
  assert.equal(state.slot0Key,plaza.id);
  assert.equal(hud.slots[1].icon,residence.icon);
  act('slot1',{selected:residence.id});
  assert.equal(state.backLabel,'Volver desde Residencia');
  assert.equal(hud.slots[0].icon,room.icon);
  assert.equal(state.slot0Key,room.id);
  assert.equal(state.slot1Visible,false);
  act('back');
  assert.equal(state.destination,residence.id);
  act('houses');
  assert.equal(state.slot0Key,house.id);
  choose();
  assert.equal(state.backLabel,'Volver desde Casa');
  assert.equal(state.slot0Key,room.id);
  const stale=state.level;
  choose();
  assert.equal(state.backLabel,'Volver desde Laboratorio');
  assert.equal(state.slot0Key,table.id);
  act('back',{level:stale});
  assert.equal(state.backLabel,'Volver desde Laboratorio');
  act('back');
  assert.equal(state.backLabel,'Volver desde Casa');
  assert.equal(state.destination,room.id);
  act('back');
  assert.equal(state.hasParent,false);
  assert.equal(state.slot0Key,house.id);
  assert.deepEqual(trips,[]);

  assert.equal(hud.selectDestination(table.id),true);
  assert.equal(state.backLabel,'Volver desde Laboratorio');
  assert.equal(state.slot0Active,true);
  act('go',{selected:state.destination});
  assert.deepEqual(trips,[table]);
});

test('teleport opens from the warmed catalog and reconciles in the background',async()=>{
  const sent=[];let reads=0,release;
  const catalog={space:'here',destinations:[{id:'terrain:arrival',title:'Plaza',to:'outside'}]};
  const hud=new TeleportHud({send:(type,content)=>sent.push(type),read:()=>{reads++;return reads===1?Promise.resolve(catalog):new Promise(r=>{release=r;});},
    go(){},focus(){},onOpen(){},onClose(){},onSelect(){},onViewData(){},storage:{getItem:()=>null,setItem(){}}});
  await hud.prewarm();
  assert.equal(reads,1);
  const opening=hud.open({id:'here',actorRef:'a'});
  await Promise.resolve();
  assert.equal(hud.loading,false,'cached destinations are shown without waiting for the server');
  assert.equal(hud.entries.length,1);
  release({space:'here',destinations:[...catalog.destinations,{id:'terrain:garden',title:'Jardín',to:'outside'}]});
  await opening;
  assert.equal(hud.entries.length,2,'the fresh catalog replaces the cached one');
  hud.close();
  const elsewhere=hud.open({id:'other',actorRef:'a'});
  assert.equal(hud.loading,true,'a cached catalog from another place is not shown');
  release({space:'other',destinations:[]});await elsewhere;
});

test('opening right after a place change does not reuse the previous place read',async()=>{
  let release;const reads=[];
  const hud=new TeleportHud({send(){},read:()=>new Promise(r=>{reads.push(r);}),
    go(){},focus(){},onOpen(){},onClose(){},onSelect(){},onViewData(){},storage:{getItem:()=>null,setItem(){}}});
  void hud.prewarm();                       // started in the old room
  await Promise.resolve();
  const opening=hud.open({id:'new-room',actorRef:'a'});
  await Promise.resolve();
  reads[0]({space:'old-room',destinations:[{id:'terrain:arrival',title:'Plaza',to:'outside'}]});
  await new Promise(r=>setTimeout(r,0));
  assert.equal(reads.length,2,'a fresh read is issued for the new place');
  reads[1]({space:'new-room',destinations:[{id:'terrain:garden',title:'Jardín',to:'outside'}]});
  await opening;
  assert.equal(hud.error,'');
  assert.deepEqual(hud.entries.map(e=>e.id),['terrain:garden']);
});

test('an explicit access denial removes the warmed catalog now and on reopening',async()=>{
  const catalog={space:'here',destinations:[{id:'terrain:arrival',title:'Plaza',to:'outside'}]};
  let mode='ok';
  const hud=new TeleportHud({send(){},read:async()=>{
      if(mode==='denied')throw Object.assign(Error('Location unavailable'),{status:403});
      if(mode==='network')throw Error('offline');
      return catalog;},
    go(){},focus(){},onOpen(){},onClose(){},onSelect(){},onViewData(){},storage:{getItem:()=>null,setItem(){}}});
  await hud.prewarm();
  mode='network';
  await hud.open({id:'here',actorRef:'a'});
  assert.equal(hud.entries.length,1,'a transient failure keeps the confirmed catalog');
  hud.close();
  mode='denied';
  await hud.open({id:'here',actorRef:'a'});
  assert.equal(hud.entries.length,0,'denied: the old names disappear');
  assert.equal(hud.destination,'');
  assert.equal(hud.cached,null);
  hud.close();
  await hud.open({id:'here',actorRef:'a'});
  assert.equal(hud.entries.length,0,'and do not reappear on reopening');
});

test('access denied by idle prewarm clears a catalog already visible in the open HUD',async()=>{
  let denied=false,lastModel;
  const hud=new TeleportHud({
    read:async()=>{
      if(denied)throw Object.assign(Error('Unauthorized'),{status:401});
      return {space:'here',destinations:[{id:'terrain:arrival',title:'Plaza',to:'outside'}]};
    },
    send(type,{value}){if(type==='updateDataModel')lastModel=value;},
    onOpen(){hud.group={};},go(){},focus(){},onClose(){},onSelect(){},
    storage:{getItem:()=>null,setItem(){}},
  });
  await hud.open({id:'here',actorRef:'a'});
  assert.equal(hud.destination,'terrain:arrival');
  denied=true;
  await hud.prewarm();
  assert.equal(hud.cached,null);
  assert.deepEqual(hud.entries,[]);
  assert.equal(hud.destination,'');
  assert.equal(lastModel.noTravel,true);
});

test('renderer recovery keeps the selected destination and the same confirmation',async()=>{
  const plaza={id:'terrain:arrival',title:'Plaza'};
  const ship={id:'terrain:ship',title:'Nave'};
  const trips=[];
  let state;
  const hud=new TeleportHud({
    physicalReady:()=>true,read:async()=>({space:'outside',destinations:[plaza,ship]}),
    send(type,{value}){if(type==='updateDataModel')state=value;},
    onOpen(){hud.group={};},onClose(){},focus(){},go(entry){trips.push(entry);},
    storage:{getItem:()=>null},
  });
  await hud.open({id:'outside',actorRef:'visitor'});
  assert.equal(hud.selectDestination(ship.id),true);
  const {epoch,level,destination}=state;
  assert.equal(state.cameraMounted,false);

  hud.presentFallback(true);
  assert.equal(state.cameraMounted,true);
  assert.deepEqual({epoch:state.epoch,level:state.level,destination:state.destination},{epoch,level,destination});
  assert.equal(state.noTravel,false);
  assert.deepEqual(trips,[]);

  hud.presentFallback(false);
  assert.equal(state.cameraMounted,false);
  hud.activate({name:'go',context:{epoch,selected:plaza.id}});
  assert.deepEqual(trips,[]);
  hud.activate({name:'go',context:{epoch,selected:ship.id}});
  assert.deepEqual(trips,[ship]);
});

test('a cold opening paints the catalog independently of the instrument warm-up', async()=>{
  let completeAssetWarmup, model, reads=0, physical=false;
  const plaza={id:'terrain:arrival',title:'Plaza'};
  const hud=new TeleportHud({
    physicalReady:()=>physical,
    read:async()=>{reads++;return {space:'outside',destinations:[plaza]};},
    send(type,{value}){if(type==='updateDataModel')model=value;},
    onOpen(){hud.group={};},onClose(){},focus(){},storage:{getItem:()=>null},
    onWarm:()=>new Promise(resolve=>{completeAssetWarmup=()=>{physical=true;resolve();};}),
  });
  const warm=hud.prewarm();
  const opening=hud.open({id:'outside',actorRef:'visitor'});
  assert.equal(model.loading,true);
  await opening;
  assert.equal(reads,1);
  assert.equal(model.destination,plaza.id);
  assert.equal(model.cameraMounted,true);
  completeAssetWarmup();
  await warm;
  assert.equal(model.cameraMounted,true,'the current opening keeps its controls in place');
  hud.close();
  await hud.open({id:'outside',actorRef:'visitor'});
  assert.equal(model.cameraMounted,false);
});

test('reduced motion accelerates one confirmed trip without reviving cancelled or expired timers',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const destination={id:'terrain:arrival',title:'Plaza'};
  const trips=[];
  let model,denied=false;
  const hud=new TeleportHud({
    read:async()=>{
      if(denied)throw Object.assign(Error('denied'),{status:403});
      return {space:'outside',destinations:[destination]};
    },
    send(type,{value}){if(type==='updateDataModel')model=value;},
    onOpen(){hud.group={};},onClose(){},focus(){},storage:{getItem:()=>null},
    travelMotion:()=>1200,go(entry){trips.push(entry);},
  });
  const open=()=>hud.open({id:'outside',actorRef:'visitor'});
  const confirm=()=>hud.activate({name:'go',context:{epoch:model.epoch,selected:model.destination}});

  await open();
  assert.equal(hud.finishTravel(),false,'a preference change alone cannot travel');
  confirm();
  t.mock.timers.tick(1199);
  assert.equal(hud.finishTravel(),true);
  t.mock.timers.tick(1);
  assert.deepEqual(trips,[destination]);

  await open();
  confirm();
  t.mock.timers.tick(1200);
  assert.equal(hud.finishTravel(),false,'only the timer can win after it has sent');
  assert.deepEqual(trips,[destination,destination]);

  await open();
  confirm();
  hud.close();
  assert.equal(hud.finishTravel(),false,'Escape before the preference change cancels the trip');
  t.mock.timers.tick(1200);
  assert.equal(trips.length,2);

  await open();
  confirm();
  denied=true;
  await hud.prewarm();
  assert.equal(hud.finishTravel(),false,'an explicit access denial cancels a pending trip');
  t.mock.timers.tick(1200);
  assert.equal(trips.length,2);
});
