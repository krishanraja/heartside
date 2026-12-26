// The three email drafts in content/emails: switched off, unable to send, and inside the shop's claims rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { RULES } from './copy-lint.mjs';

const dir = new URL('../../content/emails/', import.meta.url);
const files = readdirSync(dir).sort();
const drafts = files.filter((f) => f !== 'README.md').map((f) => {
  const text = readFileSync(new URL(f, dir), 'utf8').replace(/\r\n/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  assert.ok(m, `${f} has a header`);
  return { f, text, body: m[2], head: Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()])) };
});
const SLOTS = ['dog', 'gift', 'checkout_link', 'friend_link', 'postal_address', 'unsubscribe_link'];

test('the folder holds the three drafts and their README, and nothing an email tool could load', () => {
  assert.deepEqual(files, ['README.md', 'cart.md', 'referral.md', 'review.md']);
});

test('every draft is off, and names no recipient, address or working link', () => {
  for (const d of drafts) {
    assert.equal(d.head.state, 'off', d.f);
    assert.ok(d.head.trigger.endsWith('once'), `${d.f} goes to a person once`);
    assert.doesNotMatch(d.text, /https?:|www\.|\S+@\S+\.\w|\{\{|\{%|<\w/, `${d.f}: links and fields stay slots until it is set up`);
    assert.doesNotMatch(d.text, /^(?:to|from|cc|bcc|send|list|segment):/im, d.f);
  }
});

test('every slot is one the README explains, and every draft can be stopped by its reader', () => {
  const readme = readFileSync(new URL('README.md', dir), 'utf8');
  for (const s of SLOTS) assert.ok(readme.includes(`\`[[${s}]]\``), s);
  for (const d of drafts) {
    for (const [, s] of d.text.matchAll(/\[\[(\w+)\]\]/g)) assert.ok(SLOTS.includes(s), `${d.f}: ${s}`);
    assert.match(d.body, /\[\[postal_address\]\]/);
    assert.match(d.body, /\[\[unsubscribe_link\]\]/);
  }
});

test('no offer, deadline, proof or quality claim that does not exist', () => {
  for (const d of drafts) {
    for (const r of RULES) assert.doesNotMatch(d.text, new RegExp(r.re.source, r.re.flags.replace('g', '')), `${d.f}: ${r.id}`);
    assert.doesNotMatch(d.text, /\$|%|discount|coupon|promo|hurry|last chance|expires|limited|christmas|december|stars?\b|thousands|best.?selling|gallery quality|durable|hand.?painted|handmade|guarantee|every order|every design/i, d.f);
    assert.ok(d.head.subject.length <= 50 && d.head.preview.length <= 90, d.f);
  }
});

test('the review ask is the same for everyone and pays for nothing', () => {
  const review = drafts.find((d) => d.f === 'review.md').body;
  assert.match(review, /yes, no or nearly/);
  assert.match(review, /you can quote me/);
  assert.doesNotMatch(review, /in return|thank.?you gift|reward|positive|five/i);
});
