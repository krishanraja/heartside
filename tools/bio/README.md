# The link in Heartside's profiles

Instagram, TikTok, Facebook, Pinterest and YouTube each allow one website link. This folder makes a tracked link for each, and checks the list of posts that link will show. **The page itself is not built: it waits for Krish's yes to its drawing.** No profile has been changed.

- `node tools/bio/links.mjs profiles` prints the five links. They end at `/?view=bio`, which does not exist yet, so do not set one before the page is live. Only Krish sets a profile's link.
- `node tools/bio/links.mjs check posts.json` says whether a list of posts can be shown, or what to fix.

A visitor who taps a post is credited to that post. A visitor who picks a gift from the plain list stays credited to the profile they came from. Both open the gift's page that already exists for social visitors (`?view=social`).

## The list of posts

`{ "posts": [ ... ] }`, newest first, at most nine. Each post has the growth engine's `creative_id`, the `gift` it shows (`mug`, `portrait` or `blanket`), its `line`, a `picture` on Shopify's file host, `alt` words for that picture, and the day it was `posted`. A `hook` is optional.

There is no field for likes, ratings or prices. The page takes prices from Shopify. Only posts that are really live belong in the list, and this check cannot see whether one is.
