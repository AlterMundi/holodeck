import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {test} from 'node:test';
import {PROJECTION_HEADER, hostedHouseHome} from '../src/hosted-house-home.mjs';

test('one registered house forwards only the authenticated browser session to its private Home', async t => {
  const origin = 'https://home.example.test';
  const owner = 'dm:being:v1:' + 'A'.repeat(43);
  const homeRef = 'home:' + 'a'.repeat(32);
  const calls = [];
  const receiver = createServer((req, res) => {
    calls.push([req.method, req.url, req.headers.cookie, req.headers.origin, req.headers[PROJECTION_HEADER.toLowerCase()]]);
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
  // Every request names this Holodeck's origin; a Home on another origin
  // accepts it only if it selected that origin.
  assert.deepEqual(calls, [
    ['GET', '/resources/pair-home', '__Host-home=verified', undefined, origin],
    ['GET', '/daimon-app.json', '__Host-home=verified', undefined, origin],
    ['POST', '/actions/home.publish', '__Host-home=verified', origin, origin],
  ]);
});

test('each house resolves its own owner\'s registered Home', async t => {
  const origin = 'https://home.example.test';
  const owners = ['A', 'B'].map(letter => 'dm:being:v1:' + letter.repeat(43));
  const calls = [];
  const receivers = await Promise.all(owners.map(async (owner, index) => {
    const receiver = createServer((req, res) => {
      calls.push([index, req.url]);
      res.writeHead(200, {'Content-Type': 'application/json'}).end('{}');
    }).listen(0, '127.0.0.1');
    t.after(() => {receiver.closeAllConnections(); return new Promise(resolve => receiver.close(resolve));});
    await once(receiver, 'listening');
    return {owner, homeRef: 'home:' + String(index).repeat(32), resource: 'pair-' + index,
      surface: 'house-publications', base: 'http://127.0.0.1:' + receiver.address().port + '/'};
  }));
  const resolver = hostedHouseHome(receivers, origin);
  const actor = {kind: 'human', id: 'human:fixture', ref: 'human:fixture'};
  const cookie = '__Host-home=verified';
  assert.equal(resolver.supportsOwner(owners[0]), true);
  assert.equal(resolver.supportsOwner(owners[1]), true);
  assert.equal(resolver.supportsOwner('dm:being:v1:' + 'C'.repeat(43)), false);
  assert.equal(resolver({owner: 'dm:being:v1:' + 'C'.repeat(43), actor, cookie}), null);
  const first = resolver({owner: owners[0], actor, cookie});
  const second = resolver({owner: owners[1], actor, cookie});
  assert.deepEqual([first.homeRef, second.homeRef], [receivers[0].homeRef, receivers[1].homeRef]);
  // A house's mount reaches only its owner's Home and resource.
  assert.throws(() => first.request('resources/pair-1', {}));
  await first.request('resources/pair-0', {});
  await second.request('resources/pair-1', {});
  assert.deepEqual(calls, [[0, '/resources/pair-0'], [1, '/resources/pair-1']]);
  // A single selection still works; one owner never selects two Homes.
  assert.equal(hostedHouseHome(receivers[0], origin).supportsOwner(owners[1]), false);
  assert.throws(() => hostedHouseHome([receivers[0], {...receivers[1], owner: owners[0]}], origin), /one Home DAC installation per owner/);
  assert.throws(() => hostedHouseHome([], origin));
  assert.throws(() => hostedHouseHome([{...receivers[0], extra: true}], origin));
  assert.throws(() => hostedHouseHome(receivers, 'http://home.example.test'));
});
