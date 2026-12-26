// What the hourly cart check says when the store is locked, unreachable, broken or well. No network: fetch is a stand-in.
import test from 'node:test';
import assert from 'node:assert/strict';
import {main} from './cart-path-check.mjs';

const product = {variants: [{available: true, id: 1}]};
const pending = [202, {state: 'pending', code: 'preview_unavailable'}];
const ready = [200, {state: 'ready', imageUrl: 'https://cdn.shopify.com/test.jpg'}];

async function run(t, responses) {
  const before = process.env.HS_CANARY_DESIGN_ID;
  process.env.HS_CANARY_DESIGN_ID = '12345678-1234-1234-1234-123456789abc';
  t.after(() => { if (before === undefined) delete process.env.HS_CANARY_DESIGN_ID; else process.env.HS_CANARY_DESIGN_ID = before; });
  const log = t.mock.method(console, 'log', () => {});
  t.mock.method(globalThis, 'fetch', async () => {
    assert.ok(responses.length, 'no request beyond the expected ones');
    const next = responses.shift();
    if (next instanceof Error) throw next;
    const [status, body, path = '/'] = next;
    return {status, url: 'https://example.org' + path, headers: new Headers(), text: async () => JSON.stringify(body)};
  });
  const code = await main();
  assert.equal(responses.length, 0);
  return {code, said: log.mock.calls.map(c => c.arguments[0]).join('\n')};
}

for (const answer of [[401, {}], [200, '', '/password']]) {
  test('a locked store (' + answer[0] + ') is called locked, not out of stock, and nothing else is asked', async t => {
    const {code, said} = await run(t, [answer]);
    assert.equal(code, 1);
    assert.match(said, /behind its password/);
    assert.doesNotMatch(said, /sellable variant/);
  });
}
test('no answer from the store is unknown, not broken', async t => {
  assert.equal((await run(t, [new TypeError('fetch failed')])).code, 2);
});
test('a broken picture service is broken', async t => {
  assert.equal((await run(t, [[200, product], [500, {}], ready])).code, 1);
});
test('both answers right is all clear', async t => {
  assert.equal((await run(t, [[200, product], pending, ready])).code, 0);
});
