// The handle check: are the three gifts still at their clean addresses, and does the store still
// point at them? Read without a browser, so it needs no npm install and runs anywhere Node 20 does:
// before and after every guarded theme push, and every hour (storefront-guard.yml).
//
//   node tools/preview/handle-check.mjs                     # heartside.io, the live theme
//   node tools/preview/handle-check.mjs --theme <id>        # that theme's home page, menu and product pages too
//   node tools/preview/handle-check.mjs --warn-media        # pictures warn instead of failing
//   node tools/preview/handle-check.mjs --warn-locked       # a store behind its password page warns instead of failing
//   node tools/preview/handle-check.mjs --base http://127.0.0.1:8080   # a local stand-in (tests)
//
// For each gift in catalog.mjs:
//   - /products/<handle>.js answers 200 itself (no redirect) with the same handle, title, lowest
//     and highest price, variant count, and every variant available;
//   - the product page answers 200 itself and carries its native template's mark on #buy;
//   - no variant's own picture is the blank supplier base (checkout draws the nested line with it),
//     and each one that is gets named by its gift and variant title.
// Then the home page's chat config names the three clean handles with real addresses, the phone
// menu links to the three, the Artist's touch answers with its price and a first picture that is
// not the heart stand-in, and each old address in REDIRECTS answers 301 to its clean one.
//
// Exit 0 all clear; 1 something is broken; 2 inconclusive (a Cloudflare challenge, rate limit,
// server error or network failure kept a check from reading the store; never a pass); 3 the check
// itself failed; 4 nothing is broken, but the store's password page stood in front of some or all of it, so
// those addresses were not checked (only with --warn-locked, which the theme push passes for a theme shoppers
// cannot see; without it a locked store is exit 1, as any address that does not answer). It prints paths, counts and variant titles only: never the store's host, never a
// theme, product, variant or media id. GET only, no cookies kept between runs, nothing written
// anywhere.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { CORE, ADDON, REDIRECTS, TEMPORARY_REDIRECTS, BLANK_MEDIA_IDS, BLANK_ALT, BLANK_FILES, STANDIN_MEDIA_IDS, STANDIN_ALT, STANDIN_FILES, markerSelector, landed } from './catalog.mjs';

const TIMEOUT = 20000;
// honest about what it is; a challenge for it counts as inconclusive, not as a failure
const UA = 'HeartsideHandleCheck/1 (+https://github.com/krishanraja/heartside/blob/main/tools/preview/handle-check.mjs)';

