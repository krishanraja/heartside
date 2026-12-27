---
repo: krishanraja/heartside
product: Heartside (heartside.io)
as_of: 2026-12-27
head: 0217e22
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

<!-- north-star-state {"week_of":"2026-12-21","week_target":7275,"current":0,"current_as_of":"2026-12-27","current_source":"Shopify Admin API, orders net of refunds, trailing 28 days, read by Control Center","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now)"} --> **North Star number: U5, needs a new plan.** Shopify net sales, trailing 4 weeks: $0, against $7,275 this week, $7,275 to go, on the way to $50,000 by 22 February 2027. Stop everything that does not help this number.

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

## Where it is right now (as of 2026-12-27)

The range is built and the shop is shut. The mug ($45), the portrait ($59 unframed, $119 framed) and the word-free sherpa blanket ($129) are active in Shopify at those prices (read 21 December), and the storefront password is on. No customer has bought through the site yet. The one paid order since 19 October, #1013 for $45, was Krish's own, delivered on 8 November (`n8n/MARK-FULFILLED.md`). Paid orders are sent to Printful and confirmed on their own; a person is asked only about the exceptions in `n8n/SEND-TO-PRINTFUL.md`. A fee-free test order produced a print file, never a physical sample, so make no claim about physical quality until the real blanket sample is inspected; that order is Krish's to place.

**Payments:** switched off for mock orders on 28 October and noted as restored on 29 October. Krish's own order above was paid after that, so checkout took a payment then. No payment settings readback is recorded: read them once more before the site reopens (Part 0 of the [CoWork prompt](docs/review/COWORK-LIVE-ACCEPTANCE.md)).

