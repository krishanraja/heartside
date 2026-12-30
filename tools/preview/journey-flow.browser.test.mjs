// The journey, photo first (Krish, 4 Nov, after a real purchase: "one step at a time, non-duplicative, in the
// right order, and then the user purchases"; "'What style of design do you want?' is what the whole of this
// app experience should look like"; the painting screen "for a few seconds, which then can fade into the next
// steps of all the user inputs"). Walked on phones against the rendered theme, the note writer and Teeinblue
// stubbed, from the first screen to the cart:
//   the photo, the style, the gifts with each colour chosen once, "Start painting"; on the first gift's page the
//   painter starts at once, the studio shows, the questions follow while it paints, then the painting on the
//   product, one tick, one add; the next gift paints the same photo and asks nothing; then the cart.
// Screens go to out/journey-flow/.
//   cd tools/preview && node render.mjs && cd ../.. && node --test tools/preview/journey-flow.browser.test.mjs
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import {startPainting} from './real-buyer-steps.cjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'), shots = path.join(out, 'journey-flow');
fs.mkdirSync(shots, {recursive: true});
const PHOTO = path.join(here, '../../assets/photos/pug-autumn-leaves.jpg');
const PAGE_FOR = {'your-dogs-illustrated-mug': 'product-mug-native.html', 'your-dogs-portrait': 'product-portrait-native.html', 'your-dogs-personality-blanket': 'product-blanket-native.html'};
const NOTES = {
  sentimental: {voice: 'A quiet, devoted friend.', lines: {home: 'I wait by the door until you come home.', spot: 'Your side of the couch stays warm with me.', together: 'Our walks are the best part of my day.', meaning: 'On the hard days, I stay right next to you.'}},
  warm: {voice: 'A loyal friend with a small smile.', lines: {home: "I'm at the door because I keep count.", spot: 'I save the couch for you, and I guard it well.', together: 'Our walk is the part of my day I never skip.', meaning: "On hard days, I'm the one who stays by you."}},
  hilarious: {voice: 'A deadpan roommate.', lines: {home: 'I take your arrivals very seriously, so I wait.', spot: "I keep your spot warm because the couch can't be trusted.", together: 'Our walk is the best part of my day, and I will testify.', meaning: 'Hard days are my specialty, so I stay close.'}},
  over_the_top: {voice: 'A smug star.', lines: {home: 'I wait at the door like a star waiting for a very slow driver.', spot: 'You may sit on whatever part of the couch I leave you.', together: 'I take you on walks because you would never find the outside alone.', meaning: 'I let you live here, and I love you.'}}
};
// Teeinblue on each gift page: its hidden painting fields, a count of every photo handed to it, and its add
const STANDIN = '<script>(' + (() => {
  window.__sends = 0;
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
  document.addEventListener('DOMContentLoaded', () => {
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
  }, true);
}).toString() + ')();</script>';

