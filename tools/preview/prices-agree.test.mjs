// The gifts' prices are typed by hand in places a buyer, a search engine or the growth repository
// reads: the help chat's answers and instructions, the homepage questions and the sell sheet. Shopify's own
// pages read them from Shopify; these cannot. tools/preview/catalog.mjs holds the prices the live guards
// expect, so a price changed there and missed in one of these files fails here. llms-txt.test.mjs does the
// same for /llms.txt.
//
//   node --test tools/preview/prices-agree.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CORE } from './catalog.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const gift = (key) => CORE.find((p) => p.key === key);
const cents = (dollars) => Math.round(Number(dollars) * 100);
const WANT = { mug: gift('mug').min, unframed: gift('portrait').min, framed: gift('portrait').max, blanket: gift('blanket').min };

// Where each file states each price. A pattern that no longer matches fails too: the price moved, so move the pattern.
const M = String.raw`\$(\d+(?:\.\d\d)?)`;
const PLACES = {
  'shopify/assets/hs-help.js': { mug: `Illustrated mug, ${M}`, unframed: `${M} unframed`, framed: `${M} framed`, blanket: String.raw`Sherpa blanket \(50 x 60 in\), ${M}` },
  'shopify/snippets/hs-schema.liquid': { mug: `illustrated mug is ${M}`, unframed: `${M} unframed`, framed: `${M} framed`, blanket: `sherpa blanket is ${M}` },
  'n8n/help-chat.workflow.js': { mug: `Illustrated mug: ${M}`, unframed: `${M} unframed`, framed: `${M} framed`, blanket: `Personality blanket: ${M}` },
  'docs/SELLING.md': { mug: String.raw`Illustrated Mug \| ${M}`, unframed: `${M} unframed`, framed: `${M} framed`, blanket: String.raw`Personality Blanket \| ${M}` },
};

for (const [file, patterns] of Object.entries(PLACES)) {
  test(`${file} states the prices in tools/preview/catalog.mjs`, () => {
    const text = read(file);
    for (const [name, pattern] of Object.entries(patterns)) {
      const found = [...text.matchAll(new RegExp(pattern, 'g'))].map((m) => cents(m[1]));
      assert.ok(found.length, `${file} no longer states the ${name} price where this test looks for it`);
      for (const price of found) assert.equal(price, WANT[name], `${file} says the ${name} gift costs $${price / 100}; the catalog says $${WANT[name] / 100}`);
    }
  });
}
