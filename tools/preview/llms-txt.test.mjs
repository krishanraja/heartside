// /llms.txt as Shopify renders it (templates/llms.txt.liquid), offline. AI assistants quote it, so it must name the
// three gifts at catalog.mjs CORE's prices, name no date that has passed (15 Dec 2026: it still offered the
// December 3 card and the December 4 order date; stale-dates.mjs), and list every answer beside its Markdown
// copy, <answer>?view=md (templates/article.md.liquid; Ruling, Krish, 2026-12-15). live-gate.mjs reads the live one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Liquid } from 'liquidjs';
import { CORE } from './catalog.mjs';
import { pastDates } from './stale-dates.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, '..', '..', 'shopify', 'templates', 'llms.txt.liquid'), 'utf8');
const agents = { store_url: 'https://heartside.io', ucp_discovery_url: 'https://heartside.io/.well-known/ucp', mcp_endpoint_url: 'https://heartside.io/api/mcp', sitemap_url: 'https://heartside.io/sitemap.xml' };
const render = () => new Liquid().parseAndRender(src, { agents, request: {} });

test('names each gift at its catalog price', async () => {
  const body = await render();
  const usd = (c) => '$' + (c % 100 ? (c / 100).toFixed(2) : String(c / 100));
  for (const c of CORE) {
    const line = body.split('\n').find((l) => l.includes(c.path + ')')) || '';
    assert.ok(line, `lists ${c.path}`);
    for (const cents of new Set([c.min, c.max])) assert.ok(line.includes(usd(cents)), `${c.path} says ${usd(cents)}`);
  }
});

test('names no date that has passed, by today\'s clock', async () => {
  assert.deepEqual(pastDates(await render()), []);
});

test('the source has no date outside a check against now', () => {
  // every line of output text that names a date sits between {% if hs_now ... %} and its {% endif %}
  const text = src.replace(/{%-?\s*comment\s*-?%}[\s\S]*?{%-?\s*endcomment\s*-?%}/g, '');
  const ungated = text.replace(/{%-?\s*if hs_now[^%]*%}[\s\S]*?{%-?\s*endif\s*-?%}/g, '');
  assert.deepEqual(pastDates(ungated, new Date(Date.UTC(9999, 11, 31))), [], 'a dated line without its own expiry');
});

test('every answer is listed beside its ?view=md copy', async () => {
  const body = await render();
  const answers = [...body.matchAll(/^- \[[^\]]+\]\((https:\/\/heartside\.io\/blogs\/answers\/[a-z0-9-]+)\)(.*)$/gm)];
  assert.ok(answers.length >= 6, `${answers.length} answers listed`);
  for (const [, url, rest] of answers) assert.equal(rest, `: [Markdown](${url}?view=md)`);
});
