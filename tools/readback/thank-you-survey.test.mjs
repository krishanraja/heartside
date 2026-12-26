// The thank-you survey from the tap to the growth engine's counts, on made-up answers. No network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANSWERS, addressFrom, send } from '../../shopify/apps/thank-you-survey/extensions/thank-you-survey/src/survey.js';
import { buildSurveyWorkflow } from '../../n8n/build-survey-workflow.mjs';
import { survey } from './counts.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const workflow = JSON.parse(read('n8n/survey.workflow.json'));
const node = (name) => workflow.nodes.find((n) => n.name === name);
const ADDRESS = 'https://counter.example/answers';

// Runs the Code nodes' own text, with n8n's $input and $() stood in, over a table held in memory.
function counter(now) {
  const table = [];
  class Clock extends Date { constructor(...a) { super(...(a.length ? a : [now()])); } }
  const run = (name, input, earlier = {}) => new Function('$input', '$', 'Date', node(name).parameters.jsCode)(
    { first: () => input[0], all: () => input }, (step) => ({ first: () => ({ json: earlier[step] }) }), Clock)[0].json;
  return { table, receive(request) {
    const accepted = run('Accept', [{ json: request }]);
    if (accepted.httpStatus) return accepted.httpStatus;
    const same = (r) => r.week_start === accepted.week_start && r.answer === accepted.answer;
    const found = table.filter(same).map((json) => ({ json }));
    const row = run('Add one', found.length ? found : [{ json: {} }], { Accept: accepted });
    const at = table.findIndex(same);
    if (at < 0) table.push(row); else table[at] = row;
    return 204;
  } };
}

test('answers tapped on the thank-you page reach the readback as counts', async () => {
  let now = Date.parse('2030-01-08T12:00:00Z');
  const box = counter(() => now);
  const sent = [];
  const fetch = async (url, options) => { sent.push({ url, ...options }); return { ok: box.receive({ headers: { 'x-forwarded-for': '192.0.2.1' }, jwtPayload: { dest: 'shop' }, body: JSON.parse(options.body) }) === 204 }; };
  for (const answer of ['friend', 'friend', 'instagram']) assert.equal(await send(answer, { address: ADDRESS, token: async () => 'made-up', fetch }), true);
  now = Date.parse('2030-01-14T00:30:00Z');
  assert.equal(await send('other', { address: ADDRESS, token: async () => 'made-up', fetch }), true);
  assert.deepEqual(sent.map((s) => s.body), ['{"answer":"friend"}', '{"answer":"friend"}', '{"answer":"instagram"}', '{"answer":"other"}']);
  assert.deepEqual(box.table, [{ week_start: '2030-01-07', answer: 'friend', count: 2 }, { week_start: '2030-01-07', answer: 'instagram', count: 1 }, { week_start: '2030-01-14', answer: 'other', count: 1 }]);
  const counts = survey({ weeks: box.table }, { start: '2030-01-07', end: '2030-01-21' }, null);
  assert.equal(counts.state, 'read');
  assert.deepEqual(counts.counts, { instagram: 1, tiktok: 0, facebook: 0, friend: 2, search: 0, other: 1, answers: 4 });
});

test('the week turns at midnight in London, summer time included', () => {
  let now = Date.parse('2030-07-07T22:59:00Z');
  const box = counter(() => now);
  box.receive({ body: { answer: 'search' } });
  now = Date.parse('2030-07-07T23:01:00Z');
  box.receive({ body: { answer: 'search' } });
  assert.deepEqual(box.table.map((r) => r.week_start), ['2030-07-01', '2030-07-08']);
});

test('anything but one listed answer is refused, and nothing is kept', () => {
  const box = counter(() => Date.parse('2030-01-08T12:00:00Z'));
  for (const body of [undefined, null, 'friend', ['friend'], {}, { answer: 'Friend' }, { answer: 'constructor' }, { answer: 'friend', order: 1 }, { answer: { friend: 1 } }]) assert.equal(box.receive({ body }), 400);
  assert.deepEqual(box.table, []);
});

test('with no address the question stays hidden; a failure is told, never counted', async () => {
  for (const v of [undefined, '', 'counter.example', 'http://counter.example', 'https://me:secret@counter.example']) assert.equal(addressFrom({ answer_address: v }), '');
  assert.equal(addressFrom({ answer_address: ` ${ADDRESS} ` }), ADDRESS);
  const never = async () => { throw new Error('offline'); };
  assert.equal(await send('friend', { address: ADDRESS, token: async () => 't', fetch: never }), false);
  assert.equal(await send('friend', { address: ADDRESS, token: async () => 't', fetch: async () => ({ ok: false }) }), false);
  assert.equal(await send('friend', { address: '', token: never, fetch: never }), false);
  assert.equal(await send('a dog', { address: ADDRESS, token: never, fetch: never }), false);
});

test('one list of answers in the page, the counter and the readback', () => {
  const list = JSON.parse(read('tools/readback/survey-answers.json'));
  assert.deepEqual(ANSWERS, list.answers.map((a) => a.key));
  const words = JSON.parse(read('shopify/apps/thank-you-survey/extensions/thank-you-survey/locales/en.default.json'));
  assert.equal(words.question, list.question);
  for (const a of list.answers) assert.equal(words[`answer_${a.key}`], a.label);
  const box = counter(() => Date.parse('2030-01-08T12:00:00Z'));
  for (const key of ANSWERS) assert.equal(box.receive({ body: { answer: key } }), 204);
});

test('the counter is switched off, asks for a signed token, and keeps no record of a request', () => {
  assert.deepEqual(workflow, JSON.parse(JSON.stringify(buildSurveyWorkflow())));
  assert.equal(workflow.active, false);
  assert.equal(node('Webhook').parameters.authentication, 'jwtAuth');
  assert.equal(node('Webhook').parameters.path, '');
  assert.doesNotMatch(JSON.stringify(workflow), /"credentials"|https?:/);
  assert.equal(workflow.settings.saveDataSuccessExecution, 'none');
  assert.equal(workflow.settings.saveDataErrorExecution, 'none');
  assert.deepEqual(Object.keys(node('Keep the count').parameters.columns.value), ['week_start', 'answer', 'count']);
});

test('the app is not deployed and asks to read nothing', () => {
  const app = read('shopify/apps/thank-you-survey/shopify.app.toml');
  assert.match(app, /^client_id = ""$/m);
  assert.match(app, /^scopes = ""$/m);
  assert.doesNotMatch(read('shopify/apps/thank-you-survey/extensions/thank-you-survey/src/Survey.jsx'), /shopify\.(order|buyerIdentity|shippingAddress|lines|attributes|note)/);
});
