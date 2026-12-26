// The links behind Heartside's one profile link (tools/bio/links.mjs), and the check on its list of posts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROFILES, giftLink, postLink, posts, profileLink } from '../bio/links.mjs';

const POST = { creative_id: 'TT_EMO_REEL_C01_H02_V1_20300105', gift: 'mug', hook: 'love', line: 'I took your side of the bed.', picture: 'https://cdn.shopify.com/s/files/made-up.jpg', alt: 'A made-up dog on a mug.', posted: '2030-01-05' };
const bad = (change, why) => assert.throws(() => posts({ posts: [{ ...POST, ...change }] }), why);

test('each profile has its own link, with the tags the growth engine counts', () => {
  assert.equal(profileLink('tiktok'), 'https://heartside.io/?view=bio&utm_source=tiktok&utm_medium=organic_social&utm_campaign=hs_growth_202611&utm_content=TT_OFFER_BIO_C900_H01_V1_20261114');
  assert.equal(new Set(Object.keys(PROFILES).map(profileLink)).size, 5);
  assert.throws(() => profileLink('constructor'));
});

test('a gift keeps the profile\'s tags; a post carries its own', () => {
  const gift = new URL(giftLink('portrait', profileLink('facebook')));
  assert.equal(gift.pathname, '/products/your-dogs-portrait');
  assert.equal(gift.searchParams.get('utm_content'), 'FB_OFFER_BIO_C900_H01_V1_20261114');
  assert.equal(postLink(POST), 'https://heartside.io/products/your-dogs-illustrated-mug?view=social&hook=love&utm_source=tiktok&utm_medium=organic_video&utm_campaign=hs_growth_203001&utm_content=TT_EMO_REEL_C01_H02_V1_20300105');
  assert.match(postLink({ ...POST, creative_id: 'PIN_UTIL_PIN_C01_H02_V1_20300105' }), /utm_source=pinterest&utm_medium=organic_social&/);
});

test('a list is shown only when every post is whole', () => {
  assert.equal(posts({ posts: [POST] })[0].href, postLink(POST));
  assert.deepEqual(posts({ posts: [] }), []);
  bad({ creative_id: 'TT_OFFER_BIO_C900_H01_V1_20261114' }, /creative id/);
  bad({ gift: 'poster' }, /three gifts/);
  bad({ hook: 'sale' }, /hook/);
  bad({ line: 'Order now!' }, /writing rules/);
  bad({ line: '' }, /70 characters/);
  bad({ alt: ' ' }, /cannot see/);
  bad({ picture: 'https://elsewhere.example/x.jpg' }, /file host/);
  bad({ posted: 'yesterday' }, /day it was posted/);
  bad({ likes: 987654 }, /nobody asked for/);
  assert.throws(() => posts({ posts: [POST, POST] }), /twice/);
  assert.throws(() => posts({ posts: [POST, { ...POST, creative_id: 'TT_EMO_REEL_C02_H02_V1_20300106', posted: '2030-01-06' }] }), /newest first/);
});