// ------------------------------------------------------------ pure parts
const header = (headers, k) => (headers ? (typeof headers.get === 'function' ? headers.get(k) : headers[k]) : null) || '';
// Cloudflare's challenge, or an answer that says nothing about the store
export function blocked({ status, headers, text } = {}) {
  if (/challenge/i.test(header(headers, 'cf-mitigated'))) return 'a Cloudflare challenge';
  if (/<title>[^<]*(?:just a moment|verify you are human|attention required)/i.test(text || '')) return 'a Cloudflare challenge';
  if (status === 429) return 'a rate limit (HTTP 429)';
  if (status >= 500) return `a server error (HTTP ${status})`;
  return '';
}
const fileOf = (src) => { try { return decodeURIComponent(new URL(String(src), 'https://x.invalid').pathname.split('/').pop()).toLowerCase(); } catch { return ''; } };
// a file as Shopify stores it, without its extension or the suffixes Shopify adds when it serves
// or renames one (catalog.mjs): artists-touch_400x400@2x.png?v=1 is artists-touch, and
// artists-touch-tile.png stays artists-touch-tile
const SHOPIFY_SUFFIX = /(?:@\dx|\.progressive|_crop_[a-z]+|_(?:\d+x\d*|x\d+)|_(?:pico|icon|thumb|small|compact|medium|large|grande|original|master)|_[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/;
export function fileStem(src) {
  let s = fileOf(src).replace(/\.[a-z0-9]+$/, '');
  for (let was = ''; s && s !== was;) { was = s; s = s.replace(SHOPIFY_SUFFIX, ''); }
  return s;
}
const named = (src, files) => { const s = fileStem(src); return !!s && files.some((f) => fileStem(f) === s); };
// a variant picture is the blank base by the theme's own rules, or by a file name CoWork recorded
export function isBlank(variant) {
  const img = variant && variant.featured_image, med = variant && variant.featured_media;
  if (med && BLANK_MEDIA_IDS.includes(String(med.id))) return true;
  for (const x of [img, med]) if (x && BLANK_ALT.test(String(x.alt || ''))) return true;
  return [img && img.src, med && med.preview_image && med.preview_image.src].some((s) => s && named(s, BLANK_FILES));
}
// a variant as the report names it: its gift and its title as the product JSON and Shopify admin
// give it ("Framed / Black / 12″×18″"), or its place in the list when it has none (Shopify calls
// the only variant of a product without options "Default Title"), never its id
export function variantName(item, variant, i, n) {
  const title = (variant && (variant.title || (Array.isArray(variant.options) ? variant.options.join(' / ') : ''))) || '';
  return title && title !== 'Default Title' ? `${item.key} ${JSON.stringify(String(title))}` : `${item.key} variant ${i + 1} of ${n}`;
}
// the Artist's touch's first picture is the heart stand-in, by its media id, its alt text or its
// file name (catalog.mjs); a heart moved behind the tile is not its first picture
export function isStandin(json) {
  const first = json && Array.isArray(json.media) ? json.media[0] : null;
  if (first && (STANDIN_MEDIA_IDS.includes(String(first.id)) || STANDIN_ALT.test(String(first.alt || '').trim()))) return true;
  const pictures = json ? [json.featured_image, ...(Array.isArray(json.images) ? json.images : [])].filter(Boolean).map((x) => (typeof x === 'string' ? x : x.src)) : [];
  return [pictures[0], first && (first.src || (first.preview_image && first.preview_image.src))].some((s) => s && named(s, STANDIN_FILES));
}
// the store's password page in front of an address: 401, or a hop to this store's own /password
export const locked = ({ status, location } = {}) => status === 401 || (status >= 300 && status < 400 && location === '/password');
// what products/<handle>.js should say, against what it said: a list of what differs
export function productProblems(item, json) {
  const out = [];
  if (!json || typeof json !== 'object') return ['not product JSON'];
  if (json.handle !== item.handle) out.push(`its handle is ${JSON.stringify(json.handle)}`);
  if (json.title !== item.title) out.push(`its title is ${JSON.stringify(json.title)}`);
  if (json.price_min !== item.min || json.price_max !== item.max) out.push(`its prices are ${json.price_min}..${json.price_max} cents, expected ${item.min}..${item.max}`);
  const vs = Array.isArray(json.variants) ? json.variants : [];
  if (vs.length !== item.variants) out.push(`${vs.length} variants, expected ${item.variants}`);
  const off = vs.filter((v) => !v.available).length;
  if (json.available === false || off) out.push(`${off || 'all'} of ${vs.length} variants unavailable`);
  return out;
}
// the attributes of the #buy element in server-rendered HTML
export function buyAttributes(html) {
  const tag = (String(html).match(/<[a-z][^>]*\sid=["']?buy["'\s>][^>]*>/i) || [])[0];
  if (!tag) return null;
  const attrs = {};
  for (const m of tag.matchAll(/\s([a-z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/gi)) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return attrs;
}
export const hasMarker = (html, item) => {
  const a = buyAttributes(html);
  return !!a && Object.entries(item.marker).every(([k, v]) => k in a && (v === '' || a[k] === v));
};
// the home page's gift list as its server render gives it: the journey's (29 Oct) or the rollback chat's
export function chatConfig(html) {
  const m = String(html).match(/<script\b[^>]*\bdata-(?:hsj|hs3)-config\b[^>]*>([\s\S]*?)<\/script>/i);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { return null; }
}
export function chatProblems(config) {
  if (!config || !config.gifts) return ['home: no chat config on the first screen'];
  const out = [];
  for (const item of CORE) {
    const g = config.gifts[item.chat] || {};
    if (!g.handle || !g.url) out.push(`home: the chat has no ${item.key} (its product setting points at nothing)`);
    else if (g.handle !== item.handle) out.push(`home: the chat's ${item.key} is /products/${g.handle}, expected ${item.path}`);
    else if (landed(item.path, g.url)) out.push(`home: the chat links the ${item.key} to ${new URL(g.url, 'http://x.invalid').pathname}`);
  }
  return out;
}
// the phone menu's links (hs-footer.liquid renders it into a <template>)
export function menuLinks(html) {
  const m = String(html).match(/<template\b[^>]*\bdata-hs-menu\b[^>]*>([\s\S]*?)<\/template>/i);
  if (!m) return null;
  return [...m[1].matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']*)["']/gi)].map((x) => { try { return new URL(x[1], 'http://x.invalid').pathname; } catch { return x[1]; } });
}
export function menuProblems(links) {
  if (!links) return ['home: the phone menu is missing'];
  return CORE.filter((item) => !links.includes(item.path)).map((item) => `home: the phone menu has no link to ${item.path}`);
}

// One verdict for a set of results. Each result is { path, state: 'ok' | 'fail' | 'unknown',
// kind: 'address' | 'media' | 'locked', detail }. With warnMedia a broken picture is reported as a warning, and
// with warnLocked an address the password page hides is too: nothing else about it is excused.
export function judge(results, { warnMedia = false, warnLocked = false } = {}) {
  const excused = (r) => r.state === 'fail' && ((warnMedia && r.kind === 'media') || (warnLocked && r.kind === 'locked'));
  const all = results.map((r) => (excused(r) ? { ...r, state: 'warn' } : r));
  const broken = all.filter((r) => r.state === 'fail'), unknown = all.filter((r) => r.state === 'unknown'), warned = all.filter((r) => r.state === 'warn');
  const hidden = warned.some((r) => r.kind === 'locked');
  return { code: broken.length ? 1 : unknown.length ? 2 : hidden ? 4 : 0, broken, unknown, warned, results: all };
}

// --------------------------------------------------------------- reading
// One GET with redirect: 'manual'. A hop that keeps the host and path (a query or cookie step, as
// a theme preview can take) is followed, up to three; any other redirect is the answer.
async function get(base, p, { theme = '', json = false } = {}) {
  let url = new URL(p, base);
  if (theme) url.searchParams.set('preview_theme_id', theme);
  const cookies = [];
  for (let hop = 0; ; hop++) {
    let res;
    try {
      res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT), headers: { 'user-agent': UA, accept: json ? 'application/json' : 'text/html', ...(cookies.length ? { cookie: cookies.join('; ') } : {}) } });
    } catch (e) {
      return { error: (e && e.cause && e.cause.code) || (e && e.name === 'TimeoutError' ? 'a timeout' : 'a network error') };
    }
    const text = await res.text().catch(() => '');
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) {
      const next = new URL(location, url);
      if (next.host === url.host && next.pathname === url.pathname && hop < 3) {
        for (const c of (res.headers.getSetCookie ? res.headers.getSetCookie() : [])) cookies.push(c.split(';')[0]);
        url = next; continue;
      }
      return { status: res.status, headers: res.headers, text, location: next.host === url.host ? next.pathname : `another host (${next.pathname})` };
    }
    return { status: res.status, headers: res.headers, text };
  }
}
const ok = (p, detail, kind = 'address') => ({ path: p, state: 'ok', kind, detail });
const fail = (p, detail, kind = 'address') => ({ path: p, state: 'fail', kind, detail });
const unknown = (p, detail) => ({ path: p, state: 'unknown', kind: 'address', detail });
// a response that cannot be judged, or a definite wrong answer, or null when it is a plain 200
function answer(p, r, expect = 200) {
  if (r.error) return unknown(p, `could not be read (${r.error})`);
  const why = blocked(r);
  if (why) return unknown(p, `not checked: ${why}`);
  if (locked(r)) return fail(p, `behind the store's password page (HTTP ${r.status}), so it was not checked`, 'locked');
  if (r.location) return fail(p, `moved: ${p} now lands on ${r.location} (HTTP ${r.status})`);
  if (r.status !== expect) return fail(p, `answered HTTP ${r.status}, expected ${expect}`);
  return null;
}

export async function check({ base = 'https://heartside.io', theme = '' } = {}) {
  const results = [];
  const jobs = [];
  for (const item of CORE) {
    jobs.push((async () => {
      const p = item.path + '.js';
      const r = await get(base, p, { json: true });
      const bad = answer(p, r);
      if (bad) return results.push(bad);
      let json;
      try { json = JSON.parse(r.text); } catch { return results.push(fail(p, 'answered 200 without product JSON')); }
      const problems = productProblems(item, json);
      results.push(problems.length ? fail(p, problems.join('; ')) : ok(p, `${item.variants} variants available at the expected prices`));
      const vs = Array.isArray(json.variants) ? json.variants : [];
      // each blank variant by name, so CoWork attaches the tile to those and to no other
      const blank = vs.map((v, i) => (isBlank(v) ? variantName(item, v, i, vs.length) : '')).filter(Boolean);
      results.push(blank.length ? fail(p, `${blank.length} of ${vs.length} variants show the blank base picture, which checkout draws on the gift's nested line: ${blank.join(', ')}`, 'media') : ok(p, 'no variant shows the blank base picture', 'media'));
    })());
    jobs.push((async () => {
      const r = await get(base, item.path, { theme });
      const bad = answer(item.path, r);
      if (bad) return results.push(bad);
      results.push(hasMarker(r.text, item) ? ok(item.path, 'on its native template') : fail(item.path, `not on its native template (no ${markerSelector(item)})`));
    })());
  }
  jobs.push((async () => {
    const r = await get(base, '/', { theme });
    const bad = answer('/', r);
    if (bad) return results.push(bad);
    const chat = chatProblems(chatConfig(r.text)), menu = menuProblems(menuLinks(r.text));
    results.push(chat.length ? fail('/', chat.join('; ')) : ok('/', 'the chat offers the three gifts at their clean addresses'));
    results.push(menu.length ? fail('/', menu.join('; ')) : ok('/', 'the phone menu links the three gifts'));
  })());
  jobs.push((async () => {
    const p = ADDON.path + '.js';
    const r = await get(base, p, { json: true });
    const bad = answer(p, r);
    if (bad) return results.push(bad);
    let json;
    try { json = JSON.parse(r.text); } catch { return results.push(fail(p, 'answered 200 without product JSON')); }
    const wrong = [];
    if (json.handle !== ADDON.handle) wrong.push(`its handle is ${JSON.stringify(json.handle)}`);
    if (json.price_min !== ADDON.min) wrong.push(`its price is ${json.price_min} cents, expected ${ADDON.min}`);
    results.push(wrong.length ? fail(p, wrong.join('; ')) : ok(p, 'answers with its price'));
    const pictures = [json.featured_image, ...(Array.isArray(json.images) ? json.images : [])].filter(Boolean).map((x) => (typeof x === 'string' ? x : x.src));
    if (!pictures.length) results.push(fail(p, 'has no picture, so the cart and checkout show a blank square', 'media'));
    else if (isStandin(json)) results.push(fail(p, 'still shows the heart stand-in picture', 'media'));
    else results.push(ok(p, 'has its own picture', 'media'));
  })());
  for (const [from, to] of Object.entries(REDIRECTS)) {
    jobs.push((async () => {
      const r = await get(base, from);
      if (r.error) return results.push(unknown(from, `could not be read (${r.error})`));
      const why = blocked(r);
      if (why) return results.push(unknown(from, `not checked: ${why}`));
      if (locked(r)) return results.push(fail(from, `behind the store's password page (HTTP ${r.status}), so it was not checked`, 'locked'));
      if ((r.status === 301 || (r.status === 302 && TEMPORARY_REDIRECTS.includes(from))) && r.location === to) return results.push(ok(from, `${r.status} to ${to}`));
      results.push(fail(from, r.location ? `answers ${r.status} to ${r.location}, expected 301 to ${to}` : `answers HTTP ${r.status}, expected 301 to ${to}`));
    })());
  }
  await Promise.all(jobs);
  // a stable order for the report: the order the checks were listed in
  const order = [...CORE.flatMap((i) => [i.path + '.js', i.path]), '/', ADDON.path + '.js', ...Object.keys(REDIRECTS)];
  return results.sort((a, b) => order.indexOf(a.path) - order.indexOf(b.path));
}

// ------------------------------------------------------------------- CLI
export function report(verdict, out = console.log) {
  const mark = { ok: 'ok  ', fail: 'FAIL', unknown: '??  ', warn: 'warn' };
  for (const r of verdict.results) out(`${mark[r.state]} ${r.path}: ${r.detail}`);
  const n = verdict.results.length;
  if (verdict.code === 1) out(`\n${verdict.broken.length} of ${n} checks broken${verdict.unknown.length ? `, ${verdict.unknown.length} not checked` : ''}`);
  else if (verdict.code === 2) out(`\ninconclusive: ${verdict.unknown.length} of ${n} checks could not read the store, nothing broken in the rest`);
  else {
    const hidden = verdict.warned.filter((r) => r.kind === 'locked').length, pictures = verdict.warned.length - hidden;
    if (hidden) out(`\nnot checked: ${hidden} of ${n} checks met the store's password page, nothing broken in the rest`);
    else out(`\nall clear (${n} checks${pictures ? `, ${pictures} picture warnings` : ''})`);
  }
}

async function main(argv) {
  const arg = (name) => { const i = argv.indexOf('--' + name); return i > -1 ? argv[i + 1] : undefined; };
  const theme = arg('theme') || '';
  if (theme && !/^\d+$/.test(theme)) { console.log('--theme takes digits only'); return 3; }
  const base = arg('base') || 'https://heartside.io';
  const verdict = judge(await check({ base, theme }), { warnMedia: argv.includes('--warn-media'), warnLocked: argv.includes('--warn-locked') });
  report(verdict);
  return verdict.code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.log(`the check itself failed: ${e && e.name}`); process.exitCode = 3; });
}
