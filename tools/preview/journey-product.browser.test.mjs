// Journey mode on a gift page, photo first (Krish, 4 Nov: "one step at a time, non-duplicative, in the right
// order"; "Nothing on this page must randomly change size"). A buyer who chose the photo, the style and the gifts
// on the home page lands on /products/<gift>?journey=1: the photo goes to the painter once by itself, asking for
// the dog in the photo (recipes v19), nothing else on the page shows, the studio shows for a few seconds and the
// questions follow on the first gift; a later gift asks nothing; Teeinblue's framing box is saved, never shown;
// one free repaint; a photo that did not carry over gets one button; a page without a photo-first journey is the
// normal page. The rendered theme (render.mjs) with its Teeinblue stand-in, in Chromium; nothing leaves localhost.
//
//   node --test tools/preview/journey-product.browser.test.mjs
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'), shots = path.join(out, 'journey-product');
fs.mkdirSync(shots, {recursive: true});
if (!fs.existsSync(path.join(out, 'assets', 'hs-journey-choose.js'))) execFileSync(process.execPath, ['render.mjs'], {cwd: here, stdio: 'ignore'});
const PAGE_FOR = {'your-dogs-illustrated-mug': 'product-mug-native.html', 'your-dogs-portrait': 'product-portrait-native.html', 'your-dogs-personality-blanket': 'product-blanket-native.html'};
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json'};
const URLS = {print: '/products/your-dogs-portrait?journey=1&variant=58300000000001', mug: '/products/your-dogs-illustrated-mug?journey=1&variant=58300000000003', blanket: '/products/your-dogs-personality-blanket?journey=1'};
const GIFTS = {mug: {url: '/products/your-dogs-illustrated-mug', handle: 'your-dogs-illustrated-mug', price: 45}, blanket: {url: '/products/your-dogs-personality-blanket', handle: 'your-dogs-personality-blanket', price: 129}, print: {url: '/products/your-dogs-portrait', handle: 'your-dogs-portrait', price: 59}};
const STANDIN = '<script>(' + (() => {
  window.__sends = 0;
  // any moment the page stepped aside into journey mode, even one the gift page's script took back
  window.__jmFlash = false;
  new MutationObserver(() => { if (document.documentElement.classList.contains('hs-jm-on')) window.__jmFlash = true; }).observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
  // a painting request is hs2's upload lock reaching "sent", written just before the photo goes to Teeinblue;
  // the file field itself sees the photo more than once (the hand-over, then the cleaned photo)
  window.__painted = 0;
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { if (/^hs2-blanket-upload:/.test(k) && /"stage":"sent"/.test(v)) window.__painted++; return set.call(this, k, v); };
  // the rendered pages' own product ids, so hs2.js and the inline journey check use the same key
  const ids = {'your-dogs-illustrated-mug': 16160217956734, 'your-dogs-portrait': 16151384260990, 'your-dogs-personality-blanket': 16158073880958};
  const pid = ids[(location.pathname.split('/')[2] || '')];
  if (pid) window.ShopifyAnalytics = {meta: {product: {id: pid}}};
  document.addEventListener('change', e => { if (e.target.type === 'file' && e.target.files && e.target.files.length) window.__sends++; }, true);
  // Teeinblue on the live store can take well over five seconds to open its fields (5 Nov, ten real buyers)
  const slow = +(sessionStorage.getItem('__slowTib') || 0);
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => {
    const input = document.querySelector('#buy input.tee-photo-input');
    if (!input) return;
    input.id = 'tee-photo-standin';
    const photo = input.closest('.tee-field') || input.closest('.tee-photo');
    photo.classList.add('tee-field--photo');
    const field = (label, body) => { const d = document.createElement('div'); d.className = 'tee-field'; d.innerHTML = '<div class="tee-field__heading"><span>' + label + '</span></div>' + body; photo.before(d); };
    const pick = opts => '<select>' + opts.map(o => '<option>' + o + '</option>').join('') + '</select>';
    field('Personality', '<input type="text">');
    field('Artwork style', pick(['Cinematic', 'Painterly', 'Vintage screenprint', 'Comic book', 'Cut-paper collage', 'Fine ink drawing']));
    field('Artwork tone', pick(['Sentimental', 'Warm with a wink', 'Hilarious']));
    for (const name of ['Style direction', 'Tone direction', 'Energy']) field(name, '<input type="text" data-brief="' + name + '">');
    document.dispatchEvent(new Event('teeinblue-event-component-injected'));
  }, slow), true);
}).toString() + ')();</script>';
let server, base, browser, cart = [];
before(async () => {
  server = http.createServer((req, res) => {
    // a real page on this origin, for the photo store: an empty 404 can open the browser's own error page instead
    if (req.url === '/robots.txt') { res.writeHead(200, {'Content-Type': 'text/plain'}); return res.end('User-agent: *'); }
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/cart.js') { res.writeHead(200, {'Content-Type': 'application/json'}); return res.end(JSON.stringify({items: cart})); }
    if (u.pathname === '/__add') { cart.push({handle: u.searchParams.get('h')}); res.writeHead(200); return res.end('ok'); }
    if (u.pathname === '/cart') { res.writeHead(200, {'Content-Type': 'text/html'}); return res.end('<!doctype html><title>Cart</title>'); }
    if (u.pathname === '/__photo.jpg') { res.writeHead(200, {'Content-Type': 'image/jpeg'}); return res.end(fs.readFileSync(path.join(here, '../../assets/photos/pug-autumn-leaves.jpg'))); }
    let f = path.join(out, decodeURIComponent(u.pathname));
    if (u.pathname.includes('/assets/')) f = path.join(out, 'assets', u.pathname.split('/assets/')[1]);
    else if (u.pathname.startsWith('/products/')) f = path.join(out, PAGE_FOR[u.pathname.split('/')[2]] || 'missing');
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    // Shopify's own headers: no store page shows inside another
    if (u.pathname.startsWith('/products/')) { res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Content-Security-Policy', "frame-ancestors 'none'"); }
    res.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'});
    if (u.pathname.startsWith('/products/')) return res.end(fs.readFileSync(f, 'utf8').replace('<head>', '<head>' + STANDIN));
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

// what the home page hands over (hs-journey.js handOver): the photo's time, the style, the gifts in order, nothing else
async function open(size, {photo = true, journeyAge = 0, queue = ['print', 'mug'], answered = false, mode = 'photo-first', slowTib = 0, badPhoto = false, onKey = 0, spot = ''} = {}) {
  const ctx = await browser.newContext({viewport: size, isMobile: size.width < 900, hasTouch: true});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(u => !u.href.startsWith(base) && !/^(data|blob):/.test(u.href), r => r.abort());
  const t = Date.now() - 60000;
  await page.addInitScript(([t, photo, journeyAge, queue, URLS, GIFTS, answered, mode, slowTib, onKey, spot]) => {
    if (slowTib) sessionStorage.setItem('__slowTib', String(slowTib));
    if (sessionStorage.getItem('hs2-review')) return;
    sessionStorage.setItem('hs-artwork-choices-v1', JSON.stringify({version: 1, style: 'collage', tone: 'warm'}));
    const review = {dog: answered ? 'Mowgli' : '', person: answered ? 'Sam' : '', hs3_lines: answered ? {home: 'a', spot: 'b', together: 'c', meaning: 'd'} : null, hs3_copy_owner: 'generated', hs3_photo_t: photo ? t : 0,
      hs3_art_profile: null, hs3_energy: '', hs3_art_choices: {style: 'collage', tone: 'warm'}, hs_brief_input: {breed: '', pronoun: 'they', archetype: '', likeness: true, spot},
      hs_journey: {t: Date.now() - journeyAge, gift: queue[0], tone: 'warm', style: 'collage', queue: queue.map(g => ({gift: g, url: URLS[g]})), gifts: GIFTS, notes: {}, answered, compose: {url: '', ai: false}}};
    if (mode) review.hs_journey.mode = mode;
    // the page that remembers it opened from this journey (hs2.js journey(): one key per product)
    if (onKey) sessionStorage.setItem('hs2-journey-on:' + onKey, String(review.hs_journey.t));
    sessionStorage.setItem('hs2-review', JSON.stringify(review));
    // the home page's own answer to where the dog rules the house (asked after the feel since 5 Nov)
    if (spot && !answered) sessionStorage.setItem('hs-journey', JSON.stringify({spot, tone: 'warm', gifts: {}}));
    if (answered) sessionStorage.setItem('hs-journey', JSON.stringify({dog: 'Mowgli', breed: 'Border Collie', pro: 'he', rel: 'named', person: 'Sam', home: 'door', spot: 'couch', together: 'walk', meaning: 'best', tone: 'warm', noteDone: true, gifts: {}}));
  }, [t, photo, journeyAge, queue, URLS, GIFTS, answered, mode, slowTib, onKey, spot]);
  if (photo) {
    await page.goto(base + '/robots.txt');
    // a real dog photo, as the home page keeps it (a tiny one would be refused by the gift page's own check)
    // badPhoto: a file named like a photo that no browser can open, so the painter's preparation refuses it
    await page.evaluate(([t, badPhoto]) => (badPhoto ? Promise.resolve(new Blob([new Uint8Array(40000).fill(7)], {type: 'image/jpeg'})) : fetch('/__photo.jpg').then(r => r.blob())).then(b => new Promise((resolve, reject) => {
      const f = new File([b], 'dog.jpg', {type: 'image/jpeg'}); const o = indexedDB.open('hs2', 1);
      o.onupgradeneeded = () => o.result.createObjectStore('files');
      o.onerror = () => reject(o.error);
      o.onsuccess = () => { const tx = o.result.transaction('files', 'readwrite'); tx.objectStore('files').put({file: f, t}, 'headshot'); tx.oncomplete = () => { o.result.close(); resolve(); }; };
    })), [t, badPhoto]);
  }
  return {page, ctx, errors};
}
const PHONES = [{width: 320, height: 568}, {width: 360, height: 640}, {width: 375, height: 667}, {width: 390, height: 844}, {width: 412, height: 915}, {width: 430, height: 932}];
const fits = page => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1);
const paintDone = page => page.evaluate(() => {
  const a = document.querySelector('[data-hs-art]');
  a.setAttribute = function (k, v) { return Element.prototype.setAttribute.call(this, k, k === 'data-state' ? 'done' : v); };
  a.setAttribute('data-state', 'done');
  a.querySelector('[data-hs-art-result]').src = '/assets/hs-ex-style-screenprint.webp';
});
const ready = page => page.evaluate(() => {
  const a = document.querySelector('[data-hs2-artwork-accept]'), b = a.cloneNode(); let on = false;
  Object.defineProperty(b, 'checked', {get: () => on, set: v => { on = !!v; }}); a.replaceWith(b);
  document.querySelector('#buy #teeAtcButton').click = () => { fetch('/__add?h=' + location.pathname.split('/')[2]); };
});

for (const size of PHONES) test(`${size.width}x${size.height}: it paints once by itself, as the dog in the photo, shows the studio, then asks while it paints`, async () => {
  const {page, ctx, errors} = await open(size);
  try {
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    // the send is counted once the photo's preparation finishes, which a busy CI runner can take more than 1.5 s
    // to do (5 Nov, one run of PR #124): wait for it, then make sure no second send follows
    await page.waitForFunction(() => window.__painted >= 1, null, {timeout: 15000});
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => window.__painted), 1, 'the photo goes to the painter once');
    const view = await page.evaluate(() => {
      const panel = document.querySelector('[data-hs-jm]');
      return {panel: !panel.hidden, phase: panel.getAttribute('data-phase'), card: !!panel.querySelector('[data-hs-jm-paint] [data-hs-art]'), title: document.querySelector('[data-hs-jm-title]').textContent,
        asked: ['[data-hs-journey]', '[data-hs-art-choices]', '[data-hs-extras]', '[data-hs2-answers]', '.hs2-product__info select', '.tee-option', '.hs-jm-tile', '.hs-jm-dot']
          .filter(s => [...document.querySelectorAll(s)].some(e => { const r = e.getBoundingClientRect(); return r.height > 1 && r.width > 1 && r.bottom > 0 && !e.closest('#buy > :not(.hs-jm)'); }))};
    });
    assert.deepEqual(view, {panel: true, phase: 'studio', card: true, title: 'Painting your dog', asked: []});
    // recipes v19: the painter is asked for the dog in the photo, with no scene from answers not given yet
    const brief = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-brief]')].map(i => [i.getAttribute('data-brief'), i.value])));
    assert.match(brief.Energy, /^The face and build are locked to the photo/);
    assert.match(brief['Tone direction'], /^Mood: happy and easy, with a small wink\./);
    assert.doesNotMatch(brief['Tone direction'], /walk|side-eye|brow/);
    assert.match(brief['Style direction'], /^a cut-paper collage\./);
    assert.ok(await fits(page), 'no scrolling while it paints');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, size.width + '-studio.png')});
    // a few seconds later, the questions, with the painting badge in the header
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 10000});
    assert.equal(await page.locator('[data-hsj-screen="name"] [data-hsj-paint]').count(), 1);
    assert.ok(await fits(page), 'the first question fits');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, size.width + '-ask.png')});
    // the painting lands while they answer: the badge shows it, and the questions stay put
    await paintDone(page);
    await page.waitForFunction(() => document.querySelector('[data-hsj-paint]').classList.contains('is-done'), null, {timeout: 5000});
    assert.match(page.url(), /ask=name/);
    // a reload part way through goes straight back to the questions, and never paints again
    await page.reload();
    await page.waitForFunction(() => /ask=name/.test(location.hash) && document.querySelector('[data-hsj-screen="name"]'), null, {timeout: 10000});
    assert.equal(await page.evaluate(() => window.__painted), 0, 'no resend on a reload');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// recipes v20 (Krish, 5 Nov: "one question on the home page"): where the dog rules the house is answered before the
