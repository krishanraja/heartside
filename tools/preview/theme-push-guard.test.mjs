// The workflows that guard the store, read as text (there is no YAML parser in tools/preview).
// The guarded theme push checks the product addresses before it writes anything and reads the
// store back after, and keeps the theme id and the store's address out of this public
// repository's logs, summary and artifact names (NOW.md never_publish). The hourly storefront
// guard runs the same check, opens one issue at most, and never spams. The offline workflow runs
// the rendered pages and the gift chat with their layout checks.
//
//   node --test tools/preview/theme-push-guard.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const read = (f) => fs.readFileSync(new URL(`../../.github/workflows/${f}`, import.meta.url), 'utf8');
// one step's text: from its "- name:" line to the next step at the same indent
function step(yml, name) {
  const lines = yml.split('\n');
  const i = lines.findIndex((l) => l.trim() === `- name: ${name}`);
  if (i < 0) return null;
  const indent = lines[i].indexOf('-');
  let j = i + 1;
  while (j < lines.length && !(lines[j].indexOf('- ') === indent && /^\s*- /.test(lines[j]))) j++;
  return {at: i, text: lines.slice(i, j).join('\n')};
}

test('theme push: the product addresses are checked after the live-theme refusal and before the backup and push', () => {
  const yml = read('shopify-theme-push.yml');
  const refuse = step(yml, 'Refuse the live theme'), check = step(yml, 'Check the product addresses before pushing'), backup = step(yml, "Back up the theme's templates and section groups"), push = step(yml, 'Push Heartside files into the copy');
  assert.ok(refuse && check && backup && push, 'all four steps exist');
  assert.ok(refuse.at < check.at && check.at < backup.at && backup.at < push.at, 'in that order');
  assert.match(check.text, /node tools\/preview\/handle-check\.mjs/);
  assert.doesNotMatch(check.text, /--theme/, 'before the push it reads the store as shoppers see it');
  // exit 1 stops with an error before anything is written; exit 2 only warns
  assert.match(check.text, /"\$code" = "2"[\s\S]*::warning::/);
  assert.match(check.text, /"\$code" != "0"[\s\S]*::error::A product address is broken \(see above\)\. Nothing was pushed\.[\s\S]*exit 1/);
  assert.match(check.text, /set \+e[\s\S]*code=\$\?/, 'the exit code is read, not left to stop the shell');
});

test('theme push: the store is read back after the push, with the pushed theme', () => {
  const yml = read('shopify-theme-push.yml');
  const push = step(yml, 'Push Heartside files into the copy'), back = step(yml, 'Read the store back'), summary = step(yml, 'Summary');
  assert.ok(back, 'the readback step exists');
  assert.ok(push.at < back.at && back.at < summary.at);
  assert.match(back.text, /node tools\/preview\/handle-check\.mjs --theme "\$THEME_ID"/);
  assert.match(back.text, /if: \$\{\{ success\(\) && !inputs\.pull_only \}\}/);
  assert.match(back.text, /::error::/); assert.match(back.text, /::warning::/);
});