let server, base, browser, cart = [];
before(async () => {
  if (!fs.existsSync(path.join(out, 'index-journey.html'))) execFileSync(process.execPath, ['render.mjs'], {cwd: here, stdio: 'ignore'});
  server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/cart.js') { res.writeHead(200, {'Content-Type': 'application/json'}); return res.end(JSON.stringify({items: cart})); }
    if (u.pathname === '/__add') { cart.push({handle: u.searchParams.get('h')}); res.writeHead(200); return res.end('ok'); }
    if (u.pathname === '/cart') { res.writeHead(200, {'Content-Type': 'text/html'}); return res.end('<!doctype html><title>Cart</title><h1>Cart</h1>'); }
    let f = path.join(out, decodeURIComponent(u.pathname));
    if (u.pathname === '/') f = path.join(out, 'index-journey.html');
    if (u.pathname.includes('/assets/')) f = path.join(out, 'assets', u.pathname.split('/assets/')[1]);
    else if (u.pathname.startsWith('/products/')) f = path.join(out, PAGE_FOR[u.pathname.split('/')[2]] || 'missing');
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const type = f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.webp') ? 'image/webp' : f.endsWith('.jpg') ? 'image/jpeg' : f.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream';
    res.writeHead(200, {'Content-Type': type});
    if (u.pathname.startsWith('/products/')) return res.end(fs.readFileSync(f, 'utf8').replace('<head>', '<head>' + STANDIN));
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => { await browser.close(); server.close(); });

// the gift screen names the last order day for Christmas until it ends (5 Dec 2026 05:00 UTC). The clock starts
// there and keeps running, so the journey's own timers and the wait for a painting are as they were
const BEFORE = '2026-11-26T15:00:00Z', AFTER = '2026-12-05T05:00:00Z';
async function open({width = 390, height = 844, now = BEFORE} = {}) {
  const ctx = await browser.newContext({viewport: {width, height}, hasTouch: true, isMobile: width < 900});
  const page = await ctx.newPage();
  await page.clock.install({time: new Date(now)});
  const calls = [], errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route((url) => !url.href.startsWith(base) && !/n8n/i.test(url.href) && !/^(data|blob):/.test(url.href), (r) => r.abort());
  await page.route(/n8n/i, async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({status: 204, headers: {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type'}});
    const body = JSON.parse(route.request().postData() || '{}');
    if (body.warm) return route.fulfill({status: 200, contentType: 'application/json', headers: {'Access-Control-Allow-Origin': '*'}, body: '{"warm":true}'});
    calls.push(body);
    await new Promise((r) => setTimeout(r, 150));
    return route.fulfill({status: 200, contentType: 'application/json', headers: {'Access-Control-Allow-Origin': '*'}, body: JSON.stringify({...NOTES[body.note_tone], recommended_gift: 'mug', reason: '', flags: [], source: 'ai'})});
  });
  return {ctx, page, calls, errors};
}
const pick = (page, group, v) => page.locator(`[data-hsj-pick="${group}"][data-v="${v}"]`).click();
// where the dog rules the house, after the feel (Krish, 5 Nov: "one question on the home page"): one tap moves on
const toSpot = async (page, v = 'couch') => { await page.waitForURL(/step=spot/); await page.waitForSelector('[data-hsj-screen="spot"]'); await pick(page, 'spot', v); };
const SIZES = [{width: 320, height: 568}, {width: 360, height: 640}, {width: 375, height: 667}, {width: 390, height: 844}, {width: 412, height: 915}, {width: 430, height: 932}, {width: 1440, height: 900}];
async function noScroll(page, where) {
  const {sh, ih} = await page.evaluate(() => ({sh: document.documentElement.scrollHeight, ih: window.innerHeight}));
  assert.ok(sh <= ih + 1, `${where} scrolls: ${sh} > ${ih}`);
}
// a painting Teeinblue has finished and saved, on whatever gift page is open
const paintDone = page => page.evaluate(() => {
  const a = document.querySelector('[data-hs-art]');
  a.setAttribute = function (k, v) { return Element.prototype.setAttribute.call(this, k, k === 'data-state' ? 'done' : v); };
  a.setAttribute('data-state', 'done');
  a.querySelector('[data-hs-art-result]').src = '/assets/hs-ex-style-screenprint.webp';
});
// the tick is hs2's own approval box, which wants Teeinblue's real saved painting; the stand-in takes the tick,
// and Teeinblue's own add button adds this page's gift to the stand-in cart
const ready = page => page.evaluate(() => {
  const a = document.querySelector('[data-hs2-artwork-accept]'), b = a.cloneNode(); let on = false;
  Object.defineProperty(b, 'checked', {get: () => on, set: v => { on = !!v; }}); a.replaceWith(b);
  document.querySelector('#buy #teeAtcButton').click = () => { fetch('/__add?h=' + location.pathname.split('/')[2]); };
});
// the top of each frame and the dock stay put: nothing above the button moves while the dog talks or the painting lands
const frameBox = page => page.evaluate(() => { const f = document.querySelector('[data-hs-jm-frame]'), d = f && f.querySelector('.hsj-dock'); return d ? Math.round(d.getBoundingClientRect().top) : -1; });

// Krish, 6 Nov: "I hate it when text just sprawls around." The line under a title takes two lines at most, and the
// gift page's dock line one, so the picture or the note gets the room
async function roomy(page, where) {
  const r = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('.hsj-support')) {
      if (!el.getClientRects().length || !el.textContent.trim()) continue;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 24, words = el.textContent.trim();
      // the text's own height, never the room it keeps (hs-journey-choose.css holds two lines open)
      const range = document.createRange(); range.selectNodeContents(el);
      const lines = Math.round(range.getBoundingClientRect().height / lh);
      if (lines > 2) out.push(lines + ' lines: ' + words);
    }
    const line = document.querySelector('[data-hs-jm-line]');
    if (line && line.getClientRects().length && line.textContent.trim()) {
      const range = document.createRange(); range.selectNodeContents(line);
      if (range.getBoundingClientRect().height > (parseFloat(getComputedStyle(line).lineHeight) || 18) * 1.5) out.push('dock line over one line: ' + line.textContent);
    }
    return out;
  });
  assert.deepEqual(r, [], where + ': text sprawls');
}

