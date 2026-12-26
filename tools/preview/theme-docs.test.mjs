// Shopify's files for Theme Check are read whole before they are used (theme-docs.mjs, 26 Dec 2026: one broken reply
// failed every section on a pull request that only touched documents). Offline: the replies are made up here, from the
// copy Theme Check ships with.
//   node --test tools/preview/theme-docs.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {fetchThemeDocs, SOURCE} from './theme-docs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const shipped = path.join(path.dirname(createRequire(import.meta.url).resolve('@shopify/theme-check-docs-updater/package.json')), 'data');
const good = (url) => ({status: 200, text: fs.readFileSync(path.join(shipped, path.basename(url)), 'utf8')});
const SECTION = 'schemas/theme/section.json';

async function run(reply) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hs-docs-')), asked = {}, waited = [], said = [];
  const get = async (url) => { const f = url.slice(SOURCE.length + 1); asked[f] = (asked[f] || 0) + 1; return (f === SECTION && reply(asked[f], url)) || good(url); };
  const fromShipped = await fetchThemeDocs(dir, {get, wait: async (ms) => { waited.push(ms); }, say: (t) => said.push(t)});
  const files = fs.readdirSync(dir, {recursive: true}).filter((f) => f.endsWith('.json'));
  for (const f of files) assert.doesNotThrow(() => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), `${f} is not whole`);
  const section = fs.readFileSync(path.join(dir, SECTION), 'utf8');
  fs.rmSync(dir, {recursive: true, force: true});
  return {asked, waited, said, fromShipped, files, section};
}

test('whole replies are asked for once, and every file Theme Check wants is there', async () => {
  const r = await run(() => null);
  assert.ok(Object.values(r.asked).every((n) => n === 1)); assert.deepEqual(r.waited, []); assert.deepEqual(r.said, []); assert.deepEqual(r.fromShipped, []);
  for (const f of ['data/filters.json', 'data/objects.json', 'data/tags.json', 'data/latest.json', 'data/shopify_system_translations.json', 'schemas/manifest_theme.json', 'schemas/manifest_theme_app_extension.json', SECTION]) assert.ok(r.files.includes(path.normalize(f)), f);
});

for (const [what, broken] of [
  ['cut short', () => ({status: 200, text: '{'})],
  ['refused with a page of text', () => ({status: 429, text: '429: Too Many Requests'})],
  ['refused, though the reply is JSON', () => ({status: 503, text: '{}'})],
  ['a dropped connection', () => { throw new Error('socket hang up'); }],
]) test(`${what}: it asks again, and uses the whole file`, async () => {
  const r = await run((n) => (n === 1 ? broken() : null));
  assert.equal(r.asked[SECTION], 2); assert.deepEqual(r.fromShipped, []); assert.equal(r.waited.length, 1);
  assert.match(r.said.join('\n'), /section\.json: try 1 of 3 failed/); assert.match(r.said.join('\n'), /whole on try 2/);
});

test('never whole: three tries, then the copy Theme Check ships with, and the log says what came back', async () => {
  const r = await run(() => ({status: 200, text: '{'}));
  assert.equal(r.asked[SECTION], 3); assert.deepEqual(r.fromShipped, [SECTION]);
  assert.equal(r.section, good(SECTION).text);
  assert.match(r.said.join('\n'), /1 characters, starting "\{"/); assert.match(r.said.join('\n'), /using the copy Theme Check ships with/);
});

// the whole check, with the exact fault of 26 December: the first section.json comes back as one character
test('Theme Check itself gets through a broken reply', () => {
  const stub = `import fs from 'node:fs';import path from 'node:path';let n=0;globalThis.setTimeout=((s)=>(f,ms,...a)=>s(f,Math.min(ms||0,20),...a))(globalThis.setTimeout);
globalThis.fetch=async(u)=>{const f=path.basename(String(u));const t=f==='section.json'&&n++===0?'{':fs.readFileSync(path.join(${JSON.stringify(shipped)},f),'utf8');return{status:200,text:async()=>t}};`;
  const cache = fs.mkdtempSync(path.join(os.tmpdir(), 'hs-cache-'));
  const r = spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(stub), path.join(here, 'theme-check.mjs'), '--baseline'], {encoding: 'utf8', env: {...process.env, XDG_CACHE_HOME: cache}});
  fs.rmSync(cache, {recursive: true, force: true});
  assert.match(r.stdout, /section\.json: try 1 of 3 failed, the reply was not whole JSON/); assert.doesNotMatch(r.stdout, /Unable to parse content/);
  assert.match(r.stdout, /ok   0 introduced/); assert.equal(r.status, 0, r.stdout.slice(-600) + r.stderr.slice(-600));
});
