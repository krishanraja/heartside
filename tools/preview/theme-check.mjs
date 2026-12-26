// Shopify Theme Check on the Heartside files only. The repo holds our sections, snippets,
// templates and assets, not the whole Helio theme, so this copies them into a temporary
// theme folder with a stub layout, settings and locale, runs @shopify/theme-check-node, and
// reports offenses in our files (the stubs' own offenses are ignored).
//
//   cd tools/preview && node theme-check.mjs        # exit 1 on any offense in our files
//   node theme-check.mjs --baseline                  # exit 1 only on offenses not in theme-check-baseline.json
//
// The baseline lists, one by one, the offenses that come from the theme being partial: our
// override of Helio's cart-products snippet and cart template refer to Helio snippets,
// translations and sections that live only in the full theme. They are printed as inherited,
// never hidden. Anything not on the list is introduced and fails the run.
//
// Shopify's own list of tags, objects and settings is fetched first, and read whole, by theme-docs.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { check } from '@shopify/theme-check-node';
import { fetchThemeDocs } from './theme-docs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '..', '..', 'shopify');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hs-theme-check-'));
const theme = path.join(dir, 'theme');
for (const sub of ['assets', 'sections', 'snippets', 'templates']) {
  if (fs.existsSync(path.join(src, sub))) fs.cpSync(path.join(src, sub), path.join(theme, sub), { recursive: true });
}
fs.mkdirSync(path.join(theme, 'layout'), { recursive: true });
fs.mkdirSync(path.join(theme, 'config'), { recursive: true });
fs.mkdirSync(path.join(theme, 'locales'), { recursive: true });
fs.writeFileSync(path.join(theme, 'layout', 'theme.liquid'), '<!doctype html><html><head>{{ content_for_header }}</head><body>{{ content_for_layout }}</body></html>\n');
fs.writeFileSync(path.join(theme, 'config', 'settings_schema.json'), '[]\n');
fs.writeFileSync(path.join(theme, 'locales', 'en.default.json'), '{}\n');
// the stub layout gets Heartside's head the way the guarded push gives Helio's (head-heartside.mjs), so
// snippets/hs-head.liquid is checked as rendered, not reported as orphaned
execFileSync(process.execPath, [path.resolve(here, '..', '..', '.github', 'scripts', 'head-heartside.mjs'), path.join(theme, 'layout', 'theme.liquid')], { stdio: 'ignore' });

const docs = path.join(dir, 'docs');
await fetchThemeDocs(docs);
process.env.SHOPIFY_TLD_ROOT = docs; // Theme Check reads these files and downloads nothing itself

const offenses = await check(theme);
const ours = offenses.filter((o) => !/layout\/theme\.liquid|config\/|locales\//.test(o.uri));
const useBaseline = process.argv.includes('--baseline');
const baseline = useBaseline ? JSON.parse(fs.readFileSync(path.join(here, 'theme-check-baseline.json'), 'utf8')).inherited : [];
const key = (o) => `${o.check} ${o.uri.split('/theme/')[1]} ${o.message}`;
const left = new Map();
for (const k of baseline) left.set(k, (left.get(k) || 0) + 1);
let introduced = 0;
for (const o of ours) {
  const f = o.uri.split('/theme/')[1];
  const k = key(o);
  const known = (left.get(k) || 0) > 0;
  if (known) left.set(k, left.get(k) - 1); else introduced++;
  const tag = useBaseline ? (known ? ' (inherited)' : ' (introduced)') : '';
  console.log(`[${['ERROR', 'WARN', 'INFO'][o.severity] ?? o.severity}] ${o.check} ${f}:${o.start?.line ?? ''}  ${o.message}${tag}`);
}
if (useBaseline) {
  for (const [k, n] of left) if (n > 0) console.log(`resolved, can leave the baseline: ${k}`);
  console.log(`${introduced ? 'FAIL' : 'ok  '} ${introduced} introduced, ${ours.length - introduced} inherited offenses in Heartside files (${offenses.length - ours.length} in the stubs ignored)`);
} else {
  console.log(`${ours.length ? 'FAIL' : 'ok  '} ${ours.length} offenses in Heartside files (${offenses.length - ours.length} in the stubs ignored)`);
}
fs.rmSync(dir, { recursive: true, force: true });
process.exit((useBaseline ? introduced : ours.length) ? 1 : 0);