// the home page: photo, style, gifts, each colour chosen once, then the first gift's page
async function home(page, size, shot) {
  await page.goto(`${base}/`);
  await page.locator('[data-hsj-go]').first().click();
  await page.waitForURL(/step=photo/);
  await page.waitForSelector('[data-hsj-screen="photo"]');
  if (size.width < 900) await noScroll(page, 'photo');
  await roomy(page, size.width + 'x' + size.height + ' photo');
  if (shot) await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, shot + '-1-photo.png')});
  await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
  await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
  await page.waitForURL(/step=look/);
  await page.waitForSelector('[data-hsj-screen="look"]');
  if (size.width < 900) await noScroll(page, 'look');
  await page.locator('[data-hsj-style="painterly"]').click();
  assert.equal(await page.locator('[data-hsj-style="painterly"]').getAttribute('aria-pressed'), 'true');
  await roomy(page, size.width + 'x' + size.height + ' look');
  if (shot) await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, shot + '-2-look.png')});
  await page.locator('[data-hsj-next]').click();
  // the tone, before the painting: it changes the scene and the light, never the face (recipes v19)
  await page.waitForURL(/step=tone/);
  await page.waitForSelector('[data-hsj-screen="tone"]');
  if (size.width < 900) await noScroll(page, 'tone');
  await page.locator('[data-hsj-feel="over_the_top"]').click();
  assert.equal(await page.locator('[data-hsj-feel="over_the_top"]').getAttribute('aria-pressed'), 'true');
  await roomy(page, size.width + 'x' + size.height + ' tone');
  if (shot) await page.waitForTimeout(300), await page.screenshot({path: path.join(shots, shot + '-2b-tone.png')});
  await page.locator('[data-hsj-next]').click();
  // where the dog rules the house, asked before the painting so it stages the picture (recipes v20)
  await page.waitForURL(/step=spot/);
  await page.waitForSelector('[data-hsj-screen="spot"]');
  assert.equal(await page.locator('#hsj-q').textContent(), 'Where does your dog rule the house?');
  if (size.width < 900) await noScroll(page, 'spot');
  await roomy(page, size.width + 'x' + size.height + ' spot');
  if (shot) await page.waitForTimeout(300), await page.screenshot({path: path.join(shots, shot + '-2c-spot.png')});
  await pick(page, 'spot', 'bed');
  await page.waitForURL(/step=gifts/);
  await page.waitForSelector('[data-hsj-screen="gifts"]');
  // the store's bundle switch, as the memo strip carries it when bundle_offer_live is on
  await page.evaluate(() => document.querySelector('[data-hs2-memo]').setAttribute('data-hs-bundle-live', ''));
  assert.equal(await page.locator('[data-hsj-start]').isDisabled(), true, 'nothing paints before a gift is chosen');
  // the portrait, framed in white, and the mug, dark green: each choice made here, once
  await page.locator('[data-hsj-gift="print"]').click();
  const printOpts = await page.locator('[data-hsj-gift-card="print"] [data-hsj-variant]').allTextContents();
  assert.deepEqual(printOpts.map(t => t.trim()).sort(), ['Black frame, $119', 'Red Oak frame, $119', 'Unframed, $59', 'White frame, $119']);
  await page.locator('[data-hsj-gift-card="print"] [data-hsj-variant]', {hasText: 'White frame'}).click();
  await page.locator('[data-hsj-gift="mug"]').click();
  await page.locator('[data-hsj-gift-card="mug"] [aria-label="Dark Green"]').click();
  assert.equal(await page.locator('[data-hsj-gift-card="mug"] .hsj-gift__opt-name b').textContent(), 'Dark Green');
  assert.match(await page.locator('[data-hsj-offer]').textContent(), /save 15% on these 2/);
  assert.match(await page.locator('.hsj-when').textContent(), /Order by December 4 for Christmas delivery to a US address/);
  await roomy(page, size.width + 'x' + size.height + ' gifts');
  if (shot) await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, shot + '-3-gifts.png'), fullPage: false});
  await page.locator('[data-hsj-start]').click();
  await page.waitForURL(/\/products\/your-dogs-portrait\?.*journey=1/);
}

