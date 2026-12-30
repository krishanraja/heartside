// The shop says each of these one way everywhere (30 December 2026: the pages gave two contact addresses, two gift
// pages put the note on the gift, and the answers source would have republished the ended Christmas offers).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(repo, f), 'utf8');
const theme = ['sections', 'snippets', 'templates', 'assets', 'notifications'].flatMap((d) => fs.readdirSync(path.join(repo, 'shopify', d), { recursive: true })
  .map((f) => path.join('shopify', d, String(f))).filter((f) => /\.(liquid|js|json)$/.test(f)));

test('a buyer is given one address, the one in the shop\'s policies', () => {
  const found = [...theme, ...fs.readdirSync(path.join(repo, 'content/emails')).map((f) => 'content/emails/' + f)]
    .filter((f) => /hello@krishraja\.com/.test(read(f)));
  assert.deepEqual(found, []);
  for (const f of ['shopify/snippets/hs-schema.liquid', 'shopify/templates/llms.txt.liquid', 'shopify/assets/hs-help.js', 'docs/SELLING.md']) assert.match(read(f), /krish@heartside\.io/, f);
});

test('no gift page puts the note on the gift: it comes in the box', () => {
  for (const f of ['mug', 'portrait', 'blanket'].map((g) => `shopify/templates/product.${g}-native.json`)) assert.doesNotMatch(read(f), /note from them (beside|in the corner|on )/, f);
  for (const g of ['mug', 'portrait']) assert.match(read(`shopify/templates/product.${g}-native.json`), /short note from them in the box/);
});

test('the answers source and the help chat offer nothing that has ended', () => {
  const answers = read('content/answers/2026-11-10-answers.py').split('\n').filter((l) => !l.startsWith('#')).join('\n');
  assert.doesNotMatch(answers, /December \d|\$12\b/);
  assert.doesNotMatch(read('n8n/help-chat.workflow.js'), /optional \$12 add-on, offered/);
});

test('delivery days are business days wherever a buyer reads them, as in the shipping policy', () => {
  for (const f of ['shopify/templates/llms.txt.liquid', 'shopify/assets/hs-help.js', 'shopify/assets/hs-journey.js', 'shopify/snippets/hs-schema.liquid', 'content/answers/2026-11-10-answers.py']) {
    for (const m of read(f).matchAll(/3 to 7\b(.{0,14})/g)) assert.match(m[1], /^ business days/, `${f}: "3 to 7${m[1]}"`);
  }
});