// gift page, stages the painting, and is not asked again; a journey begun before the move still asks it, for the note
test('the place from the home page paints the scene and is not asked again; an older journey still asks it', async () => {
  const pickQ = (page, g, v) => page.locator(`[data-hsj-pick="${g}"][data-v="${v}"]`).click();
  const walk = async page => {
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 15000});
    await page.locator('[data-hsj-name]').fill('Pickles'); await page.locator('[data-hsj-next]').click();
    await pickQ(page, 'breed', 'Pug'); await pickQ(page, 'pro', 'she');
    await page.waitForSelector('[data-hsj-screen="person"]');
    await page.locator('[data-hsj-person]').fill('Mom'); await page.locator('[data-hsj-next]').click();
    await page.waitForSelector('[data-hsj-screen="home"]'); await pickQ(page, 'home', 'door');
    await page.waitForFunction(() => /ask=(spot|together)/.test(location.hash), null, {timeout: 5000});
    return page.evaluate(() => /ask=(\w+)/.exec(location.hash)[1]);
  };
  {
    const {page, ctx, errors} = await open({width: 390, height: 844}, {spot: 'bed'});
    try {
      await page.goto(base + URLS.print);
      await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
      const tone = await page.evaluate(() => document.querySelector('[data-brief="Tone direction"]').value);
      assert.match(tone, /^Mood: happy and easy, with a small wink\./);
      assert.match(tone.split('Camera:')[0], /Scene: on the bed in a bright bedroom at home/, 'the painting is staged where the dog rules');
      assert.equal(await walk(page), 'together', 'the spot is not asked twice');
      const answers = await page.evaluate(() => JSON.parse(sessionStorage.getItem('hs2-review')).hs_answers || '');
      assert.match(answers, /spot: bed/, 'the note still gets the place');
      assert.deepEqual(errors, []);
    } finally { await ctx.close(); }
  }
  {
    const {page, ctx, errors} = await open({width: 390, height: 844});
    try {
      await page.goto(base + URLS.print);
      await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
      assert.equal(await walk(page), 'spot', 'a journey without the place asks it here');
      assert.deepEqual(errors, []);
    } finally { await ctx.close(); }
  }
});

test('a later gift: the same studio, nothing asked, the framing box saved unseen, the painting on the product, and the cart', async () => {
  cart = [];
  const {page, ctx, errors} = await open({width: 390, height: 844}, {queue: ['print', 'mug'], answered: true});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    assert.equal(await page.textContent('[data-hs-jm-title]'), 'Now the mug');
    assert.match(await page.textContent('[data-hs-jm-step]'), /gift 2 of 2/);
    const dock = await page.evaluate(() => Math.round(document.querySelector('[data-hs-jm-frame] .hsj-dock').getBoundingClientRect().top));
    // Teeinblue's framing box opens when the painting is back: saved as the painter framed it, never shown
    await page.evaluate(() => { const d = document.createElement('div'); d.className = 'vm--container'; d.innerHTML = '<div class="vm--modal"><button type="button" class="tee-btn">Cancel</button><button type="button" class="tee-btn">Save</button></div>'; d.querySelectorAll('button')[1].addEventListener('click', () => { window.__saved = (window.__saved || 0) + 1; d.remove(); }); document.body.appendChild(d); window.__shown = getComputedStyle(d).opacity; });
    await page.waitForFunction(() => window.__saved === 1 && !document.querySelector('.vm--container'), null, {timeout: 5000});
    assert.equal(await page.evaluate(() => window.__shown), '0', 'the framing box is never seen');
    await page.waitForTimeout(6500);
    assert.equal(await page.evaluate(() => /ask=/.test(location.hash)), false, 'nothing is asked again');
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 6000});
    assert.equal(await page.textContent('[data-hs-jm-title]'), 'Mowgli on the mug');
    assert.equal(await page.evaluate(() => Math.round(document.querySelector('[data-hs-jm-frame] .hsj-dock').getBoundingClientRect().top)), dock, 'the dock stays put as the painting lands');
    assert.ok(await fits(page));
    // the close-up is the painting itself
    await page.click('[data-hs-jm-view="close"]');
    assert.equal(await page.evaluate(() => !document.querySelector('[data-hs-jm-close]').hidden && /hs-ex-style-screenprint/.test(document.querySelector('[data-hs-jm-close] img').src)), true);
    // the whole print, never a crop (5 Nov judges: a zoomed close-up cut the mug dog's face off at the frame edge)
    assert.equal((await page.textContent('[data-hs-jm-view="close"]')).trim(), 'Whole print');
    const whole = await page.evaluate(() => { const img = document.querySelector('[data-hs-jm-close] img'), s = getComputedStyle(img), box = document.querySelector('.hs-jm__square').getBoundingClientRect(), r = img.getBoundingClientRect();
      return {fit: s.objectFit, transform: s.transform, inside: r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1}; });
    assert.deepEqual(whole, {fit: 'contain', transform: 'none', inside: true});
    assert.equal(await page.textContent('[data-hs-jm-sub]'), 'Turn it with the arrows, or see the whole print.', 'the line under the title is short, so the picture gets the room');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '390-reveal-later.png')});
    // the last gift's reveal says the Christmas date from the store's own deadline, and only until that day ends
    await page.evaluate(() => document.querySelector('[data-hs2-memo]').setAttribute('data-deadline', '2099-12-04'));
    await page.waitForFunction(() => document.querySelector('[data-hs-jm-line]').textContent === 'Christmas delivery: order by December 4.', null, {timeout: 3000});
    await page.evaluate(() => document.querySelector('[data-hs2-memo]').setAttribute('data-deadline', '2020-12-04'));
    await page.waitForFunction(() => document.querySelector('[data-hs-jm-line]').textContent === '', null, {timeout: 3000});
    await ready(page);
    assert.equal(await page.isDisabled('[data-hs-jm-add]'), true, 'no add before the tick');
    await page.check('[data-hs-jm-tick]');
    await page.click('[data-hs-jm-add]');
    // the add says what it is doing (5 Nov judges: 15 to 40 seconds with only a dot on the button)
    assert.equal(await page.textContent('[data-hs-jm-line]'), 'Adding it to your cart. Up to a minute.');
    await page.waitForURL(/\/cart$/, {timeout: 15000});
    assert.deepEqual(cart.map(i => i.handle), ['your-dogs-illustrated-mug']);
    assert.deepEqual(errors, []);
  } finally { cart = []; await ctx.close(); }
});