for (const size of SIZES) test(`photo first at ${size.width}x${size.height}: photo, style, gifts once, then it paints while the questions run, then the painting, one add per gift, the cart`, async () => {
  cart = [];
  const {ctx, page, calls, errors} = await open(size);
  const shot = size.width + 'x' + size.height;
  try {
    await home(page, size, shot);
    // the hand-over carries only what paints the picture, and the painter is asked for the dog in the photo
    const hand = await page.evaluate(() => JSON.parse(sessionStorage.getItem('hs2-review')));
    assert.equal(hand.hs_journey.mode, 'photo-first');
    assert.deepEqual(hand.hs_journey.queue.map(q => q.gift), ['print', 'mug'], 'the portrait paints first, then the mug');
    assert.match(hand.hs_journey.queue[0].url, /variant=/);
    assert.equal(hand.hs3_art_choices.style, 'painterly');
    assert.equal(hand.hs3_art_choices.tone, 'over_the_top', 'the painter gets the tone chosen before it paints');
    assert.equal(hand.hs_brief_input.likeness, true);
    assert.equal(hand.hs_brief_input.spot, 'bed', 'the place answer goes to the painter');
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await page.waitForSelector('[data-hs-jm]:not([hidden]) [data-hs-jm-frame]:not([hidden]) [data-hs-jm-paint] [data-hs-art]');
    assert.equal(await page.locator('[data-hs-jm-title]').textContent(), 'Painting your dog');
    const brief = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-brief]')].map(i => [i.getAttribute('data-brief'), i.value])));
    assert.match(brief.Energy, /^The face and build are locked to the photo/);
    assert.match(brief['Tone direction'], /^Mood: a loving roast, told by the situation and a playful wink\./);
    assert.match(brief['Tone direction'].split('Camera:')[0], /\bbed\b/, 'the painting is staged on the bed the buyer chose');
    assert.doesNotMatch(brief['Tone direction'].replace(/never grumpy, mean, smug or exaggerated/i, ''), /side-eye|brow|smug|judging/);
    assert.match(brief['Style direction'], /painterly|painting/i);
    if (size.width < 900) await noScroll(page, 'the studio');
    await roomy(page, size.width + 'x' + size.height + ' studio');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, shot + '-4-studio.png')});
    // a few seconds of the studio, then the questions, in the same frame, with the painting badge
    await page.waitForFunction(() => /ask=name/.test(location.hash), null, {timeout: 12000});
    await page.waitForSelector('[data-hsj-screen="name"] [data-hsj-paint]');
    if (size.width < 900) await noScroll(page, 'the first question');
    await roomy(page, size.width + 'x' + size.height + ' name');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, shot + '-5-name.png')});
    await page.locator('[data-hsj-name]').fill('Pickles');
    await page.locator('[data-hsj-next]').click();
    await pick(page, 'breed', 'Pug'); await pick(page, 'pro', 'she');
    await page.waitForSelector('[data-hsj-screen="person"]');
    await page.locator('[data-hsj-person]').fill('Mom');
    await page.locator('[data-hsj-next]').click();
    for (const [id, v] of [['home', 'door'], ['together', 'naps'], ['meaning', 'best']]) { await page.waitForSelector(`[data-hsj-screen="${id}"]`); if (size.width < 900) await noScroll(page, id); await pick(page, id, v); }
    await page.waitForSelector('[data-hsj-screen="words"]');
    // Buddy's line takes one line, so the note has the room; while the note writes, its status sits on one
    // line with its dots and Write it again steps aside (Krish, 11 Nov: the dots on a second line "looks unprofessional")
    const noteRoom = await page.evaluate(() => {
      const sub = document.querySelector('[data-hsj-screen="words"] .hsj-host .hsj-support');
      const box = document.querySelector('[data-hsj-note]'), was = box.innerHTML, busy = box.classList.contains('is-busy');
      box.classList.add('is-busy');
      box.innerHTML = '<div class="hsj-note__foot"><span class="hsj-note__ask is-writing" data-hsj-note-ask>Writing a tender note</span><button type="button" class="hsj-text-btn" data-hsj-rewrite disabled><span>Write it again</span></button></div>';
      const ask = box.querySelector('[data-hsj-note-ask]'), lh = parseFloat(getComputedStyle(ask).lineHeight);
      const r = {sub: sub ? Math.round(sub.getBoundingClientRect().height / parseFloat(getComputedStyle(sub).lineHeight)) : 0,
        ask: Math.round(ask.getBoundingClientRect().height / lh), again: getComputedStyle(box.querySelector('[data-hsj-rewrite]')).display};
      box.innerHTML = was; box.classList.toggle('is-busy', busy);
      return r;
    });
    if (size.width < 900) assert.ok(noteRoom.sub <= 1, "Buddy's line on the note screen is one line (short phones hide it): " + noteRoom.sub);
    assert.equal(noteRoom.ask, 1, 'the writing status is one line, dots included');
    assert.equal(noteRoom.again, 'none', 'Write it again steps aside while the note writes');
    for (let i = 0; i < 50 && !calls.length; i++) await page.waitForTimeout(100);
    await page.locator('[data-hsj-tone="hilarious"]').click();
    await page.waitForFunction(() => /arrivals very seriously/.test(document.querySelector('[data-hsj-note]').textContent), null, {timeout: 8000});
    if (size.width < 900) await noScroll(page, 'the note');
    await roomy(page, size.width + 'x' + size.height + ' note');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, shot + '-6-note.png')});
    // the painting is not back yet: the studio again, in the same frame, then the painting on the product
    await page.locator('[data-hsj-next]').click();
    await page.waitForSelector('[data-hs-jm][data-phase="wait"]');
    assert.match(await page.locator('[data-hs-jm-title]').textContent(), /^Still painting /);
    // the questions are over, so the address no longer points at one (5 Nov, ten-buyer run)
    assert.equal(await page.evaluate(() => location.hash), '', 'no #ask= once the note is done');
    const dockWaiting = await frameBox(page);
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 8000});
    assert.equal(await page.locator('[data-hs-jm-title]').textContent(), "Pickles' portrait");
    assert.equal(await frameBox(page), dockWaiting, 'the dock does not move when the painting lands');
    assert.equal(await page.locator('[data-hs-jm-tick-text]').textContent(), 'Yes, this is Pickles');
    assert.equal(await page.locator('[data-hs-jm-add]').isDisabled(), true, 'the add waits for the tick');
    if (size.width < 900) await noScroll(page, 'the reveal');
    await roomy(page, size.width + 'x' + size.height + ' reveal');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, shot + '-7-reveal.png')});
    // the order carries the note and the names before it is added
    const order = await page.evaluate(() => ({dog: window.__hs2api.state.dog, person: window.__hs2api.state.person, lines: window.__hs2api.state.hs3_lines, tone: window.__hs2api.state.hs_journey.tone}));
    assert.equal(order.dog, 'Pickles'); assert.equal(order.person, 'Mom');
    assert.match(order.lines.home, /arrivals very seriously/); assert.equal(order.tone, 'hilarious');
    await ready(page);
    await page.locator('[data-hs-jm-tick]').check();
    assert.match(await page.locator('[data-hs-jm-add]').textContent(), /Add it, then paint the mug/);
    await page.locator('[data-hs-jm-add]').click();
    // the mug: its own page paints the same photo, in the same style, and asks nothing
    await page.waitForURL(/\/products\/your-dogs-illustrated-mug\?.*journey=1/, {timeout: 20000});
    assert.deepEqual(cart.map(c => c.handle), ['your-dogs-portrait']);
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    assert.equal(await page.locator('[data-hs-jm-title]').textContent(), 'Now the mug');
    await page.waitForTimeout(7000);
    assert.equal(await page.evaluate(() => /ask=/.test(location.hash)), false, 'no question is asked again');
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 8000});
    assert.equal(await page.locator('[data-hs-jm-title]').textContent(), 'Pickles on the mug');
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-hsj-variant], .hs-jm-dot, .hs-jm-pill').length), 0, 'no colour is asked again');
    await ready(page);
    await page.locator('[data-hs-jm-tick]').check();
    assert.match(await page.locator('[data-hs-jm-add]').textContent(), /^Add to cart/);
    await page.locator('[data-hs-jm-add]').click();
    await page.waitForURL(/\/cart$/, {timeout: 20000});
    assert.deepEqual(cart.map(c => c.handle), ['your-dogs-portrait', 'your-dogs-illustrated-mug'], 'two gifts, each added once');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test('a deep link past the photo lands on the photo, Back steps one screen, and a refused photo stays put', async () => {
  const {ctx, page} = await open();
  try {
    await page.goto(`${base}/?step=gifts`);
    await page.waitForURL(/step=photo/);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'reject', overridable: true, reasons: [{code: 'no_dog', message: "I couldn't find a dog in this photo."}]})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForFunction(() => /couldn't find a dog/.test(document.querySelector('[data-hsj-photo-note]').textContent));
    assert.match(page.url(), /step=photo/, 'a refused photo goes nowhere');
    await page.locator('[data-hsj-override]').click();
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForURL(/step=gifts/);
    await page.locator('[data-hsj-back]').click();
    await page.waitForURL(/step=spot/);
    assert.equal(await page.locator('[data-hsj-pick="spot"][data-v="couch"]').getAttribute('aria-pressed'), 'true', 'the answer stays chosen');
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=gifts/);
    await page.locator('[data-hsj-gift="blanket"]').click();
    assert.equal(await page.locator('[data-hsj-gift-card="blanket"] [data-hsj-variant]').count(), 0, 'the blanket has nothing to choose');
    await page.locator('[data-hsj-gift="blanket"]').click();
    assert.equal(await page.locator('[data-hsj-start]').isDisabled(), true, 'unticking the only gift stops the start');
  } finally { await ctx.close(); }
});

