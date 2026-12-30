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

test('every start button says the same thing, and the painting takes the same time everywhere', () => {
  const files = [...theme, 'content/answers/2026-11-10-answers.py', 'n8n/help-chat.workflow.js', 'docs/SELLING.md'];
  for (const f of files) {
    assert.doesNotMatch(read(f), /"default": "(Start with your dog|Design yours in minutes)"|>(Start with your dog|Make one for my dog|Make a gift with Buddy)</, f);
    assert.doesNotMatch(read(f), /(painting|paints|takes?|ready)[^.\n]{0,40}\babout a minute/i, f);
  }
  for (const f of ['sections/hs-moved', 'sections/hs-404', 'sections/hs-journey', 'sections/hs-answer', 'sections/hs-bio', 'sections/hs-social', 'sections/hs-footer', 'snippets/hs-journey', 'snippets/cart-products']) assert.match(read(`shopify/${f}.liquid`), /See my dog painted/, f);
});

test('the digital card names Christmas only from 1 October to 25 December', () => {
  const card = read('shopify/sections/hs-card.liquid');
  assert.match(card, /today_md >= 1001 and today_md <= 1225/);
  assert.match(card, /\{% if christmas %\}Merry Christmas\{% else %\}Your dog loves you too\{% endif %\}/);
  assert.match(read('shopify/assets/hs-card.js'), /hasAttribute\('data-hsc-christmas'\) \? 'Christmas '/);
});

// n8n/NOTE-AND-CONFIRM.md, 2 November: greeting, closing line and signature always stay; middle lines go, last first
test('the buyer reads the exact words that fit in the box, and the lines that do not are named', () => {
  const src = /  var BOX_MAX = 200;\n  function boxNote[\s\S]*?\n  \}\n/.exec(read('shopify/assets/hs-journey.js'))[0];
  const boxNote = new Function(src + 'return boxNote;')();
  const line = (n, c) => c.repeat(n);
  const l = { home: line(60, 'h'), spot: line(60, 's'), together: line(60, 't'), meaning: line(40, 'm') };
  const b = boxNote('Pickle', 'Jo-anne', l);
  assert.deepEqual([b.keep, b.rest], [['home', 'spot', 'meaning'], ['together']]);
  assert.equal(b.text, ['Jo-anne,', l.home, l.spot, l.meaning, 'Love, Pickle'].join('\n'));
  assert.ok(b.text.length <= 200);
  const long = boxNote('Pickle', 'Jo-anne', { ...l, home: line(90, 'h'), spot: line(90, 's') });
  assert.deepEqual([long.keep, long.rest], [['home', 'meaning'], ['spot', 'together']], 'what is left keeps its order');
  const short = boxNote('Pickle', '', { home: 'a', spot: 'b', together: 'c', meaning: 'd' });
  assert.equal(short.text, 'a\nb\nc\nd\nLove, Pickle', 'a buyer keeping the gift gets no greeting, and nothing is cut');
  assert.deepEqual(short.rest, []);
});
