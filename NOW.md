---
repo: krishanraja/heartside
product: Heartside (heartside.io)
as_of: 2026-12-19
head: fc1a9ee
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

<!-- north-star-state {"week_of":"2026-11-30","week_target":3178,"current":0,"current_as_of":"2026-12-01","current_source":"Shopify Admin API, orders net of refunds, trailing 28 days, read by Control Center","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now)"} --> **North Star number: U5, stalled.** Shopify net sales, trailing 4 weeks: $0, against $3,178 this week, on the way to $50,000 by 22 February 2027. Everything else pauses unless it moves the number.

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

## Where it is right now (as of 2026-12-19)

The three current core products are active in Shopify: illustrated mug ($45), unframed/framed portrait ($59/$119) and word-free sherpa blanket ($129). The reviewed theme was published on 27 October, the storefront password is off, and uncookied readback returned HTTP 200 on the homepage and all three product pages with all ten variants at the expected prices. That is route and configuration acceptance, not a fresh interactive checkout. A fee-free compatibility order for one $129 blanket reached Teeinblue and produced an inspectable 15,900 x 18,900 print file; fulfilment stays on manual review. It is not a physical sample, and physical quality and real paid fulfilment are future evidence, not launch claims. Krish will place the real sample blanket order himself.

**Payments (28 October):** CoWork switched Shopify Payments off for the mock orders on 28 October. A 29 October note says real payment methods were restored, but no readback is recorded here, so treat it as unverified until Part 0 of the [CoWork prompt](docs/review/COWORK-LIVE-ACCEPTANCE.md) reads it back.

