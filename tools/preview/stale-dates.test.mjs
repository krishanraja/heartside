// stale-dates.mjs: the dates live-gate.mjs and llms-txt.test.mjs refuse once they have passed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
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
