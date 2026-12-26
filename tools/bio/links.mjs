// The tracked links behind Heartside's one profile link, and the check on the list of posts the page will show.
// No network, no store. How it is used: README.md beside this file.
//   node tools/bio/links.mjs profiles          the link each profile would carry
//   node tools/bio/links.mjs check posts.json  whether a list of posts can be shown
//   node tools/bio/links.mjs template posts.json > shopify/templates/index.bio.json   the page, with those posts
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const SHOP = 'https://heartside.io';
export const GIFTS = { mug: 'your-dogs-illustrated-mug', portrait: 'your-dogs-portrait', blanket: 'your-dogs-personality-blanket' };
export const HOOKS = ['love', 'roast', 'file', 'christmas'];
export const MOST_POSTS = 9;
// The growth engine's own names and creative ids (growth-heartside: growth.py `tracked`, engine/paths.py).
export const PROFILES = { instagram: 'IG', tiktok: 'TT', facebook: 'FB', pinterest: 'PIN', youtube: 'YT' };
const POST_ID = /^(IG|FB|TT|YT|PIN)_(EMO|ENT|UTIL|PROOF|OFFER)_(REEL|STORY|POST|CAROUSEL|PIN|SHORT|VIDEO)_C(\d{2,3})_H(\d{2,3})_V(\d{1,2})_(\d{8})$/;

const medium = (id) => (/_(REEL|SHORT|VIDEO)_/.test(id) ? 'organic_video' : 'organic_social');
const tags = (source, id) => ({ utm_source: source, utm_medium: medium(id), utm_campaign: `hs_growth_${id.slice(-8, -2)}`, utm_content: id });
const link = (path, params) => `${SHOP}${path}?${new URLSearchParams(params)}`;

/** The address one profile would carry, opening the page of posts. */
export function profileLink(platform) {
  if (!Object.hasOwn(PROFILES, platform)) throw new Error('not one of the five profiles');
  return link('/', { view: 'bio', ...tags(platform, `${PROFILES[platform]}_OFFER_BIO_C900_H01_V1_20261114`) });
}

/** A gift's page from the page of posts, still credited to the profile the visitor came from. */
export function giftLink(gift, profile) {
  if (!Object.hasOwn(GIFTS, gift)) throw new Error('not one of the three gifts');
  const kept = [...new URL(profile).searchParams].filter(([key]) => key.startsWith('utm_'));
  return link(`/products/${GIFTS[gift]}`, { view: 'social', ...Object.fromEntries(kept) });
}

/** A post's own link to the gift it shows, credited to that post. */
export function postLink({ creative_id: id, gift, hook }) {
  const found = POST_ID.exec(id ?? '');
  if (!found) throw new Error('a post needs the growth engine\'s creative id');
  if (!Object.hasOwn(GIFTS, gift)) throw new Error('a post needs one of the three gifts');
  if (hook !== undefined && !HOOKS.includes(hook)) throw new Error('a hook the gift\'s page does not have');
  const source = Object.keys(PROFILES).find((p) => PROFILES[p] === found[1]);
  return link(`/products/${GIFTS[gift]}`, { view: 'social', ...(hook ? { hook } : {}), ...tags(source, id) });
}

/** The posts, newest first, each with its link; or an error that says what to fix. */
export function posts(list) {
  if (!Array.isArray(list?.posts) || Object.keys(list).length !== 1) throw new Error('the list needs "posts" and nothing else');
  if (list.posts.length > MOST_POSTS) throw new Error(`more than ${MOST_POSTS} posts`);
  const seen = new Set();
  return list.posts.map((post, i) => {
    const at = `post ${i + 1}`;
    const extra = Object.keys(post).filter((k) => !['creative_id', 'gift', 'hook', 'line', 'picture', 'alt', 'posted'].includes(k));
    if (extra.length) throw new Error(`${at}: ${extra.length} field(s) nobody asked for`);
    if (seen.has(post.creative_id)) throw new Error(`${at}: the same post twice`);
    seen.add(post.creative_id);
    if (typeof post.line !== 'string' || !post.line.trim() || post.line.length > 70) throw new Error(`${at}: its line must be 1 to 70 characters`);
    if (/[!<>\u2013\u2014]/.test(post.line)) throw new Error(`${at}: its line breaks the shop's writing rules`);
    if (typeof post.alt !== 'string' || !post.alt.trim()) throw new Error(`${at}: its picture needs words for someone who cannot see it`);
    if (!/^https:\/\/cdn\.shopify\.com\/[^\s"'<>]+$/.test(post.picture ?? '')) throw new Error(`${at}: its picture must be on Shopify's own file host`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.posted ?? '') || Number.isNaN(Date.parse(post.posted))) throw new Error(`${at}: the day it was posted is missing`);
    if (i && post.posted > list.posts[i - 1].posted) throw new Error(`${at}: newest first`);
    return { ...post, href: postLink(post) };
  });
}

/** shopify/templates/index.bio.json for a list of posts. An empty list gives the three gifts alone. */
export function template(list) {
  const blocks = Object.fromEntries(posts(list).map((post) => [`post_${post.creative_id.toLowerCase()}`, {
    type: 'post', settings: { line: post.line.trim(), gift: post.gift, link: post.href.slice(SHOP.length), picture: post.picture, alt: post.alt.trim() },
  }]));
  return { sections: { bio: { type: 'hs-bio', blocks, block_order: Object.keys(blocks), settings: {} } }, order: ['bio'] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, file] = process.argv.slice(2);
  if (command === 'profiles') for (const p of Object.keys(PROFILES)) console.log(`${p}: ${profileLink(p)}`);
  else if (command === 'check' && file) console.log(`${posts(JSON.parse(readFileSync(file, 'utf8'))).length} post(s) can be shown`);
  else if (command === 'template' && file) console.log(JSON.stringify(template(JSON.parse(readFileSync(file, 'utf8'))), null, 2));
  else { console.error('Usage: node tools/bio/links.mjs profiles | check posts.json | template posts.json'); process.exitCode = 1; }
}