**The 28 October acceptance fixes** (PR [#65](https://github.com/krishanraja/heartside/pull/65), record [`docs/evidence/2026-10-28-acceptance-fixes.md`](docs/evidence/2026-10-28-acceptance-fixes.md)) reached buyers when the theme was published on 30 October. The one-screen journey (Track B) was built from Krish's 29 October brief and is live since 2 November.

**Live since 27 and 28 October:** the journey redesign ([record](docs/evidence/2026-10-27-go-live.md)), the 15% and 20% bundle and the $29 Artist's touch add-on, and the example paintings on the first screen ([record](docs/evidence/2026-10-28-examples-live.md)). Real orders paint with the chosen tone and style because CoWork applied the 27 October prompt spec on 28 October. On 28 October two High findings were logged for Krish (no print check covered the current products; the $45 mug sat below the 30% floor in every modeled case), and no later record in this repository closes either.

Earlier handoffs, execution queues, pricing scenarios and pre-release checkpoints are in [`docs/history/`](docs/history/README.md) for provenance only.

- The live store has been behind the Shopify /password page since 16 Dec 2026. The storefront guard was all clear at 06:36 UTC (run 49736379763), and from 18:00 UTC (run 49866178851) every run has reported 13 of 13 checks broken: '/' and every product page answer 302 to /password, and the .js endpoints answer 401. An anonymous read of the homepage on 19 Dec still answered 302 to /password. No repository commit explains it. The logs cannot tell a password switched on in Online Store > Preferences from a paused or unpaid Shopify plan, which also sends every page to /password. Trailing sales were already $0 on 1 Dec, two weeks before the wall, so the wall did not cause the $0. It does stop the number moving now. NOW.md still says the password is off. The guard's notice was buried under 14 identical comments on issue #83 (key 665587e19f09), because the runner's gh refuses `--comments` with `--json` and the step read that error as "not posted yet". Branch claude/false-green-sweep fixes that read in storefront-guard and real-buyer. Issue #139's weekly repeats had a second cause: real-buyer's findings key included each buyer's paintings, seconds and page-error counts, so the key changed every week (five comments, five different keys). The branch now keys on buyer and failure only. Replaying the logged runs, 11-16, 11-23, 11-30 and 12-14 share one key and 12-07 differs (p03's last error was 'No empty section markup found' that week). #139 will get one more comment under the new key, then only when the failures change. Real-buyer also gains a step that fails the run when the script exits with anything but 0 or 1, or when no buyer printed a result. Real-buyer has failed the same 4 of 6 buyers since 16 Nov (p03 and p06 mostly 'Failed to fetch'; p08 and p10 harness timeouts), with the runs green, and the cause is not yet diagnosed. The North Star number cannot move while the storefront is behind its password page. (2026-12-19)
- merged to main in pull request #183 on 2026-12-15 (source only, not live until the guarded theme push): /llms.txt no longer names the December 3 card offer or the December 4 order date, its Christmas line expires itself after Christmas Day, and each answer has a Markdown copy at ?view=md with the page's own words, linked from its head and listed in /llms.txt. (2026-12-15)
- As of 2026-12-10 the 6 Dec n8n reset has passed and no run count since 18 Nov is recorded, so whether the 10,000 monthly cap held is unverified. Since 18 Nov the order workflows run every 6 h (send, note) and daily (card, mark fulfilled), and two more Mindmake agents are paused. n8n/README.md says Buddy and every webhook are tested through n8n's test URL, a manual run or the offline checks, never the live webhooks, because each live call spends the cap. (2026-12-10)
- merged to main in pull request #153 on 2026-11-16; no push to the live theme is recorded in this repository as of 2026-12-16: a social landing at any gift's page with ?view=social and ?hook=, cart attributes that carry utm_* to the order, the Example badges removed sitewide, and "What people say" switched off pending verified permission (docs/evidence/2026-11-16-social-landing.md). (2026-11-16)
- merged to main in pull request #153 on 2026-11-16; no push to the live theme is recorded in this repository as of 2026-12-16: the first gift's page shows the painting the moment it is ready, at the next question's boundary, and the note's questions follow it; the tick and Add to cart wait for them (Ruling, Krish, 2026-11-16). Landing to painting is 7 taps when the painting is back by the end of the studio, 7 plus the answers given when it lands mid-questions, and 15 as before when it lands after the note (docs/evidence/2026-11-16-social-landing.md, section 4). (2026-11-16)
- the dachshund carrying a heart letter (design/brand-v5/) is the favicon at every size and, through the theme push's new `logo` input, the top-left header icon (heartside-icon-dachshund.png in Shopify Files, 44 px, 36 on phones, rounded corners). (2026-11-10)

## What changed recently

- 2026-12-19 Nothing in the store. Two workflow files changed (storefront-guard.yml, real-buyer.yml).
- 2026-12-15 /llms.txt, which AI assistants quote, still offered a passed card offer and order date (Ruling, Krish, 2026-12-15).
- 2026-12-11 five offline browser tests had failed on every pull request from 4 December, so nothing could merge itself: the storefront was right, the tests pinned dates that had passed (the 2026-12-10 order deadline, the card offer ending 2026-12-04, the Christmas line). The browser clock is now pinned at 2026-11-26 in two files and the social landing test follows the section's cutoff (#179). Test-only; no storefront change.
- 2026-12-11 the fleet's weekly branch sweep was added, copied unchanged from ai-harness because the canon says every repository carries it (#178).
- 2026-11-24 the help chat's reply was hidden behind the phone keyboard (#160, fixed in #164), and the mobile sticky bar covered the footer text on the shop home page (#163, fixed in #165). Both came from issues and were fixed by internal-auditor's fix queue in `shopify/assets/hs-help.js` and `hs-journey.css`; neither is recorded as pushed to the live theme.
- 2026-11-23 Buddy and webhooks are tested through n8n's test URL, never the live webhooks, and order timers are slowed until 6 Dec (#154; Rulings, Krish, 2026-11-17 and 2026-11-18).

## What is next and what is waiting on Krish

- Next (2026-12-19): Filed in Krish's actions ledger on 2026-12-19 (register_krish_action, Heartside storefront locked six days before Christmas): Krish opens Shopify admin and finds out why the storefront is behind /password: either Online Store > Preferences has password protection on, or the plan is paused or unpaid. He clears it or confirms it is meant to stay on. It is done when the next storefront guard run's summary says 'Storefront guard: all clear'. The guard is scheduled hourly but has run only every 6 to 12 hours.
- **Waiting on Krish:**
  - **CoWork run:** his yes is given up front (Ruling, Krish, 28 October: "Remove all the approvals. Just have this co-work prompt punch through everything."). He is still needed for his own phones in Part 2.3 and order 5, and for the screen recording. The painting cap stays at 14 (about $1.80).
  - **Still open:**
    - whether to lift the one-per-design cap;
    - the real blanket sample order;
    - the mug price, which is below the 30% floor;
    - whether the Artist's touch may name him;
    - one reminder email, before Christmas delivery closes, to customers tagged `buddy-reminder`.
  - He can change the add-on's $29 price or end the bundle in Shopify at any time.
  - The checkout merge app stays through Christmas at $69 a month (Ruling, Krish, 28 October), and is reviewed in January against measured conversion.
  - Do not claim physical quality or paid-order fulfillment until the sample is inspected.
  - **From the photo-first release (5 November; record `docs/evidence/2026-11-04-photo-first-journey.md`):**
    - rotate the n8n API key, including the copy pasted into a helper session's chat, and scope the environment's n8n secret to the API and MCP paths;
    - Ruling (Krish, 2026-11-05): he runs Facebook ads, so the blanket keeps its studio photo as its variant picture, and checkout's nested line keeps showing that example blanket. The dog-free tile CoWork attached that day was taken off the same day: the variant picture is the studio photo again and the tile is no longer on the product (it stays in Shopify Files). The mug and the portrait show an example dog there too, for the same reason;
    - the taste and trust calls in section 7 of the record, and whether to spend paints proving a mug brief that puts the dog's face on the front.
- **Open finding:** three never-publish items have been in public repository files since early October. The Shopify store handle is in two workflow files, the n8n builder and the workflows and guards it generates, the order QC script with its test and setup guide in `tools/qc/`, archived prompts, handoffs and store notes in `docs/archive/` and `docs/history/`, and dated evidence prompts and a report in `docs/evidence/`. Teeinblue campaign ids are in `design/teeinblue/mug-v3/README.md` and dated evidence reports. The n8n instance address and the two chat webhook addresses are the setting defaults in `shopify/sections/hs3-chat.liquid`, and are also in one dated evidence record and three history files; the chat calls those webhooks from the buyer's browser, so any visitor can see them. None is a credential. Moving the handle to a repository variable, a private n8n origin list and placeholders in the order QC files, taking the webhook defaults out of the section in favor of the theme setting, and removing the handle, the ids and the addresses from the documents, is proposed as a separate task.
- North Star check (2026-12-19): holds.

## Read next

- [North Star](docs/NORTH_STAR.md): owner-approved ambition and measurement.
- [Current scope](docs/SCOPE.md): products, buyer experience and release boundaries.
- [Economics](docs/ECONOMICS.md): current prices, modeled costs and margin decision.
- [Sync](docs/SYNC.md): repository and Drive source mapping.
- [Live acceptance](docs/review/COWORK-LIVE-ACCEPTANCE.md): the CoWork prompt for the 28 October release: payments, the platforms, the theme release with Krish's phone tests, and five recorded mock orders. [Repository acceptance](docs/review/CLAUDE-CODE-REPOSITORY-ACCEPTANCE.md): the brief, answered in [the 27 October report](docs/evidence/2026-10-27-repository-acceptance.md).

## Do not trust

The dated V2/V3 briefs, old CoWork prompts, 50% margin calculations, pre-release handoffs and old module guides were superseded by the 27 October current sources above. They are retained under [history](docs/history/README.md) for provenance only.