test('a buyer from a gift page finds that gift already chosen', async () => {
  const {ctx, page} = await open();
  try {
    await page.goto(`${base}/?step=photo&gift=blanket`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    assert.equal(await page.locator('[data-hsj-gift="blanket"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[data-hsj-start]').isDisabled(), false);
  } finally { await ctx.close(); }
});

test("a double tap answers one screen, never the next one it lands on", async () => {
  const {ctx, page} = await open();
  try {
    await page.goto(`${base}/?step=photo`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    // 5 Nov, a test buyer on the live store: a double tap on the style's Next skipped the tone, unseen
    await page.locator('[data-hsj-next]').dblclick();
    await page.waitForURL(/step=tone/);
    await page.waitForTimeout(400);
    assert.match(page.url(), /step=tone/, 'the tone is still on screen, waiting for its own answer');
    // two separate taps are two answers, however quick
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=spot/);
    // the spot is a question of its own: nothing lands on it unasked, and its Next waits for an answer
    await page.waitForTimeout(400);
    assert.match(page.url(), /step=spot/);
    assert.equal(await page.locator('[data-hsj-next]').isDisabled(), true, 'no spot is chosen for the buyer');
    await pick(page, 'spot', 'bed');
    await page.waitForURL(/step=gifts/);
  } finally { await ctx.close(); }
});

test('a double tap on a gift card chooses it once, never takes it back', async () => {
  const {ctx, page} = await open();
  try {
    await page.goto(`${base}/?step=photo`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    // 5 Nov, a test buyer on the live store: a double tap chose the mug and took it back
    await page.locator('[data-hsj-gift="mug"]').dblclick();
    assert.equal(await page.locator('[data-hsj-gift="mug"]').getAttribute('aria-pressed'), 'true');
    // with the store's bundle switch off, no saving is promised (5 Nov review)
    assert.equal((await page.locator('[data-hsj-offer]').textContent()).trim(), '');
    assert.equal(await page.locator('[data-hsj-start]').isDisabled(), false);
    await page.locator('[data-hsj-gift="mug"]').click();
    assert.equal(await page.locator('[data-hsj-gift="mug"]').getAttribute('aria-pressed'), 'false', 'a single tap still takes it back');
  } finally { await ctx.close(); }
});

test('the gift screen: once the last order day has passed, the Christmas line is gone and the timing stays', async () => {
  const {ctx, page} = await open({now: AFTER});
  try {
    await page.goto(`${base}/?step=photo&gift=mug`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/); await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/); await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    assert.equal(await page.locator('.hsj-when').textContent(), 'Made after you order: printing takes 2 to 5 business days, then another 3 to 7 business days to arrive in the US.Free US shipping.');
  } finally { await ctx.close(); }
});

// 5 Nov judges: a photo of two dogs was accepted in 0.3 seconds, before the dog detector had loaded, and the blanket
// painted one of them with nothing said. The detector finishes its check out of sight; Start painting then asks once.
test('a photo with two dogs: the check finishes out of sight, and Start painting asks once, another photo or this one', async () => {
  const {ctx, page} = await open({width: 390, height: 844});
  try {
    await page.goto(`${base}/?step=photo&gift=blanket`);
    // the detector is not ready when the photo is chosen; it loads a moment later and sees two dogs
    await page.evaluate(() => { window.__checks = []; window.HSPhotoQuality = {
      check: (f, o) => { window.__checks.push(o && o.detect === false ? 'pixels' : 'dogs'); return Promise.resolve(o && o.detect === false ? {verdict: 'ok', reasons: [], detection: null} : {verdict: 'warn', reasons: [{code: 'dogs', message: 'I see more than one dog here.'}], detection: {dogs: [{}, {}]}}); },
      loadDetector: () => new Promise(r => setTimeout(() => r({}), 400))}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.waitForFunction(() => window.__checks.length >= 2, null, {timeout: 5000});
    assert.deepEqual(await page.evaluate(() => window.__checks), ['pixels', 'dogs'], 'the dog check ran once the detector was ready');
    await page.locator('[data-hsj-start]').click();
    await page.waitForSelector('[data-hsj-dogs]:not([hidden])');
    await page.waitForTimeout(600);
    assert.equal(await page.textContent('#hsj-dogs-title'), 'More than one dog in this photo');
    assert.match(page.url(), /step=gifts/, 'nothing paints yet');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '390-two-dogs.png')});
    // another photo: back to the photo step, and a photo of one dog goes straight on
    await page.locator('[data-hsj-dogs-repick]').click();
    await page.waitForURL(/step=photo/);
    await page.evaluate(() => { window.HSPhotoQuality.check = () => Promise.resolve({verdict: 'ok', reasons: []}); });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.waitForTimeout(800);
    await page.locator('[data-hsj-start]').click();
    await page.waitForURL(/\/products\/your-dogs-personality-blanket\?.*journey=1/, {waitUntil: 'commit'});
  } finally { await ctx.close(); }
});

