# The link in Heartside's profiles

Instagram, TikTok, Facebook, Pinterest and YouTube each allow one website link. This folder makes a tracked link for each, and checks the list of posts that link will show. The page is built (`shopify/sections/hs-bio.liquid`, reached at `/?view=bio`) and **is not live**: Krish approved its drawing on 26 December, for a preview only. No profile has been changed.

- `node tools/bio/links.mjs profiles` prints the five links. They end at `/?view=bio`, which is not on the live shop yet, so do not set one before it is. Only Krish sets a profile's link.
- `node tools/bio/links.mjs check posts.json` says whether a list of posts can be shown, or what to fix.
- `node tools/bio/links.mjs template posts.json > shopify/templates/index.bio.json` writes the page with those posts. It ships with none, and then shows the three gifts alone. Changing the posts is a theme change, so it waits for the same yes as any other.
- To see it: `cd tools/preview && node render.mjs`, then open `out/index-bio.html`, or `out/index-bio-posts.html` with made-up posts.

A visitor who taps a post is credited to that post. A visitor who picks a gift from the plain list stays credited to the profile they came from. Both open the gift's page that already exists for social visitors (`?view=social`).

## The list of posts

`{ "posts": [ ... ] }`, newest first, at most nine. Each post has the growth engine's `creative_id`, the `gift` it shows (`mug`, `portrait` or `blanket`), its `line`, a `picture` on Shopify's file host, `alt` words for that picture, and the day it was `posted`. A `hook` is optional.

There is no field for likes, ratings or prices. The page takes prices from Shopify. Only posts that are really live belong in the list, and this check cannot see whether one is.
