---
repo: krishanraja/heartside
product: Heartside (heartside.io)
as_of: 2026-12-28
head: 4a2abbd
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

<!-- north-star-state {"week_of":"2026-12-28","week_target":9312,"current":0,"current_as_of":"2026-12-28","current_source":"Shopify Admin API, orders net of refunds, trailing 28 days, read by Control Center","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now)"} --> **North Star number: U5, needs a new plan.** Shopify net sales, trailing 4 weeks: $0, against $9,312 this week, $9,312 to go, on the way to $50,000 by 22 February 2027. This number needs a new plan. The next step that moves it goes first, every time, and other building carries on.

> This is the single current release-state and next-action record. [`docs/SCOPE.md`](docs/SCOPE.md) owns approved scope; [`docs/ECONOMICS.md`](docs/ECONOMICS.md) records the 26 October economic decision: maximize expected total net operating profit subject to a 30% net operating margin floor after all attributable business costs. The earlier mandatory 50% floor is superseded. Configured prices and modeled margins are not realized margin. Later live readback beats this dated record. Earlier checkpoints have moved to [`docs/history/`](docs/history/README.md).

## What it is

Heartside's current core is an illustrated mug, a word-free sherpa blanket, and a portrait available unframed or framed. Every gift is artwork only, with no words printed on it (Ruling, Krish, 2026-10-31); the note in the dog's voice comes in the box and on a free digital card. Buddy, the brand's dachshund host, gathers the buyer's details, and Teeinblue prepares personalized artwork for Printful. Ordinary paid orders go to print with nobody looking first; a person is asked only when an order has something the workflow cannot handle, such as an Artist's touch (`docs/SELLING.md`). The ornament is on hold, the pillow is a conditional pilot, and the book is planned for 2027. Theme code is in `shopify/` and text workflows in `n8n/`. Lead line: "Your dog loves you too." The 21 October positioning and handoff files are historical snapshots; do not use their old range or prices.

## Who it is for and why it matters for Mindmake

The buyer is a US dog owner looking for a gift that sounds like their dog (`docs/NORTH_STAR.md`). The current core retail baseline is USD45 for the illustrated mug, USD59 for an unframed portrait, USD119 framed, and USD129 for the word-free blanket. Representative regional delivery estimates and approved all-cost margin scenarios are modeled; actual net margin remains to be measured from fulfilled orders. It is a consumer product, not sold to Mindmake's buyer. The earlier store and product decisions are preserved in [`docs/history/`](docs/history/README.md).

Angles a writer can use:

- **The AI never has the last word.** The text workflows include guard code that can refuse what the AI wrote. That is code, not a person: ordinary paid orders are confirmed with nobody looking (`n8n/NOTE-AND-CONFIRM.md`). The independent live acceptance prompt checks the published version and actual order behavior.
- **Taste beats a passing test.** The current mug's landscape mockups require visual and print review. Historical mug mockup decisions are archived in `docs/history/`.
- **A blind model test picked the writer.** On 22 Oct a voice lab ran held-out dogs across Gemini, OpenAI and Claude (`14cbf98`), and Krish then ruled that Claude Sonnet writes the whole note (`17a800c`).
- **Docs that lied about the product.** The buyer's hidden chat answers were documented as reaching each order, and never did until 21 Oct (`5440649`).

Objection it answers: "AI-written personalization is generic." The record shows the work it took to make a Border Collie and a Poodle sound different on the same answers (`fd00399`, `9aa8f98`).

## Where it is right now (as of 2026-12-28)

The range is built and the shop is shut. The mug ($45), the portrait ($59 unframed, $119 framed) and the word-free sherpa blanket ($129) are active in Shopify at those prices (read 21 December), and the storefront password is on. No customer has bought through the site yet. The one paid order since 19 October, #1013 for $45, was Krish's own, delivered on 8 November (`n8n/MARK-FULFILLED.md`). Paid orders are sent to Printful and confirmed on their own; a person is asked only about the exceptions in `n8n/SEND-TO-PRINTFUL.md`. A fee-free test order produced a print file, never a physical sample, so make no claim about physical quality until the real blanket sample is inspected; that order is Krish's to place.

**Payments:** switched off for mock orders on 28 October and noted as restored on 29 October. Krish's own order above was paid after that, so checkout took a payment then. No payment settings readback is recorded: read them once more before the site reopens (Part 0 of the [CoWork prompt](docs/review/COWORK-LIVE-ACCEPTANCE.md)).

Earlier handoffs, execution queues, pricing scenarios and pre-release checkpoints are in [`docs/history/`](docs/history/README.md) for provenance only.

