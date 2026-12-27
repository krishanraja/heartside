# Heartside fonts

Two sets live here: the faces the shop's pages are set in, and the faces that get printed. They are separate on purpose. A page can change its look; a printed thing must match its print file.

## The shop's pages (since 25 December 2026)

The look comes from the two brand pictures Krish approved, the social card and the end card. The rule for which face goes where is at the top of `shopify/assets/hs-brand.css`.

| File in `shopify/assets/` | Family in CSS | Used for | Source | sha256 |
|---|---|---|---|---|
| hs-brygada.woff2 (23,520 B) | HS Brygada, weights 400 to 700 | Titles, names, prices, filled buttons, the dog's own lines | `@fontsource-variable/brygada-1918` 5.3.1, `files/brygada-1918-latin-wght-normal.woff2` | `e5f15ca62eaa091871d03ff1e60574883a9a9099e9544df7e6eadd33345a3d7a` |
| hs-brygada-italic.woff2 (24,392 B) | HS Brygada italic, weights 400 to 700 | A signature under a note | same package, `files/brygada-1918-latin-wght-italic.woff2` | `a0de27c9cef1f70396ef2a9f538ef48c248308921b54454188c5691deb16f12d` |
| hs-karla.woff2 (32,116 B) | HS Karla, weights 200 to 800 | Everything read or filled in | `@fontsource-variable/karla` 5.3.1, `files/karla-latin-wght-normal.woff2` | `cd614fed3fa0bf1b083d1a127a593081e2a1aa732ad61481eb12baee212c933d` |

Brygada 1918 and Karla are both under the SIL Open Font License 1.1: `OFL-Brygada1918.txt` and `OFL-Karla.txt` beside this file. The three files are the packages' own Latin subsets, copied unchanged; `tools/build_shopify_assets.py` does not build them, because their source TTFs are not in this folder. Brygada 1918 has no star glyph, so the shop's stars keep their own symbol fonts.

While they load, a page is drawn in a face the phone or computer already has, resized to take the same room, so nothing moves when ours arrives. These are the "HS Fit" families at the top of `shopify/assets/hs-brand.css`: Georgia, Noto Serif (Android) or Times for Brygada 1918, and Arial for Karla, each in a text and a bold cut. Nothing is downloaded for them. `size-adjust` is our face's width over the stand-in's. The bold cuts of Times and both cuts of Arial were measured on the shop's own lines (their metric twins, Liberation Serif and Sans, are free); Georgia and Noto Serif are scaled from those by the published widths in `@capsizecss/metrics`, and have not been checked on a device. Android has no Arial, so Karla waits there in the system's own face, unresized; that face runs 1% to 4% narrower. The ascent and descent are our own, divided by the same number. Change them only if a font file above changes.

Courier Prime stays for paperwork (`hs-courierprime-400.woff2`, `hs-courierprime-700.woff2`).

`hs-fraunces.woff2`, `hs-fraunces-italic.woff2` and `hs-dmsans.woff2` stay in `shopify/assets/` for one page only: the free card (`sections/hs-card.liquid`, `assets/hs-card.css`), which PDF.co prints. No other page declares or uses them.

## What gets printed (Fraunces, unchanged)

These are the fonts used for the mug v3 Teeinblue artwork and for the real-photo preview renders in `tools/realphoto/`.

| File | Teeinblue font name | Used for |
|---|---|---|
| HS-Fraunces-Text.ttf | HS-Fraunces-Text | Note lines on the drinker's face (70 in the 2700x1050 print file) |
| HS-Fraunces-Italic.ttf | HS-Fraunces-Italic | Signed line, in chestnut (96) |
| HS-Fraunces-SemiBold.ttf | HS-Fraunces-SemiBold | Names and headings |

`build_note_widths.py` writes HS-Fraunces-Text's widths and kerning into `shopify/assets/hs3.js`, which uses them to break the mug's lines evenly. Run it again if the mug's font changes; `--check` fails when the table is stale.

They are static instances of Fraunces, renamed with an HS prefix so Teeinblue and Pillow load the exact same files. Fraunces is licensed under the SIL Open Font License 1.1 (see `OFL.txt`); the license is also embedded in each file.