test('a photo with two dogs, kept: one tap on "Paint this photo anyway" and it paints', async () => {
  const {ctx, page} = await open({width: 390, height: 844});
  try {
    await page.goto(`${base}/?step=photo&gift=blanket`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'warn', reasons: [{code: 'dogs', message: 'I see more than one dog here.'}], detection: {dogs: [{}, {}]}})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.locator('[data-hsj-start]').click();
    await page.waitForSelector('[data-hsj-dogs]:not([hidden])');
    await page.waitForTimeout(600);
    await page.locator('[data-hsj-dogs-keep]').click();
    await page.waitForURL(/\/products\/your-dogs-personality-blanket\?.*journey=1/, {waitUntil: 'commit'});
  } finally { await ctx.close(); }
});

// the weekly real buyer with two dogs never answered the sheet, so she failed every week from 9 Nov (issue #139)
test('the weekly real buyer: answers the two-dog sheet once and paints, and goes straight on when nothing is asked', async () => {
  for (const dogs of [true, false]) {
    const {ctx, page} = await open({width: 390, height: 844});
    try {
      await page.goto(`${base}/?step=photo&gift=blanket`);
      await page.evaluate((two) => { window.HSPhotoQuality = {check: () => Promise.resolve(two ? {verdict: 'warn', reasons: [{code: 'dogs', message: 'I see more than one dog here.'}], detection: {dogs: [{}, {}]}} : {verdict: 'ok', reasons: []})}; }, dogs);
      await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
      await page.waitForURL(/step=look/);
      await page.locator('[data-hsj-next]').click();
      await page.waitForURL(/step=tone/);
      await page.locator('[data-hsj-next]').click();
      await toSpot(page);
      await page.waitForSelector('[data-hsj-screen="gifts"]');
      assert.equal(await startPainting(page, (sel) => page.locator(sel).first().click(), 15000), dogs);
      assert.match(page.url(), /\/products\/your-dogs-personality-blanket\?.*journey=1/);
    } finally { await ctx.close(); }
  }
});

// review, 5 Nov: the gift page's "Back to the gifts" and Start painting again, with nothing changed, began a new journey
// and so a second paid painting. The same photo, look, feel and spot keep the journey; a changed choice is a new one.
// 5 Nov, Krish's phone: "If I do anything other than a linear progression of the user journey ... the whole app ...
// hangs on load and tells me that I need to upload a new picture." The gift page stores the photo again when it sends
// it (the prepared copy, under a new time), and the home page went on asking for the old time; the earlier page's
// painting can never come back to a new page, so the buyer sat on "Still painting". Now Back to the gifts keeps the
// journey and the gift paints again by itself, once; a new feel is a new journey that finds the photo.
const giftState = page => page.evaluate(() => {
  const easel = document.querySelector('[data-hs-jm-easel]');
  return {status: window.__hs2api && window.__hs2api.journeyStatus ? window.__hs2api.journeyStatus() : '', painted: window.__painted,
    easelPhoto: !!(easel && /blob:/.test(easel.innerHTML + (easel.getAttribute('style') || ''))), t: (JSON.parse(sessionStorage.getItem('hs2-review') || '{}').hs_journey || {}).t};
});
test('Back to the gifts, or to the feel, and Start painting again: the photo is found, it paints once, and it never hangs', async () => {
  const {ctx, page} = await open({width: 390, height: 844});
  try {
    await page.goto(`${base}/?step=photo&gift=mug`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page, 'feet');
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.locator('[data-hsj-start]').click();
    await page.waitForURL(/\/products\/your-dogs-illustrated-mug\?.*journey=1/);
    // the painting request goes, and the page stores its prepared copy of the photo, as on a phone
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 15000});
    await page.waitForTimeout(2000);
    const first = await giftState(page);
    assert.equal(first.easelPhoto, true);
    // what the gift page's "Back to the gifts" link opens, then Start painting with nothing changed
    await page.goto(`${base}/?step=gifts`);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.locator('[data-hsj-start]').click();
    await page.waitForURL(/\/products\/your-dogs-illustrated-mug\?.*journey=1/);
    await page.waitForTimeout(2500);
    const back = await giftState(page);
    assert.equal(back.t, first.t, 'the same journey goes on');
    assert.equal(back.easelPhoto, true, 'the photo is on the easel');
    assert.notEqual(back.status, 'nophoto');
    // the earlier page's painting cannot come back here: it paints again by itself, once, and never says it stopped
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 25000});
    await page.waitForTimeout(9000);
    assert.equal(await page.evaluate(() => window.__painted), 1, 'once');
    assert.notEqual(await page.getAttribute('[data-hs-jm]', 'data-phase'), 'stopped');
    // a different feel is a new journey, and it finds the photo on the device
    await page.goto(`${base}/?step=tone`);
    await page.locator('[data-hsj-feel="sentimental"]').click();
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=spot/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.locator('[data-hsj-start]').click();
    await page.waitForURL(/\/products\/your-dogs-illustrated-mug\?.*journey=1/);
    await page.waitForFunction(() => window.__painted === 1, null, {timeout: 15000});
    const fresh = await giftState(page);
    assert.notEqual(fresh.t, first.t);
    assert.equal(fresh.easelPhoto, true, 'the photo is on the easel');
    assert.notEqual(fresh.status, 'nophoto', 'never "upload a new picture"');
    assert.equal(JSON.parse(await page.evaluate(() => sessionStorage.getItem('hs2-review'))).hs_journey.tone, 'sentimental');
  } finally { await ctx.close(); }
});