- The Drive table and the Canva handoff now point at Heartside's one brand kit, the Drive folder `1 Brand kit (permanent)`, which holds the look Krish approved on 25 December 2026. Only documents changed. The shop is paused and nothing is live. (2026-12-27)
- The shop's new look is built and not live. The theme source sets every shop page in Brygada 1918 and Karla with burgundy #9E1A45, from the two brand pictures Krish approved. It is on the branch claude/shop-look, and the guarded push put it into a new unpublished copy of the theme on 27 December; the live theme, orders and prices were not touched. (2026-12-27)
- Krish chose to stop saying a person checks every order (#213). The shop's pages, the page AI assistants read, the help chat's instructions in `n8n/` and the answer articles are changed in this repository, and a test fails if the claim comes back. The live shop, the live help chat workflow and the answer articles stored in Shopify still carry the old words until the next push and update. (2026-12-27)
- Built and switched off, waiting for the shop to reopen: the homepage's words-first screen (its test is graded B, 14 of 18, record `docs/evidence/2026-12-25-value-proposition.md`), the after-payment question "How did you first hear about Heartside?" (`shopify/apps/thank-you-survey`, never run in a real checkout), the page for the social profiles' one link (`/?view=bio`), and three emails in `content/emails/` that no email tool reads.
- No customer has bought through the shop. Of its two real orders, #1001 (12 October) was refunded and #1013 was Krish's own. From 19 October to 15 December, 543 visits from social made 1 add-to-cart and no checkout, and 414 of those visits have no cause on record. The proposed direction is to sell what the dog says; the test for it is not ready to run. `tools/readback` counts visits, cart additions, orders and survey answers from saved Shopify answers; it is proved on made-up data only. The four-step plan is in `docs/BUILD-LIST.md`.
- The storefront password is on (Shopify Admin API, read only, 21 December), so the lock is the store setting. The storefront guard reports 13 of 13 checks broken, which is expected during the pause (issue #83).
- The weekly real buyer has failed every week since 9 November. Four of six buyers failed until 14 December with the cause undiagnosed (issue #139), and all six failed on 21 December at the locked store. The cause must be found before reopening, because it may be stopping real buyers too.
- The live theme was last pushed on 15 December at `fc1a9ee`. The passed December 4 order-by date no longer shows in the repository's gift screen, help chat or homepage FAQ, and the live theme changes at the next push. The $12 Christmas card, whose offer ended on December 3, is still an active product in Shopify.
- n8n: the 6 December reset has passed and no run count since 18 November is recorded, so whether the 10,000 monthly cap held is unverified. Order workflows run every 6 hours (send, note) and daily (card, mark fulfilled). Buddy and every webhook are tested only through n8n's test URL or offline checks, never live webhooks (`n8n/README.md`).

## What changed recently

- 2026-12-25 Three earlier rulings no longer hold in the theme source: the 2 November type system (Fraunces, DM Sans, the dog's name in stamp red), the gift page's one sans family, and the pink of the pinned button and offer strip. Krish approved the look on the two brand pictures and said the shop is part of the upgrade; he has not seen a shop page in it. The guarded theme push can now reach an unpublished theme while the store is behind its password page; for the live theme it still stops. On a phone held sideways at 844 by 390, the reveal step of the live theme almost certainly asks the buyer to approve a painting it does not draw; the source fixes the painting, the photo and the note.
- 2026-12-27 A rebuilt look reached an unpublished theme copy (#210), and the theme check on pull requests stopped failing when one of Shopify's public files arrives broken: it asks again up to three times, then uses the copy the checker ships with (#206). Test tools only, so nothing ships to the store.
- 2026-12-22 Each of the three carries its own check against the clock, and a test refuses any new promise by a date without one. The help assistant's source in `n8n/` no longer promises Christmas delivery; the live workflow still does until it is updated in n8n. The weekly real buyer's screenshots are kept thirty days instead of seven.
- 2026-12-24 The records disagreed on who checks an order. The store, the sell sheet and two lines of this file (manual review, "The AI never has the last word") said a person checks every order before it prints. Since 31 October n8n has confirmed ordinary paid orders with nobody looking (n8n/NOTE-AND-CONFIRM.md). The sell sheet no longer makes the claim; the store pages still do. Krish decides before reopening: put a person before the confirm step, or change the words.
- 2026-12-23 A pull request that adds a banned AI-default font now fails the offline checks (#193). Ruling (Krish, 2026-12-23): the commonplace AI fonts are banned in every repository unless used in a way that does not look cliched. The list lives in ai-harness; Fraunces and DM Sans stay until replacements are approved, so no look changes. Nothing ships to the store.

## What is next and what is waiting on Krish

- Next (2026-12-27): nothing from this change. When Krish lifts the pause, the reopening steps in NOW.md stand as they were.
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
- **Open finding:** three never-publish items have been in public repository files since early October: the Shopify store handle (workflow files, the n8n builder, `tools/qc/`, archived and dated evidence documents), Teeinblue campaign ids (`design/teeinblue/mug-v3/README.md` and dated reports), and the n8n instance and chat webhook addresses (the defaults in `shopify/sections/hs3-chat.liquid`, which any visitor's browser can see, and some dated records). None is a credential. Moving them to repository variables and placeholders and scrubbing the documents is proposed as a separate task.
- North Star check (2026-12-27): holds.

## Read next

- [North Star](docs/NORTH_STAR.md): owner-approved ambition and measurement.
- [Current scope](docs/SCOPE.md): products, buyer experience and release boundaries.
- [Economics](docs/ECONOMICS.md): current prices, modeled costs and margin decision.
- [Sync](docs/SYNC.md): repository and Drive source mapping.
- [Live acceptance](docs/review/COWORK-LIVE-ACCEPTANCE.md): the 28 October CoWork prompt, on hold; its payments check and mock orders still apply. [Repository acceptance](docs/review/CLAUDE-CODE-REPOSITORY-ACCEPTANCE.md): the brief, answered in [the 27 October report](docs/evidence/2026-10-27-repository-acceptance.md).

## Do not trust

The dated V2/V3 briefs, old CoWork prompts, 50% margin calculations, pre-release handoffs and old module guides were superseded by the 27 October current sources above. They are retained under [history](docs/history/README.md) for provenance only.
