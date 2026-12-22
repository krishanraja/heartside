// stale-dates.mjs: the dates live-gate.mjs and llms-txt.test.mjs refuse once they have passed, and the same rule
// for the theme's scripts and schema.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { datesIn, pastDates } from './stale-dates.mjs';

const DEC15 = new Date(Date.UTC(2026, 11, 15, 12));

test('reads the date forms the store writes', () => {
  assert.deepEqual(datesIn('until 11:59 pm Eastern on December 3, 2026; order by Dec 4; Thursday 3 December 2026; 2026-12-10')
    .map((d) => [d.year, d.month, d.day]), [[2026, 11, 3], [null, 11, 4], [2026, 11, 3], [2026, 11, 10]]);
});

test('a date before today has passed; today and later have not', () => {
  assert.deepEqual(pastDates('Order by December 4 for Christmas. The card ends December 3, 2026.', DEC15), ['December 4', 'December 3, 2026']);
  assert.deepEqual(pastDates('Order by December 15. Arrives by December 22. 2027-01-04.', DEC15), []);
});

test('a date with no year is read in today\'s year', () => {
  assert.deepEqual(pastDates('Mother\'s Day is May 10', DEC15), ['May 10']);
  assert.deepEqual(pastDates('Mother\'s Day is May 10', new Date(Date.UTC(2027, 0, 2))), []);
});

test('numbers that are not dates are left alone', () => {
  assert.deepEqual(pastDates('two gifts save 15% and three or more save 20%; 12 x 18 in; 2 to 5 business days', DEC15), []);
});

// Every other place in the theme that names a date to a buyer or a search engine (21 Dec 2026: the gift screen, the
// help chat and the homepage FAQ still promised the December 4 order date). The line that names it carries its own
// check against the clock, and that check ends when the last named order day ends in the East, never later.
const theme = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'shopify');
const files = (dir, ext) => fs.readdirSync(path.join(theme, dir)).filter((f) => f.endsWith(ext)).map((f) => path.join(dir, f));
const NEVER = new Date(Date.UTC(9999, 11, 31));
const code = (file) => {
  const s = fs.readFileSync(path.join(theme, file), 'utf8').replace(/{%-?\s*comment\s*-?%}[\s\S]*?{%-?\s*endcomment\s*-?%}/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  return s.split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/ .*$/, ''));
};
// a sentence that names a date and promises by it; the painting recipes carry their own dated notes, no promise
const promises = (line) => line.split(/(?<=[.!?])\s/).some((s) => pastDates(s, NEVER).length && /\borders? (by|placed|before)\b|christmas|\boffer (ends|until)/i.test(s));
test('no script or schema promises by a date without its own expiry', () => {
  const gated = [];
  for (const file of [...files('assets', '.js'), 'snippets/hs-schema.liquid']) for (const line of code(file)) {
    if (!promises(line)) continue;
    const at = /Date\.now\(\) < (\d{13})\b/.exec(line) || /{%-?\s*if hs_now < (\d{10})\s*-?%}/.exec(line);
    assert.ok(at, `${file} names ${pastDates(line, NEVER).join(', ')} with no check against now: ${line.trim().slice(0, 120)}`);
    gated.push([file, Number(at[1].padEnd(13, '0')), datesIn(line)[0]]);
  }
  assert.deepEqual(gated.map((g) => g[0]).sort(), ['assets/hs-help.js', 'assets/hs-journey.js', 'snippets/hs-schema.liquid']);
  for (const [file, until, first] of gated) assert.equal(until, Date.UTC(first.year ?? 2026, first.month, first.day + 1, 5), `${file} stops when its order day ends, Eastern`);
});
