---
repo: krishanraja/heartside
product: Heartside (heartside.io)
as_of: 2026-12-22
head: 3878d45
lifecycle: live
production_url: https://heartside.io
state_doc: NOW.md
history_log: docs/history/LOG.md
truth_files: []
authority_order: [docs/NORTH_STAR.md, NOW.md, docs/SCOPE.md, docs/ECONOMICS.md, docs/SYNC.md]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
never_publish: [any credential or the name of any credential, the Shopify store handle and the live theme id, the n8n instance address and its webhook URLs, the Teeinblue campaign ids and Printful product ids, the Google Drive folder link, Krish's personal email address, any customer's order or chat answers or dog's name or photo]
---
# Heartside (heartside.io): where it is right now

> **Paused.** "Heartside site is paused till further notice" (Krish, 2026-12-20). Nothing ships to the site and no work is pushed until Krish lifts it.

<!-- north-star-state {"week_of":"2026-12-21","week_target":7275,"current":0,"current_as_of":"2026-12-21","current_source":"Shopify Admin API, net sales and orders, trailing 28 days (24 Nov to 21 Dec 2026), read only","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now); the site is paused by Krish since 2026-12-20"} --> **North Star number: U5, stalled, with the site paused.** Shopify net sales, trailing 4 weeks: $0 from 0 orders (read 21 December), against $7,275 this week, short by $7,275, on the way to $50,000 by 22 February 2027. No order can come in while the storefront is locked.

> This is the single current release-state and next-action record. [`docs/SCOPE.md`](docs/SCOPE.md) owns approved scope; [`docs/ECONOMICS.md`](docs/ECONOMICS.md) records the 26 October economic decision: maximize expected total net operating profit subject to a 30% net operating margin floor after all attributable business costs. The earlier mandatory 50% floor is superseded. Configured prices and modeled margins are not realized margin. Later live readback beats this dated record. Earlier checkpoints have moved to [`docs/history/`](docs/history/README.md).

## What it is

Heartside's current core is an illustrated mug, a word-free sherpa blanket, and a portrait available unframed or framed. Every gift is artwork only, with no words printed on it (Ruling, Krish, 2026-10-31); the note in the dog's voice comes in the box and on a free digital card. Buddy, the brand's dachshund host, gathers the buyer's details, and Teeinblue prepares personalized artwork for Printful production with manual order review. The ornament is on hold, the pillow is a conditional pilot, and the book is planned for 2027. Theme code is in `shopify/` and text workflows in `n8n/`. Lead line: "Your dog loves you too." The 21 October positioning and handoff files are historical snapshots; do not use their old range or prices.

## Who it is for and why it matters for Mindmake

The buyer is a US dog owner looking for a gift that sounds like their dog (`docs/NORTH_STAR.md`). The current core retail baseline is USD45 for the illustrated mug, USD59 for an unframed portrait, USD119 framed, and USD129 for the word-free blanket. Representative regional delivery estimates and approved all-cost margin scenarios are modeled; actual net margin remains to be measured from fulfilled orders. It is a consumer product, not sold to Mindmake's buyer. The earlier store and product decisions are preserved in [`docs/history/`](docs/history/README.md).

Angles a writer can use:

- **The AI never has the last word.** The text workflows include guard code, and Teeinblue orders remain on manual review. The independent live acceptance prompt checks the published version and actual order behavior.
- **Taste beats a passing test.** The current mug's landscape mockups require visual and print review. Historical mug mockup decisions are archived in `docs/history/`.
- **A blind model test picked the writer.** On 22 Oct a voice lab ran held-out dogs across Gemini, OpenAI and Claude (`14cbf98`), and Krish then ruled that Claude Sonnet writes the whole note (`17a800c`).
- **Docs that lied about the product.** The buyer's hidden chat answers were documented as reaching each order, and never did until 21 Oct (`5440649`).

Objection it answers: "AI-written personalization is generic." The record shows the work it took to make a Border Collie and a Poodle sound different on the same answers (`fd00399`, `9aa8f98`).

## Where it is right now (as of 2026-12-22)

The range is built and the shop is shut. The mug ($45), the portrait ($59 unframed, $119 framed) and the word-free sherpa blanket ($129) are active in Shopify at those prices (read 21 December), and the storefront password is on. One paid order has come through since 19 October: #1013, $45, in the week of 2 November, delivered on 8 November (`docs/SELLING.md`). Fulfilment stays on manual review. A fee-free test order produced a print file, never a physical sample, so make no claim about physical quality until the real blanket sample is inspected; that order is Krish's to place.

**Payments:** switched off for mock orders on 28 October and noted as restored on 29 October. The paid order above came after that, so buyers could pay then. No payment settings readback is recorded: read them once more before the site reopens (Part 0 of the [CoWork prompt](docs/review/COWORK-LIVE-ACCEPTANCE.md)).

**The 28 October acceptance fixes** (PR [#65](https://github.com/krishanraja/heartside/pull/65), record [`docs/evidence/2026-10-28-acceptance-fixes.md`](docs/evidence/2026-10-28-acceptance-fixes.md)) reached buyers on 30 October. The one-screen journey (Track B) was built from Krish's 29 October brief and is live since 2 November.

**Live since 27 and 28 October:** the journey redesign ([record](docs/evidence/2026-10-27-go-live.md)), the 15% and 20% bundle and the $29 Artist's touch add-on, and the example paintings on the first screen ([record](docs/evidence/2026-10-28-examples-live.md)). Real orders paint with the chosen tone and style because CoWork applied the 27 October prompt spec on 28 October. On 28 October two High findings were logged for Krish (no print check covered the current products; the $45 mug sat below the 30% floor in every modeled case), and no later record in this repository closes either.

Earlier handoffs, execution queues, pricing scenarios and pre-release checkpoints are in [`docs/history/`](docs/history/README.md) for provenance only.

- Paused by Krish. This changes tests only: nothing under `shopify/`, `n8n/` or the workflows, so nothing ships to the store. (2026-12-22)
- Paused by Krish. This changes test tools only: nothing under `shopify/`, `n8n/` or the workflows, so nothing ships to the store. (2026-12-22)
- The storefront password is on: Shopify itself reports password protection enabled on an active Basic plan (Admin API, read only, 21 December), so the lock is the store setting, not a lapsed plan. It appeared on 16 December between 06:36 and 18:00 UTC. Every guard run since then reports 13 of 13 checks broken (latest read: 21 December, 19:04 UTC), which is expected during the pause; issue #83 carries it. (2026-12-21)
- Real-buyer has had failures every week since 9 November. The same four of six buyers failed until 14 December with the cause undiagnosed (issue #139); all six failed on 21 December at the locked store. The cause of the first four must be found before the site reopens, because it may be stopping real buyers too. (2026-12-21)
- The live theme carries all merged theme source: the last guarded push went to the live theme on 15 December at `fc1a9ee` (run 49645612129), and nothing under `shopify/` has changed since. That includes #183 (dated offers out of /llms.txt, a Markdown copy of each answer) and the phone fixes #164 and #165. The passed December 4 order-by date is still in the journey's gift screen (`hs-journey.js`), the help chat's Christmas answer (`hs-help.js`) and the homepage FAQ (`hs-schema.liquid`); #183 says the answer articles stored in Shopify carry it too. The $12 Christmas card, whose offer ended on December 3, is still an active product in Shopify. (2026-12-21)
- As of 2026-12-10 the 6 Dec n8n reset has passed and no run count since 18 Nov is recorded, so whether the 10,000 monthly cap held is unverified. Since 18 Nov the order workflows run every 6 h (send, note) and daily (card, mark fulfilled), and two more Mindmake agents are paused. n8n/README.md says Buddy and every webhook are tested through n8n's test URL, a manual run or the offline checks, never the live webhooks, because each live call spends the cap. (2026-12-10)
- Live since the guarded push of 16 November (run 43911810146, #153): the social landing at any gift's page with ?view=social and ?hook=, utm_* carried to the order, Example badges removed, and "What people say" on, after Krish confirmed that day that all nine are real customers who agreed to be quoted (docs/evidence/2026-11-16-social-landing.md). The first gift's painting shows the moment it is ready, before the note's questions (Ruling, Krish, 2026-11-16): 7 taps from landing when it is back by the end of the studio, 15 when it lands after the note. (2026-11-16)
- the dachshund carrying a heart letter (design/brand-v5/) is the favicon at every size and, through the theme push's new `logo` input, the top-left header icon (heartside-icon-dachshund.png in Shopify Files, 44 px, 36 on phones, rounded corners). (2026-11-10)

## What changed recently

- 2026-12-22 Two phone faults reported in November are proved gone and their issues can close. The help chat opens with no field focused, so no keyboard comes up, and the welcome, every question and the box are in view (#161). The photo credit line that touched the button is gone and the pause sits on its strip (#159). Both are now tested at phone sizes, offline; the live store is locked, so neither was seen on a real phone. The checkout picture test no longer depends on how fast the machine is.
- 2026-12-22 The weekly real buyer with two dogs now answers the store's "More than one dog in this photo" question, which it never did, so that one of the four failures in #139 was the script's fault and not the store's. A locked store no longer reads as six broken buyers: no buyer starts, nothing is painted, the issue gets no comment, and the run is red because nothing was checked. Each FAIL line now says which page the buyer was on and what went wrong last, and errors the script causes itself are left out. The other three failures need an open store to diagnose; one of them did not reproduce offline.
- 2026-12-21 The documents called the storefront password both off and unexplained, and said the 16 November and 15 December theme work was not live. The push logs show both went to the live theme, and Shopify shows the password setting is on. Corrected from those readings.
- 2026-12-19 Nothing in the store. Two workflow files changed (storefront-guard.yml, real-buyer.yml).
- 2026-12-15 /llms.txt, which AI assistants quote, still offered a passed card offer and order date (Ruling, Krish, 2026-12-15).
- 2026-12-11 five offline browser tests had failed on every pull request from 4 December, so nothing could merge itself: the storefront was right, the tests pinned dates that had passed (the 2026-12-10 order deadline, the card offer ending 2026-12-04, the Christmas line). The browser clock is now pinned at 2026-11-26 in two files and the social landing test follows the section's cutoff (#179). Test-only; no storefront change.
- 2026-12-11 the fleet's weekly branch sweep was added, copied unchanged from ai-harness because the canon says every repository carries it (#178).
- 2026-11-24 the help chat's reply was hidden behind the phone keyboard (#160, fixed in #164), and the mobile sticky bar covered the footer text on the shop home page (#163, fixed in #165). Both came from issues and were fixed by internal-auditor's fix queue in `shopify/assets/hs-help.js` and `hs-journey.css`; both went live with the 15 December push.
- 2026-11-23 Buddy and webhooks are tested through n8n's test URL, never the live webhooks, and order timers are slowed until 6 Dec (#154; Rulings, Krish, 2026-11-17 and 2026-11-18).

## What is next and what is waiting on Krish

- Next (2026-12-22): Krish decides when the pause ends and, that day, turns off password protection in Shopify admin under Online Store > Preferences. Proof: the next storefront guard summary reads "Storefront guard: all clear". Nothing else moves the number while the shop is shut.
- **Before the site reopens,** a session prepares, and ships only after Krish lifts the pause: the cause of the four real-buyer failures (#139), the passed December 4 date out of the gift screen, the help chat, the homepage FAQ and the answer articles, the ended Christmas card off sale, and a payments readback. Draft #187 (cart guard evidence) waits for the same word.
- **Waiting on Krish:**
  - **The 19 December ledger ask** (why the store is behind /password) is answered: the password setting is on, and Krish paused the site the next day. Who switched it on is not recorded. Krish can clear the ask.
  - **CoWork run:** on hold with the site. No result is recorded for the 28 October prompt, and its theme release has been overtaken by later pushes, so only its payments check and mock orders still apply. Krish gave the yes up front on 28 October; reconfirm it when the pause lifts.
  - **Still open:**
    - whether to lift the one-per-design cap;
    - the real blanket sample order;
    - the mug price, which is below the 30% floor;
    - whether the Artist's touch may name him;
    - the Christmas reminder email to customers tagged `buddy-reminder`: **missed.** The December 4 order-by date passed with no send recorded here. Krish rules whether those customers hear from Heartside when it reopens.
  - He can change the add-on's $29 price or end the bundle in Shopify at any time.
  - The checkout merge app stays through Christmas at $69 a month (Ruling, Krish, 28 October), and is reviewed in January against measured conversion.
  - Do not claim physical quality or paid-order fulfillment until the sample is inspected.
  - **From the photo-first release (5 November; record `docs/evidence/2026-11-04-photo-first-journey.md`):**
    - rotate the n8n API key, including the copy pasted into a helper session's chat, and scope the environment's n8n secret to the API and MCP paths;
    - Ruling (Krish, 2026-11-05): he runs Facebook ads, so the blanket keeps its studio photo as its variant picture, and checkout's nested line keeps showing that example blanket. The dog-free tile CoWork attached that day was taken off the same day: the variant picture is the studio photo again and the tile is no longer on the product (it stays in Shopify Files). The mug and the portrait show an example dog there too, for the same reason;
    - the taste and trust calls in section 7 of the record, and whether to spend paints proving a mug brief that puts the dog's face on the front.
- **Open finding:** three never-publish items have been in public repository files since early October. The Shopify store handle is in two workflow files, the n8n builder and the workflows and guards it generates, the order QC script with its test and setup guide in `tools/qc/`, archived prompts, handoffs and store notes in `docs/archive/` and `docs/history/`, and dated evidence prompts and a report in `docs/evidence/`. Teeinblue campaign ids are in `design/teeinblue/mug-v3/README.md` and dated evidence reports. The n8n instance address and the two chat webhook addresses are the setting defaults in `shopify/sections/hs3-chat.liquid`, and are also in one dated evidence record and three history files; the chat calls those webhooks from the buyer's browser, so any visitor can see them. None is a credential. Moving the handle to a repository variable, a private n8n origin list and placeholders in the order QC files, taking the webhook defaults out of the section in favor of the theme setting, and removing the handle, the ids and the addresses from the documents, is proposed as a separate task.
- North Star check (2026-12-22): recalibration proposed. The ladder keeps climbing to $50,000 by 22 February 2027 while the site is paused and takes no orders; Krish sets the number to paused for as long as the site is, or gives it a new start date when it reopens.

## Read next

- [North Star](docs/NORTH_STAR.md): owner-approved ambition and measurement.
- [Current scope](docs/SCOPE.md): products, buyer experience and release boundaries.
- [Economics](docs/ECONOMICS.md): current prices, modeled costs and margin decision.
- [Sync](docs/SYNC.md): repository and Drive source mapping.
- [Live acceptance](docs/review/COWORK-LIVE-ACCEPTANCE.md): the 28 October CoWork prompt, on hold; its payments check and mock orders still apply. [Repository acceptance](docs/review/CLAUDE-CODE-REPOSITORY-ACCEPTANCE.md): the brief, answered in [the 27 October report](docs/evidence/2026-10-27-repository-acceptance.md).

## Do not trust

The dated V2/V3 briefs, old CoWork prompts, 50% margin calculations, pre-release handoffs and old module guides were superseded by the 27 October current sources above. They are retained under [history](docs/history/README.md) for provenance only.
