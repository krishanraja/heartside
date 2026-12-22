// The weekly real buyer's report, without the live store: a locked store is not six broken buyers, and a FAIL line
// says where the buyer was. The two-dog sheet is walked in journey-flow.browser.test.mjs.
//   node --test tools/preview/real-buyer.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {failLine, isBlockedCall, isLocked} from './real-buyer-steps.cjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (args, url) => new Promise((resolve) => {
  const child = spawn(process.execPath, [path.join(here, 'real-buyer-run.cjs'), ...args], {env: {...process.env, HS_STORE_URL: url}});
  let out = '';
  child.stdout.on('data', (d) => { out += d; }); child.stderr.on('data', (d) => { out += d; });
  child.on('close', (code) => resolve({code, out}));
});

test('a locked store: no buyer starts, no FAIL line, and the run is not green', async () => {
  const asked = [];
  const server = http.createServer((req, res) => {
    asked.push(req.url);
    if (req.url === '/') { res.writeHead(302, {Location: '/password'}); return res.end(); }
    res.writeHead(200, {'Content-Type': 'text/html'}); res.end('<!doctype html><title>Opening soon</title>');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    const {code, out} = await run([], `http://127.0.0.1:${server.address().port}`);
    assert.equal(code, 2, out);
    assert.match(out, /^The store is locked:/m);
    assert.doesNotMatch(out, /^(FAIL|ok  ) real buyer/m);
    assert.deepEqual(asked, ['/', '/password'], 'one look at the home page and nothing more');
  } finally { server.close(); }
  // exit 1 is the only one that opens or updates the issue; any other but 0 turns the run red
  const yml = fs.readFileSync(path.join(here, '../../.github/workflows/real-buyer.yml'), 'utf8');
  assert.match(yml, /name: Tell Krish\n\s+if: steps\.run\.outputs\.code == '1'/);
  assert.match(yml, /if \[ "\$CODE" != "0" \] && \[ "\$CODE" != "1" \]; then/);
});

test('only the password page is a locked store', () => {
  assert.ok(isLocked('https://shop.test/password') && isLocked('https://shop.test/password?x=1'));
  for (const u of ['https://shop.test/', 'https://shop.test/pages/password', 'https://shop.test/?next=/password', '', 'about:blank']) assert.ok(!isLocked(u), u);
});

test('a FAIL line says where the buyer was and what went wrong last', () => {
  const R = {outcome: 'unfinished', paints: [{}, {}], totalSeconds: 211, at: '/products/your-dogs-portrait',
    events: [{kind: 'broken', msg: 'first'}, {kind: 'stuck', msg: 'stayed on portrait after Add'}, {kind: 'cart', msg: 'later, not a fault'}],
    errors: [{msg: 'the page broke'}, {msg: 'Failed to fetch', blocked: true}, {msg: 'harness: page.screenshot: closed'}]};
  assert.equal(failLine('p', R), 'FAIL real buyer p: unfinished; 2 paintings, 211 s, 2 page errors; at: /products/your-dogs-portrait; stuck: stayed on portrait after Add; last: the page broke');
  // the workflow's issue key drops the counts and the seconds, so the same failure next week is the same line
  const yml = fs.readFileSync(path.join(here, '../../.github/workflows/real-buyer.yml'), 'utf8');
  const cut = new RegExp(/sed -E 's\/(.+?)\/\/' findings/.exec(yml)[1]);
  assert.equal(failLine('p', R).replace(cut, ''), failLine('p', {...R, paints: [{}], totalSeconds: 98.5, errors: R.errors.slice(0, 2)}).replace(cut, ''));
  assert.equal(failLine('p', {}), 'FAIL real buyer p: unfinished; 0 paintings, 0 s');
});

test('an error from a call this script turned away is never the store\'s', () => {
  assert.ok(isBlockedCall('Failed to fetch', 5100, [5000]));
  assert.ok(!isBlockedCall('Failed to fetch', 9000, [5000]), 'long after the call: the page\'s own');
  assert.ok(!isBlockedCall('Failed to fetch', 4000, [5000]), 'before the call');
  assert.ok(!isBlockedCall('x is not a function', 5100, [5000]));
});
