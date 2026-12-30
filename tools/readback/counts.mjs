#!/usr/bin/env node
// The shop's payments, cart additions and survey answers, as counts, for the growth engine's readers.
//
//   node tools/readback/counts.mjs queries --start 2026-11-16 --end 2026-12-16
//   node tools/readback/counts.mjs read    --start 2026-11-16 --end 2026-12-16 --observed-at 2026-12-26T09:00:00Z
//        [--sessions sessions.json] [--orders orders-page-1.json --orders orders-page-2.json] [--survey survey.json]
//   node tools/readback/counts.mjs ledger  (the same arguments)
//
// It never contacts Shopify or anything else: "queries" prints the two read-only questions, whoever may read the
// store runs them, and "read" turns the saved answers into counts. --end is the day after the last day read.
// Three rules, each held by counts.test.mjs:
//   1. Counts only. An answer that carries any field the questions did not ask for is refused, not trimmed.
//   2. Unread is never zero. A part with no answer, a failed answer or a missing page says "unread" and why, and
//      its counts are null.
//   3. Test orders, cancelled orders and orders tagged hs-internal are left out, and how many is said.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const TIMEZONE = 'Europe/London'; // the shop's own zone, the one Shopify's reports and the growth engine use
export const INTERNAL_TAG = 'hs-internal';
export const FUNNEL = ['sessions', 'online_store_visitors', 'sessions_with_cart_additions',
  'sessions_that_reached_checkout', 'sessions_that_completed_checkout'];
export const STATUSES = ['AUTHORIZED', 'EXPIRED', 'PAID', 'PARTIALLY_PAID', 'PARTIALLY_REFUNDED', 'PENDING', 'REFUNDED', 'VOIDED'];
const TOOK_MONEY = ['PAID', 'PARTIALLY_PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'];
const ORDER_FIELDS = ['createdAt', 'test', 'cancelledAt', 'tags', 'displayFinancialStatus'];
export const SURVEY = JSON.parse(readFileSync(new URL('./survey-answers.json', import.meta.url), 'utf8'));
const ANSWERS = SURVEY.answers.map((a) => a.key);

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (d) => typeof d === 'string' && DAY.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const shopDay = new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const plain = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

function only(object, allowed, where) {
  if (!plain(object)) throw new Error(`${where}: not an object`);
  // the field's name is not repeated: in a mistaken export it could itself be somebody's detail
  const extra = Object.keys(object).filter((k) => !allowed.includes(k)).length;
  if (extra) throw new Error(`${where}: ${extra} field(s) this readback did not ask for; refused so no customer detail gets in`);
}
function whole(value, where) {
  const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  if (!Number.isSafeInteger(n) || n < 0) throw new Error(`${where}: not a whole number`);
  return n;
}
function checkPeriod({ start, end }) {
  if (!isDay(start) || !isDay(end) || start >= end) throw new Error('--start and --end must be real days, YYYY-MM-DD, with --end after --start');
}
const blank = (keys) => Object.fromEntries(keys.map((k) => [k, null]));
const unread = (keys, reason) => ({ state: 'unread', reason, counts: blank(keys) });

export function queries(period) {
  checkPeriod(period);
  // A day of slack each side: Shopify filters orders in UTC, and the count below goes by the London day.
  const from = addDays(period.start, -1), to = addDays(period.end, 1);
  return {
    sessions: `FROM sessions SHOW ${FUNNEL.join(', ')} SINCE ${period.start} UNTIL ${addDays(period.end, -1)}`,
    orders: `query HeartsidePaymentCounts($after: String) {
  orders(first: 250, after: $after, sortKey: CREATED_AT, query: "created_at:>=${from} created_at:<${to}") {
    pageInfo { hasNextPage endCursor }
    nodes { ${ORDER_FIELDS.join(' ')} }
  }
}`,
  };
}

