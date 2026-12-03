import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {test} from 'node:test';
import {hostedHouseHome} from '../src/hosted-house-home.mjs';

test('one registered house forwards only the authenticated browser session to its private Home', async t => {
  const origin = 'https://home.example.test';
  const owner = 'dm:being:v1:' + 'A'.repeat(43);
  const homeRef = 'home:' + 'a'.repeat(32);
  const calls = [];
  const receiver = createServer((req, res) => {
    calls.push([req.method, req.url, req.headers.cookie, req.headers.origin]);
    res.writeHead(200, {'Content-Type': 'application/json'}).end('{}');
  }).listen(0, '127.0.0.1');
  t.after(() => {receiver.closeAllConnections(); return new Promise(resolve => receiver.close(resolve));});
  await once(receiver, 'listening');
  const selection = {owner, homeRef, resource: 'pair-home', surface: 'house-publications',
    base: 'http://127.0.0.1:' + receiver.address().port + '/'};
  const resolver = hostedHouseHome(selection, origin);
  const actor = {kind: 'human', id: 'human:fixture', ref: 'human:fixture'};
  const cookie = 'other=ignored; __Host-home=verified';
  assert.equal(resolver.supportsOwner(owner), true);
  assert.equal(resolver.supportsOwner('another-owner'), false);
  assert.equal(resolver({owner: 'another-owner', actor, cookie}), null);
  assert.equal(resolver({owner, actor, cookie: 'other=ignored'}), null);
  assert.equal(resolver({owner, actor, cookie: cookie + '; __Host-home=another'}), null);
  assert.equal(resolver({owner, actor: {...actor, id: 'other'}, cookie}), null);
  assert.throws(() => hostedHouseHome({...selection, base: 'https://arbitrary.example/'}, origin));
  // The house mounts Home's Holodeck surface, never the web one.
  assert.throws(() => hostedHouseHome({...selection, surface: 'publications'}, origin));
  const home = resolver({owner, actor, cookie});
  assert.equal(home.homeRef, homeRef);
  assert.throws(() => home.request('//outside.example/', {}));
  assert.throws(() => home.request('surfaces/publications?ref=pair-home', {}));
  assert.throws(() => home.request('resources/another', {}));
  assert.equal((await home.request('resources/pair-home', {})).status, 200);
  assert.equal((await home.request('daimon-app.json', {})).status, 200);
  await home.request('actions/home.publish', {method: 'POST', body: {target: home.resource}});
  assert.deepEqual(calls, [
    ['GET', '/resources/pair-home', '__Host-home=verified', undefined],
    ['GET', '/daimon-app.json', '__Host-home=verified', undefined],
    ['POST', '/actions/home.publish', '__Host-home=verified', origin],
  ]);
});
