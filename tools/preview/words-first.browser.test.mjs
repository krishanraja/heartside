// The homepage's first screen with the dog's words first (Krish, 26 Dec 2026: yes to the screen, built switched off).
// Walked against the rendered theme with nothing live: off prints nothing; a link opens it and only a link; the lines
// are the note's own; nothing on the page moves while the words change; no chip sits under the button; the feel and the
// spot are not asked twice; the painting gets them; an order says which first screen it began on.
//   cd tools/preview && node render.mjs && cd ../.. && node --test tools/preview/words-first.browser.test.mjs
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'), shots = path.join(out, 'words-first'), theme = path.join(here, '../../shopify');
fs.mkdirSync(shots, {recursive: true});
const PHOTO = path.join(here, '../../assets/photos/pug-autumn-leaves.jpg');
const PAGES = {off: 'index.html', link: 'index-first-link.html', on: 'index-first-on.html'};
// the note's lines, read from the one place they live
const src = fs.readFileSync(path.join(theme, 'assets/hs-journey.js'), 'utf8');
const LINES = new Function(`${src.slice(src.indexOf('var LINES = {'), src.indexOf('var GIFT_NAME'))}; return LINES;`)();

let server, base, browser, setting = 'link';
before(async () => {
  if (!fs.existsSync(path.join(out, PAGES.link))) execFileSync(process.execPath, ['render.mjs'], {cwd: here, stdio: 'ignore'});
  server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/cart/update.js') { res.writeHead(200, {'Content-Type': 'application/json'}); return res.end('{}'); }
    let f = path.join(out, u.pathname === '/' ? PAGES[u.searchParams.get('set') || setting] : decodeURIComponent(u.pathname));
    if (u.pathname.startsWith('/products/')) f = path.join(out, 'product-mug-native.html');
    if (u.pathname.includes('/assets/')) f = path.join(out, 'assets', u.pathname.split('/assets/')[1]);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    const type = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png'}[path.extname(f)] || 'application/octet-stream';
    res.writeHead(200, {'Content-Type': type}); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => { await browser.close(); server.close(); });

async function open(query = '?first=words', {width = 390, height = 844, motion = 'no-preference'} = {}) {
  const ctx = await browser.newContext({viewport: {width, height}, hasTouch: true, isMobile: width < 900, reducedMotion: motion});
  const page = await ctx.newPage();
  const errors = [], carts = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { if (r.url().includes('/cart/update.js')) carts.push(JSON.parse(r.postData() || '{}')); });
  await page.route((url) => !url.href.startsWith(base) && !/^(data|blob):/.test(url.href), (r) => r.abort());
  await page.goto(base + '/' + query, {waitUntil: 'load'});
  await page.waitForTimeout(250);
  return {ctx, page, errors, carts};
}
const words = (page) => page.locator('[data-fw]');
const tap = async (page, v) => { const q = await page.textContent('.hsj-fw__q'); await page.click(`[data-fw-v="${v}"]`); await page.waitForFunction((was) => document.querySelector('.hsj-fw__q').textContent !== was, q); await page.waitForTimeout(140); };
const tap3 = async (page, a, b, c) => { await tap(page, a); await tap(page, b); await tap(page, c); };

test('off is the default, prints nothing, and an address cannot open it', async () => {
  const off = fs.readFileSync(path.join(out, PAGES.off), 'utf8');
  assert.doesNotMatch(off, /hsj-fw|hs-first|data-fw|See my dog painted/);
  const liquid = fs.readFileSync(path.join(theme, 'sections/hs-journey.liquid'), 'utf8');
  const s = JSON.parse(/{% schema %}([\s\S]*?){% endschema %}/.exec(liquid)[1]).settings.find((x) => x.id === 'words_first');
  assert.equal(s.default, 'off');
  for (const f of fs.readdirSync(path.join(theme, 'templates')).filter((x) => x.endsWith('.json'))) {
    assert.doesNotMatch(fs.readFileSync(path.join(theme, 'templates', f), 'utf8'), /words_first/, `${f} turns the test on`);
  }
  const {ctx, page, errors} = await open('?set=off&first=words');
  assert.equal(await words(page).count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('hsj-first')), false);
  assert.match(await page.textContent('[data-hsj-go="photo"]'), /Design yours in minutes/);
  assert.deepEqual(errors, []); await ctx.close();
});