// One ungrouped row from Shopify's sessions report: { columns, rows }, or that inside data.shopifyqlQuery.
export function funnel(answer) {
  if (answer == null) return unread(FUNNEL, 'no sessions answer was given');
  const reply = answer.data?.shopifyqlQuery ?? answer;
  if (answer.errors?.length || reply.parseErrors?.length) return unread(FUNNEL, 'Shopify refused the sessions question');
  const table = reply.tableData ?? reply;
  if (!Array.isArray(table.columns) || !Array.isArray(table.rows)) return unread(FUNNEL, 'the sessions answer has no table');
  if (!table.rows.length) return unread(FUNNEL, 'the sessions answer has no row');
  if (table.rows.length > 1) throw new Error('sessions: more than one row; ask for the whole window, ungrouped');
  const names = table.columns.map((c) => c?.name);
  if (names.some((n) => !FUNNEL.includes(n)) || new Set(names).size !== names.length) throw new Error('sessions: a column this readback did not ask for; refused');
  const [row] = table.rows;
  if (Array.isArray(row) ? row.length !== names.length : false) throw new Error('sessions: the row does not match its columns');
  const values = Array.isArray(row) ? Object.fromEntries(names.map((n, i) => [n, row[i]])) : row;
  only(values, FUNNEL, 'sessions');
  const counts = Object.fromEntries(FUNNEL.map((k) => [k, values[k] == null ? null : whole(values[k], `sessions ${k}`)]));
  const missing = FUNNEL.filter((k) => counts[k] === null);
  if (missing.length === FUNNEL.length) return unread(FUNNEL, 'the sessions answer is empty');
  return { state: missing.length ? 'partly read' : 'read', reason: missing.length ? `not shown by Shopify: ${missing.join(', ')}` : null, counts };
}

const PAYMENTS = ['orders_that_took_payment', ...STATUSES.map((s) => `orders_${s.toLowerCase()}`)];

export function payments(pages, period) {
  checkPeriod(period);
  if (!pages?.length) return unread(PAYMENTS, 'no orders answer was given');
  const counts = Object.fromEntries(PAYMENTS.map((k) => [k, 0]));
  const left_out = { test: 0, cancelled: 0, internal: 0 };
  const cursors = new Set();
  for (const [i, page] of pages.entries()) {
    if (page?.errors?.length) return unread(PAYMENTS, 'Shopify refused the orders question');
    const orders = page?.data?.orders ?? page?.orders;
    if (!Array.isArray(orders?.nodes) || typeof orders.pageInfo?.hasNextPage !== 'boolean') return unread(PAYMENTS, 'an orders page is not readable');
    const last = i === pages.length - 1;
    if (orders.pageInfo.hasNextPage === last) return unread(PAYMENTS, last ? 'the last orders page says there are more; a part count is not a count' : 'orders pages are missing or out of order');
    const cursor = orders.pageInfo.endCursor;
    if (cursor && cursors.has(cursor)) return unread(PAYMENTS, 'the same orders page was given twice');
    cursors.add(cursor);
    for (const order of orders.nodes) {
      only(order, ORDER_FIELDS, 'orders');
      const at = new Date(order.createdAt);
      if (typeof order.createdAt !== 'string' || Number.isNaN(at.getTime()) || typeof order.test !== 'boolean'
        || !Array.isArray(order.tags) || !('cancelledAt' in order)) return unread(PAYMENTS, 'an order is missing a field the count needs');
      const day = shopDay.format(at);
      if (day < period.start || day >= period.end) continue;
      if (order.test) { left_out.test += 1; continue; }
      if (order.tags.some((t) => String(t).trim().toLowerCase() === INTERNAL_TAG)) { left_out.internal += 1; continue; }
      if (order.cancelledAt) { left_out.cancelled += 1; continue; }
      if (!STATUSES.includes(order.displayFinancialStatus)) return unread(PAYMENTS, 'an order has a payment status this readback does not know');
      counts[`orders_${order.displayFinancialStatus.toLowerCase()}`] += 1;
      if (TOOK_MONEY.includes(order.displayFinancialStatus)) counts.orders_that_took_payment += 1;
    }
  }
  return { state: 'read', reason: null, counts, left_out };
}