// The browser's Back can bring the home page back exactly as it was left, Start painting on its busy dots (5 Nov,
// Krish's phone: "Start painting ..." and nothing happened). A page restored like that is drawn fresh.
test('the home page brought back by the browser\'s Back draws its step fresh: Start painting works again', async () => {
  const {ctx, page} = await open({width: 390, height: 844});
  try {
    await page.goto(`${base}/?step=photo&gift=mug`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    // the button as Start painting leaves it when the gift page opens, then the page as the browser restores it
    await page.evaluate(() => { const b = document.querySelector('[data-hsj-start]'); b.disabled = true; b.classList.add('is-busy'); });
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true})));
    await page.waitForTimeout(500);
    const btn = await page.evaluate(() => { const b = document.querySelector('[data-hsj-start]'); return {disabled: b.disabled, busy: b.classList.contains('is-busy'), text: b.textContent.trim()}; });
    assert.deepEqual(btn, {disabled: false, busy: false, text: 'Start painting'});
    await page.locator('[data-hsj-start]').click();
    await page.waitForURL(/\/products\/your-dogs-illustrated-mug\?.*journey=1/);
  } finally { await ctx.close(); }
});

// review, 5 Nov: a double tap on Start painting put its second tap on the sheet's button in the same place and painted
// the two-dog photo unread. The safe answer sits there now, and the sheet ignores a double tap and its first half second.
test('a double tap on Start painting opens the two-dog question and never answers it', async () => {
  const {ctx, page} = await open({width: 390, height: 844});
  try {
    await page.goto(`${base}/?step=photo&gift=blanket`);
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'warn', reasons: [{code: 'dogs', message: 'I see more than one dog here.'}], detection: {dogs: [{}, {}]}})}; });
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.waitForTimeout(400);
    await page.locator('[data-hsj-start]').dblclick();
    await page.waitForTimeout(1000);
    assert.equal(await page.isVisible('[data-hsj-dogs]'), true, 'the question stays up');
    assert.match(page.url(), /step=gifts/, 'nothing paints');
    // the button under the finger is the safe one
    const under = await page.evaluate(() => { const s = document.querySelector('[data-hsj-start]').getBoundingClientRect(); const e = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2); return e && e.closest('button') && e.closest('button').hasAttribute('data-hsj-dogs-repick'); });
    assert.equal(under, true, 'Choose another photo sits where Start painting was');
  } finally { await ctx.close(); }
});

// review, 5 Nov: the detector was ready but ran out of time on this photo, so no dog check ran and none followed
test('a dog check that ran out of time is finished out of sight, and Start painting asks', async () => {
  const {ctx, page} = await open({width: 390, height: 844});
  try {
    await page.goto(`${base}/?step=photo&gift=blanket`);
    await page.evaluate(() => { window.__checks = []; window.HSPhotoQuality = {
      check: () => { const n = window.__checks.push('check'); return Promise.resolve(n === 1 ? {verdict: 'ok', reasons: [], detection: null, timedOut: true} : {verdict: 'warn', reasons: [{code: 'dogs', message: 'I see more than one dog here.'}], detection: {dogs: [{}, {}]}}); },
      loadDetector: () => Promise.resolve({})}; });
    await page.waitForTimeout(1500); // the detector is warm before the photo is chosen
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.waitForFunction(() => window.__checks.length >= 2, null, {timeout: 5000});
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.locator('[data-hsj-start]').click();
    await page.waitForSelector('[data-hsj-dogs]:not([hidden])');
  } finally { await ctx.close(); }
});

// review, 5 Nov: a reload while the late check ran lost it for good, and the two-dog photo painted unasked
test('a reload while the dog check runs: it runs again from the photo on the device', async () => {
  const {ctx, page} = await open({width: 390, height: 844});
  try {
    // the real photo check is held back by a stand-in that survives the reload; the detector answers only on the second page
    await page.addInitScript(() => {
      const second = sessionStorage.getItem('__reloaded') === '1';
      const stub = {check: (f, o) => Promise.resolve(o && o.detect === false ? {verdict: 'ok', reasons: [], detection: null} : {verdict: 'warn', reasons: [{code: 'dogs', message: 'I see more than one dog here.'}], detection: {dogs: [{}, {}]}}),
        loadDetector: () => second ? Promise.resolve({}) : new Promise(() => {})};
      Object.defineProperty(window, 'HSPhotoQuality', {get: () => stub, set: () => {}, configurable: true});
    });
    await page.goto(`${base}/?step=photo&gift=blanket`);
    await page.locator('[data-hsj-file]').setInputFiles(PHOTO);
    await page.waitForURL(/step=look/);
    await page.evaluate(() => sessionStorage.setItem('__reloaded', '1'));
    await page.reload();
    await page.waitForSelector('[data-hsj-screen="look"]');
    await page.waitForFunction(() => JSON.parse(sessionStorage.getItem('hs-journey') || '{}').photoDogs === true, null, {timeout: 6000});
    await page.locator('[data-hsj-next]').click();
    await page.waitForURL(/step=tone/);
    await page.locator('[data-hsj-next]').click();
    await toSpot(page);
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    await page.locator('[data-hsj-start]').click();
    await page.waitForSelector('[data-hsj-dogs]:not([hidden])');
  } finally { await ctx.close(); }
});

