import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {JSDOM} from 'jsdom';
import {installedRelease,releaseStatus} from '../src/release-status.mjs';

test('only the selected release advertises a current planned update',t=>{
  const state=mkdtempSync(join(tmpdir(),'holodeck-release-'));
  t.after(()=>rmSync(state,{recursive:true,force:true}));
  const running='a'.repeat(64),next='b'.repeat(64),now=100_000;
  const notice={from:running,to:next,expires:now+20_000,kind:'restart'};
  const save=value=>writeFileSync(join(state,'release-notice.json'),JSON.stringify(value));
  assert.equal(installedRelease(new URL('file:///active/release-'+running+'/')),running);
  assert.equal(installedRelease(new URL('file:///development/')),null);
  assert.deepEqual(releaseStatus(running,state,now),{version:'a'.repeat(12),update:null});
  save(notice);
  assert.deepEqual(releaseStatus(running,state,now).update,{kind:'restart'});
  assert.deepEqual(releaseStatus(next,state,now),{version:'b'.repeat(12),update:null});
  assert.equal(releaseStatus(running,state,notice.expires).update,null);
  save({...notice,to:running,kind:'live'});
  assert.deepEqual(releaseStatus(running,state,now).update,{kind:'live'});
  for(const kind of ['request','applying']){
    save({...notice,kind});
    assert.deepEqual(releaseStatus(running,state,now).update,{kind});
  }
  save({...notice,unexpected:'invalid'});
  assert.equal(releaseStatus(running,state,now).update,null);
});

const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const oldVersion='a'.repeat(12),newVersion='b'.repeat(12);
async function releasePage(t,{running=oldVersion,clientVersion=running,previous=null,attempt=null,accept=false}={}){
  let status={version:running,clientVersion,update:{kind:'applying'},dnd:false};
  let applications=0;
  const {window}=new JSDOM(html.replace('HOL0DECK_RELEASE_PLACEHOLDER',running).replace('HOL0DECK_CLIENT_PLACEHOLDER',clientVersion),{
    url:'https://world.test/holodeck/',pretendToBeVisual:true,runScripts:'dangerously',
    beforeParse(window){
      if(attempt)window.sessionStorage.setItem('holodeck:release-attempt',attempt);
      if(previous)window.sessionStorage.setItem('holodeck:entered-release',previous);
      window.fetch=async url=>({ok:true,json:async()=>url==='release-status'?status:{canControl:true}});
      window.addEventListener('holodeck:apply-release',event=>{
        applications++;
        if(accept)event.detail.commit();
      });
    },
  });
  t.after(()=>window.close());
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  await flush();
  window.dispatchEvent(new window.Event('holodeck:entered'));
  await flush();
  return {
    async select(next){status=next;window.dispatchEvent(new window.Event('pageshow'));await flush();},
    async notify(event){window.dispatchEvent(new window.Event(event));await flush();},
    message:()=>window.document.querySelector('#release-update').textContent,
    applications:()=>applications,
    version:()=>window.document.querySelector('#release-version').textContent,
  };
}

test('a planned reconnect does not say the page updated while Conversation owns the visit',async t=>{
  const page=await releasePage(t);
  await page.notify('holodeck:reconnecting');
  await page.select({version:newVersion,update:null,dnd:false});
  assert.equal(page.message(),'Reconectando con el mundo…');
  assert.equal(page.applications(),0);
  await page.notify('holodeck:reconnected');
  assert.match(page.message(),/Hay una actualización lista/);
  assert.equal(page.version(),oldVersion);
});

test('an eligible visit installs a planned release once after the world reconnects',async t=>{
  const page=await releasePage(t,{accept:true});
  await page.notify('holodeck:reconnecting');
  await page.select({version:newVersion,update:null,dnd:false});
  await page.notify('holodeck:reconnected');
  assert.equal(page.message(),'Abriendo la versión nueva de Holodeck…');
  await page.select({version:newVersion,update:null,dnd:false});
  assert.equal(page.applications(),1);
});

test('entry on the selected release confirms the update without requesting another reload',async t=>{
  const page=await releasePage(t,{running:newVersion,previous:oldVersion});
  await page.select({version:newVersion,update:null,dnd:false});
  await page.notify('holodeck:entered');
  assert.equal(page.message(),'Holodeck ya está actualizado.');
  assert.equal(page.applications(),0);
});

test('a server-only release keeps the existing page and updates the visible version',async t=>{
  const page=await releasePage(t,{accept:true});
  await page.notify('holodeck:reconnecting');
  await page.select({version:newVersion,clientVersion:oldVersion,update:null,dnd:false});
  assert.equal(page.version(),oldVersion);
  await page.notify('holodeck:reconnected');
  assert.equal(page.version(),newVersion);
  assert.equal(page.message(),'Holodeck ya está actualizado.');
  assert.equal(page.applications(),0);
});

test('a new client can install after a missed notice, but DND and a previous attempt are respected',async t=>{
  const page=await releasePage(t,{accept:true});
  await page.select({version:newVersion,clientVersion:newVersion,update:null,dnd:true});
  assert.equal(page.applications(),0);
  await page.select({version:newVersion,clientVersion:newVersion,update:null,dnd:false});
  assert.equal(page.applications(),1);
  const failed=await releasePage(t,{attempt:newVersion,accept:true});
  await failed.select({version:newVersion,clientVersion:newVersion,update:null,dnd:false});
  assert.match(failed.message(),/actualización quedó pendiente/);
  assert.equal(failed.applications(),0);
});