**The 28 October acceptance fixes** (PR [#65](https://github.com/krishanraja/heartside/pull/65), record [`docs/evidence/2026-10-28-acceptance-fixes.md`](docs/evidence/2026-10-28-acceptance-fixes.md)) reached buyers on 30 October. The one-screen journey (Track B) was built from Krish's 29 October brief and is live since 2 November.

**Live since 27 and 28 October:** the journey redesign ([record](docs/evidence/2026-10-27-go-live.md)), the 15% and 20% bundle and the $29 Artist's touch add-on, and the example paintings on the first screen ([record](docs/evidence/2026-10-28-examples-live.md)). Real orders paint with the chosen tone and style because CoWork applied the 27 October prompt spec on 28 October. On 28 October two High findings were logged for Krish (no print check covered the current products; the $45 mug sat below the 30% floor in every modeled case), and no later record in this repository closes either.

Earlier handoffs, execution queues, pricing scenarios and pre-release checkpoints are in [`docs/history/`](docs/history/README.md) for provenance only.

- Krish chose to stop saying a person checks every order. The shop's pages, the page AI assistants read, the help chat's instructions and the answer articles are changed in this repository, and a test fails if the claim comes back. Nothing is live: the shop is paused. (2026-12-27)
- The theme source now sets the shop's pages in the look of the two brand pictures Krish approved, the social card and the end card: Brygada 1918 for titles, names, prices, filled buttons and the dog's own lines, Karla for everything read or filled in, and the burgundy #9E1A45 where the logo heart's pink was. An independent review on 26 December found faults in it, and they are fixed: the letter spacing, two headlines whose lines touched, the last pink focus rings, and buying buttons in two colours, now burgundy everywhere. The local preview also draws the header icon that is live, the dachshund, where it drew the old wordmark. It covers the home page and the journey, the gift pages and social landing pages, the cart, the header, menu and footer, the answers pages, the 404 and moved pages, the page behind the link in the social profiles and the first screen that opens on the dog's words (both built on 26 December, neither live), and the share pictures drawn in the browser. It is on the branch claude/shop-look. On 27 December the guarded push put it into a new unpublished copy of the live theme, made that day for it; the live theme, orders and prices were not touched. Every word, price and control is as it was. Printed things (the free card's page, the mug note) and checkout keep their type. It moves no number while the shop is shut: it is prepared work, so the shop looks like its own posts when it reopens. (2026-12-25)
- The theme check on pull requests no longer fails when one of Shopify's public files arrives broken. It reads each file, asks again up to three times in all, and then uses the copy the checker ships with, as it already did with no network. This changes test tools only, so nothing ships to the store. (2026-12-26)
- this file and the sell sheet now say the same two things as the workflow records: ordinary paid orders go to print with nobody looking, and the one completed paid order, #1013, was Krish's own. The shop's pages still say a person checks every order. (2026-12-26)
- the hourly cart check now says when the store is locked instead of calling the mug out of stock, and treats no answer as unknown instead of a failed check. This is the useful part of pull request 187, which is closed. Test tools only. (2026-12-26)
- The homepage can open on a line in the dog's voice before it asks for a photo. It is built and switched off, and it is not on the live theme. With the switch off, every rendered page is the same as before. shopify/README.md says how to switch it on, read the test and stop it. (2026-12-26)
- Krish approved the homepage's words-first screen on 26 December, and it is built, switched off, in its own pull request that waits for the shop to reopen. The test it is for is graded B, 14 of 18, one point short of an A. All nine people quoted on the homepage paid for their gift, and Krish had asked each of them; nobody has bought unasked, and nobody has bought through the shop. Of November's 543 visits from social, 392 carry a tag that looks like a Meta ad's number and stayed 3 seconds on average, so they say little about the homepage. The record is docs/evidence/2026-12-25-value-proposition.md. (2026-12-26)
- Krish approved the drawing of the question "How did you first hear about Heartside?" for the page after paying. It is built as drawn and switched off, in `shopify/apps/thank-you-survey`. It sends one word and nothing about the buyer. On made-up answers the counts reach `tools/readback`. It has not run in a real checkout. (2026-12-26)
- the page for the one link in Heartside's social profiles is built from the drawing Krish approved, and works on a preview at `/?view=bio`. It ships with no posts. Its tracked links carry their tags to every gift's page and the cart. It is not live, and no profile has been changed. (2026-12-26)
- Krish approved the words of three emails, in `content/emails/`: one for a cart left behind, one asking whether the painting looks like the dog, and one a happy buyer can pass to a friend. They are switched off: text files that no email tool reads, and a test keeps them that way. (2026-12-26)
- The December 4 order date no longer shows once it has passed, in the gift screen, the help chat and the homepage FAQ. In the repository only: the live theme changes at the next guarded push. (2026-12-22)
- on 26 December Krish approved the drawing of the page the social profiles link to, the drawing of the thank-you page question, and the words of three emails. All are built or drafted, switched off, and held in pull requests 200, 202 and 201. Nothing is live. (2026-12-26)
- `tools/readback` turns saved Shopify answers into counts of visits, cart additions, orders by payment status and survey answers, for the growth engine. It holds no customer detail and says "unread" when a number was not read. It is proved on made-up data; no live reading was taken. The four steps of this plan are in `docs/BUILD-LIST.md`. (2026-12-26)
- A strategy session read the store's own numbers and the market. No customer has bought yet: of the store's two real orders, #1001 (12 October) was refunded and #1013 (2 November) was Krish's own. From 19 October to 15 December, 543 visits from social made 1 add-to-cart and no checkout, and 414 of those visits have no cause on record. The proposed direction is to sell what the dog says and let the painting and the gift carry it. The test for it is graded C and is not ready to run. The record is docs/evidence/2026-12-25-value-proposition.md. Nothing shipped: no theme, store, order, workflow or price was changed. (2026-12-25)
- docs/QUALITY_MANUAL.md now says, for each part of the shop, what good means, which check catches a bad one and what to improve next. Pull requests also prove a print-file check for the mug, portrait and blanket on seeded bad files, and hold the typed prices to the catalog. The print-file check is not on real orders yet: that is an order change, so it waits for the pause to lift. (2026-12-24)
- Paused by Krish. This changes test tools only: nothing under `shopify/`, `n8n/` or the workflows, so nothing ships to the store. (2026-12-22)
- The storefront password is on: Shopify itself reports password protection enabled on an active Basic plan (Admin API, read only, 21 December), so the lock is the store setting, not a lapsed plan. It appeared on 16 December between 06:36 and 18:00 UTC. Every guard run since then reports 13 of 13 checks broken (latest read: 21 December, 19:04 UTC), which is expected during the pause; issue #83 carries it. (2026-12-21)
- Real-buyer has had failures every week since 9 November. The same four of six buyers failed until 14 December with the cause undiagnosed (issue #139); all six failed on 21 December at the locked store. The cause of the first four must be found before the site reopens, because it may be stopping real buyers too. (2026-12-21)
- The live theme carries all merged theme source: the last guarded push went to the live theme on 15 December at `fc1a9ee` (run 49645612129), and nothing under `shopify/` has changed since. That includes #183 (dated offers out of /llms.txt, a Markdown copy of each answer) and the phone fixes #164 and #165. The passed December 4 order-by date is still in the journey's gift screen (`hs-journey.js`), the help chat's Christmas answer (`hs-help.js`) and the homepage FAQ (`hs-schema.liquid`); #183 says the answer articles stored in Shopify carry it too. The $12 Christmas card, whose offer ended on December 3, is still an active product in Shopify. (2026-12-21)
- As of 2026-12-10 the 6 Dec n8n reset has passed and no run count since 18 Nov is recorded, so whether the 10,000 monthly cap held is unverified. Since 18 Nov the order workflows run every 6 h (send, note) and daily (card, mark fulfilled), and two more Mindmake agents are paused. n8n/README.md says Buddy and every webhook are tested through n8n's test URL, a manual run or the offline checks, never the live webhooks, because each live call spends the cap. (2026-12-10)

## What changed recently

- 2026-12-25 Three earlier rulings no longer hold in the theme source, each as its own few rules: the 2 November type system (Fraunces, DM Sans, the dog's name in italic stamp red), the gift page's one sans family (30 October), and the pink of the pinned button and offer strip (3 November; the button is still pinned and still pulses). Krish approved the look on the two brand pictures and said the shop is part of the upgrade; he has not seen a shop page in it. Fraunces and DM Sans stay in font-rule.json, which now says where each remains: print, the tools that draw pictures and films, and records. The guarded theme push can reach an unpublished theme while the store is behind its password page. Before, it stopped, because every address asks for the password. For the live theme it still stops. A theme whose role the push does not know is refused at the first step, locked store or not. It ran on 27 December and reached the unpublished copy. On a phone held sideways, the painting, the photo in the studio and the note now show. The theme source on main has the same fault, so the live theme almost certainly does: at 844 by 390 its reveal step asks the buyer to approve a painting it does not draw.
- 2026-12-22 Each of the three carries its own check against the clock, and a test refuses any new promise by a date without one. The help assistant's source in `n8n/` no longer promises Christmas delivery; the live workflow still does until it is updated in n8n. The weekly real buyer's screenshots are kept thirty days instead of seven.
- 2026-12-24 The records disagreed on who checks an order. The store, the sell sheet and two lines of this file (manual review, "The AI never has the last word") said a person checks every order before it prints. Since 31 October n8n has confirmed ordinary paid orders with nobody looking (n8n/NOTE-AND-CONFIRM.md). The sell sheet no longer makes the claim; the store pages still do. Krish decides before reopening: put a person before the confirm step, or change the words.
- 2026-12-23 A pull request that adds a banned AI-default font now fails the offline checks (#193). Ruling (Krish, 2026-12-23): the commonplace AI fonts are banned in every repository unless used in a way that does not look cliched. The list lives in ai-harness; Fraunces and DM Sans stay until replacements are approved, so no look changes. Nothing ships to the store.

## What is next and what is waiting on Krish

- Next (2026-12-27): when Krish lifts the pause, push the theme, load the help chat's new instructions into n8n and update the answer articles in Shopify.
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
- North Star check (2026-12-27): holds.

## Read next

- [North Star](docs/NORTH_STAR.md): owner-approved ambition and measurement.
- [Current scope](docs/SCOPE.md): products, buyer experience and release boundaries.
- [Economics](docs/ECONOMICS.md): current prices, modeled costs and margin decision.
- [Sync](docs/SYNC.md): repository and Drive source mapping.
- [Live acceptance](docs/review/COWORK-LIVE-ACCEPTANCE.md): the 28 October CoWork prompt, on hold; its payments check and mock orders still apply. [Repository acceptance](docs/review/CLAUDE-CODE-REPOSITORY-ACCEPTANCE.md): the brief, answered in [the 27 October report](docs/evidence/2026-10-27-repository-acceptance.md).

## Do not trust

The dated V2/V3 briefs, old CoWork prompts, 50% margin calculations, pre-release handoffs and old module guides were superseded by the 27 October current sources above. They are retained under [history](docs/history/README.md) for provenance only.
