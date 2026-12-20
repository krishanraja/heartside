// Offline copy experiments against the real rendered journey. No remote calls, checkout or account storage.
// Render with node tools/preview/render.mjs, then node --test tools/preview/entry-comparison.browser.test.mjs.
import {test, before, after} from 'node:test';
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out');
const variants = {
  control: ['Gifts from your dog', 'Design yours in minutes'],
  photo: ['Gifts from your dog', 'Start with a photo'],
  preview: ['See the art before you buy', 'Create my preview']
};
let browser;
before(async () => {
  if (!fs.existsSync(path.join(out, 'index-journey.html'))) execFileSync(process.execPath, ['render.mjs'], {cwd: here});
  browser = await chromium.launch();
});
after(async () => browser?.close());

for (const [name, [label, action]] of Object.entries(variants)) {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    test('Entry ' + name + ' ' + width + 'px opens the photo step', async () => {
      const page = await browser.newPage({viewport: {width, height}, reducedMotion: 'reduce'});
      try {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.route('**/*', route => {
          const url = new URL(route.request().url());
          if (url.origin !== 'http://localhost' || route.request().method() !== 'GET') return route.abort();
          if (url.pathname === '/') {
            const body = fs.readFileSync(path.join(out, 'index-journey.html'), 'utf8')
              .replace('>Gifts from your dog</p>', '>' + label + '</p>')
              .replace('>Design yours in minutes</span>', '>' + action + '</span>');
            return route.fulfill({body, contentType: 'text/html'});
          }
          if (!/^\/assets\/[\w.-]+$/.test(url.pathname)) return route.abort();
          const file = path.join(out, url.pathname);
          return fs.existsSync(file) ? route.fulfill({path: file}) : route.abort();
        });
        await page.addInitScript(() => {
          window.__entryEvents = [];
          window.Shopify = {analytics: {publish: (name, data) => window.__entryEvents.push([name, data])}};
        });
        await page.goto('http://localhost/');
        const cta = page.locator('[data-hsj-go]').first();
        assert.equal((await cta.locator('span').textContent()).trim(), action);
        assert.equal(await page.locator('.hsj-hook__words .hsj-eyebrow').textContent(), label);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        const box = await cta.boundingBox();
        assert.ok(box && box.height >= 44 && box.y >= 0 && box.y + box.height <= height + 1);
        await page.screenshot({path: path.join(out, 'entry-comparison', name + '-' + width + '.png')});
        await cta.press('Enter');
        await page.waitForURL(/step=photo/, {timeout: 6000});
        await page.locator('[data-hsj-screen="photo"]').waitFor({timeout: 6000});
        assert.equal(await page.locator('[data-hsj-file]').count(), 1);
        const starts = await page.evaluate(() => window.__entryEvents.filter(([name]) => name === 'hsj_start'));
        assert.deepEqual(starts, [['hsj_start', {}]]);
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    });
  }
}