test('one free repaint: the same photo once more, then the link is gone', async () => {
  const {page, ctx} = await open({width: 390, height: 844}, {queue: ['blanket'], answered: true});
  try {
    await page.goto(base + URLS.blanket);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await paintDone(page);
    // hs2 offers the repaint once the painting is saved; the stand-in says it is
    await page.evaluate(() => { window.__hs2api.journeyRepaintLeft = () => !window.__repainted; window.__hs2api.journeyRepaint = () => { window.__repainted = true; window.__painted++; return true; }; });
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    await page.waitForFunction(() => document.querySelector('[data-hs-jm-repaint]').style.visibility !== 'hidden');
    await page.click('[data-hs-jm-repaint]');
    await page.click('[data-hs-jm-again]');
    assert.equal(await page.evaluate(() => window.__painted), 2);
    await page.waitForSelector('[data-hs-jm][data-phase="wait"]');
    await page.evaluate(() => { document.querySelector('[data-hs-art-result]').src = '/assets/hs-ex-style-comic.webp'; });
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 6000});
    assert.equal(await page.evaluate(() => document.querySelector('[data-hs-jm-repaint]').style.visibility), 'hidden', 'one repaint only');
  } finally { await ctx.close(); }
});

test('a painter that takes 9 seconds to open: the photo is never called lost, and it paints once when the painter opens', async () => {
  const {page, ctx, errors} = await open({width: 390, height: 844}, {slowTib: 9000});
  try {
    await page.goto(base + URLS.print);
    await page.evaluate(() => { window.__phases = []; new MutationObserver(() => { const p = document.querySelector('[data-hs-jm]').getAttribute('data-phase'); if (window.__phases[window.__phases.length - 1] !== p) window.__phases.push(p); }).observe(document.querySelector('[data-hs-jm]'), {attributes: true, attributeFilter: ['data-phase']}); });
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 20000});
    await page.waitForTimeout(1500);
    const phases = await page.evaluate(() => window.__phases);
    assert.ok(!phases.includes('nophoto'), 'never told the photo is lost: ' + phases.join(' > '));
    assert.equal(await page.evaluate(() => window.__painted), 1, 'one painting');
    assert.equal(await page.evaluate(() => window.__hs2api.journeyStatus()), 'sent');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test("a photo that did not carry over: one button opens Teeinblue's picker, and the automatic send stands down", async () => {
  const {page, ctx} = await open({width: 390, height: 844}, {photo: false});
  try {
    await page.goto(base + URLS.print);
    await page.waitForSelector('[data-hs-jm][data-phase="nophoto"]', {timeout: 12000});
    assert.equal(await page.textContent('[data-hs-jm-add]'), "Choose your dog's photo");
    assert.ok(await fits(page));
    await page.evaluate(() => { window.__picked = 0; document.querySelectorAll('#buy input[type=file]').forEach(i => i.addEventListener('click', e => { e.preventDefault(); window.__picked++; })); });
    await page.click('[data-hs-jm-add]');
    assert.equal(await page.evaluate(() => window.__picked), 1, "Teeinblue's own photo field opens");
    assert.ok(await page.evaluate(() => Object.keys(sessionStorage).some(k => k.startsWith('hs2-journey-sent:'))), 'no automatic send after a pick');
  } finally { await ctx.close(); }
});

test('without a photo-first journey (no ?journey=1, a stale one, or one from before photo first) the gift page is the normal page', async () => {
  for (const [url, opts] of [[URLS.print.replace('journey=1&', ''), {}], [URLS.print, {journeyAge: 7 * 36e5}], [URLS.print, {mode: ''}]]) {
    const {page, ctx} = await open({width: 390, height: 844}, opts);
    try {
      await page.goto(base + url);
      await page.waitForTimeout(2500);
      const s = await page.evaluate(() => ({panel: !document.querySelector('[data-hs-jm]').hidden, on: document.documentElement.classList.contains('hs-jm-on')}));
      assert.deepEqual(s, {panel: false, on: false}, url + ' ' + JSON.stringify(opts));
    } finally { await ctx.close(); }
  }
});

test("Teeinblue's ?variant= address after an option change keeps journey mode on a reload", async () => {
  const {page, ctx} = await open({width: 390, height: 844});
  try {
    await page.goto(base + URLS.print);
    await page.waitForSelector('[data-hs-jm]:not([hidden])');
    await page.goto(base + '/products/your-dogs-portrait?variant=58300000000009');
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => !document.querySelector('[data-hs-jm]').hidden), true);
  } finally { await ctx.close(); }
});

test('desktop: the journey card, the painting beside the headline, nothing scrolls', async () => {
  const {page, ctx} = await open({width: 1440, height: 900}, {queue: ['mug'], answered: true});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    assert.ok(await fits(page));
    await paintDone(page);
    // the studio always shows for its few seconds first (Krish, 4 Nov), then the painting
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    assert.ok(await fits(page));
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '1440-reveal.png')});
  } finally { await ctx.close(); }
});

// 5 Nov, ten buyers on the live store: the portrait's and the blanket's first add failed while hs2.js registered
// the painting for checkout ("Checkout artwork is not ready"), and a second tap went through
for (const [name, fails, lands] of [['a slow checkout copy: the dock says what hs2 says, and one more press goes through by itself', 1, true],
  ['a checkout copy that fails twice: hs2 words in the dock, no third press', 2, false]]) test(name, async () => {
  cart = [];
  const {page, ctx} = await open({width: 390, height: 844}, {queue: ['blanket'], answered: true});
  try {
    await page.goto(base + URLS.blanket);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await page.waitForTimeout(6500);
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 6000});
    await ready(page);
    // hs2's checkout step, as the live store showed it: its words go in a line after Teeinblue's button
    await page.evaluate(fails => {
      const atc = document.querySelector('#buy #teeAtcButton'), say = text => { let n = document.querySelector('[data-hs2-add-note]'); if (!n) { n = document.createElement('p'); n.setAttribute('data-hs2-add-note', ''); atc.after(n); } n.textContent = text; n.hidden = !text; };
      window.__presses = 0;
      atc.click = () => {
        window.__presses++;
        say("Getting Mowgli's picture ready.");
        setTimeout(() => { if (window.__presses <= fails) say('Checkout artwork is not ready. Please try Add to cart again. Your saved artwork does not need another upload.'); else { say(''); fetch('/__add?h=' + location.pathname.split('/')[2]); } }, 2500);
      };
    }, fails);
    await page.check('[data-hs-jm-tick]');
    await page.click('[data-hs-jm-add]');
    await page.waitForFunction(() => /picture ready/.test(document.querySelector('[data-hs-jm-line]').textContent), null, {timeout: 5000});
    if (lands) {
      await page.waitForURL(/\/cart$/, {timeout: 20000});
      assert.deepEqual(cart.map(i => i.handle), ['your-dogs-personality-blanket'], 'one line, after one tap');
    } else {
      // the second failure is said once, in one short line: one more tap from the buyer
      await page.waitForFunction(() => document.querySelector('[data-hs-jm-line]').textContent === 'Not added yet. Tap Add to cart again.', null, {timeout: 20000});
      await page.waitForTimeout(2500);
      assert.equal(await page.evaluate(() => window.__presses), 2, 'one automatic press, never a third');
      assert.equal(await page.isDisabled('[data-hs-jm-add]'), false, 'the buyer can try again');
      assert.deepEqual(cart, []);
    }
  } finally { cart = []; await ctx.close(); }
});

// 5 Nov, a test buyer on the live store: a reload, then Back and Forward, and eight minutes on "Almost there". Then Krish,
// the same night: "Incredibly unstable painting ux" (a gift came back to "Still painting" and a greyed-out add). The
// painting asked for by the gone page never arrives here, so the same photo goes again by itself, once per gift and
// journey; a second time, the page says so and one tap paints it again.
test('a reload mid-paint: it paints again by itself, once; a second reload says so, and one tap paints it again', async () => {
  const {page, ctx, errors} = await open({width: 390, height: 844}, {queue: ['blanket'], answered: true});
  try {
    await page.goto(base + URLS.blanket);
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 30000});
    await page.reload();
    await page.waitForSelector('[data-hs-jm]:not([hidden])');
    await page.waitForTimeout(3000);
    assert.equal(await page.evaluate(() => window.__painted), 0, 'nothing in the first seconds, while Teeinblue might bring the painting back');
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 30000});
    await page.waitForTimeout(3000);
    assert.equal(await page.evaluate(() => window.__painted), 1, 'once, by itself');
    assert.notEqual(await page.getAttribute('[data-hs-jm]', 'data-phase'), 'stopped', 'never "The painting stopped" the first time');
    // a second reload of the same gift: no second automatic painting, the page says so and waits for one tap
    await page.reload();
    await page.waitForSelector('[data-hs-jm]:not([hidden])');
    await page.waitForSelector('[data-hs-jm][data-phase="stopped"]', {timeout: 40000});
    assert.equal(await page.evaluate(() => window.__painted), 0);
    assert.equal(await page.textContent('[data-hs-jm-title]'), 'The painting stopped');
    assert.equal((await page.textContent('[data-hs-jm-add]')).trim(), 'Paint it again');
    assert.ok(await fits(page));
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '390-stopped.png')});
    await page.click('[data-hs-jm-add]');
    // the same photo goes through the device check again first (up to its own 10 s ceiling)
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 30000});
    await page.waitForSelector('[data-hs-jm][data-phase="wait"]');
    await page.waitForTimeout(3000);
    assert.equal(await page.evaluate(() => window.__painted), 1, 'one new painting');
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 8000});
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test('320 px phone: another breed, typed, shows its suggestions above the button, and one tap answers it', async () => {
  // 5 Nov, a test buyer on the live store: typing "Labradoodle" on a small phone put the suggestions under the button
  const {page, ctx, errors} = await open({width: 320, height: 568});
  try {
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 15000});
    await page.fill('[data-hsj-name]', 'Barky');
    await page.click('[data-hsj-next]');
    await page.waitForSelector('[data-hsj-screen="breed"]');
    await page.click('[data-hsj-pick="breed"][data-v="__other"]');
    await page.fill('[data-hsj-breed-search]', 'Labra');
    await page.waitForSelector('[data-hsj-breed-list] button');
    const room = await page.evaluate(() => {
      const s = document.querySelector('[data-hsj-breed-list] button').getBoundingClientRect(), d = [...document.querySelectorAll('.hsj-dock')].map(e => e.getBoundingClientRect()).filter(r => r.height > 0 && r.top > 0)[0];
      return {suggestionBottom: Math.round(s.bottom), dockTop: Math.round(d.top)};
    });
    assert.ok(room.suggestionBottom <= room.dockTop, 'the first suggestion clears the button: ' + JSON.stringify(room));
    assert.ok(await fits(page));
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '320-breed-search.png')});
    await page.locator('[data-hsj-breed-list] button').first().click();
    await page.waitForFunction(() => /ask=pro/.test(location.hash), null, {timeout: 5000});
    // back to the breed: the typed breed is the one chosen, and the list is one tap away
    await page.goBack();
    await page.waitForSelector('[data-hsj-screen="breed"] [data-hsj-pick="breed"][data-v="__other"].is-on');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// 5 Nov review: on 601 to 700 px tall phones the picture covered the support line and the free repaint sat under the dock
