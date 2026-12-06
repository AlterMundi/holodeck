import assert from 'node:assert/strict';
import test from 'node:test';
import {readTeleportCatalog} from '../src/teleport-catalog.mjs';

const url = 'https://holodeck.test/api/space/destinations';

test('headers delivered just before the transport deadline start a fresh body budget', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let sendHeaders;
  let stream;
  let requestSignal;
  const response = new Response(new ReadableStream({
    start(controller) { stream = controller; },
  }));
  const catalog = readTeleportCatalog(url, (requested, options) => {
    assert.equal(requested, url);
    assert.equal(options.credentials, 'same-origin');
    requestSignal = options.signal;
    return new Promise(resolve => { sendHeaders = resolve; });
  });
  t.mock.timers.tick(5990);
  sendHeaders(response);
  await Promise.resolve();
  t.mock.timers.tick(100);
  assert.equal(requestSignal.aborted, false);
  // Split a multibyte label across chunks as it can be split on the network.
  const encoded = new TextEncoder().encode('{"space":"outside","destinations":["Cañada"]}');
  const accent = encoded.indexOf(0xc3);
  stream.enqueue(encoded.subarray(0, accent + 1));
  stream.enqueue(encoded.subarray(accent + 1));
  stream.close();
  assert.deepEqual(await catalog, {space:'outside',destinations:['Cañada']});
});

test('the catalog aborts stalled transports and also aborts stalled bodies', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const transport = readTeleportCatalog(url, (_url, {signal}) => new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  }));
  t.mock.timers.tick(6000);
  await assert.rejects(transport, {name:'TimeoutError'});

  const body = readTeleportCatalog(url, async (_url, {signal}) => new Response(new ReadableStream({
    start(controller) { signal.addEventListener('abort', () => controller.error(signal.reason)); },
  })));
  await Promise.resolve();
  t.mock.timers.tick(2000);
  await assert.rejects(body, {name:'TimeoutError'});
});

test('an oversized stream is aborted and an access denial keeps its HTTP status', async () => {
  let requestSignal;
  const oversized = readTeleportCatalog(url, async (_url, {signal}) => {
    requestSignal = signal;
    return new Response(new ReadableStream({
      start(controller) { controller.enqueue(new Uint8Array(1024 * 1024 + 1)); },
    }));
  });
  await assert.rejects(oversized, /size limit/);
  assert.equal(requestSignal.aborted, true);
  await assert.rejects(readTeleportCatalog(url, async () => new Response(null, {status:403})), {status:403});
});

test('a timer delayed by a long task gives already-received headers one bounded chance', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  let deliver;
  let requestSignal;
  const catalog = readTeleportCatalog(url, (_url, {signal}) => {
    requestSignal = signal;
    return new Promise(resolve => { deliver = resolve; });
  });
  now = 13000;
  t.mock.timers.tick(6000);
  assert.equal(requestSignal.aborted, false);
  deliver(new Response('{"space":"outside","destinations":[]}'));
  assert.deepEqual(await catalog, {space:'outside',destinations:[]});
  t.mock.timers.tick(121);
  assert.equal(requestSignal.aborted, false);

  const stalled = readTeleportCatalog(url, (_url, {signal}) => new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  }));
  now += 13000;
  t.mock.timers.tick(6000);
  t.mock.timers.tick(120);
  await assert.rejects(stalled, {name:'TimeoutError'});
});