// Weekly totals per answer: { weeks: [{ week_start: Monday, answer, count }] }. Nothing about who answered exists to read.
export function survey(answer, period, paid) {
  checkPeriod(period);
  const keys = [...ANSWERS, 'answers'];
  if (answer == null) return unread(keys, 'no survey answer was given');
  only(answer, ['weeks'], 'survey');
  if (!Array.isArray(answer.weeks)) return unread(keys, 'the survey answer has no weeks');
  const counts = Object.fromEntries(keys.map((k) => [k, 0]));
  const seen = new Set();
  let outside = 0;
  for (const row of answer.weeks) {
    only(row, ['week_start', 'answer', 'count'], 'survey');
    if (!isDay(row.week_start) || new Date(row.week_start).getUTCDay() !== 1) throw new Error('survey: a week must start on a Monday');
    if (!ANSWERS.includes(row.answer)) throw new Error('survey: an answer that is not on the list; refused');
    const id = `${row.week_start} ${row.answer}`;
    if (seen.has(id)) throw new Error('survey: the same week and answer twice');
    seen.add(id);
    const n = whole(row.count, 'survey count');
    if (row.week_start < period.start || addDays(row.week_start, 7) > period.end) { outside += n; continue; }
    counts[row.answer] += n;
    counts.answers += n;
  }
  const took = paid?.state === 'read' ? paid.counts.orders_that_took_payment : null;
  const tooMany = took !== null && counts.answers > took;
  return {
    state: tooMany ? 'do not use' : 'read',
    reason: tooMany ? 'more answers than orders that took payment, so some did not come from buyers' : null,
    counts, answers_in_weeks_only_partly_inside: outside,
  };
}

export function readback({ start, end, observedAt, sessions, orders, answers }) {
  const period = { start, end };
  checkPeriod(period);
  if (!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(observedAt ?? '') || Number.isNaN(Date.parse(observedAt))) throw new Error('--observed-at needs a date, a time and a zone');
  if (shopDay.format(new Date(observedAt)) < end) throw new Error('the window had not finished when it was read');
  const paid = payments(orders, period);
  return {
    schema: 'heartside-shop-counts/1',
    observed_at: observedAt,
    period: { start, end, timezone: TIMEZONE },
    carts: funnel(sessions),
    payments: paid,
    survey: survey(answers, period, paid),
  };
}

// The exact envelope growth-heartside's `import` accepts (engine/ledger.py, normalize_report). Unread stays out of it.
export function ledger(result) {
  const values = Object.fromEntries(Object.entries(result.carts.counts).filter(([, v]) => v !== null));
  if (!Object.keys(values).length) throw new Error(`nothing to hand over: ${result.carts.reason}`);
  return {
    platform: 'shopify', scope: 'store', currency: 'USD',
    source: 'heartside tools/readback/counts.mjs: Shopify sessions report, whole store, ungrouped',
    observed_at: result.observed_at, period: result.period, values,
  };
}

// The payments file growth-heartside reads (engine/test_cards.py, record_till). Whether the shop accepts payments or is in
// test mode is not in these reports, so both are left out, which means unknown.
export function till(result) {
  if (addDays(result.period.start, 7) !== result.period.end) throw new Error('the till file counts exactly seven days');
  if (result.payments.state !== 'read') throw new Error(`nothing to hand over: ${result.payments.reason}`);
  return { schema: 'till-readback/1', observed_at: result.observed_at, paid_checkouts_7d: result.payments.counts.orders_that_took_payment };
}

function main(argv) {
  const [command, ...rest] = argv;
  const flags = { orders: [] };
  for (let i = 0; i < rest.length; i += 2) {
    const key = { '--start': 'start', '--end': 'end', '--observed-at': 'observedAt', '--sessions': 'sessions', '--orders': 'orders', '--survey': 'answers' }[rest[i]];
    if (!key || rest[i + 1] === undefined) throw new Error(`cannot read the arguments at "${rest[i]}"`);
    if (['start', 'end', 'observedAt'].includes(key)) { flags[key] = rest[i + 1]; continue; }
    let json;
    try { json = JSON.parse(readFileSync(rest[i + 1], 'utf8')); } catch { throw new Error(`${rest[i]}: the file is missing or is not JSON`); }
    if (key === 'orders') flags.orders.push(json); else flags[key] = json;
  }
  if (command === 'queries') { const q = queries(flags); return `# Sessions (ShopifyQL)\n${q.sessions}\n\n# Orders (GraphQL Admin API; repeat with the endCursor until hasNextPage is false)\n${q.orders}`; }
  if (command === 'read') return JSON.stringify(readback(flags), null, 2);
  if (command === 'ledger') return JSON.stringify(ledger(readback(flags)), null, 2);
  if (command === 'till') return JSON.stringify(till(readback(flags)), null, 2);
  throw new Error('use one of: queries, read, ledger, till');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(main(process.argv.slice(2))); } catch (error) { console.error(`counts: ${error.message}`); process.exitCode = 1; }
}
