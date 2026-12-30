// The phone homepage (Krish, 3 Nov 2026): two screens at most (10 Nov: plus the reviews, at most 0.8 of a screen), the button pinned to the bottom in the
// logo heart's pink and pulsing, the six sets filling 70 to 80% of the first screen, one Christmas offer
// (the strip) and never a second, every strip card the same height, no line that leaves one word on its
// own; on desktop the photo-to-gift slider sits beside the carousel.
//   cd tools/preview && node render.mjs && cd ../.. && node --test tools/preview/homepage-phone.browser.test.mjs
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'), shots = path.join(out, 'homepage-phone');
fs.mkdirSync(shots, {recursive: true});
let server, base, browser;
before(async () => {
  if (!fs.existsSync(path.join(out, 'index.html'))) execFileSync(process.execPath, ['render.mjs'], {cwd: here, stdio: 'ignore'});
  server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    let f = u.pathname === '/' ? path.join(out, 'index.html') : path.join(out, decodeURIComponent(u.pathname));
    if (u.pathname.includes('/assets/')) f = path.join(out, 'assets', u.pathname.split('/assets/')[1]);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const type = f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : 'application/octet-stream';
    res.writeHead(200, {'Content-Type': type}); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => { await browser.close(); server.close(); });

// The fixtures carry this season's dates (the 2026-12-10 order deadline, the card offer to 2026-12-04, the
// December 4 shipping line), so the browser clock is pinned before them; the tests failed from 4 December on.
const FROZEN = new Date('2026-11-26T15:00:00Z');
// live settles the memo strip the way the store has it: the last order date set and the bundle switch on
async function open({width, height, motion = 'no-preference', live = true, now = FROZEN}) {
  const ctx = await browser.newContext({viewport: {width, height}, hasTouch: true, isMobile: true, reducedMotion: motion});
  const page = await ctx.newPage();
  await page.clock.setFixedTime(now);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // the pages are rendered on today's date; out of season the strip drops its Christmas line, so put it back
  await page.route(base + '/', async (r) => {
    const res = await r.fetch();
    let body = await res.text();
    if (!body.includes('hs2-memo__top')) body = body.replace('<p class="hs2-memo__deal">', '<p class="hs2-memo__top"><span class="hs2-memo__msg">Christmas offer</span><span class="hs2-memo__count" data-hs2-countdown="memo" hidden></span></p><p class="hs2-memo__deal">');
    if (live) body = body.replace('data-hs2-memo', 'data-hs2-memo data-hs-bundle-live').replace('data-deadline=""', 'data-deadline="2026-12-10"')
      .replace(/(class="hs2-memo__deal">Fast, free US shipping)/, '$1<span aria-hidden="true"> · </span>15% off 2 gifts, 20% off 3');
    await r.fulfill({response: res, body});
  });
  await page.route((url) => !url.href.startsWith(base) && !/^(data|blob):/.test(url.href), (r) => r.abort());
  await page.goto(base + '/', {waitUntil: 'load'});
  await page.waitForTimeout(400);
  return {ctx, page, errors};
}

// 320x568 is the smallest phone the journey supports; it may run a little longer
const PHONES = [[320, 568, 2.6], [360, 640, 2.4], [390, 664, 2.4], [360, 740, 2.2], [390, 844, 2.1]];

for (const [width, height, most] of PHONES) {
  test(`${width}x${height}: two screens at most, the button pinned the whole way down`, async () => {
    const {ctx, page, errors} = await open({width, height});
    assert.equal(await page.evaluate(() => window.innerWidth), width, 'nothing pushes the page wider than the phone');
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    // Krish, 10 Nov: "What people say" goes under the showcase. The 3 Nov budget still holds for
    // everything else, and the reviews themselves take at most 0.8 of a screen
    const reviews = await page.evaluate(() => { const r = document.querySelector('.hsr'); return r ? r.getBoundingClientRect().height : 0; });
    assert.ok(total - reviews <= most * height, `the page without the reviews is ${((total - reviews) / height).toFixed(2)} screens, at most ${most}`);
    assert.ok(reviews <= 0.8 * height, `the reviews are ${(reviews / height).toFixed(2)} screens, at most 0.8`);
    const btn = page.locator('.hsj-hook [data-hsj-go="photo"]');
    for (const y of [0, total / 2, total]) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(80);
      const box = await btn.boundingBox();
      assert.ok(box && box.y >= 0 && box.y + box.height <= height + 0.5, `the button is on screen at scroll ${Math.round(y)}`);
      assert.ok(box.y + box.height >= height - 48, `the button sits at the bottom at scroll ${Math.round(y)}`);
    }
    // the footer's last line clears the pinned button at the end of the page
    const foot = await page.locator('.hs-footer__company').boundingBox();
    const dock = await page.locator('.hsj-dock--pin').boundingBox();
    assert.ok(foot.y + foot.height <= dock.y + 24, 'the company line is not under the button');
    // the carousel is the first screen: full width, 68% of its height or more, starting under the header
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(80);
    const hero = await page.locator('.hsj-hook .hss--hero .hss-row--sets').boundingBox();
    // 68% or more where the dock leaves room; on a short screen it fills everything between the header and the dock
    assert.ok(hero.height >= Math.min(0.68 * height, height - 240), `the carousel is ${Math.round(hero.height / height * 100)}% of the screen`);
    assert.equal(Math.round(hero.width), width, 'the carousel runs edge to edge');
    assert.ok(hero.y < height * 0.25, 'the carousel starts in the top quarter');
    const words = await page.locator('.hsj-hook__words .hsj-h1').boundingBox();
    assert.ok(words.y >= hero.y && words.y + words.height <= hero.y + hero.height, 'the headline sits on the picture');
    // the pinned button never covers the headline, the dog's name, the ticks or the pause (3 Nov: it did on 360 x 640)
    for (const sel of ['.hsj-hook__words .hsj-h1', '.hsj-hook .hss--hero li:first-child figcaption', '.hsj-hook .hss--hero .hss-ctl']) {
      const b = await page.locator(sel).first().boundingBox();
      assert.ok(b && b.y + b.height <= dock.y + 2, `${sel} ends above the pinned button (${Math.round(b.y + b.height)} vs ${Math.round(dock.y)})`);
    }
    const price = await page.locator('.hsj-dock--pin .hsj-price').boundingBox();
    assert.ok(price && price.y >= dock.y && price.y + price.height <= height, 'the prices ride with the pinned button');
    // no text is cut short by its box (Krish, 3 Nov: "Ensure text is never truncated.")
    const clipped = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => {
      if (!el.offsetParent || el.getBoundingClientRect().width <= 2 || !el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) return false;
      const c = getComputedStyle(el);
      return c.overflow !== 'visible' && c.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1;
    }).map((el) => el.className + ': ' + el.textContent.trim().slice(0, 40)));
    assert.deepEqual(clipped, []);
    // one offer: the strip; no second card, and the footer drops its own shipping line
    assert.equal(await page.locator('.hsj-offer').count(), 0);
    assert.equal(await page.locator('.hs-strip--offer').count(), 1);
    assert.equal(await page.locator('.hs-footer__line').isVisible(), false);
    await page.screenshot({path: path.join(shots, `${width}x${height}.png`)});
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// A phone on its side (the review of 26 Dec 2026): the headline sat under the pinned button.
for (const [width, height] of [[667, 375], [740, 360], [844, 390]]) {
  test(`${width}x${height}, a phone on its side: the headline is on the picture and clear of the pinned button`, async () => {
    const {ctx, page, errors} = await open({width, height});
    const dock = await page.locator('.hsj-dock--pin').boundingBox(), price = await page.locator('.hsj-dock--pin .hsj-price').boundingBox();
    assert.ok(dock && dock.y + dock.height >= height - 1 && dock.height <= 80, 'the button is pinned, in one short row: ' + JSON.stringify(dock));
    assert.ok(price && price.y >= dock.y && price.y + price.height <= height, 'with its prices');
    const pic = await page.locator('.hsj-hook .hss--hero li:first-child img').boundingBox();
    for (const sel of ['.hsj-hook__words .hsj-h1', '.hsj-hook .hss--hero li:first-child figcaption', '.hsj-hook .hss--hero .hss-ctl']) {
      const b = await page.locator(sel).first().boundingBox();
      assert.ok(b && b.y >= pic.y - 1 && b.y + b.height <= dock.y + 1, `${sel} is on the picture, above the button: ` + JSON.stringify({b, pic, dock}));
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Krish, 3 Nov: "pin the CTA to the screen at the bottom, make it pulse our brand pink". On 25 Dec 2026 its colour
// became the brand burgundy of the two pictures he approved (the social card and the end card), with a cream
// label. Pinned, pulsing, readable and still for reduced motion are held exactly as before.
test('the button: the brand burgundy with a cream label that reads, pulsing, still for reduced motion, and it starts the journey', async () => {
  const {ctx, page} = await open({width: 360, height: 780});
  const css = await page.$eval('.hsj-hook [data-hsj-go="photo"]', (a) => { const c = getComputedStyle(a); return {bg: c.backgroundColor, fg: c.color, anim: c.animationName, pos: getComputedStyle(a.parentElement).position}; });
  assert.equal(css.bg, 'rgb(158, 26, 69)', 'the brand burgundy');
  assert.equal(css.fg, 'rgb(250, 243, 235)', 'cream words on it');
  assert.equal(css.pos, 'fixed');
  assert.equal(css.anim, 'hs-heart-pulse');
  const lum = (rgb) => { const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const [hi, lo] = [lum(css.bg), lum(css.fg)].sort((a, b) => b - a);
  assert.ok((hi + 0.05) / (lo + 0.05) >= 4.5, 'the label reads at 4.5:1 or better');
  await page.click('.hsj-hook [data-hsj-go="photo"]');
  await page.waitForTimeout(200);
  assert.match(page.url(), /[?&]step=photo/);
  assert.equal(await page.locator('.hsj-dock--pin').isVisible(), false, 'the pinned button goes with the first screen');
  await ctx.close();
  const still = await open({width: 360, height: 780, motion: 'reduce'});
  assert.equal(await still.page.$eval('.hsj-hook [data-hsj-go="photo"]', (a) => getComputedStyle(a).animationName), 'none');
  await still.ctx.close();
});

test('the strip is the one Christmas offer: countdown, free shipping, and the saving only when the store has it', async () => {
  const on = await open({width: 360, height: 780});
  // the words as they are typed: until 25 Dec 2026 a stylesheet set this line in capitals, and innerText read them so
  assert.match(await on.page.locator('.hs-strip--offer .hs2-memo__top').innerText(), /^Christmas offer(?: · )?(\d+ days? left|Last day)$/);
  assert.match(await on.page.locator('.hs-strip--offer .hs2-memo__deal').innerText(), /^Fast, free US shipping · 15% off 2 gifts, 20% off 3$/);
  assert.equal(await on.page.evaluate(() => window.innerWidth), 360, 'the deal line fits a 360 phone');
  // fast shipping, said first and on one line (Krish, 6 Nov: "really clearly in the top banner")
  assert.equal(await on.page.$eval('.hs-strip--offer .hs2-memo__deal', (p) => Math.round(p.getBoundingClientRect().height) <= Math.ceil(parseFloat(getComputedStyle(p).lineHeight)) + 1), true, 'one line at 360');
  await on.ctx.close();
  const off = await open({width: 320, height: 568, live: false});
  assert.equal(await off.page.locator('.hs-strip--offer .hs2-memo__deal').innerText(), 'Fast, free US shipping', 'no saving until the discount exists');
  // with no date set, the countdown runs to Christmas morning, a longer line that must still fit
  assert.match(await off.page.locator('.hs-strip--offer .hs2-memo__top').innerText(), /Christmas morning/);
  assert.equal(await off.page.evaluate(() => window.innerWidth), 320, 'the longer countdown still fits a 320 phone');
  await off.ctx.close();
});

test('on 1 January no countdown runs to next Christmas', async () => {
  const {ctx, page} = await open({width: 360, height: 780, live: false, now: new Date('2027-01-01T15:00:00Z')});
  assert.doesNotMatch(await page.locator('body').innerText(), /Christmas morning/);
  await ctx.close();
});

test('desktop: the photo-to-gift slider sits in the carousel\'s section, under the button', async () => {
  const ctx = await browser.newContext({viewport: {width: 1440, height: 900}});
  const page = await ctx.newPage();
  await page.route((url) => !url.href.startsWith(base) && !/^(data|blob):/.test(url.href), (r) => r.abort());
  await page.goto(base + '/', {waitUntil: 'load'});
  // measure once the slider and the reel have taken their running layout
  await page.waitForSelector('.hsj-hook .hss-flow.is-live');
  await page.waitForTimeout(400);
  const hero = await page.locator('.hsj-hook .hss--hero').boundingBox();
  const btn = await page.locator('.hsj-hook [data-hsj-go="photo"]').boundingBox();
  const flow = await page.locator('.hsj-hook [data-hss-stage]').boundingBox();
  assert.ok(flow.x + flow.width < hero.x, 'the slider is left of the carousel');
  assert.ok(flow.y > btn.y + btn.height, 'the slider is under the button');
  assert.ok(flow.y + flow.height <= hero.y + hero.height + 120, 'no big gap: the slider ends near the carousel');
  await page.click('[data-hss-step="2"]');
  assert.equal(await page.locator('[data-hss-range]').inputValue(), '2');
  await ctx.close();
});

test('every card in the strip is the same height', async () => {
  const {ctx, page} = await open({width: 360, height: 780});
  await page.locator('[data-hss-strip]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const hs = await page.$$eval('[data-hss-strip-track] > li', (ls) => ls.map((l) => l.getBoundingClientRect().height));
  assert.ok(hs.length >= 19);
  assert.ok(Math.max(...hs) - Math.min(...hs) <= 1, `strip card heights ${Math.min(...hs)} to ${Math.max(...hs)}`);
  await ctx.close();
});

test('no line on the phone homepage leaves one word on its own', async () => {
  for (const [width, height] of PHONES) {
    const {ctx, page} = await open({width, height});
    const lone = await page.evaluate(() => {
      const sel = '.hsj-h1, .hs-strip--offer p, .hsj-price, .hss-h3, .hs-footer__company, .hss--hero figcaption';
      const bad = [];
      for (const el of document.querySelectorAll(sel)) {
        if (!el.offsetParent) continue;
        const words = [];
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n; (n = walk.nextNode());) {
          const re = /\S+/g;
          for (let m; (m = re.exec(n.data));) {
            const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
            const rect = r.getClientRects()[0];
            if (rect && rect.width) words.push({w: m[0], top: Math.round(rect.top)});
          }
        }
        const lines = [...new Set(words.map((x) => x.top))];
        if (lines.length > 1 && words.filter((x) => x.top === lines[lines.length - 1]).length === 1) bad.push(el.className + ': ' + el.textContent.trim());
      }
      return bad;
    });
    assert.deepEqual(lone, [], `${width}x${height}`);
    await ctx.close();
  }
});

// Krish, 30 Dec: every start button says "See my dog painted" (it read "Design yours in minutes" from 6 Nov). And under each dog's name one line on a phone in place
// of "Mug · Blanket · Portrait" ("The true personality of your best friend, customized thoughtfully in to the perfect
// gift", paraphrased to fit), clear of the pause button, for every dog in the carousel
for (const width of [320, 360, 390]) {
  test(`${width}: the button and the tagline under every dog's name, on one line beside the pause button`, async () => {
    const {ctx, page, errors} = await open({width, height: 740});
    assert.equal((await page.locator('.hsj-hook [data-hsj-go="photo"]').innerText()).trim(), 'See my dog painted');
    const r = await page.$$eval('.hss--hero .hss-fig figcaption', (figs) => figs.map((f) => {
      const s = f.querySelector('span'), b = f.getBoundingClientRect(), x = s.getBoundingClientRect();
      const pause = document.querySelector('.hss-pause').getBoundingClientRect();
      return {name: f.querySelector('strong').textContent, sub: s.textContent, oneLine: x.height <= parseFloat(getComputedStyle(s).lineHeight) * 1.5, clear: x.right <= pause.left, inside: x.right <= b.right};
    }));
    assert.equal(r.length, 6);
    for (const c of r) {
      assert.equal(c.sub, 'Their true self, made the perfect gift', c.name);
      assert.ok(c.oneLine && c.clear && c.inside, `${c.name}: ${JSON.stringify(c)}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Issue #159 (a phone screenshot from 3 Nov): a line crediting the stock photos sat against the button, and a "Pause"
// pill floated on its own. The line is gone, the pause is an icon on its own row of pictures, and nothing touches the button
for (const [width, height] of [[320, 568], [360, 640], [390, 844]]) {
  test(`${width}x${height}: no photo credit line, the pause sits on its strip, and no text touches the button at the end`, async () => {
    const {ctx, page, errors} = await open({width, height});
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), /pexels|reference photos|photo credit/i);
    await page.locator('[data-hss-strip]').scrollIntoViewIfNeeded();
    const strip = await page.locator('[data-hss-strip-view]').boundingBox();
    const pause = page.locator('[data-hss-strip] [data-hss-pause]');
    const p = await pause.boundingBox();
    assert.ok(p.x >= strip.x && p.x + p.width <= strip.x + strip.width && p.y >= strip.y && p.y + p.height <= strip.y + strip.height, `the pause is inside its strip: ${JSON.stringify({p, strip})}`);
    assert.equal((await pause.innerText()).trim(), '', 'an icon, not a "Pause" pill');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(100);
    const near = await page.evaluate(() => {
      const dock = document.querySelector('.hsj-dock--pin'), top = dock.getBoundingClientRect().top, bad = [];
      let read = 0;
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const el = n.parentElement;
        if (!n.data.trim() || dock.contains(el) || !el.checkVisibility({visibilityProperty: true, opacityProperty: true})) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        for (const b of r.getClientRects()) if (b.width > 2 && b.height > 2 && b.bottom > 0) { read++; if (b.bottom > top - 8) bad.push(n.data.trim().slice(0, 60)); }
      }
      return {read, bad};
    });
    assert.ok(near.read > 5, `the end of the page was read (${near.read} lines)`);
    assert.deepEqual(near.bad, [], 'every line ends at least 8 px above the pinned button');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