for (const size of [{width: 360, height: 640}, {width: 375, height: 667}, {width: 390, height: 700}, {width: 320, height: 568}, {width: 412, height: 915}]) test(`${size.width}x${size.height}: the reveal keeps the words, the picture, the repaint and the dock apart`, async () => {
  for (const gift of ['mug', 'print', 'blanket']) {
    const {page, ctx} = await open(size, {queue: [gift], answered: true});
    try {
      await page.goto(base + URLS[gift]);
      await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
      await paintDone(page);
      await page.evaluate(() => { window.__hs2api.journeyRepaintLeft = () => true; });
      await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
      await page.waitForFunction(() => document.querySelector('[data-hs-jm-repaint]').style.visibility !== 'hidden');
      // the theme's font, then a wide fallback font (GitHub's runner, 5 Nov: the view chips wrapped to a second row
      // and pushed the repaint link into the dock on a 320 px phone)
      for (const font of ['theme', 'wide']) {
        if (font === 'wide') await page.addStyleTag({content: '[data-hs-jm-frame], [data-hs-jm-frame] * { font-family: "DejaVu Sans", Verdana, "Liberation Sans", sans-serif !important; }'});
        await page.waitForTimeout(400);
        const r = await page.evaluate(() => {
          const box = s => { const e = document.querySelector(s); const b = e && e.getBoundingClientRect(); return b && b.height ? {top: Math.round(b.top), bottom: Math.round(b.bottom)} : null; };
          const sub = box('[data-hs-jm-frame] [data-hs-jm-sub]'), pic = box('[data-hs-jm-reveal] .hs-jm__square') || box('[data-hs-jm-reveal]'), rep = box('[data-hs-jm-repaint]'), dock = box('[data-hs-jm-frame] .hsj-dock'), views = box('.hs-jm__views');
          const repTop = rep && document.elementFromPoint(160, Math.round((rep.top + rep.bottom) / 2));
          return {sub, pic, views, rep, dock, repHit: !!(repTop && repTop.closest('[data-hs-jm-repaint]')), scroll: document.documentElement.scrollHeight <= innerHeight + 1};
        });
        const where = `${size.width}x${size.height} ${gift} (${font} font): ${JSON.stringify(r)}`;
        if (r.sub) assert.ok(r.pic.top >= r.sub.bottom - 1, 'the picture clears the words: ' + where);
        assert.ok(r.views.bottom - r.views.top <= 46, 'the view chips stay on one row: ' + where);
        assert.ok(await page.evaluate(() => [...document.querySelectorAll('.hs-jm__views .hsj-chip')].every(c => { const b = c.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && c.scrollWidth <= c.clientWidth + 1; })), 'every view chip is whole and on the screen: ' + where);
        assert.ok(r.rep.bottom <= r.dock.top + 1, 'the repaint link clears the dock: ' + where);
        assert.ok(r.repHit, 'the repaint link can be tapped: ' + where);
        assert.ok(r.scroll, 'nothing scrolls: ' + where);
      }
    } finally { await ctx.close(); }
  }
});

// 5 Nov review: a photo refused after it left (the painter could not prepare it, the photo field was redrawn, or the
// send vanished) used to leave the buyer on "Almost there" for ever, the reason in a note spot journey mode hides.
// The page now says why, with one way on: the same photo again where there is an "It's my dog" override, otherwise
// Teeinblue's own photo field.
test('a photo the painter refuses after it was sent: the page says so, and one tap chooses another photo', async () => {
  const {page, ctx, errors} = await open({width: 390, height: 844}, {queue: ['print', 'mug'], answered: true, badPhoto: true});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForSelector('[data-hs-jm][data-phase="refused"]', {timeout: 30000});
    assert.equal(await page.evaluate(() => window.__hs2api.journeyStatus()), 'refused');
    assert.equal(await page.textContent('[data-hs-jm-title]'), "This photo didn't go through");
    assert.ok((await page.textContent('[data-hs-jm-sub]')).trim().length > 10, 'the reason is said');
    assert.equal((await page.textContent('[data-hs-jm-add]')).trim(), 'Choose another photo');
    assert.equal(await page.isDisabled('[data-hs-jm-add]'), false);
    assert.ok(await fits(page));
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '390-refused.png')});
    await page.evaluate(() => { window.__picked = 0; document.querySelectorAll('#buy input[type=file]').forEach(i => i.addEventListener('click', e => { e.preventDefault(); window.__picked++; })); });
    await page.click('[data-hs-jm-add]');
    assert.equal(await page.evaluate(() => window.__picked), 1, "Teeinblue's own photo field opens");
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => window.__hs2api.journeyStatus()), 'picked', 'the pick is not overwritten by the automatic send');
    assert.notEqual(await page.getAttribute('[data-hs-jm]', 'data-phase'), 'refused');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test("a refusal with an \"It's my dog\" override: one tap sends the same photo again, once", async () => {
  const {page, ctx} = await open({width: 390, height: 844}, {queue: ['print', 'mug'], answered: true, slowTib: 600000});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    // what hs2.js journeyRefused() leaves when its own check refused the photo and offered the override
    await page.evaluate(() => { const api = window.__hs2api; let st = 'refused'; window.__overrides = 0;
      api.journeyStatus = () => st; api.journeyNote = () => ({text: "We couldn't find a dog in this photo.", override: st === 'refused'}); api.journeyOverride = () => { window.__overrides++; st = 'sent'; return true; }; });
    await page.waitForSelector('[data-hs-jm][data-phase="refused"]', {timeout: 12000});
    assert.equal(await page.textContent('[data-hs-jm-sub]'), "We couldn't find a dog in this photo.");
    assert.equal((await page.textContent('[data-hs-jm-add]')).trim(), "It's my dog. Paint it.");
    await page.click('[data-hs-jm-add]');
    await page.waitForSelector('[data-hs-jm][data-phase="wait"]', {timeout: 6000});
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => window.__overrides), 1, 'the same photo goes once more');
    assert.equal(await page.getAttribute('[data-hs-jm]', 'data-phase'), 'wait');
  } finally { await ctx.close(); }
});

test("a painter that never starts: the page says so, and one tap reloads it", async () => {
  const {page, ctx} = await open({width: 390, height: 844}, {queue: ['print', 'mug'], answered: true, slowTib: 600000});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    // hs2.js reports 'stuck' when the painter has not opened in the 90 seconds the send waits
    await page.evaluate(() => { window.__hs2api.journeyStatus = () => 'stuck'; window.__before = 1; });
    await page.waitForSelector('[data-hs-jm][data-phase="stuck"]', {timeout: 12000});
    assert.equal(await page.textContent('[data-hs-jm-title]'), "The painter didn't start");
    assert.equal((await page.textContent('[data-hs-jm-add]')).trim(), 'Reload the page');
    assert.ok(await fits(page));
    await Promise.all([page.waitForEvent('load'), page.click('[data-hs-jm-add]')]);
    assert.equal(await page.evaluate(() => window.__before), undefined, 'the page reloaded');
  } finally { await ctx.close(); }
});

