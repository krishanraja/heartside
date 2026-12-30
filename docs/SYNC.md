# Heartside repository and brand asset sync

Updated 27 December 2026 (the new brand kit; the rest of the Drive table is the 9 November reading). This replaces the 15 October map, which pointed Canva at retired products and an older design-system export.

## Current sources

- [`NOW.md`](../NOW.md) is the only current release-state, price-readback and next-action record. [`SCOPE.md`](SCOPE.md) holds approved scope; [`ECONOMICS.md`](ECONOMICS.md) holds the current economics procedure. Older project documentation is in [`history/`](history/README.md), and the independent review assignments are in [`review/`](review/).
- Live Shopify product records establish current prices, variants, descriptions and availability; the repo records the dated readback in `NOW.md`.
- The current storefront's brand tokens are in `shopify/assets/hs-brand.css` (`--hs-*`, from the 27 October brand book), loaded first on every page; the chat's own styles are in `shopify/assets/hs3.css`; font loading is in `shopify/snippets/hs2-head.liquid`. Since 25 December 2026 the theme source sets the pages in Brygada 1918 and Karla, in the burgundy of the two brand pictures Krish approved; the rule for which face goes where is at the top of `hs-brand.css`, and the font files, their sources and licences are in `tools/fonts/README.md`. That look is not live: it is in the source and on one unpublished copy of the theme, pushed on 27 December, and it stays there until Krish has seen it and lifts the pause. The Drive folder `1 Brand kit (permanent)` below holds that look: its colors, type, logo, icons, pictures and templates.
- The favicon and the top-left header icon are the dachshund carrying a heart letter (Ruling, Krish, 2026-11-10; `design/brand-v5/`, built by `tools/build_icon_v5.py`); `heartside-icon-dachshund.png` is the file in Shopify Files. The local preview (`tools/preview/render.mjs`) draws the same icon in its header since 26 December; until then its pictures showed the old wordmark. The brand-v4 watercolor heart and the brand-v3 Buddy head stay as history.
- `design/checkout-tiles/` (28 October) holds the pictures Shopify shows for a gift's component line at checkout and for the Artist's touch add-on, with their exact alt text. They are uploaded to Shopify, not Drive or Canva. The blanket keeps its studio photo instead of its tile (Ruling, Krish, 2026-11-05).
- `design/CANVA-SOURCES.md` is the current written Canva brand-kit handoff. It takes its logo, colors and type from the Drive kit; the icon itself is made in `design/brand-v5/`. The Drive file `Heartside/01_Identity/CANVA-BRAND-KIT-GUIDE.md` is an older copy: use the one in this repository.
- [`docs/history/BRAND-SYSTEM-PRE-REVAMP.md`](history/BRAND-SYSTEM-PRE-REVAMP.md) preserves the old October brand system. It is not the current product or social brief.

## Drive brand-assets layout

Read from live Drive on 9 November 2026, after Krish flattened `00_Brand-Assets` that morning. Folders are found by ID; the growth engine's [`docs/DRIVE-MAP.md`](https://github.com/krishanraja/growth-heartside/blob/main/docs/DRIVE-MAP.md) is the authoritative map and says who may write each folder.

| Folder under `Heartside/` | ID | Current use |
| --- | --- | --- |
| `1 Brand kit (permanent)` | `1qE9HadaPgr0OfDCjGNSqIOWhRIBF2zPW` | **The look, since 27 December 2026** (Ruling, Krish, 2026-12-26: every brand gets one standard brand library in its venture folder). Start at `00 START HERE.md`. It is made from this repository's code by `brand-kits/heartside.json` in ai-harness, so a change is made here first and the kit is made again; never edit it by hand |
| `00_Brand-Assets` | `19LX5N9op38Ejx1yGPjqbXX7wU1CrwKIp` | The look before 25 December 2026: `START-HERE.txt` and the October `Heartside-Brand-Book.pdf`. Nothing new is made from it |
| `01_Identity` | `1aNXPwYwUS7WE0qJJCOVv2V51ztV3e86l` | The earlier logo, icons and Canva guide, replaced by the kit. Its font files are Fraunces and DM Sans, which only the free card and the mug's note still use, and Courier Prime |
| `02_Imagery/Product-Examples` | `1ZMucIvPsyCcI6tJ8C0BEWWnKE_JBiPDz` | The approved product artwork: six example dogs on the mug, blanket and portrait. Read its `00-READ-ME.txt` first |
| `02_Imagery/Photos` | `1Wwm8wo3M5XavxgNPMeLYyVCQG3YQi2Vd` | Stock dog photos, not product artwork |
| `03a_Social-Production` | `1Z2FeYx2hoBX0z8vP5jTHaGV0kBbsI9Fg` | Social creatives being iterated (was `03_Social-and-Ads`). Nothing here is approved for posting |
| `03b_Social-Schedule` | `1AHZLgwj1nHemNJeP56fQU6iTpgIEALzZ` | Locked posts and schedules that Codex posts from (was `05_Social-Library`) |
| `04_Decks` | `1oqA94p1gx-Yxo8xO7WJ_8ZMz-Oi6Qu5P` | Editable deck starter |
| `09_OLD - Historical-and-Source` | `1BJkmC3-Hk6WkSl0MeQjgoWRtEcAvpmiB` | Earlier identity, Biscuit avatar, Annual Review, ornament, source scenes, legacy fonts and previous documents. Reference only; do not import into the current Canva kit |

Until 9 November, `01_Identity` to `04_Decks` sat inside `00_Brand-Assets`, and the historical folder was `05_OLD - Historical-and-Source`. The product examples are examples, not a customer's accepted design or a testimonial (Krish, 2 Nov: they carry no "Example" badge in a post). The existing Canva Brand Kit named **Heartside** was found, but this sync only prepares Drive assets and guidance; it does not claim that Canva's kit or templates have been updated.

## Update rule

Change repository-owned text in the repo and mirror the final version to Drive. For stored raw Drive files, the connected Drive `update_file` action can replace content in place while preserving the file ID. Verify the resulting bytes/text and parent folder after any update. For current catalog facts, read Shopify again rather than copying a dated price from Drive. Keep obsolete material under `09_OLD - Historical-and-Source`; do not rename it into the active sections.

The older sync map, including previous folder names and mirroring instructions, remains in Git history for provenance.
