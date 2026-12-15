// An answer's Markdown copy, <article url>?view=md (templates/article.md.liquid; Ruling, Krish, 2026-12-15), says
// what the answer page says: no cloaking, nothing written only for bots. Against render.mjs's fixture articles, the
// copy carries the page's question as its # title, the page's short answer, the page's chapter headings in order,
// and every word of it appears on the page in the same order. The answer page links it from its head.
//   node --test tools/preview/answers-md.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.join(here, 'fixtures');
const articles = [...JSON.parse(fs.readFileSync(path.join(fixtures, 'answers-drafts-2026-11-03.json'), 'utf8')),
  ...JSON.parse(fs.readFileSync(path.join(fixtures, 'answers-live-2026-11-03.json'), 'utf8'))];

// render.mjs writes answers-<handle>.html and answers-<handle>.md; into a folder of this test's own, since other
// tests run render.mjs into out/ at the same time
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'hs-answers-md-'));
before(() => { execFileSync(process.execPath, ['render.mjs'], { cwd: here, stdio: 'ignore', env: { ...process.env, HS_PREVIEW_OUT: out } }); });
after(() => { fs.rmSync(out, { recursive: true, force: true }); });

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const words = (s) => (s.toLowerCase().match(/[\p{L}\p{N}$%×]+(?:['’][\p{L}]+)?/gu) || []);
// the page's article, as a shopper's browser lays it out (scripts and styles carry no words)
const article = (html) => (html.match(/<article class="hs-answer">([\s\S]*?)<\/article>/) || [])[1] || '';

for (const a of articles) {
  test(`${a.handle}: the Markdown copy says what the page says`, () => {
    const html = fs.readFileSync(path.join(out, `answers-${a.handle}.html`), 'utf8');
    const md = fs.readFileSync(path.join(out, `answers-${a.handle}.md`), 'utf8');
    const page = article(html);
    assert.ok(page, 'the page renders the answer');
    assert.doesNotMatch(md, /<[a-z/][^>]*>/i, 'no HTML left in the copy');

    // the title: the page's h1
    const h1 = text((page.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1] || '');
    assert.equal(md.split('\n')[0], `# ${h1}`);

    // the short answer: the page's card, right after the title
    const short = text((page.match(/<div class="hs-answer__short">([\s\S]*?)<\/div>/) || [])[1] || '');
    const blocks = md.split(/\n\n+/);
    assert.equal(words(blocks[1]).join(' '), words(short).join(' '));

    // the headings: the page's chapters, in order
    const chapters = [...page.matchAll(/<summary><h3[^>]*>([\s\S]*?)<\/h3><\/summary>/g)].map((m) => text(m[1]));
    const headings = md.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3));
    assert.deepEqual(headings, chapters);
    if (/<h2>/.test(a.body)) assert.ok(chapters.length > 0, 'a body with headings renders chapters');

    // every word of the copy is on the page, in the same order
    const pw = words(text(page)), mw = words(md);
    let i = 0;
    for (const w of mw) {
      while (i < pw.length && pw[i] !== w) i++;
      assert.ok(i < pw.length, `"${w}" is not on the page after the words before it`);
      i++;
    }
  });
}

test('the fixtures include answers with chapters', () => {
  assert.ok(articles.filter((a) => /<h2>/.test(a.body)).length >= 2);
});

// render.mjs's fixture urls are file names (answers-<handle>.html), so shop.url and the url meet without a slash here;
// in the store article.url is /blogs/answers/<handle>
test('the answer page links its copy from the head, as text/markdown', () => {
  for (const a of articles) {
    const html = fs.readFileSync(path.join(out, `answers-${a.handle}.html`), 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    assert.ok(head.includes(`<link rel="alternate" type="text/markdown" href="https://heartside.ioanswers-${a.handle}.html?view=md">`), a.handle);
  }
  // only answers carry it
  assert.doesNotMatch(fs.readFileSync(path.join(out, 'index.html'), 'utf8'), /text\/markdown/);
  assert.doesNotMatch(fs.readFileSync(path.join(out, 'answers.html'), 'utf8'), /text\/markdown/);
});