test('Back to a gift already added from this journey: it says it is in the cart, and nothing paints again', async () => {
  cart = [];
  const {page, ctx, errors} = await open({width: 390, height: 844}, {queue: ['mug', 'print'], answered: true});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    await ready(page);
    await page.check('[data-hs-jm-tick]');
    await page.click('[data-hs-jm-add]');
    await page.waitForURL(/your-dogs-portrait/, {timeout: 15000, waitUntil: 'commit'});
    // Back only once the next page has loaded: pressing it mid-commit loses the page in the driver, not the buyer's
    await page.waitForLoadState('domcontentloaded');
    await page.goBack({waitUntil: 'domcontentloaded'});
    await page.waitForSelector('[data-hs-jm][data-phase="added"]', {timeout: 12000});
    assert.equal(await page.textContent('[data-hs-jm-title]'), "Mowgli's mug is in your cart");
    // the saved painting is on the card, with none of the card's own controls (5 Nov, Krish's phone: an unticked
    // "Yes, this is Mowgli" and "See it full size" under "Mowgli's mug is in your cart")
    await paintDone(page);
    // as on the live store, where the saved painting keeps hs2's card on show with its finished-state controls
    await page.evaluate(() => {
      const card = document.querySelector('[data-hs-art]');
      Object.defineProperty(card, 'hidden', {get: () => false, set: () => {}, configurable: true}); card.removeAttribute('hidden');
      card.querySelectorAll('[data-hs2-artwork-accept-wrap], [data-hs2-artwork-source], [data-hs-art-done]').forEach(e => { Object.defineProperty(e, 'hidden', {get: () => false, set: () => {}, configurable: true}); e.removeAttribute('hidden'); });
    });
    await page.waitForTimeout(300);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[data-hs-jm-paint] .hs-art__accept, [data-hs-jm-paint] .hs-art__full, [data-hs-jm-paint] .hs-art__redo')].filter(e => e.getClientRects().length).map(e => e.className)), [], 'no card controls on the added screen');
    await page.screenshot({path: path.join(shots, '390-added.png')});
    assert.equal((await page.textContent('[data-hs-jm-add]')).trim(), 'Next: the portrait');
    await page.waitForTimeout(2000);
    assert.equal(await page.evaluate(() => window.__painted || 0), 0, 'no second painting');
    assert.deepEqual(cart.map(i => i.handle), ['your-dogs-illustrated-mug'], 'one mug in the cart');
    await page.click('[data-hs-jm-add]');
    await page.waitForURL(/your-dogs-portrait/, {timeout: 15000, waitUntil: 'commit'});
    await page.waitForLoadState('domcontentloaded');
    // the mug taken out of the cart: Back to its page offers it again, never "in your cart" (review, 5 Nov)
    cart = [];
    await page.goBack({waitUntil: 'domcontentloaded'});
    await page.waitForFunction(() => { const p = document.querySelector('[data-hs-jm]').getAttribute('data-phase'); return p && p !== 'added'; }, null, {timeout: 12000});
    assert.notEqual(await page.textContent('[data-hs-jm-title]'), "Mowgli's mug is in your cart");
    assert.deepEqual(errors, []);
  } finally { cart = []; await ctx.close(); }
});

// Safari and Firefox restore the page from their page cache on Back: the add had finished and the page had moved
// on, so it says the gift is in the cart, never a busy button (review, 5 Nov)
test('Back from the page cache after an add: the gift says it is in the cart, and the button is free', async () => {
  cart = [{handle: 'your-dogs-illustrated-mug'}];
  const {page, ctx, errors} = await open({width: 390, height: 844}, {queue: ['mug', 'print'], answered: true});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    // the moment the page left: the add done and recorded, the button still busy
    await page.evaluate(() => { const j = JSON.parse(sessionStorage.getItem('hs2-review')).hs_journey; sessionStorage.setItem('hs-jm-added:your-dogs-illustrated-mug:' + j.t, '1');
      const b = document.querySelector('[data-hs-jm-add]'); b.disabled = true; b.classList.add('is-busy');
      window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true})); });
    await page.waitForSelector('[data-hs-jm][data-phase="added"]', {timeout: 3000});
    assert.deepEqual(await page.evaluate(() => { const b = document.querySelector('[data-hs-jm-add]'); return {busy: b.classList.contains('is-busy'), off: b.disabled, label: b.textContent.trim()}; }), {busy: false, off: false, label: 'Next: the portrait'});
    assert.deepEqual(errors, []);
  } finally { cart = []; await ctx.close(); }
});

// the page as the server sends it, before any script: the easel at the gift's own shape, and no claim that the
// photo has gone (review, 5 Nov: it painted at 5:6 and then snapped, and said "Your photo is with the painter")
test('the studio as the server sends it: the easel at the gift\'s shape, and nothing said before it is true', () => {
  for (const [page, ratio] of [['product-mug-native.html', '3 / 2'], ['product-portrait-native.html', '2 / 3'], ['product-blanket-native.html', '5 / 6']]) {
    const html = fs.readFileSync(path.join(out, page), 'utf8');
    assert.match(html, new RegExp('data-hs-jm-easel style="--hs-art-ratio: ' + ratio.replace(/ /g, ' ') + ';'), page);
    // the studio's line is true from the first paint, before the photo has gone (Krish's default, 5 Nov: the earlier
    // "The painter is getting ready." read as a checking screen; the copy changed on purpose)
    assert.match(html, /data-hs-jm-sub>A few quick questions while your painting starts\.</, page);
    assert.doesNotMatch(html.slice(html.indexOf('data-hs-jm '), html.indexOf('data-hsj-mode')), /checking|getting ready|has started|is painting/i, page);
    assert.doesNotMatch(html.slice(html.indexOf('data-hs-jm '), html.indexOf('data-hsj-mode')), /with the painter/, page);
    assert.ok(html.indexOf('hs-wait.css') < html.indexOf('data-hs-jm-easel'), page + ': the wait styles come before the easel');
  }
});

test("Back after the questions steps past them in one press, and another gift's journey key never turns this page", async () => {
  const {page, ctx} = await open({width: 390, height: 844}, {queue: ['print', 'mug'], answered: true});
  try {
    await page.goto(base + URLS.mug);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    // the question screens' history entries, then the address hs-journey.js leaves when the note is done
    await page.evaluate(() => { history.pushState(null, '', '#ask=name'); history.pushState(null, '', '#ask=words'); history.replaceState(null, '', location.pathname + location.search); });
    await page.goBack({waitUntil: 'commit'}).catch(() => {});
    await page.waitForFunction(() => !location.hash, null, {timeout: 5000});
    await page.waitForTimeout(800);
    assert.equal(await page.evaluate(() => location.hash), '', 'not back on a question');
    assert.match(page.url(), /your-dogs-illustrated-mug/);
  } finally { await ctx.close(); }
  // the portrait opened without ?journey=1 while only the mug remembers this journey: the normal page, never a flash
  const other = await open({width: 390, height: 844}, {onKey: 16160217956734});
  try {
    await other.page.goto(base + URLS.print.replace('journey=1&', ''));
    await other.page.waitForTimeout(2500);
    assert.deepEqual(await other.page.evaluate(() => ({panel: !document.querySelector('[data-hs-jm]').hidden, on: document.documentElement.classList.contains('hs-jm-on'), flash: window.__jmFlash})), {panel: false, on: false, flash: false});
  } finally { await other.ctx.close(); }
  // its own key does
  const own = await open({width: 390, height: 844}, {onKey: 16151384260990});
  try {
    await own.page.goto(base + URLS.print.replace('journey=1&', ''));
    await own.page.waitForSelector('[data-hs-jm]:not([hidden])', {timeout: 8000});
  } finally { await own.ctx.close(); }
  // the cart's "Make another version" link for that same gift: the normal page with its redo, never the panel, and
  // nothing paints by itself (5 Nov, the cart drawer's review: journey mode hid the redo)
  const redo = await open({width: 390, height: 844}, {onKey: 16151384260990});
  try {
    await redo.page.goto(base + URLS.print.replace('journey=1&', '') + '&redo=123e4567-e89b-42d3-a456-426614174000');
    await redo.page.waitForTimeout(2500);
    assert.deepEqual(await redo.page.evaluate(() => ({panel: !document.querySelector('[data-hs-jm]').hidden, on: document.documentElement.classList.contains('hs-jm-on'), journey: !!(window.__hs2api && window.__hs2api.journey && window.__hs2api.journey()), painted: window.__painted})),
      {panel: false, on: false, journey: false, painted: 0});
  } finally { await redo.ctx.close(); }
});

// 5 Nov judges (nine of eleven buyers): "Painting your dog" sat empty, a title and a Next button, until the painter
// opened. The studio now shows the buyer's own photo on the easel from the first paint of the page, at the size the
// painting card will take, and the card takes its place without a jump.
for (const size of [{width: 320, height: 568}, {width: 390, height: 844}]) test(`${size.width}x${size.height}: the studio is never an empty frame while the painter opens`, async () => {
  const {page, ctx, errors} = await open(size, {slowTib: 9000});
  try {
    await page.goto(base + URLS.print, {waitUntil: 'commit'});
    const filled = () => page.evaluate(() => {
      const box = document.querySelector('[data-hs-jm-paint]');
      if (!box || document.querySelector('[data-hs-jm]').hidden) return null;
      const seen = [...box.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width >= 80 && r.height >= 80 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.5; });
      return {seen: seen.length, words: document.querySelector('[data-hs-jm-paint]').innerText.trim().length};
    });
    await page.waitForSelector('[data-hs-jm]:not([hidden])', {timeout: 8000});
    for (const at of [300, 2500]) {
      await page.waitForTimeout(at === 300 ? 300 : 2200);
      const f = await filled();
      assert.ok(f && f.seen > 0, at + ' ms: something to look at on the easel ' + JSON.stringify(f));
      assert.ok(f.words > 10, at + ' ms: a line from the studio ' + JSON.stringify(f));
    }
    assert.equal(await page.evaluate(() => window.__painted), 0, 'the painter has not opened yet');
    // the buyer's photo is on the easel, and the brush stays over it (review, 5 Nov: the photo hid the brush)
    assert.deepEqual(await page.evaluate(() => { const e = document.querySelector('[data-hs-jm-easel]'), ph = e.querySelector('[data-hs-jm-photo]'), br = e.querySelector('.hs-art__brush');
      return {photo: !ph.hidden && !!ph.getAttribute('src'), brush: getComputedStyle(br).display !== 'none'}; }), {photo: true, brush: true});
    await page.screenshot({path: path.join(shots, size.width + '-studio-before-painter.png')});
    // when the painter opens and the card takes over, the dock does not move
    const dock = () => page.evaluate(() => Math.round(document.querySelector('[data-hs-jm-frame] .hsj-dock').getBoundingClientRect().top));
    const before = await dock();
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 20000});
    await page.waitForTimeout(800);
    if (await page.getAttribute('[data-hs-jm]', 'data-phase') === 'studio') assert.equal(await dock(), before, 'the dock stays put');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// 5 Nov judges, the only desktop buyer (1280x800): every question on the gift page sat in a 40 to 90 px column, the
