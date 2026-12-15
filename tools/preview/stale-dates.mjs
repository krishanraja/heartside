// Dates in text that have already passed. /llms.txt is what AI assistants quote, so an offer or an order-by
// date that has gone by is a wrong answer given in Heartside's name (15 Dec 2026: it still offered the
// December 3 card and the December 4 order date). live-gate.mjs reads the live /llms.txt with this, and
// llms-txt.test.mjs the rendered template. A dated line that must expire is wrapped in a Liquid date
// check against 'now' in the template, so it disappears on its own; any other date fails here once it passes.
//
// Reads "December 4", "December 4, 2026", "Dec 4", "4 December 2026" and "2026-12-04". A date with no year
// is read in today's year. today is a Date (its UTC calendar day is used). Pure: no clock, no network.
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MON = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const month = (name) => MONTHS.findIndex((m) => m.startsWith(name.toLowerCase().slice(0, 3)));

export function datesIn(text) {
  const found = [];
  const add = (match, y, m, d) => { if (m >= 0 && d >= 1 && d <= 31) found.push({ text: match, year: y ? Number(y) : null, month: m, day: Number(d) }); };
  const s = String(text);
  for (const x of s.matchAll(new RegExp(`\\b${MON}\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b(?:,? (\\d{4})\\b)?`, 'gi'))) add(x[0], x[3], month(x[1]), x[2]);
  for (const x of s.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)? ${MON}\\b(?:,? (\\d{4})\\b)?`, 'gi'))) add(x[0], x[3], month(x[2]), x[1]);
  for (const x of s.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) add(x[0], x[1], Number(x[2]) - 1, x[3]);
  return found;
}

export function pastDates(text, today = new Date()) {
  const y = today.getUTCFullYear();
  const now = Date.UTC(y, today.getUTCMonth(), today.getUTCDate());
  return datesIn(text).filter((d) => Date.UTC(d.year ?? y, d.month, d.day) < now).map((d) => d.text);
}
