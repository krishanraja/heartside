// Shopify's public theme files (what tags, objects and section settings exist), fetched with care for Theme Check.
//
// Theme Check downloads these itself, but it saves whatever comes back without reading it. With no network it uses the
// copy it ships with; with one broken reply it keeps the broken file, and every section fails. On 26 December 2026 that
// failed two runs of a pull request that only touched documents: 26 errors, all "Unable to parse content from
// .../section.json", while the same commit passed beside them.
//
// So each file is read here first. One that is not whole JSON is asked for again, and one that never comes whole is
// taken from the copy Theme Check ships with, as it does with no network. Theme Check then reads only these files.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export const SOURCE = 'https://raw.githubusercontent.com/Shopify/theme-liquid-docs/main';
const DATA = ['filters', 'objects', 'tags', 'latest', 'shopify_system_translations'].map((n) => `data/${n}.json`);
const MANIFESTS = ['schemas/manifest_theme.json', 'schemas/manifest_theme_app_extension.json'];
const shipped = path.join(path.dirname(createRequire(import.meta.url).resolve('@shopify/theme-check-docs-updater/package.json')), 'data');

const online = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(20000) }); return { status: r.status, text: await r.text() }; };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// one file, whole, or why not: the reply's status and its first characters, so the next failure explains itself
async function whole(file, { get, wait, waits, say }) {
  let why = '';
  for (let i = 0; i <= waits.length; i++) {
    if (i) await wait(waits[i - 1]);
    try {
      const { status, text } = await get(`${SOURCE}/${file}`);
      if (status !== 200) throw new Error(`the reply was ${status}`);
      try { JSON.parse(text); } catch { throw new Error(`the reply was not whole JSON: ${text.length} characters, starting ${JSON.stringify(text.slice(0, 40))}`); }
      if (i) say(`${file}: whole on try ${i + 1}`);
      return text;
    } catch (e) { why = e.message; say(`${file}: try ${i + 1} of ${waits.length + 1} failed, ${why}`); }
  }
  say(`${file}: using the copy Theme Check ships with`);
  return null;
}

// Fills dir the way Theme Check's SHOPIFY_TLD_ROOT expects it. Returns the files that had to come from the shipped copy.
export async function fetchThemeDocs(dir, { get = online, wait = pause, waits = [2000, 6000], say = console.log } = {}) {
  const fromShipped = [];
  const take = async (file) => {
    let text = await whole(file, { get, wait, waits, say });
    if (text === null) { fromShipped.push(file); text = fs.readFileSync(path.join(shipped, path.basename(file)), 'utf8'); }
    // Theme Check keeps a cache for the whole machine and skips the copy when the revision matches, even if a file in it
    // is broken. A revision of our own makes it copy these files every time.
    if (file === 'data/latest.json') text = JSON.stringify({ ...JSON.parse(text), revision: `read-whole-${Date.now()}` });
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
    return text;
  };
  const manifests = await Promise.all(MANIFESTS.map(take));
  const schemas = [...new Set(manifests.flatMap((m) => JSON.parse(m).schemas.map((s) => `schemas/${s.uri}`)))];
  await Promise.all([...DATA, ...schemas].map(take));
  return fromShipped;
}