// note read "I w / the / so", and the card changed width at every step. The questions take the journey card's width.
test('desktop 1280x800: the questions on the gift page use the card, at one width from the studio to the note', async () => {
  const {page, ctx, errors} = await open({width: 1280, height: 800});
  try {
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 15000});
    await page.waitForTimeout(500);
    const measure = () => page.evaluate(() => {
      const screen = [...document.querySelectorAll('[data-hsj-screen]')].find(s => s.getBoundingClientRect().width > 0);
      const field = screen && screen.querySelector('input:not([type=radio]):not([type=checkbox]), .hsj-chip, button.hsj-btn');
      const card = screen && screen.closest('.hsj__screen, [data-hsj-screen]');
      return {screen: screen ? Math.round(screen.getBoundingClientRect().width) : 0, field: field ? Math.round(field.getBoundingClientRect().width) : 0};
    });
    const name = await measure();
    assert.ok(name.screen >= 480, 'the question card is wide: ' + JSON.stringify(name));
    assert.ok(name.field >= 240, 'the name box is a real box: ' + JSON.stringify(name));
    assert.ok(await fits(page), 'the card fits the window');
    const sameBox = await page.evaluate(() => { const r = [...document.querySelectorAll('[data-hsj-screen]')].find(s => s.getBoundingClientRect().width > 0).getBoundingClientRect(); return {top: Math.round(r.top), bottom: Math.round(r.bottom)}; });
    assert.ok(sameBox.bottom <= 800 - 16, 'the card ends inside the window: ' + JSON.stringify(sameBox));
    await page.screenshot({path: path.join(shots, '1280-ask-name.png')});
    await page.fill('[data-hsj-screen="name"] input', 'Honey');
    await page.click('[data-hsj-screen="name"] [data-hsj-next], [data-hsj-screen="name"] .hsj-btn');
    await page.waitForFunction(() => /ask=breed/.test(location.hash), null, {timeout: 5000});
    await page.waitForTimeout(400);
    const breed = await measure();
    assert.ok(breed.screen >= 480 && Math.abs(breed.screen - name.screen) <= 1, 'the same width: ' + JSON.stringify({name, breed}));
    await page.screenshot({path: path.join(shots, '1280-ask-breed.png')});
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// 5 Nov judges (every buyer): the progress line ran backwards, 31% at the gifts, 60% in the studio, 38% at the first
// question. It now only moves forward: the gifts 40%, the studio 45%, the questions from 50%.
test('the progress line only moves forward from the studio into the questions', async () => {
  const {page, ctx} = await open({width: 390, height: 844});
  try {
    await page.goto(base + URLS.print);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    const width = sel => page.evaluate(sel => { const s = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); return s ? Math.round(s.getBoundingClientRect().width / s.parentElement.getBoundingClientRect().width * 100) : -1; }, sel);
    const studio = await width('[data-hs-jm-progress]');
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 10000});
    await page.waitForTimeout(400);
    const name = await width('[data-hsj-screen="name"] .hsj-progress span');
    assert.deepEqual([studio, name], [45, 50]);
  } finally { await ctx.close(); }
});

/* Krish, 5 Nov: "before the painting screen, there is still a 2-second pre-painting checking screen, which isn't a
   very nice experience. Is there no way we can mask that from the user's view?" The studio is the painting card from
   its first frame: the buyer's photo on the easel at first paint, read from the device before any script runs, one
   speech bubble with one label and one line that the card takes over as it is, one bar row, and nothing that changes
   size when the card arrives. Every frame is sampled from the moment the panel shows. */
