// Krish, 27 December 2026: the shop stops saying a person checks every order, because ordinary paid
// orders go to print with nobody looking (n8n/NOTE-AND-CONFIRM.md). This fails if the claim comes back.
// The paid Artist's touch may still say it: there a person does look first (n8n/SEND-TO-PRINTFUL.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CLAIM = /\b(?:checked|looked at|reviewed|inspected) by (?:a |our )?(?:real )?(?:person|human|team)\b|\b(?:person|human|someone|we|team) (?:checks?|looks? (?:at|over)|reviews?|inspects?) (?:it|every|each|your|the) ?(?:order|design|painting|print|gift|review|before)?|\b(?:person|human) looks at it\b/gi;
// the two honest uses: the Artist's touch, and the chat being told never to say it
const ALLOWED = [/artist/i, /never say that a person checks every order/i];

export const claims = text => [...text.matchAll(CLAIM)].filter(m => {
  const around = text.slice(Math.max(0, m.index - 130), m.index + m[0].length + 20);
  return !ALLOWED.some(ok => ok.test(around));
}).map(m => m[0]);

const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== 'node_modules') walk(p); }
    else if (/\.(liquid|js|jsx|json)$/.test(f.name)) files.push(p);
  }
})(path.join(repo, 'shopify'));
files.push(path.join(repo, 'n8n/help-chat.workflow.js'), path.join(repo, 'content/answers/2026-11-10-answers.py'));
for (const f of fs.readdirSync(path.join(repo, 'content/emails'))) files.push(path.join(repo, 'content/emails', f));

test('the rule catches the old lines and lets the honest ones through', () => {
  for (const old of ['A person checks every order before it prints.', 'A human checks every order', 'Made to order, checked by a person, then shipped.', 'Before anything prints, a person looks at it.', 'a person looks at every order before it prints']) assert.equal(claims(old).length, 1, old);
  for (const fine of ['You see the painting before you buy.', 'Our artist reworks this design by hand from your notes and photos, then a person checks it before it prints.', 'so never say that a person checks every order.']) assert.equal(claims(fine).length, 0, fine);
});

test('no shop page, chat, email or answer says a person checks ordinary orders', () => {
  const found = files.flatMap(f => fs.readFileSync(f, 'utf8').split('\n').flatMap((line, i) => claims(line).map(c => path.relative(repo, f) + ':' + (i + 1) + ' ' + c)));
  assert.deepEqual(found, []);
});
