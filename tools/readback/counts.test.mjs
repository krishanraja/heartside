// The readback's three rules: counts only, unread is never zero, the shop's own orders left out. Made-up data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FUNNEL, SURVEY, funnel, ledger, payments, queries, readback, survey, till } from './counts.mjs';

const fx = (name) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
const period = { start: '2030-03-04', end: '2030-04-01' }; // clocks change on 31 March
const all = () => ({ ...period, observedAt: '2030-04-01T09:00:00Z', sessions: fx('sessions.json'), orders: [fx('orders-1.json'), fx('orders-2.json')], answers: fx('survey.json') });
const nulls = (part) => Object.values(part.counts).every((v) => v === null);

test('the whole readback on made-up data', () => {
  const r = readback(all());
  assert.equal(r.carts.counts.sessions_with_cart_additions, 20);
  assert.equal(r.payments.counts.orders_that_took_payment, 4);
  assert.equal(r.payments.counts.orders_paid, 2, 'by the London day: 3 March 23:30 and 1 April 00:30 London are outside');
  assert.equal(r.payments.counts.orders_pending, 1);
  assert.equal(r.payments.counts.orders_voided, 0, 'a status that was read and had none is a true zero');
  assert.deepEqual(r.payments.left_out, { test: 1, cancelled: 1, internal: 1 });
  assert.equal(r.survey.counts.instagram, 2);
  assert.equal(r.survey.counts.answers, 3);
  assert.equal(r.survey.answers_in_weeks_only_partly_inside, 4);
});

test('nothing but counts, dates and plain words comes out', () => {
  const walk = (v, path) => {
    if (v && typeof v === 'object') return Object.entries(v).forEach(([k, x]) => walk(x, `${path}.${k}`));
    if (v === null || Number.isSafeInteger(v)) return;
    assert.match(path, /^\.(schema|observed_at|period\.(start|end|timezone)|(carts|payments|survey)\.(state|reason))$/);
  };
  walk(readback(all()), '');
});

test('a field nobody asked for is refused, and the refusal does not repeat it', () => {
  for (const extra of [{ email: 'made-up@example.com' }, { id: 987654 }, { name: '#987654' }, { note: 'x' }]) {
    const page = fx('orders-2.json');
    Object.assign(page.data.orders.nodes[0], extra);
    assert.throws(() => payments([page], period), (e) => /refused/.test(e.message) && !e.message.includes(String(Object.values(extra)[0])) );
  }
  assert.throws(() => survey({ weeks: [{ week_start: '2030-03-04', answer: 'friend', count: 1, order: '#1' }] }, period), /refused/);
  assert.throws(() => survey({ weeks: [{ week_start: '2030-03-04', answer: 'typed by a buyer', count: 1 }] }, period), /refused/);
  assert.throws(() => funnel({ columns: [{ name: 'customer_email' }], rows: [['x']] }), /refused/);
});

test('unread is never zero', () => {
  const empty = readback({ ...period, observedAt: '2030-04-01T09:00:00Z', orders: [] });
  for (const part of [empty.carts, empty.payments, empty.survey]) { assert.equal(part.state, 'unread'); assert.ok(part.reason); assert.ok(nulls(part)); }
  for (const bad of [{ errors: [{ message: 'denied' }] }, { parseErrors: ['x'] }, { columns: [], rows: [] }, {}]) assert.ok(nulls(funnel(bad)));
  assert.ok(nulls(payments([fx('orders-1.json')], period)), 'a missing last page');
  assert.ok(nulls(payments([fx('orders-2.json'), fx('orders-1.json')], period)), 'pages out of order');
  assert.ok(nulls(payments([fx('orders-1.json'), fx('orders-1.json'), fx('orders-2.json')], period)), 'a page twice');
  assert.ok(nulls(payments([{ errors: [{ message: 'denied' }] }], period)));
  const odd = fx('orders-2.json');
  odd.data.orders.nodes[1].displayFinancialStatus = 'SOMETHING_NEW';
  assert.ok(nulls(payments([odd], period)), 'an unknown status is not dropped in silence');
  const part = funnel({ columns: [{ name: 'sessions' }], rows: [[7]] });
  assert.equal(part.state, 'partly read');
  assert.equal(part.counts.sessions, 7);
  assert.equal(part.counts.sessions_with_cart_additions, null);
});

