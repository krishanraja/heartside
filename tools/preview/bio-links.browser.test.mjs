// Every tag on a profile's or a post's link reaches the gift's page, its button and the cart, on the rendered theme.
//   node --test tools/preview/bio-links.browser.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { GIFTS, PROFILES, SHOP, giftLink, postLink, profileLink, template } from '../bio/links.mjs';

const POSTS = JSON.parse(readFileSync(new URL('./fixtures/bio-posts.json', import.meta.url), 'utf8')).posts;

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, 'out');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
let browser;
before(async () => {
  if (!existsSync(path.join(out, 'index-bio-posts.html'))) execFileSync(process.execPath, ['render.mjs'], { cwd: here, stdio: 'ignore' });
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens a link as it would be tapped. The shop's address is answered from the rendered theme; nothing leaves this machine.
async function open(href, { width = 390, height = 844, home = 'index-bio-posts.html' } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  const cart = [], errors = [];
  await context.route('**/*', (route) => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== SHOP) return route.abort();
    if (url.pathname === '/cart/update.js') { cart.push(request.postDataJSON()); return route.fulfill({ json: {} }); }
    const gift = Object.keys(GIFTS).find((g) => url.pathname === `/products/${GIFTS[g]}`);
    const file = url.pathname === '/' && url.searchParams.get('view') === 'bio' ? path.join(out, home) : gift && url.searchParams.get('view') === 'social' ? path.join(out, `product-${gift}-social.html`)
      : url.pathname.includes('/assets/') ? path.join(out, 'assets', path.basename(url.pathname)) : '';
    if (!file || !existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ body: readFileSync(file), contentType: TYPES[path.extname(file)] ?? 'application/octet-stream' });
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(href);
  return { context, page, cart, errors };
}
async function landed({ page, cart }) {
  await page.waitForFunction(() => document.querySelector('[data-hsl-go]')?.href.includes('utm_content='));
  const button = new URL(await page.locator('[data-hsl-go]').first().getAttribute('href'), SHOP);
  for (let i = 0; i < 40 && !cart.length; i++) await page.waitForTimeout(50);
  return { button, cart };
}
async function arrives(href) {
  const tags = [...new URL(href).searchParams].filter(([k]) => k.startsWith('utm_'));
  assert.equal(tags.length, 4);
  const visit = await open(href);
  const { button, cart } = await landed(visit);
  await visit.context.close();
  assert.equal(cart.length, 1, 'the cart is told once');
  carries(tags, button, cart[0]);
}
function carries(tags, button, cart) {
  for (const [key, value] of tags) {
    assert.equal(button.searchParams.get(key), value, `${key} on the button into the photo step`);
    assert.equal(cart.attributes[key], value, `${key} kept with the cart`);
  }
}

for (const profile of Object.keys(PROFILES)) test(`${profile}: its tags reach every gift's page`, async () => {
  await Promise.all(Object.keys(GIFTS).map((gift) => arrives(giftLink(gift, profileLink(profile)))));
});

test('a post is credited to that post on the gift it shows', async () => {
  await Promise.all(Object.keys(GIFTS).map((gift) => arrives(postLink({ creative_id: 'IG_EMO_REEL_C01_H02_V1_20300105', gift, hook: 'love' }))));
});

const tagsOf = (href) => [...new URL(href, SHOP).searchParams].filter(([k]) => k.startsWith('utm_'));

test('the page: a tapped post opens its own gift and takes the credit; a tapped gift keeps the profile', async () => {
  const profile = profileLink('instagram');
  for (const [selector, tags, handle] of [
    ['.hsb__posts li:nth-child(2) a', tagsOf(postLink(POSTS[1])), GIFTS.portrait],
    ['.hsb__gifts li:nth-child(3) a', tagsOf(profile), GIFTS.blanket],
  ]) {
    const visit = await open(profile);
    for (let i = 0; i < 40 && !visit.cart.length; i++) await visit.page.waitForTimeout(50);
    assert.equal(visit.cart[0].attributes.utm_content, 'IG_OFFER_BIO_C900_H01_V1_20261114', 'the profile is noted on arrival');
    visit.cart.shift();
    await visit.page.locator(selector).click();
    await visit.page.waitForURL(`**/products/${handle}?**`);
    await visit.page.waitForFunction(() => document.querySelector('[data-hsl-go]')?.href.includes('utm_content='));
    carries(tags, new URL(await visit.page.locator('[data-hsl-go]').first().getAttribute('href'), SHOP), { attributes: Object.fromEntries(tags) });
    await visit.page.waitForTimeout(300);
    if (selector.includes('posts')) carries(tags, new URL(visit.page.url()), visit.cart[0]);
    else assert.deepEqual(visit.cart, [], 'the same campaign is not written twice');
    assert.deepEqual(visit.errors, []);
    await visit.context.close();
  }
});

test('the page fits a phone and a desktop, with prices from Shopify and nothing that reads as proof', async () => {
  for (const [width, height] of [[320, 640], [390, 844], [1280, 900]]) {
    const { context, page, errors } = await open(profileLink('tiktok'), { width, height });
    await page.evaluate(() => document.fonts.ready);
    const seen = await page.evaluate(() => {
      const root = document.querySelector('[data-hsb]'), dock = root.querySelector('.hsb__dock').getBoundingClientRect();
      window.scrollTo(0, document.body.scrollHeight);
      const last = root.querySelector('.hsb__gifts li:last-child a').getBoundingClientRect();
      return { wide: document.documentElement.scrollWidth, text: root.innerText, h1: root.querySelectorAll('h1').length, last: last.bottom, dock: dock.top, bottom: dock.bottom,
        prices: [...root.querySelectorAll('.hsb__gift')].map((e) => e.textContent.trim()), small: [...root.querySelectorAll('a')].filter((a) => a.getBoundingClientRect().height < 44).length,
        go: root.querySelector('[data-hsb-go]').getAttribute('href') };
    });
    assert.ok(seen.wide <= width, `no sideways scroll at ${width}`);
    assert.ok(seen.last <= seen.dock, `the button never covers the last gift at ${width}`);
    assert.equal(Math.round(seen.bottom), height);
    assert.equal(seen.small, 0);
    assert.equal(seen.h1, 1);
    assert.deepEqual(seen.prices, ['Mug $45', 'Portrait from $59', 'Blanket $129', 'Portrait from $59', 'Blanket $129']);
    assert.match(seen.go, /^\/(index\.html)?\?utm_source=tiktok&/);
    assert.doesNotMatch(seen.text, /!|\u2014|\bExample\b|\u2605|review(s|ed)? by|customers|rating|Christmas/i);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test('as it ships there are no posts, so it is the three gifts and no empty heading', async () => {
  const shipped = JSON.parse(readFileSync(path.join(here, '../../shopify/templates/index.bio.json'), 'utf8'));
  assert.deepEqual(shipped, template({ posts: [] }));
  const { context, page } = await open(profileLink('facebook'), { home: 'index-bio.html' });
  assert.equal(await page.locator('.hsb__posts, .hsb h2').count(), 0);
  assert.equal(await page.locator('.hsb__gifts a').count(), 3);
  await context.close();
});