test('set to link, only ?first=words opens it, and the tab remembers', async () => {
  const {ctx, page, errors} = await open('');
  assert.equal(await words(page).isVisible(), false);
  assert.equal((await page.locator('[data-hsj-go="photo"]').innerText()).trim(), 'Design yours in minutes');
  assert.ok(await page.locator('[data-hss-reel]').count(), 'the carousel runs as today');
  await page.goto(base + '/?first=words'); assert.equal(await words(page).isVisible(), true);
  assert.equal((await page.locator('[data-hsj-go="photo"]').innerText()).trim(), 'See my dog painted');
  await page.goto(base + '/'); assert.equal(await words(page).isVisible(), true, 'back on the homepage in the same tab');
  await page.goto(base + '/?first=photo'); assert.equal(await words(page).isVisible(), false, 'the other link wins');
  assert.deepEqual(errors, []); await ctx.close();
  const all = await open('?set=on'); assert.equal(await words(all.page).isVisible(), true, 'on is everyone');
  await all.ctx.close();
  const other = await open('?set=on&first=photo'); assert.equal(await words(other.page).isVisible(), false); await other.ctx.close();
});

test('every line is the note\'s own, and the printed one matches', async () => {
  const snippet = fs.readFileSync(path.join(theme, 'snippets/hs-first-words.liquid'), 'utf8');
  assert.ok(snippet.includes(`data-fw-line>${LINES.warm.spot.couch}</p>`), 'the line printed before the script');
  assert.doesNotMatch(fs.readFileSync(path.join(theme, 'assets/hs-first-words.js'), 'utf8'), /couch warm|safest|paperwork/, 'no second copy of the lines');
  const {ctx, page, errors} = await open();
  assert.equal(await page.textContent('[data-fw-line]'), LINES.warm.spot.couch);
  await tap(page, 'partner');
  assert.equal(await page.textContent('[data-fw-to]'), 'From your dog, to your partner');
  for (const spot of ['feet', 'bed', 'couch', 'anywhere']) {
    await tap(page, spot);
    for (const tone of Object.keys(LINES)) {
      await tap(page, tone);
      assert.equal(await page.textContent('[data-fw-line]'), LINES[tone].spot[spot], `${tone}, ${spot}`);
      await page.click('[data-fw-back]');
    }
    await page.click('[data-fw-back]');
  }
  assert.deepEqual(errors, []); await ctx.close();
});

const SIZES = [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932], [1280, 800]];
for (const [width, height] of SIZES) test(`nothing moves and nothing is covered at ${width} x ${height}`, async () => {
  const {ctx, page, errors} = await open('?first=words', {width, height});
  const look = () => page.evaluate(() => {
    const top = (s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), dock = document.querySelector('.hsj-dock--pin');
    const fixed = getComputedStyle(dock).position === 'fixed', edge = dock.getBoundingClientRect().top;
    const last = Math.max(...[...document.querySelectorAll('[data-fw-ask] button, [data-fw-ask] p')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().bottom));
    const small = [...document.querySelectorAll('[data-fw-ask] .hsj-chip')].filter((b) => b.offsetHeight < 40 || b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent);
    return {card: top('.hsj-fw__card'), ask: top('[data-fw-ask]'), dock: Math.round(edge + (fixed ? 0 : scrollY)), under: Math.round(last - edge), pic: Math.round(document.querySelector('.hsj-hook .hss-fig img').getBoundingClientRect().height), wide: document.documentElement.scrollWidth > innerWidth, small};
  });
  const seen = [await look()];
  await page.screenshot({path: path.join(shots, `${width}x${height}-1.png`)});
  for (const v of ['partner', 'anywhere', 'hilarious']) { await tap(page, v); seen.push(await look()); }
  await page.screenshot({path: path.join(shots, `${width}x${height}-4.png`)});
  for (const k of ['card', 'ask', 'dock', 'pic']) assert.equal(new Set(seen.map((x) => x[k])).size, 1, `${k} moves: ${seen.map((x) => x[k])}`);
  for (const x of seen) { assert.ok(x.under <= 0, `a choice sits ${x.under}px under the button`); assert.equal(x.wide, false); assert.deepEqual(x.small, []); assert.ok(x.pic >= 100, `the picture is ${x.pic}px high`); }
  // the button stays in view on the first screen, on every phone but the very shortest (Krish, 3 Nov: pinned; his own is 360 x 640)
  if (width < 900 && height > 600) assert.ok(await page.evaluate(() => { const b = document.querySelector('[data-hsj-go="photo"]').getBoundingClientRect(); return b.top > 0 && b.bottom <= innerHeight; }), 'the button is out of view');
  assert.deepEqual(errors, []); await ctx.close();
});