const SAMPLER = () => {
  window.__frames = [];
  const rect = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? [Math.round(r.top), Math.round(r.height), Math.round(r.width)] : null; };
  const seen = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const loop = () => {
    const panel = document.querySelector('[data-hs-jm]');
    if (panel && !panel.hidden) {
      const easel = document.querySelector('[data-hs-jm-easel]'), card = document.querySelector('[data-hs-jm-paint] [data-hs-art]');
      const on = seen(card) ? card : seen(easel) ? easel : null;
      if (on) {
        const talk = on.querySelector('.hs-wait__talk'), bub = talk && talk.querySelector('.hs-wait__bubble'), say = bub && bub.querySelector('.hs-wait__say');
        window.__frames.push({t: Math.round(performance.now()), who: on === card ? 'card' : 'easel', phase: panel.getAttribute('data-phase'),
          canvas: rect(on.querySelector('.hs-art__canvas')), bubble: rect(bub), bar: rect(on.querySelector('.hs-art__bar')), fill: Math.round((on.querySelector('.hs-art__bar span') || {getBoundingClientRect: () => ({width: 0})}).getBoundingClientRect().width),
          label: bub ? bub.querySelector('.hs-wait__who').textContent : '', say: say ? say.textContent : '',
          photo: !!on.querySelector('.hs-art__canvas img[src], .hs-art__canvas svg image'),
          dock: rect(document.querySelector('[data-hs-jm-frame] [data-hs-jm-add]'))});
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};
for (const size of [{width: 320, height: 568}, {width: 390, height: 844}, {width: 1280, height: 800}, {width: 390, height: 844, reduced: true}]) test(`${size.width}x${size.height}${size.reduced ? ', reduced motion' : ''}: the easel hands over to the painting card with no change of size, label or text`, async () => {
  const {page, ctx, errors} = await open({width: size.width, height: size.height});
  try {
    if (size.reduced) await page.emulateMedia({reducedMotion: 'reduce'});
    await page.addInitScript(SAMPLER);
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 15000});
    await page.waitForFunction(() => window.__frames.some(f => f.who === 'card'), null, {timeout: 8000});
    await page.waitForTimeout(400);
    const frames = await page.evaluate(() => window.__frames);
    const i = frames.findIndex(f => f.who === 'card');
    assert.ok(i > 0, 'the easel showed before the card: ' + JSON.stringify(frames.slice(0, 3)));
    const last = frames[i - 1], card = frames[i];
    const pick = f => ({canvas: f.canvas, bubble: f.bubble, bar: f.bar, fill: Math.min(f.fill, 4), label: f.label, say: f.say, dock: f.dock});
    assert.deepEqual(pick(card), pick(last), 'the last easel frame and the first card frame are the same');
    // the bubble keeps one size through the studio, from the first frame to the card's first second
    const studio = frames.slice(0, i + 20).filter(f => f.bubble);
    assert.deepEqual([...new Set(studio.map(f => f.bubble[1]))], [studio[0].bubble[1]], 'one bubble height ' + JSON.stringify(studio.map(f => f.bubble[1])));
    assert.deepEqual([...new Set(studio.map(f => f.dock && f.dock[0]))], [studio[0].dock && studio[0].dock[0]], 'the dock never moves');
    // the device's photo is read as the page opens (an IndexedDB read, a few frames): on the easel within 300 ms
    // of the panel's first frame, and in every frame after
    const from = frames.findIndex(f => f.photo);
    assert.ok(from !== -1 && frames[from].t - frames[0].t <= 300, "the buyer's photo is on the easel at once " + JSON.stringify(frames.slice(0, 8).map(f => [f.t, f.photo])));
    assert.ok(frames.slice(from, i).every(f => f.photo), "and it stays there");
    // the card's picture is drawn at the canvas's own shape, so the photo does not grow when the card takes over
    // (it was measured while the easel still stood beside it, at half the width)
    const shape = await page.evaluate(() => { const c = [...document.querySelectorAll('[data-hs-jm-paint] .hs-art__canvas')].find(x => x.getClientRects().length), r = c.getBoundingClientRect(), vb = c.querySelector('.hs-wait__paint').getAttribute('viewBox').split(' ').map(Number); return [Math.round(r.width), Math.round(r.height), vb[2], vb[3]]; });
    assert.ok(Math.abs(shape[0] / shape[1] - shape[2] / shape[3]) < 0.01, 'the painting is drawn at the canvas shape ' + JSON.stringify(shape));
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// speed review, 5 Nov (fix 3): on the live store the scripts wait behind Teeinblue's for seconds; the photo is on the
// easel at first paint all the same, read by the snippet's own inline script
test("the buyer's photo is on the easel at first paint, before any script has run", async () => {
  const {page, ctx, errors} = await open({width: 390, height: 844}, {slowTib: 3000});
  try {
    let release;
    const held = new Promise(r => { release = r; });
    await page.route(/\/assets\/(hs2|hs-journey-choose|hs-journey|hs-wait)\.js/, async r => { await held; await r.continue(); });
    const t0 = Date.now();
    await page.goto(base + URLS.print, {waitUntil: 'commit'});
    await page.waitForFunction(() => { const im = document.querySelector('[data-hs-jm-photo]'); return im && !im.hidden && im.complete && im.naturalWidth > 0 && getComputedStyle(im).display !== 'none'; }, null, {timeout: 3000});
    assert.ok(Date.now() - t0 < 3000, 'the photo shows within 3 s');
    const before = await page.evaluate(() => ({scripts: !!window.__hs2api || !!window.__hsjm, face: !!document.querySelector('[data-hs-jm-easel] .hs-wait__me svg.hs-buddy'),
      sub: document.querySelector('[data-hs-jm-sub]').textContent, box: Math.round(document.querySelector('[data-hs-jm-easel] .hs-art__canvas').getBoundingClientRect().height)}));
    assert.deepEqual([before.scripts, before.face, before.sub], [false, true, 'A few quick questions while your painting starts.']);
    release();
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 20000});
    assert.equal(await page.evaluate(() => Math.round([...document.querySelectorAll('[data-hs-jm-paint] .hs-art__canvas')].find(c => c.getClientRects().length).getBoundingClientRect().height)), before.box, 'the painting box keeps its size');
    assert.equal(await page.evaluate(() => window.__painted), 1, 'it paints once');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// speed review, 5 Nov: a device with no photo database (or one evicted under storage pressure) is never left with a
// database the gift page's own photo code cannot use, and a photo of another time is never shown
for (const kind of ['no database', 'another photo']) test(`the easel's early photo read: ${kind}`, async () => {
  const {page, ctx, errors} = await open({width: 390, height: 844}, {photo: kind === 'another photo', slowTib: 60000});
  try {
    if (kind === 'no database') await page.addInitScript(() => { const r = JSON.parse(sessionStorage.getItem('hs2-review')); r.hs3_photo_t = Date.now() - 1000; sessionStorage.setItem('hs2-review', JSON.stringify(r)); });
    else await page.addInitScript(() => { const r = JSON.parse(sessionStorage.getItem('hs2-review')); r.hs3_photo_t = r.hs3_photo_t + 5; sessionStorage.setItem('hs2-review', JSON.stringify(r)); });
    await page.goto(base + URLS.print);
    await page.waitForSelector('[data-hs-jm]:not([hidden])');
    await page.waitForTimeout(800);
    assert.equal(await page.evaluate(() => !!window.__hsjmPhoto), false, 'no early photo');
    // the store the page's own photo code uses is there, and a save then a read go through
    assert.equal(await page.evaluate(() => new Promise(res => { const o = indexedDB.open('hs2', 1); o.onsuccess = () => { const db = o.result; try { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').put({t: 1, file: new Blob(['x'])}, 'probe'); tx.oncomplete = () => { const g = db.transaction('files').objectStore('files').get('probe'); g.onsuccess = () => { db.close(); res(!!g.result); }; }; } catch (e) { db.close(); res(e.name); } }; o.onerror = () => res('error'); })), true);
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// checking review, 5 Nov: VoiceOver read hs2's hidden "Getting your dog's photo ready and removing its location data"
// during the studio. The product page under the panel is out of the accessibility tree; Teeinblue still works in it.
test('the screen reader hears the studio, never the checking notes under it', async () => {
  const {page, ctx, errors} = await open({width: 390, height: 844});
  try {
    // the photo's preparation held for 3 s, so hs2's note about it is certainly in the page while the studio shows
    await page.addInitScript(() => {
      let real;
      Object.defineProperty(window, 'HSArtworkPhoto', {configurable: true, get: () => real,
        set: v => { real = Object.assign({}, v, {prepare: f => new Promise(r => setTimeout(r, 3000)).then(() => v.prepare(f))}); }});
    });
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => /location data/.test((document.querySelector('[data-hs2-photo-inline]') || {}).textContent || ''), null, {timeout: 10000});
    const heard = await page.locator('body').ariaSnapshot();
    assert.match(heard, /Painting your dog/);
    assert.doesNotMatch(heard, /checking|getting .*photo ready|location data/i, 'nothing about checking reaches the screen reader');
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 15000});
    assert.equal(await page.evaluate(() => window.__painted), 1, 'it still paints once');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// checking review, 5 Nov: the photo's first send waited a whole 600 ms tick after the photo and Teeinblue's fields were
// ready, and the card then waited for a 150 ms delayed status update. It now goes at once, and still only once.
test('the photo goes to the painter as soon as it and the fields are ready, once, and the card shows at once', async () => {
  const {page, ctx, errors} = await open({width: 390, height: 844});
  try {
    await page.addInitScript(() => {
      window.__t = {};
      document.addEventListener('DOMContentLoaded', () => { window.__t.dcl = performance.now(); });
      const seen = () => { const a = document.querySelector('[data-hs-art]'); if (a && !a.hidden && a.getAttribute('data-state') === 'painting' && !window.__t.card) window.__t.card = performance.now(); requestAnimationFrame(seen); };
      requestAnimationFrame(seen);
    });
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => window.__t.card, null, {timeout: 15000});
    await page.waitForTimeout(2500);
    const t = await page.evaluate(() => window.__t);
    assert.ok(t.card - t.dcl < 450, 'the card shows within 450 ms of the page being parsed: ' + Math.round(t.card - t.dcl) + ' ms');
    assert.equal(await page.evaluate(() => window.__painted), 1, 'it paints once');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// checking review, 5 Nov: the gift page loaded the 19 MB dog detector for the journey's own photo, which this page
// never checks (it was checked on the home page). A photo the buyer picks in Teeinblue's own field still loads it.
test("the journey's own photo never loads the dog detector; a photo picked in Teeinblue's field still does", async () => {
  const DETECTOR = /tfjs|coco-ssd|tf\.min|ssdlite_mobilenet|lite_mobilenet/;
  {
    const {page, ctx, errors} = await open({width: 390, height: 844});
    try {
      const hits = [];
      page.on('request', r => { if (DETECTOR.test(r.url())) hits.push(r.url()); });
      await page.goto(base + URLS.print);
      await page.waitForFunction(() => window.__painted === 1, null, {timeout: 15000});
      await page.waitForTimeout(2500);
      assert.deepEqual(hits, [], 'no detector for the journey photo');
      assert.deepEqual(errors, []);
    } finally { await ctx.close(); }
  }
  {
    const {page, ctx} = await open({width: 390, height: 844}, {mode: null});
    try {
      const hits = [];
      page.on('request', r => { if (DETECTOR.test(r.url())) hits.push(r.url()); });
      await page.goto(base + '/products/your-dogs-portrait');
      await page.waitForSelector('#tee-photo-standin', {state: 'attached', timeout: 10000});
      await page.waitForFunction(() => !!window.__hs2api, null, {timeout: 10000});
      await page.setInputFiles('#tee-photo-standin', path.join(here, '../../assets/photos/pug-autumn-leaves.jpg'));
      await page.waitForTimeout(1500);
      assert.ok(hits.length > 0, "a photo picked in Teeinblue's own field loads the detector to check it");
    } finally { await ctx.close(); }
  }
});

/* Ruling, Krish, 2026-11-16: show the painting as soon as it is ready; the note's questions come after the reveal.
   Cold social traffic left before ever seeing its dog painted, behind eight taps of questions. The painting now shows
   the moment it is back: straight from the studio, or at the next question's boundary, never in the middle of one.
   The questions still open follow it, and the tick and the add wait for them, because the note and the names go on
   the order with the gift. */
const phaseLog = page => page.evaluate(() => { window.__phases = []; const el = document.querySelector('[data-hs-jm]'); const log = () => { const p = el.getAttribute('data-phase'); if (p && window.__phases[window.__phases.length - 1] !== p) window.__phases.push(p); }; log(); new MutationObserver(log).observe(el, {attributes: true, attributeFilter: ['data-phase']}); });
const dockState = page => page.evaluate(() => {
  const bar = document.querySelector('[data-hs-jm-progress]'), add = document.querySelector('[data-hs-jm-add]');
  return {title: document.querySelector('[data-hs-jm-title]').textContent, tick: document.querySelector('[data-hs-jm-tickrow]').style.visibility !== 'hidden',
    add: add.querySelector('span').textContent, disabled: add.disabled, line: document.querySelector('[data-hs-jm-line]').textContent, hash: location.hash,
    bar: Math.round(parseFloat(bar.style.width))};
});
const answerRest = async (page, from) => {
  const steps = ['name', 'breed', 'pro', 'person', 'home', 'together', 'meaning'];
  for (const step of steps.slice(steps.indexOf(from))) {
    await page.waitForSelector(`[data-hsj-screen="${step}"]`);
    if (step === 'name') { await page.locator('[data-hsj-name]').fill('Pickles'); await page.locator('[data-hsj-next]').click(); }
    else if (step === 'person') { await page.locator('[data-hsj-person]').fill('Mom'); await page.locator('[data-hsj-next]').click(); }
    else await page.locator(`[data-hsj-pick="${step}"]`).first().click();
  }
  await page.waitForSelector('[data-hsj-screen="words"]');
};

test('the painting back before the studio ends: straight to the reveal, then the note in the box, then the tick and the add', async () => {
  cart = [];
  const {page, ctx, errors} = await open({width: 390, height: 844}, {spot: 'bed'});
  try {
    await page.goto(base + URLS.print);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    await phaseLog(page);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    assert.deepEqual(await page.evaluate(() => window.__phases), ['studio', 'reveal'], 'no question before the painting');
    assert.equal(await page.evaluate(() => /ask=/.test(location.hash)), false);
    // the dog has no name yet: the reveal says "your dog", the tick waits, and the one button opens the note
    assert.deepEqual(await dockState(page), {title: "Your dog's portrait", tick: false, add: 'Next: the note in the box', disabled: false, line: 'A few quick questions, then add it.', hash: '', bar: 50});
    assert.ok(await fits(page), 'the early reveal fits');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '390-reveal-early.png')});
    await page.click('[data-hs-jm-add]');
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 5000});
    assert.equal(await page.getAttribute('[data-hs-jm]', 'data-phase'), 'ask');
    assert.deepEqual(cart, [], 'nothing is added on the way to the note');
    await answerRest(page, 'name');
    // the painting is already seen: the note's button goes back to it
    assert.equal((await page.textContent('[data-hsj-screen="words"] [data-hsj-next]')).trim(), "Back to Pickles' painting");
    await page.locator('[data-hsj-next]').click();
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]');
    const done = await dockState(page);
    assert.deepEqual({title: done.title, tick: done.tick, add: done.add, disabled: done.disabled, bar: done.bar}, {title: "Pickles' portrait", tick: true, add: 'Add it, then paint the mug', disabled: true, bar: 100});
    // the order carries the names and the note before it is added
    const order = await page.evaluate(() => ({dog: window.__hs2api.state.dog, person: window.__hs2api.state.person, lines: !!(window.__hs2api.state.hs3_lines && window.__hs2api.state.hs3_lines.meaning), answered: window.__hs2api.state.hs_journey.answered}));
    assert.deepEqual(order, {dog: 'Pickles', person: 'Mom', lines: true, answered: true});
    await ready(page);
    await page.check('[data-hs-jm-tick]');
    await page.click('[data-hs-jm-add]');
    await page.waitForURL(/\/products\/your-dogs-illustrated-mug\?.*journey=1/, {timeout: 20000});
    assert.deepEqual(cart.map(i => i.handle), ['your-dogs-portrait']);
    assert.deepEqual(errors, []);
  } finally { cart = []; await ctx.close(); }
});

test('the painting back mid-questions: never in the middle of one, shown at the next boundary, the rest after it; Back and a reload land where they should', async () => {
  cart = [];
  const {page, ctx, errors} = await open({width: 390, height: 844}, {spot: 'bed'});
  try {
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 15000});
    // half-typed when the painting lands: the field and its words stay
    await page.locator('[data-hsj-name]').fill('Pick');
    await paintDone(page);
    await page.waitForFunction(() => document.querySelector('[data-hsj-paint]').classList.contains('is-done'), null, {timeout: 5000});
    await page.waitForTimeout(1500);
    assert.match(page.url(), /ask=name/, 'not taken out of the question');
    assert.equal(await page.inputValue('[data-hsj-name]'), 'Pick');
    await page.locator('[data-hsj-name]').fill('Pickles');
    await page.locator('[data-hsj-next]').click();
    // the boundary: the painting, before the breed
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 5000});
    const early = await dockState(page);
    assert.deepEqual(early, {title: "Pickles' portrait", tick: false, add: 'Next: the note in the box', disabled: false, line: 'A few quick questions, then add it.', hash: '', bar: 56});
    assert.equal(await page.evaluate(() => window.__hs2api.state.dog), 'Pickles', 'the answer given is on the order');
    // the add cannot go through yet, even with the hidden tick set by script: the note's questions come first
    await ready(page);
    await page.evaluate(() => { const t = document.querySelector('[data-hs-jm-tick]'); t.checked = true; t.dispatchEvent(new Event('change', {bubbles: true})); });
    assert.equal((await dockState(page)).add, 'Next: the note in the box');
    await page.click('[data-hs-jm-add]');
    await page.waitForFunction(() => /ask=breed/.test(location.hash), null, {timeout: 5000});
    await page.waitForTimeout(1500);
    assert.deepEqual(cart, [], 'never added before the note');
    // the line only moves forward: the breed stands where the reveal did
    assert.equal(await page.evaluate(() => { const s = document.querySelector('[data-hsj-screen="breed"] .hsj-progress span'); return Math.round(s.getBoundingClientRect().width / s.parentElement.getBoundingClientRect().width * 100); }), 56);
    // Back from the first question after the reveal is the painting; Back again is the question just answered
    await page.goBack({waitUntil: 'commit'}).catch(() => {});
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 5000});
    await page.goBack({waitUntil: 'commit'}).catch(() => {});
    await page.waitForFunction(() => /ask=name/.test(location.hash) && document.querySelector('[data-hs-jm]').getAttribute('data-phase') === 'ask', null, {timeout: 5000});
    assert.equal(await page.inputValue('[data-hsj-name]'), 'Pickles');
    // the same painting never interrupts again
    await page.locator('[data-hsj-next]').click();
    await page.waitForFunction(() => /ask=breed/.test(location.hash), null, {timeout: 5000});
    await page.locator('[data-hsj-pick="breed"]').first().click();
    await page.waitForFunction(() => /ask=pro/.test(location.hash), null, {timeout: 5000});
    assert.equal(await page.getAttribute('[data-hs-jm]', 'data-phase'), 'ask');
    // a reload part way: back on the same question, nothing painted again
    await page.reload();
    await page.waitForFunction(() => /ask=pro/.test(location.hash) && document.querySelector('[data-hsj-screen="pro"]'), null, {timeout: 10000});
    assert.equal(await page.evaluate(() => window.__painted), 0, 'no resend on a reload');
    await answerRest(page, 'pro');
    // after the reload the painting is not on this page yet: the note waits for it, then the tick and the add
    await page.locator('[data-hsj-next]').click();
    await page.waitForSelector('[data-hs-jm][data-phase="wait"]', {timeout: 5000});
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 8000});
    const last = await dockState(page);
    assert.deepEqual({title: last.title, tick: last.tick, disabled: last.disabled}, {title: "Pickles' portrait", tick: true, disabled: true});
    await ready(page);
    await page.check('[data-hs-jm-tick]');
    assert.equal(await page.isDisabled('[data-hs-jm-add]'), false);
    assert.deepEqual(errors, []);
  } finally { cart = []; await ctx.close(); }
});

test('reduced motion, and a reload on the early reveal: the painting again, and still the note before the add', async () => {
  const {page, ctx, errors} = await open({width: 320, height: 568}, {spot: 'bed'});
  try {
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    assert.equal((await dockState(page)).add, 'Next: the note in the box');
    assert.ok(await fits(page), 'the early reveal fits a 320 px phone');
    // the dock's line is one line, and the button's words are whole (Krish, 6 Nov: no sprawl; the no-truncation rule)
    const dock = await page.evaluate(() => {
      const line = document.querySelector('[data-hs-jm-line]'), r = document.createRange(); r.selectNodeContents(line);
      const btn = document.querySelector('[data-hs-jm-add] span');
      return {lines: Math.round(r.getBoundingClientRect().height / (parseFloat(getComputedStyle(line).lineHeight) || 18)), whole: btn.scrollWidth <= btn.clientWidth + 1};
    });
    assert.deepEqual(dock, {lines: 1, whole: true});
    await page.reload();
    await page.waitForSelector('[data-hs-jm]:not([hidden])');
    // the stand-in's painting is gone with the page; it comes back, and the reveal is the same, waiting for the note
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    const s = await dockState(page);
    assert.deepEqual({tick: s.tick, add: s.add, hash: s.hash}, {tick: false, add: 'Next: the note in the box', hash: ''});
    assert.equal(await page.evaluate(() => window.__painted), 0, 'no resend on a reload');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// A phone on its side (the review of 26 Dec 2026): the picture was sized from what 420 px of words and buttons left, so
// at 390 px high the reveal asked "Yes, this is Pickles" with no painting on the screen, the studio had no photo, and
// the note step showed the card's foot and none of the note. What a step is about must be whole, on the screen, and
// clear of the button.
const SIDEWAYS = [{width: 667, height: 375}, {width: 740, height: 360}, {width: 844, height: 390}, {width: 932, height: 430}];
// a part's box, how much of it is on the screen, and whether the thing drawn at its middle is itself
const seenWhole = (page, sel) => page.evaluate(sel => {
  const el = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length); if (!el) return {missing: sel};
  const r = el.getBoundingClientRect(), dock = [...document.querySelectorAll('.hs-jm .hsj-dock')].find(e => e.getClientRects().length).getBoundingClientRect();
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return {w: Math.round(r.width), h: Math.round(r.height), inside: r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1,
    underDock: r.left < dock.right - 1 && r.right > dock.left + 1 && r.top < dock.bottom - 1 && r.bottom > dock.top + 1, onTop: !!top && (el.contains(top) || top.contains(el))};
}, sel);
// the note in one tone, once it is written: the words for the box and any line kept for the digital card all on the card, with nothing to scroll
const noteWhole = async (page, tone) => {
  await page.locator(`[data-hsj-tone="${tone}"]`).click();
  await page.waitForFunction(() => { const n = document.querySelector('[data-hsj-note]'); return n && !n.classList.contains('is-busy') && n.querySelector('.hsj-sign'); }, null, {timeout: 8000});
  await page.waitForTimeout(1100);
  const note = await page.evaluate(() => {
    const box = document.querySelector('[data-hsj-note]'), letter = box.querySelector('.hsj-letter').getBoundingClientRect(), foot = box.querySelector('.hsj-note__foot').getBoundingClientRect();
    const lines = [...box.querySelectorAll('.hsj-letter p')].map(p => { const r = p.getBoundingClientRect(); return r.height > 10 && r.top >= letter.top - 1 && r.bottom <= Math.min(letter.bottom, foot.top, innerHeight) + 1; });
    return {lines, scrolls: box.classList.contains('is-long'), font: parseFloat(getComputedStyle(box.querySelector('.hsj-letter p')).fontSize)};
  });
  assert.deepEqual([note.lines, note.scrolls], [note.lines.map(() => true), false], `every line of the ${tone} note shows: ` + JSON.stringify(note));
  assert.ok(note.lines.length >= 5, 'the greeting or lines, and the signature: ' + note.lines.length);
  assert.ok(note.font >= 13, 'and is readable: ' + note.font);
};
for (const size of SIDEWAYS) test(`${size.width}x${size.height}, a phone on its side: the photo in the studio, the whole note, and the painting beside the tick that approves it`, async () => {
  const {page, ctx, errors} = await open(size, {spot: 'bed'});
  const whole = async (sel, w, h, what) => { const s = await seenWhole(page, sel); assert.ok(!s.missing && s.w >= w && s.h >= h && s.inside && !s.underDock && s.onTop, what + ': ' + JSON.stringify(s)); };
  try {
    await page.goto(base + URLS.print);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    // the easel hands over to the painting card about now, so wait for whichever is on the screen
    await page.waitForFunction(() => [...document.querySelectorAll('.hs-jm__paint .hs-art__canvas')].some(e => e.getClientRects().length), null, {timeout: 8000});
    await whole('.hs-jm__paint .hs-art__canvas', 90, 140, 'the photo in the studio');
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 15000});
    await answerRest(page, 'name');
    for (const tone of ['warm', 'hilarious']) {
      await noteWhole(page, tone);
      await whole('[data-hsj-note]', 240, 200, 'the note card');
    }
    await paintDone(page);
    await page.locator('[data-hsj-next]').click();
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 15000});
    await page.waitForTimeout(600);
    for (const view of ['product', 'close']) {
      await page.click(`[data-hs-jm-view="${view}"]`);
      await whole('.hs-jm__square', 240, 240, 'the painting, ' + view);
    }
    await whole('.hs-jm__close img', 240, 240, 'the print itself');
    const row = await page.evaluate(() => { const r = document.querySelector('[data-hs-jm-tickrow]').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height >= 40; });
    assert.ok(row, 'the tick is on the same screen');
    assert.ok(await fits(page), 'nothing scrolls');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

// the same note upright on the two smallest phones, where Brygada 1918 (a wider face than the one before it) had pushed
// the longest note's last line and its signature out of sight
for (const size of [{width: 320, height: 568}, {width: 360, height: 640}]) test(`${size.width}x${size.height}: the longest note shows whole on its card`, async () => {
  const {page, ctx, errors} = await open(size, {spot: 'bed'});
  try {
    await page.goto(base + URLS.print);
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 20000});
    await answerRest(page, 'name');
    for (const tone of ['sentimental', 'warm', 'hilarious', 'over_the_top']) await noteWhole(page, tone);
    assert.ok(await fits(page), 'nothing scrolls');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});
