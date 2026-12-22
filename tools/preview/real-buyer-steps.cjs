// The parts of the weekly real buyer that can be proved without the live store or a paid painting:
// how a buyer starts painting, how a locked store is told from a broken one, and what a FAIL line says.
// Used by real-buyer.cjs and real-buyer-run.cjs; tested by real-buyer.test.mjs and journey-flow.browser.test.mjs.

// Start painting, and answer "More than one dog in this photo" as a buyer who wants this photo does: once, after
// the sheet's first half second, in which it ignores every tap. Without this a buyer with two dogs waited at the
// sheet until the script gave up, and the week's report called the store broken. True when the sheet was answered.
async function startPainting(page, tap, timeout = 60000) {
  await tap('[data-hsj-start]');
  const paints = page.waitForURL(u => /\/products\//.test(String(u)), {timeout, waitUntil: 'commit'}).then(() => 'paints');
  const asks = page.waitForSelector('[data-hsj-dogs]:not([hidden]) [data-hsj-dogs-keep]', {state: 'visible', timeout}).then(() => 'asks');
  paints.catch(() => {}); asks.catch(() => {});
  if (await Promise.any([paints, asks]).catch(() => 'neither') !== 'asks') { await paints; return false; }
  await page.waitForTimeout(700);
  await page.locator('[data-hsj-dogs-keep]').click();
  await paints;
  return true;
}

// Shopify sends every page of a store behind its password to /password.
const isLocked = url => { try { return new URL(String(url)).pathname.replace(/\/$/, '') === '/password'; } catch (e) { return false; } };

// The script turns away every call to the note writer's host, and the page reports each as "Failed to fetch". That is
// this script's doing, never the store's: an error just after a call turned away here is marked, and never reported.
const isBlockedCall = (msg, at, blocked) => /failed to fetch|load failed|networkerror/i.test(msg) && blocked.some(t => at - t >= 0 && at - t < 2000);

// One buyer's FAIL line. It carries where the buyer was and the last thing that went wrong, because the screenshots
// that show it are kept only for a while. No time or count goes after the first two parts: the workflow keys the
// issue on this line, and a part that changes every week would post the same failure again.
function failLine(id, R) {
  const own = (R.errors || []).filter(e => !e.blocked), err = own.filter(e => !/^harness: page\.screenshot/.test(e.msg)).slice(-1)[0];
  const event = (R.events || []).filter(e => ['stuck', 'broken', 'missing'].includes(e.kind)).slice(-1)[0];
  const one = s => String(s).split('\n')[0].slice(0, 160);
  return `FAIL real buyer ${id}: ${R.outcome || 'unfinished'}; ${(R.paints || []).length} paintings, ${R.totalSeconds || 0} s` +
    (own.length ? `, ${own.length} page errors` : '') + (R.at ? `; at: ${one(R.at)}` : '') +
    (event ? `; ${event.kind}: ${one(event.msg)}` : '') + (err ? `; last: ${one(err.msg)}` : '');
}
module.exports = {startPainting, isLocked, isBlockedCall, failLine};