test('no orders in a window that was read is a true zero', () => {
  const none = payments([{ data: { orders: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [] } } }], period);
  assert.equal(none.state, 'read');
  assert.equal(none.counts.orders_that_took_payment, 0);
});

test('more survey answers than buyers marks the survey as not to be used', () => {
  const paid = payments([fx('orders-1.json'), fx('orders-2.json')], period);
  assert.equal(survey({ weeks: [{ week_start: '2030-03-04', answer: 'tiktok', count: 40 }] }, period, paid).state, 'do not use');
});

test('the questions ask for the counted fields and nothing about a person', () => {
  const q = queries(period);
  assert.equal(q.sessions, `FROM sessions SHOW ${FUNNEL.join(', ')} SINCE 2030-03-04 UNTIL 2030-03-31`);
  assert.match(q.orders, /nodes \{ createdAt test cancelledAt tags displayFinancialStatus \}/);
  assert.match(q.orders, /created_at:>=2030-03-03 created_at:<2030-04-02/);
  assert.doesNotMatch(q.orders + q.sessions, /customer|email|phone|address|lineItems|customAttributes|note|mutation/i);
});

test('the window must be real and finished', () => {
  assert.throws(() => queries({ start: '2030-02-30', end: '2030-03-04' }));
  assert.throws(() => queries({ start: '2030-03-04', end: '2030-03-04' }));
  assert.throws(() => readback({ ...all(), observedAt: '2030-03-20T09:00:00Z' }), /not finished/);
  assert.throws(() => readback({ ...all(), observedAt: '2030-04-01' }), /zone/);
});

test('the ledger envelope holds only what was read', () => {
  const e = ledger(readback(all()));
  assert.deepEqual(Object.keys(e).sort(), ['currency', 'observed_at', 'period', 'platform', 'scope', 'source', 'values']);
  assert.deepEqual(Object.keys(e.values), FUNNEL);
  assert.throws(() => ledger(readback({ ...all(), sessions: undefined })), /nothing to hand over/);
});

test('the till file counts seven days and leaves out what the reports do not show', () => {
  const week = { ...all(), start: '2030-03-04', end: '2030-03-11' };
  const t = till(readback(week));
  assert.deepEqual(Object.keys(t), ['schema', 'observed_at', 'paid_checkouts_7d']);
  assert.equal(t.schema, 'till-readback/1');
  assert.ok(Number.isInteger(t.paid_checkouts_7d));
  assert.throws(() => till(readback(all())), /seven days/);
  assert.throws(() => till(readback({ ...week, orders: undefined })), /nothing to hand over/);
});

test('it cannot reach the network or write a file', () => {
  const source = readFileSync(new URL('./counts.mjs', import.meta.url), 'utf8');
  assert.deepEqual([...source.matchAll(/from '([^']+)'/g)].map((m) => m[1]).sort(), ['node:fs', 'node:url']);
  assert.doesNotMatch(source, /\bfetch\s*\(|writeFile|import\s*\(|process\.env/);
});

test('the command line, and the six survey answers', () => {
  const file = (n) => fileURLToPath(new URL(n, import.meta.url));
  const run = (...a) => spawnSync(process.execPath, [file('./counts.mjs'), ...a], { encoding: 'utf8' });
  const args = ['--start', period.start, '--end', period.end, '--observed-at', '2030-04-01T09:00:00Z', '--orders', file('./fixtures/orders-1.json'), '--orders', file('./fixtures/orders-2.json')];
  const ok = run('read', ...args);
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(JSON.parse(ok.stdout).payments.counts.orders_that_took_payment, 4);
  assert.equal(JSON.parse(ok.stdout).carts.state, 'unread');
  assert.equal(run('read', '--orders').status, 1);
  assert.equal(run('ledger', ...args).status, 1);
  assert.deepEqual(SURVEY.answers.map((a) => a.key), ['instagram', 'tiktok', 'facebook', 'friend', 'search', 'other']);
});
