// Every tag on a profile's or a post's link reaches the gift's page, its button and the cart, on the rendered theme.
//   node --test tools/preview/bio-links.browser.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { GIFTS, PROFILES, SHOP, giftLink, postLink, profileLink } from '../bio/links.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, 'out');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
let browser;
before(async () => {
  if (!existsSync(path.join(out, 'product-mug-social.html'))) execFileSync(process.execPath, ['render.mjs'], { cwd: here, stdio: 'ignore' });
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens a link as it would be tapped. The shop's address is answered from the rendered theme; nothing leaves this machine.
async function follow(href) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const cart = [];
  await context.route('**/*', (route) => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== SHOP) return route.abort();
    if (url.pathname === '/cart/update.js') { cart.push(request.postDataJSON()); return route.fulfill({ json: {} }); }
    const gift = Object.keys(GIFTS).find((g) => url.pathname === `/products/${GIFTS[g]}`);
    const file = gift && url.searchParams.get('view') === 'social' ? path.join(out, `product-${gift}-social.html`)
      : url.pathname.includes('/assets/') ? path.join(out, 'assets', path.basename(url.pathname)) : '';
    if (!file || !existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ body: readFileSync(file), contentType: TYPES[path.extname(file)] ?? 'application/octet-stream' });
  });
  const page = await context.newPage();
  await page.goto(href);
  await page.waitForFunction(() => document.querySelector('[data-hsl-go]')?.href.includes('utm_content='));
  const button = new URL(await page.locator('[data-hsl-go]').first().getAttribute('href'), SHOP);
  for (let i = 0; i < 40 && !cart.length; i++) await page.waitForTimeout(50);
  await context.close();
  return { button, cart };
}
async function arrives(href) {
  const tags = [...new URL(href).searchParams].filter(([k]) => k.startsWith('utm_'));
  assert.equal(tags.length, 4);
  const { button, cart } = await follow(href);
  assert.equal(cart.length, 1, 'the cart is told once');
  for (const [key, value] of tags) {
    assert.equal(button.searchParams.get(key), value, `${key} on the button into the photo step`);
    assert.equal(cart[0].attributes[key], value, `${key} kept with the cart`);
  }
}

for (const profile of Object.keys(PROFILES)) test(`${profile}: its tags reach every gift's page`, async () => {
  await Promise.all(Object.keys(GIFTS).map((gift) => arrives(giftLink(gift, profileLink(profile)))));
});

test('a post is credited to that post on the gift it shows', async () => {
  await Promise.all(Object.keys(GIFTS).map((gift) => arrives(postLink({ creative_id: 'IG_EMO_REEL_C01_H02_V1_20300105', gift, hook: 'love' }))));
});
