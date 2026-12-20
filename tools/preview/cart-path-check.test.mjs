import test from 'node:test';
import assert from 'node:assert/strict';
import {main} from './cart-path-check.mjs';

const product = {variants: [{available: true, id: 1}]};
const pending = [202, {state: 'pending', code: 'preview_unavailable'}];
const ready = [200, {state: 'ready', imageUrl: 'https://cdn.shopify.com/test.jpg'}];

async function run(t, responses, fixture = true) {
  const canary = process.env.HS_CANARY_DESIGN_ID;
  process.env.HS_CANARY_DESIGN_ID = fixture ? '12345678-1234-1234-1234-123456789abc' : '';
  t.after(() => {
    if (canary === undefined) delete process.env.HS_CANARY_DESIGN_ID;
    else process.env.HS_CANARY_DESIGN_ID = canary;
  });
  const logs = t.mock.method(console, 'log', () => {});
  t.mock.method(globalThis, 'fetch', async () => {
    assert.ok(responses.length, 'unexpected request');
    const response = responses.shift();
    if (response instanceof Error) throw response;
    const [status, body, path = '/'] = response;
    return {status, url: 'https://example.org' + path, headers: new Headers(), text: async () => JSON.stringify(body)};
  });
  const code = await main();
  assert.equal(responses.length, 0);
  return {code, output: logs.mock.calls.map(c => c.arguments[0]).join('\n')};
}

for (const response of [[401, {}], [200, '', '/password']]) {
  test('locked shop ' + response[0] + ' stops before any design lookup', async t => {
    const result = await run(t, [response]);
    assert.equal(result.code, 1);
    assert.match(result.output, /access denied/);
    assert.doesNotMatch(result.output, /sellable variant/);
  });
}
test('no canary cannot produce all clear', async t => {
  assert.equal((await run(t, [[200, product], pending], false)).code, 2);
});
test('broken proxy takes priority over unavailable canary', async t => {
  assert.equal((await run(t, [[200, product], [500, {}]], false)).code, 1);
});
test('connection failure is inconclusive', async t => {
  assert.equal((await run(t, [new TypeError('fetch failed')])).code, 2);
});
test('both proxy checks can pass', async t => {
  assert.equal((await run(t, [[200, product], pending, ready])).code, 0);
});