// The steps' own scripts, run in bash as GitHub runs them (-e, pipefail), against a stand-in store and a stand-in
// Shopify CLI. The store is behind its password page, as it is while the site is paused.
const repo = fileURLToPath(new URL('../../', import.meta.url));
const script = (name) => {
  const lines = step(read('shopify-theme-push.yml'), name).text.split('\n');
  const i = lines.findIndex((l) => /^\s+run: \|$/.test(l)), pad = lines[i].indexOf('run:') + 2;
  const body = [];
  for (const l of lines.slice(i + 1)) { if (l.trim() && l.search(/\S/) < pad) break; body.push(l.slice(pad)); }
  return body.join('\n');
};
async function steps({role, allowLive = false, answer = {status: 302, headers: {location: '/password'}}}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'theme-push-'));
  const server = http.createServer((req, res) => { res.writeHead(answer.status, answer.headers || {}); res.end(''); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const bin = (name, body) => fs.writeFileSync(path.join(dir, name), '#!/bin/bash\n' + body + '\n', {mode: 0o755});
  bin('shopify', `[ "$1 $2" = "theme list" ] && echo '${JSON.stringify([{id: 42, role, name: 'Heartside copy'}])}'`);
  bin('sleep', 'exit 0');
  // the real check, pointed at the stand-in store
  bin('node', `case "$1" in *handle-check.mjs) exec "${process.execPath}" "$@" --base "http://127.0.0.1:${server.address().port}" ;; esac\nexec "${process.execPath}" "$@"`);
  fs.mkdirSync(path.join(dir, 'tools/preview'), {recursive: true});
  for (const f of ['handle-check.mjs', 'catalog.mjs']) fs.copyFileSync(path.join(repo, 'tools/preview', f), path.join(dir, 'tools/preview', f));
  const env = {PATH: dir + ':' + process.env.PATH, THEME_ID: '42', THEME_NAME: 'Heartside copy', GITHUB_ENV: path.join(dir, 'env')};
  fs.writeFileSync(env.GITHUB_ENV, '');
  const run = (name) => new Promise((resolve) => {
    const text = script(name).replace(/\$\{\{ inputs\.allow_live_theme \}\}/g, String(allowLive));
    assert.doesNotMatch(text, /\$\{\{/, 'nothing left for GitHub to fill in');
    // what an earlier step wrote to GITHUB_ENV is in the next step's environment, as on GitHub
    const carried = Object.fromEntries(fs.readFileSync(env.GITHUB_ENV, 'utf8').split('\n').filter(Boolean).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
    const p = spawn('bash', ['-eo', 'pipefail', '-c', text], {cwd: dir, env: {...env, ...carried}});
    let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('close', (code) => resolve({code, out}));
  });
  try {
    const refuse = await run('Refuse the live theme');
    if (refuse.code) return {refuse};
    return {refuse, before: await run('Check the product addresses before pushing'), after: await run('Read the store back')};
  } finally { server.close(); fs.rmSync(dir, {recursive: true, force: true}); }
}

for (const [name, answer] of [['a hop to /password', undefined], ['a 401', {status: 401}]]) {
  test(`theme push, the store behind its password page (${name}): an unpublished theme goes on with a printed warning, before and after`, async () => {
    const r = await steps({role: 'unpublished', answer});
    assert.equal(r.refuse.code, 0, r.refuse.out);
    for (const s of [r.before, r.after]) {
      assert.equal(s.code, 0, s.out);
      assert.match(s.out, /::warning::The store is behind its password page/);
      assert.doesNotMatch(s.out, /::error::/);
    }
  });
  test(`theme push, the store behind its password page (${name}): the live theme still stops, before and after, with allow_live_theme ticked`, async () => {
    const r = await steps({role: 'live', allowLive: true, answer});
    assert.equal(r.refuse.code, 0, r.refuse.out);
    for (const s of [r.before, r.after]) {
      assert.equal(s.code, 1, s.out);
      assert.match(s.out, /::error::/);
      assert.doesNotMatch(s.out, /::warning::The store is behind/);
    }
  });
}

test('theme push: a live theme without allow_live_theme is refused before anything reads the store, and an address broken for another reason stops an unpublished push too', async () => {
  for (const role of ['live', 'main']) {
    const r = await steps({role});
    assert.equal(r.refuse.code, 1, r.refuse.out);
    assert.match(r.refuse.out, /::error::The target is the LIVE theme/);
    assert.equal(r.before, undefined);
  }
  for (const answer of [{status: 404}, {status: 301, headers: {location: '/pages/password'}}]) {
    const r = await steps({role: 'unpublished', answer});
    assert.equal(r.before.code, 1, r.before.out);
    assert.match(r.before.out, /::error::A product address is broken/);
    assert.equal(r.after.code, 1, r.after.out);
  }
});

// 26 Dec review: a role nobody planned for was stopped only while the store was locked. It stops at the first step now,
// with the store open or locked, ticked or not, and a live theme spelled another way is never taken for a copy.
test('theme push: a theme whose role is unknown, empty, missing or spelled another way is refused before the store is read, open or locked', async () => {
  const open = {status: 200};
  for (const role of ['archived', 'demo', '', undefined, 'LIVE', 'Live', 'MAIN', 'Unpublished', 'unpublished live']) for (const answer of [open, undefined]) for (const allowLive of [false, true]) {
    const r = await steps({role, answer, allowLive});
    const what = `${JSON.stringify(role)}, store ${answer ? 'open' : 'locked'}, allow_live_theme ${allowLive}`;
    assert.equal(r.refuse.code, 1, what + ': ' + r.refuse.out);
    assert.match(r.refuse.out, /::error::Unknown theme role\. Nothing was pushed\./, what);
    assert.equal(r.before, undefined, what);
  }
  // the roles it was written for still pass this step
  for (const [role, allowLive] of [['unpublished', false], ['development', false], ['live', true], ['main', true]]) assert.equal((await steps({role, allowLive})).refuse.code, 0, role);
});

test('theme push: no theme id or store address in its echo lines, summary or artifact name', () => {
  const yml = read('shopify-theme-push.yml');
  const echoes = yml.split('\n').filter((l) => /\becho\b/.test(l) && !/::add-mask::/.test(l));
  for (const l of echoes) {
    assert.doesNotMatch(l, /\$THEME_ID|inputs\.theme_id/, l.trim());
    assert.doesNotMatch(l, /myshopify\.com|SHOPIFY_FLAG_STORE/, l.trim());
  }
  assert.doesNotMatch(yml, /preview_theme_id=\$THEME_ID/);
  assert.doesNotMatch(yml, /echo "Target theme: \$THEME_ID/);
  assert.doesNotMatch(yml, /theme-backup-\$\{\{ inputs\.theme_id/);
  assert.match(yml, /name: theme-backup-run-\$\{\{ github\.run_number \}\}/);
  const summary = step(yml, 'Summary').text;
  assert.match(summary, /Open the copy from Shopify admin > Themes/);
  assert.doesNotMatch(summary, /https?:\/\/|\$THEME_ID/);
  // the CLI's own report prints a preview address: both values are masked from the first step on
  const inputs = step(yml, 'Check inputs');
  assert.match(inputs.text, /::add-mask::\$THEME_ID/);
  assert.match(inputs.text, /::add-mask::\$SHOPIFY_FLAG_STORE/);
});

test('storefront guard: hourly at a jittered minute, read-only contents, one issue at most', () => {
  const yml = read('storefront-guard.yml');
  assert.match(yml, /schedule:\n\s+- cron: "17 \* \* \* \*"/);
  assert.match(yml, /workflow_dispatch:/);
  assert.match(yml, /permissions:\n\s+contents: read\n\s+issues: write/);
  assert.match(yml, /node-version: "20"/);
  assert.match(yml, /node tools\/preview\/handle-check\.mjs/);
  assert.doesNotMatch(yml.split('\n  acceptance:\n')[0], /npm (ci|install)/, 'the hourly check needs no install');
  assert.match(yml, /if: github.event_name == 'workflow_dispatch' && inputs.acceptance/);
  assert.match(yml, /acceptance:[\s\S]*permissions:\n\s+contents: read/);
  assert.match(yml, /Require all three gates/);
  // one secret only, on Krish's choice (6 Nov): the id of a test buyer's finished design that the cart path asks
  // about, given to that one step and nothing else
  assert.deepEqual([...yml.matchAll(/secrets\.([A-Za-z_]+)/g)].map(m => m[1]), ['HS_CANARY_DESIGN_ID'], 'no secret but the cart path\'s test design');
  assert.match(step(yml, 'Read the product addresses and the cart path').text, /HS_CANARY_DESIGN_ID: \$\{\{ secrets\.HS_CANARY_DESIGN_ID \}\}/);
  assert.match(yml, /node tools\/preview\/cart-path-check\.mjs/);
  const tell = step(yml, 'Tell Krish').text;
  assert.match(tell, /if: steps\.check\.outputs\.code == '1'/, 'an issue only when something is broken');
  assert.ok(tell.indexOf('gh issue list') > -1 && tell.indexOf('gh issue list') < tell.indexOf('gh issue create'), 'looks for the open issue first');
  assert.match(tell, /--label storefront-guard --state open/);
  assert.match(tell, /gh issue comment/);
  assert.match(tell, /Findings key: \$key/, 'the same findings are never posted twice');
  assert.match(tell, /grep '\^FAIL' check\.txt/, 'paths only, from the check output');
  // inconclusive writes the summary only
  assert.doesNotMatch(yml, /code == '2'[\s\S]*gh issue/);
  const fail = step(yml, 'Fail the run when the check itself failed').text;
  assert.match(fail, /code != '1'/, 'a broken store is the issue, not an hourly red run');
});

test('offline tests: the rendered pages and the gift chat run, and the chat fails the job on a FAIL', () => {
  const yml = read('offline-tests.yml');
  assert.match(yml, /run: node tools\/preview\/render\.mjs && node tools\/preview\/chat\.mjs/);
  const chat = fs.readFileSync(new URL('chat.mjs', import.meta.url), 'utf8');
  assert.match(chat, /process\.exit\(failures \? 1 : 0\)/);
});
