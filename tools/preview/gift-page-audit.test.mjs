// The live audit's gift-page fixes (30 Oct): the name and price come before the way in, nothing on a
// direct visit sends the buyer to a chat that no longer exists, fields are 16 px so iOS never zooms,
// every gift's price shows before the first question, and the header is cleared before the first paint.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';

const read = (p) => readFileSync(new URL('../../shopify/' + p, import.meta.url), 'utf8');

test('the gift page shows the name and price before the way in, with the reassurance beside the price', () => {
  const s = read('sections/hs2-product.liquid');
  const price = s.indexOf('data-hs2-price'), card = s.indexOf("render 'hs-journey', s: s"), promise = s.indexOf('hs2-product__promise');
  assert.ok(price > 0 && card > price, 'the journey card renders after the price');
  assert.ok(promise > price && promise < card, 'the reassurance sits beside the price');
  assert.equal((s.match(/render 'hs-journey', s: s/g) || []).length, 1, 'one card, not one above the title too');
  assert.doesNotMatch(s, /data-hs2-countdown="product" hidden/, 'the countdown line holds its place from the first paint');
});

test('a direct visit never points the buyer to the old chat', () => {
  const card = read('snippets/hs-journey.liquid');
  assert.doesNotMatch(card, /I'm Buddy|takes about a minute|Tell me about your dog/);
  assert.match(card, />Make one for my dog</);
  assert.doesNotMatch(read('assets/hs-artwork-choices.js'), /go back to Buddy/);
  assert.match(read('assets/hs2.js'), /function notePlaceholder\(\)[\s\S]{0,400}Your note, a line or two/);
});

// The 30 Oct audit set the gift page in one sans family. On 25 Dec 2026 the shop took the look of the two brand
// pictures Krish approved (the social card and the end card), and the page follows one written rule instead
// (the top of assets/hs-brand.css): the display face for a title, a name, a price, a filled button and a line
// in the dog's voice; the reading face for every label, field, option and small line. The 16 px fields stay.
test('gift-page fields are 16 px and the gift page follows the face rule', () => {
  const css = read('assets/hs2.css');
  assert.match(css, /\.hs-art-choices select, #buy \.tee-form-wrapper input[^{]*\{ font-size: 16px; \}/);
  assert.match(css, /\.hs2-product__info h1 \{ font-family: var\(--serif\)/, "the gift's name is in the display face");
  assert.match(css, /\.hs2-product__price \{ font-family: var\(--serif\)/, 'its price is in the display face');
  assert.match(css, /\.hs2-product__when \{ font-family: var\(--sans\)/, 'the small line under it stays in the reading face');
  assert.match(css, /\.hs-journey__line \{ font-family: var\(--serif\)/, "Buddy's line is in the display face");
  const brand = read('assets/hs-brand.css');
  assert.match(brand, /\.hs-menu li a \{[^}]*--hs-serif/, "a gift's name in the menu is in the display face");
  assert.match(brand, /\.hs-cart-empty__line \{[^}]*--hs-serif/, "Buddy's empty-cart line is in the display face");
  assert.match(brand, /\.hs-footer \{[^}]*font-family: var\(--hs-sans\)/, 'the footer stays in the reading face');
});

test('the two families have one home, and no shop page names a face the font rule is retiring', () => {
  const brand = read('assets/hs-brand.css');
  assert.match(brand, /--hs-serif: "HS Brygada", Georgia, serif;/);
  assert.match(brand, /--hs-sans: "HS Karla", system-ui, -apple-system, "Segoe UI", sans-serif;/);
  for (const f of ['assets/hs2.css', 'assets/hs3.css', 'assets/hs-journey.css']) {
    assert.match(read(f), /--serif: var\(--hs-serif, Georgia, serif\);/, f + ' points its serif at the brand token');
    assert.match(read(f), /--sans: var\(--hs-sans, system-ui, sans-serif\);/, f + ' points its sans at the brand token');
  }
  assert.match(read('assets/hs-showcase.css'), /--sans: var\(--hs-sans, system-ui, sans-serif\);/);
  const head = read('snippets/hs2-head.liquid');
  for (const file of ['hs-brygada.woff2', 'hs-brygada-italic.woff2', 'hs-karla.woff2']) assert.ok(head.includes("'" + file + "' | asset_url"), file + ' is declared');
  assert.match(head, /'hs-brygada\.woff2' \| asset_url \| preload_tag/, 'the display face is the one preloaded');
  // the printed card's own page (hs-card) keeps Fraunces and DM Sans: PDF.co prints it. Nothing else may set them.
  const set = /"HS Fraunces"|"HS DM Sans"|font(?:-family)?:[^;{}]*\b(?:Fraunces|DM Sans)\b/;
  const dirs = {assets: /\.(css|js)$/, sections: /\.liquid$/, snippets: /\.liquid$/};
  for (const [dir, want] of Object.entries(dirs)) {
    for (const name of readdirSync(new URL('../../shopify/' + dir + '/', import.meta.url))) {
      if (!want.test(name) || /^hs-card\./.test(name)) continue;
      assert.doesNotMatch(read(dir + '/' + name), set, dir + '/' + name + ' sets a face only the printed card may use');
    }
  }
});

test('every gift price shows on the first screen, from Shopify, and on the gifts step', () => {
  const s = read('sections/hs-journey.liquid');
  // Krish, 3 Nov: one price line, pinned with the button; free shipping is in the strip's Christmas offer
  assert.match(s, /<div class="hsj-dock hsj-dock--pin">\s*\{%- if price_line != blank -%\}<p class="hsj-price">\{\{ price_line \| strip \}\}<\/p>/);
  assert.match(read('sections/hs2-memo.liquid'), /"id": "offer_deal",[\s\S]*?"default": "Fast, free US shipping"/);
  assert.match(s, /p\.price_min \| money_without_trailing_zeros/, 'prices come from Shopify, never typed');
  // photo first (4 Nov): the prices sit on each gift's card, from Shopify's variants, with free US shipping under them
  assert.match(s, /"variants": \[\{%- for v in p\.variants -%\}\{ "id": \{\{ v\.id \| json \}\}, "options": \{\{ v\.options \| json \}\}, "price": \{\{ v\.price \| divided_by: 100\.0 \| json \}\}/);
  const js = read('assets/hs-journey.js');
  assert.match(js, /var price = Number\(x\.priceMax\) > Number\(x\.price\) \? 'from ' \+ money\(x\.price\) : money\(x\.price\);/);
  assert.match(js, /<b>' \+ esc\(CHRISTMAS\) \+ '<\/b> Free US shipping\./);
});

test('the gift page clears the header before the first paint, the way clearHeader does', () => {
  const s = read('sections/hs2-product.liquid');
  const script = s.slice(s.indexOf('<div class="hs2">'), s.indexOf('{%- capture option_labels'));
  assert.match(script, /box\.style\.paddingTop = Math\.ceil\(bottom - top \+ 12\) \+ 'px'/);
  assert.match(read('assets/hs2.js'), /var overlap = bottom - top, want = overlap > 0 \? Math\.ceil\(overlap \+ 12\) : 0;/, 'the same 12 px, so clearHeader finds nothing to change');
});

test('a variant picture is a thumbnail only while its variant is chosen, and the shown photo is the marked one (31 Oct)', () => {
  const g = read('snippets/hs-product-gallery.liquid');
  assert.match(g, /data-hs2-vmedia\{% unless first and m\.id == first\.id %\} hidden\{% endunless %\}/);
  assert.match(g, /for m in product\.media limit: 18/, 'thirteen and fourteen pictures all reach the row');
  const js = read('assets/hs2.js');
  assert.match(js, /querySelectorAll\('\[data-hs2-vmedia\]'\)\.forEach\(function \(b\) \{ b\.hidden = b !== th; \}\)/);
  assert.match(js, /shown\[ti\]\.getAttribute\('data-hs2-thumb'\) === onShow\.getAttribute\('src'\)\) pick = shown\[ti\]/);
});
