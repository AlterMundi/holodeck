import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {ATELIER_FOYER,PERILLAS_ROOM} from '../src/house-review-rooms.mjs';
import {COMPAII_HOUSE} from '../src/interior-art.mjs';
import {RoomStore} from '../src/room-store.mjs';
import {createHolodeck} from '../src/server.mjs';

test('Perillas has a landmark, a reciprocal door and a Home-authorized launch',async t=>{
  const stateDir=mkdtempSync(join(tmpdir(),'perillas-'));
  const resource='a'.repeat(32),origin='https://world.test';
  new RoomStore(join(stateDir,'houses')).save({schema:'holodeck.houses/v1',receipts:[],houses:[{
    id:COMPAII_HOUSE,owner:'dm:being:v1:2wG9cFk2YwACrjlcc6JFGux_lcGN_thQ5lq4WdDefKU',
    revision:1,parcel:'parcel-west-1',facade:{title:'House',color:'#4a746f',width:3.15,depth:1.5,height:2.65},
  }]});
  let grant=true;
  const guests=['human:visitor'];
  const runtime=await createHolodeck({stateDir,publicOrigin:origin,perillasArtifact:resource,
    interiorSpaces:[{id:ATELIER_FOYER,house:COMPAII_HOUSE,title:'Bridge',entry:true,level:0,guests,links:[]}],
    identityResolver:async()=>({id:guests[0],ref:guests[0],kind:'human',rights:['observe']}),
    collectionSourceRequest:async(url,options)=>{
      assert.equal(url.href,origin+'/works/'+resource+'/current/laboratorio.html');
      assert.equal(options.method,'HEAD');
      assert.deepEqual(options.headers,{Cookie:'__Host-home=visitor'});
      assert.equal(options.redirect,'error');
      return new Response(null,{status:grant?200:404,headers:{'Content-Type':'text/html; charset=utf-8'}});
    },
  });
  const listener=runtime.app.listen(0,'127.0.0.1');
  await once(listener,'listening');
  t.after(async()=>{
    runtime.close();
    listener.closeAllConnections();
    await new Promise(resolve=>listener.close(resolve));
    await rm(stateDir,{recursive:true,force:true});
  });
  const base='http://127.0.0.1:'+listener.address().port+'/';
  const entry=await fetch(base,{headers:{Accept:'application/json'}});
  const headers={Cookie:entry.headers.get('set-cookie').split(';')[0]+'; __Host-home=visitor; unrelated=private',
    Origin:origin,'Content-Type':'application/json'};
  const launch=()=>fetch(base+'api/space/perillas',{headers});
  const move=(from,to)=>fetch(base+'api/space',{headers,method:'POST',body:JSON.stringify({from,to,live:1})});
  assert.equal((await launch()).status,404);
  const entered=await move('outside',ATELIER_FOYER);
  assert.equal(entered.status,200);
  assert.ok((await entered.json()).exits.some(exit=>exit.to===PERILLAS_ROOM&&exit.title==='Perillas'));
  const reached=await move(ATELIER_FOYER,PERILLAS_ROOM);
  assert.equal(reached.status,200);
  const room=await reached.json();
  assert.equal(room.perillasStation,true);
  assert.match(room.scene.markup,/id="perillas-station"/);
  assert.deepEqual(room.exits.map(exit=>exit.to),[ATELIER_FOYER]);
  const allowed=await launch();
  assert.equal(allowed.status,200);
  assert.equal(allowed.headers.get('cache-control'),'private, no-store');
  assert.deepEqual(await allowed.json(),{href:'/view/'+resource+'?display=work'});
  grant=false;
  assert.equal((await launch()).status,404);
  assert.equal((await move(PERILLAS_ROOM,ATELIER_FOYER)).status,200);
  assert.equal((await launch()).status,404);
});