const chooseUntilGifts = async (page) => {
  await page.click('[data-hsj-go="photo"]'); await page.waitForSelector('[data-hsj-screen="photo"]');
  await page.setInputFiles('[data-hsj-file]', PHOTO);
  await page.waitForSelector('[data-hsj-screen="look"]', {timeout: 15000});
};
test('what it asked is not asked again, and the painting gets it', async () => {
  const {ctx, page, errors} = await open();
  await tap3(page, 'partner', 'bed', 'over_the_top');
  assert.equal(await page.textContent('.hsj-fw__q'), 'Now add one photo.');
  await chooseUntilGifts(page);
  assert.match(await page.textContent('[data-hsj-next]'), /Next: the gifts/);
  await page.click('[data-hsj-next]');
  await page.waitForSelector('[data-hsj-screen="gifts"]');
  assert.match(page.url(), /step=gifts/);
  await page.click('[data-hsj-gift="print"]');
  await page.click('[data-hsj-start]');
  // the photo check, out of sight, may ask about the dog in it first; this photo is used as it is
  await page.waitForFunction(() => /\/products\//.test(location.pathname) || document.querySelector('[data-hsj-dogs]:not([hidden])'));
  if (!/\/products\//.test(page.url())) { await page.waitForTimeout(600); await page.click('[data-hsj-dogs-keep]'); }
  // the address, not a request: the gifts step may have fetched this page ahead of the tap
  await page.waitForURL(/\/products\//, {waitUntil: 'commit'});
  await page.waitForLoadState('domcontentloaded');
  const st = await page.evaluate(() => JSON.parse(sessionStorage.getItem('hs2-review') || '{}'));
  assert.equal(st.hs_journey.tone, 'over_the_top'); assert.equal(st.hs_journey.spot, 'bed');
  assert.equal(st.hs3_art_choices.tone, 'over_the_top'); assert.equal(st.hs_brief_input.spot, 'bed');
  assert.deepEqual(errors, []); await ctx.close();
});

test('a question left open is still asked later; a step already answered has no address', async () => {
  const {ctx, page, errors} = await open();
  await tap(page, 'mom');
  await chooseUntilGifts(page);
  assert.match(await page.textContent('[data-hsj-next]'), /Next: how it feels/);
  await page.click('[data-hsj-next]'); await page.waitForSelector('[data-hsj-screen="tone"]');
  await page.click('[data-hsj-next]'); await page.waitForSelector('[data-hsj-screen="spot"]');
  await page.goto(base + '/?first=words'); await page.waitForTimeout(250);
  assert.equal(await page.textContent('.hsj-fw__q'), 'Where does your dog rule the house?', 'back on the first screen, the answers stay');
  assert.equal(await page.textContent('[data-fw-to]'), 'From your dog, to your mom');
  assert.deepEqual(errors, []); await ctx.close();
});

test('back from the photo step, the first screen fits as it did', async () => {
  const {ctx, page, errors} = await open('?first=words', {width: 360, height: 640});
  const box = () => page.evaluate(() => { const y = (s) => Math.round(document.querySelector(s).getBoundingClientRect().top); return {card: y('.hsj-fw__card'), ask: y('[data-fw-ask]'), pic: document.querySelector('.hsj-hook .hss-fig img').offsetHeight}; });
  const was = await box();
  await page.click('[data-hsj-go="photo"]'); await page.waitForSelector('[data-hsj-screen="photo"]');
  await page.click('[data-hsj-back]'); await page.waitForSelector('[data-fw]', {state: 'visible'}); await page.waitForTimeout(250);
  assert.deepEqual(await box(), was);
  assert.deepEqual(errors, []); await ctx.close();
});

// the gift page asks about the dog while it paints; a gift "for me" already said who it is for
for (const [who, rel, next] of [['self', 'self', 'home'], ['partner', '', 'person']]) test(`on the gift page, a gift for ${who} goes on to ${next}`, async () => {
  const {ctx, page} = await open('?first=words');
  await page.evaluate(([who, rel]) => {
    const s = JSON.parse(sessionStorage.getItem('hs-journey') || '{}');
    sessionStorage.setItem('hs-journey', JSON.stringify({...s, dog: 'Biscotti', breed: 'Beagle', pro: '', rel, who, spot: 'bed', tone: 'warm', hasPhoto: true, photoT: Date.now(), told: {who: true, spot: true, tone: true}, gifts: {mug: {on: true, variant: null}}}));
  }, [who, rel]);
  await page.goto(base + '/products/your-dogs-illustrated-mug?journey=1', {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.HSJourney && window.HSJourney.ask);
  await page.evaluate(() => window.HSJourney.ask());
  await page.waitForFunction(() => /ask=pro/.test(location.hash));
  await page.evaluate(() => document.querySelector('[data-hsj-pick="pro"][data-v="he"]').click());
  await page.waitForFunction((n) => new RegExp('ask=' + n).test(location.hash), next, {timeout: 5000});
  await ctx.close();
});

test('a double tap answers one question, and the words can be changed at the end', async () => {
  const {ctx, page, errors} = await open();
  await page.dblclick('[data-fw-v="self"]'); await page.waitForTimeout(500);
  assert.equal(await page.textContent('.hsj-fw__q'), 'Where does your dog rule the house?');
  assert.equal(await page.locator('[data-fw-v="bed"]').innerText(), 'Your side of the bed');
  await tap(page, 'feet'); await tap(page, 'sentimental');
  await page.click('[data-fw-again]');
  assert.equal(await page.locator('[data-fw-v="self"]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(errors, []); await ctx.close();
});

test('an order says which first screen its visit began on', async () => {
  for (const [first, want] of [['words', '/?first=words'], ['photo', '/?first=photo']]) {
    const {ctx, page, carts} = await open(`?first=${first}&utm_source=instagram&utm_medium=social&utm_campaign=first_${first}`);
    await page.waitForTimeout(150);
    assert.equal(carts.length, 1, 'one cart write, never two that could make two carts');
    assert.equal(carts[0].attributes.hs_landing, want); assert.equal(carts[0].attributes.utm_campaign, `first_${first}`);
    await ctx.close();
  }
  const {ctx, page, carts} = await open('?first=nonsense&utm_source=x'); await page.waitForTimeout(150);
  assert.equal(carts[0].attributes.hs_landing, '/'); await ctx.close();
});

test('without its script the button still opens the photo step', async () => {
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}});
  const page = await ctx.newPage();
  await page.route(/hs-first-words\.js/, (r) => r.abort());
  await page.route((url) => !url.href.startsWith(base) && !/^(data|blob):/.test(url.href), (r) => r.abort());
  await page.goto(base + '/?first=words', {waitUntil: 'load'});
  assert.equal(await page.textContent('[data-fw-line]'), LINES.warm.spot.couch);
  await page.click('[data-hsj-go="photo"]'); await page.waitForSelector('[data-hsj-screen="photo"]');
  await ctx.close();
});