// Ruling, Krish, 2026-11-16: show the painting as soon as it is ready; the note's questions come after the reveal.
// The taps counted from what the social landing's button opens (/?gift=mug&step=photo, the landing's own tap is the
// first) to the painting on the mug, when the painting is back by the end of the studio, and then to the cart.
test('from the landing, the painting back early: 7 taps to see it on the gift, the note after it, then the tick and the add', async () => {
  cart = [];
  const {ctx, page, errors} = await open({width: 390, height: 844});
  let taps = 1; // "See my dog painted" on the landing (social-landing.browser.test.mjs walks it to this address)
  const tap = async loc => { await loc.click(); taps++; };
  try {
    await page.goto(`${base}/?gift=mug&step=photo`);
    await page.waitForSelector('[data-hsj-screen="photo"]');
    await page.evaluate(() => { window.HSPhotoQuality = {check: () => Promise.resolve({verdict: 'ok', reasons: []})}; });
    // Choose a photo, then the phone's own picker: two taps
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), tap(page.locator('[data-hsj-choose-photo]'))]);
    taps++; await chooser.setFiles(PHOTO);
    await page.waitForURL(/step=look/); await page.waitForSelector('[data-hsj-screen="look"]');
    await tap(page.locator('[data-hsj-next]'));
    await page.waitForURL(/step=tone/); await page.waitForSelector('[data-hsj-screen="tone"]');
    await tap(page.locator('[data-hsj-next]'));
    await page.waitForURL(/step=spot/); await page.waitForSelector('[data-hsj-screen="spot"]');
    await tap(page.locator('[data-hsj-pick="spot"][data-v="couch"]'));
    await page.waitForSelector('[data-hsj-screen="gifts"]');
    assert.equal(await page.locator('[data-hsj-gift="mug"]').getAttribute('aria-pressed'), 'true', 'the gift is already ticked');
    await tap(page.locator('[data-hsj-start]'));
    await page.waitForURL(/\/products\/your-dogs-illustrated-mug\?.*journey=1/);
    await page.waitForSelector('[data-hs-jm][data-phase="studio"]');
    await page.waitForFunction(() => window.__sends > 0, null, {timeout: 15000});
    await paintDone(page);
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]', {timeout: 12000});
    assert.equal(await page.evaluate(() => /ask=/.test(location.hash)), false, 'no question came first');
    assert.equal(await page.locator('[data-hs-jm-title]').textContent(), 'Your dog on the mug');
    assert.equal(taps, 7, 'taps from the landing to the painting on the gift');
    await roomy(page, '390x844 early reveal');
    await page.waitForTimeout(300); await page.screenshot({path: path.join(shots, '390x844-early-reveal.png')});
    // the painting to the cart: the note in the box, its questions, then the tick and the add
    taps = 0;
    await tap(page.locator('[data-hs-jm-add]'));
    await page.waitForSelector('[data-hsj-screen="name"]');
    await page.locator('[data-hsj-name]').fill('Pickles');
    await tap(page.locator('[data-hsj-next]'));
    await page.waitForSelector('[data-hsj-screen="breed"]'); await tap(page.locator('[data-hsj-pick="breed"][data-v="Pug"]'));
    await page.waitForSelector('[data-hsj-screen="pro"]'); await tap(page.locator('[data-hsj-pick="pro"][data-v="she"]'));
    await page.waitForSelector('[data-hsj-screen="person"]'); await tap(page.locator('[data-hsj-pick="self"]'));
    for (const [id, v] of [['home', 'door'], ['together', 'naps'], ['meaning', 'best']]) { await page.waitForSelector(`[data-hsj-screen="${id}"]`); await tap(page.locator(`[data-hsj-pick="${id}"][data-v="${v}"]`)); }
    await page.waitForSelector('[data-hsj-screen="words"]');
    assert.equal((await page.locator('[data-hsj-next]').textContent()).trim(), "Back to Pickles' painting");
    await tap(page.locator('[data-hsj-next]'));
    await page.waitForSelector('[data-hs-jm][data-phase="reveal"]');
    assert.equal(await page.locator('[data-hs-jm-title]').textContent(), 'Pickles on the mug');
    assert.equal(await page.locator('[data-hs-jm-add]').isDisabled(), true, 'the add waits for the tick');
    await ready(page);
    await tap(page.locator('[data-hs-jm-tick]'));
    await tap(page.locator('[data-hs-jm-add]'));
    await page.waitForURL(/\/cart$/, {timeout: 20000});
    // plus Check out on the cart page, which this stand-in cart does not draw
    assert.equal(taps + 1, 12, 'taps from the painting to checkout');
    assert.deepEqual(cart.map(c => c.handle), ['your-dogs-illustrated-mug']);
    assert.deepEqual(errors, []);
  } finally { cart = []; await ctx.close(); }
});
