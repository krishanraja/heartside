# Quality manual

**What this repository makes.** An online shop. It turns a customer's photo of their dog into a painted mug, portrait or blanket, with a note in the dog's voice in the box.

**What 11 out of 10 means.** Freeze photos of 12 dogs whose owners agree, including black, white, flat-faced and multi-coloured coats. Paint each one on all three gifts in all four tones through the live painter. Each owner picks their own dog out of five lookalikes, and at least 11 of 12 are right. Krish names the tone with no label at least 9 times in 10. The print-file check holds every seeded bad file. One real sample of each gift is held and approved. Any miss joins the 12 and blocks the next recipe version. That is 144 paintings, about $19 at $0.13 each, plus three samples. The test is a proposal, and none of it has been run.

**Where it stands, 24 December 2026.** Nobody can buy. Krish paused the site on 20 December and every page has been behind a password since 16 December, so no stranger reaches any part below today. The latest scores on file are 6.9 out of 10 for likeness and 4.1 for buyer trust, both from AI judges on 5 November. No physical sample has been inspected.

## How to use this

1. Pick one part and read its entry, then the document it links to. That document holds the rule; this page points.
2. Follow [The loop](#the-loop). Change one thing and prove it.
3. Write the reading back into **Last result**, with its date and evidence. If something got through, add a row to the misses table.

Until Krish lifts the pause, work here is documents, tests and prepared changes. Nothing goes to the theme, the store, the orders or n8n. Every painting, new note and typed chat question is a paid model call, so each needs Krish's yes. The first step under **Raise it** for the note can be done today, free and offline; most of the others say what they wait for.

"Blocks the merge" means `.github/workflows/offline-tests.yml` runs the check on every pull request, and automatic merging waits for it. Commands that start `node test-` run inside `n8n/`. Whether GitHub also stops a merge by hand is read live in the repository settings.

## The parts

### The painting

- **Bar.** It is plainly this dog: its own face, markings and build. The tone shows without a label. No words, no people and no toy the buyer did not mention. Nobody has set a likeness number; aim for 8 from every judge until Krish does.
- **Good.** Warm on recipes v19, 4 November: 8.5 and 8, "his own face" ([record](evidence/2026-11-04-photo-first-journey.md)). The 24 approved examples the store shows are listed in `design/examples-2026-10-30-showcase/site.json`.
- **Bad.** Roast on v18, 4 November: 4 to 5.5. The prompt asked for a smug side-eye, so the painter rebuilt the face. Then, on 5 November, Krish on a sheet of ten: "None of them really look like roast as such." ([record](evidence/2026-11-05-roast-and-place.md))
- **Check.** Blocks the merge: `node --test tools/print-art/artwork-system.test.mjs` proves every style, tone and gift builds a prompt, and that no tone asks to stretch the body. `node tools/bench/briefs.test.mjs` does the same for every answer a buyer can tap. Both read words. Neither sees a painting.
- **Judge.** Krish's pick from an unlabelled sheet decides. Three AI judges (a portrait artist, a buyer, the dog's owner) sort the sheet first; the 5 November record calls them triage.
- **Last result.** 5 November: Krish on the winking Roast, "Wink 1 is good." It shipped as v21. The wink has never been painted on a portrait, in the bed scene or in the feet scene.
- **Raise it.** Paint Roast with the wink on the portrait, in the bed, couch and feet scenes, two each: six paintings, about $0.80, with Krish's yes. Show him the sheet with no labels and keep the pictures beside his words. Then run the 12-dog set.
- **Stop when.** Every judge gives 8 and Krish names the tone unprompted. Drop a scene after two failed rounds; the cushion throne is the one that kept the dog's build.

### The print file

- **Bar.** Exactly the printer's size at 300 dots an inch: mug 2700 x 1050, portrait 3600 x 5400, blanket 15900 x 18900 pixels. RGB, no holes, no plain strip at an edge, no words. The sizes are the printer's ([mug and portrait](evidence/2026-10-26-note-label-and-supplier-checks.md)) and the campaign's own output ([blanket](evidence/2026-10-26-blanket-owner-test.md)).
- **Good.** The blanket file of 26 October: right size, fully decoded, solid beyond 10 pixels from the edge (the blanket record above).
- **Bad.** Until 31 October the portrait still carried a strip of note paper, 740 pixels deep, after Krish had ruled every gift artwork only ([report](evidence/2026-10-31-portrait-artwork-only/REPORT.md)).
- **Check.** Blocks the merge: `python3 tools/qc/test_print_file_check.py` feeds the check good files and 15 seeded bad ones. Run by hand: `python3 tools/qc/print_file_check.py --product mug FILE` on a real file. It misses a wrong dog, a cropped ear, stray lettering and a small picture stretched to size. It may also hold a sound painting whose flat sky meets a straight ground line, which costs one look. No real order goes through it yet.
- **Judge.** A person looks at the file at full size, using the list the check prints. Printful's own file check is not a view on the dog.
- **Last result.** 24 December: every seeded bad file held, every good one passed. Those files are made up. The store's six style examples, enlarged to 5300 x 6300 pixels, also passed that day, the fine ink dog on its bare wall included. No real order's file has been through it.
- **Raise it.** After the pause, put the check in front of the confirm step in [the note workflow](../n8n/NOTE-AND-CONFIRM.md), so a held file leaves the order a draft. Someone then has to look at each held order. Next, find a test that tells a small picture stretched to size from a sharp one, and prove it on both.
- **Stop when.** A held file cannot be confirmed, and one sample of each gift has been approved in the hand.

### The paid order

- **Bar.** Every paid US order reaches Printful once, with the right gift, file, address and note. A person is emailed when one cannot go. The buyer gets tracking.
- **Good.** The first live order was printed, shipped and delivered by 8 November ([the fulfilment record](../n8n/MARK-FULFILLED.md)).
- **Bad.** The same order sat for six hours on 2 November because nothing sent it on. Its note was then cut at 200 characters and lost its signature, and Shopify never told the buyer it had shipped. Each cause was fixed by 10 November.
- **Check.** None yet: the send, note, card and tracking workflows live only in n8n, with no copy here to test. It should be a copy of each with the private ids replaced, and a test that feeds it a long note, a foreign address and an order with no file.
- **Judge.** By the records, nobody looks at an ordinary order before it prints. Krish chose on 27 December to stop the store saying a person does. See [Open](#open).
- **Last result.** The first live order, sent on 2 November and marked shipped on 10 November. No later reading is recorded here. How often the workflows run now is read live in n8n.
- **Raise it.** Read the note workflow in n8n and copy its code into `n8n/` first, because it confirms the order and Printful charges at that step. Reading changes nothing. Test the 200-character rule on it. Then do the send workflow.
- **Stop when.** Ten orders in a row need no rescue.

### The journey on the phone

- **Bar.** One question a screen, nothing clipped from 320 x 568 to 430 x 932, and the photo goes to the painter once. The buyer sees the painting before paying and says it is their dog.
- **Good.** The first gift's painting shows the moment it is ready, 7 taps from landing when it is back in time (Krish, 16 November; [record](evidence/2026-11-16-social-landing.md)).
- **Bad.** 5 November: "Painting your dog" sat empty for 11 to 22 seconds for 9 of 11 test buyers, and a photo of two dogs was accepted with one dog dropped ([record](evidence/2026-11-04-photo-first-journey.md), section 7).
- **Check.** Blocks the merge: `node --test tools/preview/*.test.mjs` walks it in a browser with a stand-in painter (`tools/preview/journey-flow.browser.test.mjs`, `tools/preview/journey-product.browser.test.mjs`). It misses the real painter, Safari and iPhone photos. On Mondays `.github/workflows/real-buyer.yml` sends six invented buyers through the live store and the real painter, for about $1.30 a week. While the store is locked none starts and nothing is spent.
- **Judge.** People who have never seen it, on their own phones. So far only AI buyers have been used.
- **Last result.** 5 November: buyer trust 4.1, design 4.0, and 6 of 11 reached checkout. The same four of six weekly buyers failed from 9 November to 14 December (issue #139). One was the script's own fault. The other three are not explained.
- **Raise it.** When the store opens, run the three failed buyers one at a time and read which page each stopped on, before any new screen. Then watch five strangers do it on their own phones.
- **Stop when.** Six of six weekly buyers reach checkout four weeks running.

### The cart and the checkout picture

- **Bar.** A saved design always goes in the cart. Everything else, the checkout picture included, may fail without stopping the sale (Krish, 6 November; [runbook](RUNBOOK-cart.md)).
- **Good.** 6 November, live: three gifts added in 16 to 23 seconds each, every line with its picture, at 20% off ([log](history/LOG.md)).
- **Bad.** The same morning, a checkout picture that was not ready stopped the add, and the automatic retry failed too (commits 8e1fbab and 80c6c0b).
- **Check.** Blocks the merge: `node --test tools/preview/*.test.mjs` includes `tools/preview/checkout-image.browser.test.mjs`, where the picture fails and the sale goes through. `node test-checkout-image.mjs` and `node test-checkout-image-workflow.mjs` cover the picture service. Every hour `.github/workflows/storefront-guard.yml` asks the live service with `tools/preview/cart-path-check.mjs`. None of them pays.
- **Judge.** The real buyer script above, which stops at the checkout page. A paid order is the only full proof.
- **Last result.** 6 November: both live checks read ok ([log](history/LOG.md)). Since 16 December they can only report the locked store ([NOW.md](../NOW.md)).
- **Raise it.** On reopening day, read one hourly run that says "Storefront guard: all clear", then place one paid order for two gifts and read the discount, both pictures and the note. That costs the two gifts, less a refund if it is cancelled before printing.
- **Stop when.** That order arrives right. After that, change the cart only when a buyer is stopped.

### The note in the dog's voice

- **Bar.** Each line is a true, natural sentence built from the buyer's own answers. The last line fits 44 characters. The whole note fits Printful's 200. A Border Collie and a Poodle should not sound alike.
- **Good.** "Our walks are the best part of my day." ([sell sheet](SELLING.md))
- **Bad.** 22 October: "Two-word sentences stacked against two- or three-word sentences are just a clear tell." (Krish, commit fd00399). 4 November: the writer copied its own example line into real notes.
- **Check.** Blocks the merge: `node test-voice.mjs` and `node test-rules.mjs` refuse invented facts, numbers, names, stacked fragments and long lines; `node n8n/build.mjs` proves the committed rules are fresh. They test the rules on fixed lines. They do not read a new note, and they would pass a copied example.
- **Judge.** Krish reads notes with the breed hidden. The offline voice lab ([guide](../n8n/README.md)) prints them side by side; running it calls paid models, so it needs his yes.
- **Last result.** 30 December: the gift page's source now shows the buyer the exact words that fit in the box before they pay, and names any line kept for the free digital card (Krish's choice that day; `tools/preview/shop-facts.test.mjs` holds it). It was read on screen at 320, 360 and 390 pixels wide. It is not on the live shop. 4 to 5 November: six of six notes kept their own last line, up from one in four. The test used the real writer.
- **Raise it.** Add a rule to `okLine` in `n8n/shared.js` that refuses any line taken from the prompt's own examples. Make "Our morning coffee smells good, but I still prefer my bone." its first failing case in `n8n/test-voice.mjs`, then run `node n8n/build.mjs`. Publishing it in n8n waits for the pause to lift.
- **Stop when.** Krish names the breed from the note alone more often than chance would.

### The order emails and the digital card

- **Bar.** Every order email shows the buyer's own painting. The confirmation links to a free card page with that painting and the whole note. The shipping email carries the tracking.
- **Good.** 10 November: the resent confirmation showed the painting in both places, and Krish confirmed it on his phone ([record](evidence/2026-11-10-fulfillment-and-thumbnails/REPORT.md)).
- **Bad.** 10 November: the first resend still showed an example golden retriever, because Shopify draws a bundled line in a separate block of the email (the same record).
- **Check.** Blocks the merge: `node --test tools/preview/*.test.mjs` includes `tools/preview/line-item-painting-email.test.mjs` and `tools/preview/digital-card-email.test.mjs`. They test the snippets in `shopify/notifications/`. They cannot see the templates in Shopify, where the snippets were pasted by hand.
- **Judge.** Someone who did not paste them opens a resent email on a phone.
- **Last result.** 30 December: in the source, the digital card says "Merry Christmas" only from 1 October to 25 December and "Your dog loves you too" the rest of the year; both were read on screen. 10 November: the confirmation email was right. The four shipping emails had not been seen with a real shipment, and the order status page still showed the example dog.
- **Raise it.** After the pause and with Krish's yes, install the app that adds the painting to the order status page ([steps](review/COWORK-ORDER-PAINTING.md)). No result of that run is recorded. Then read the shipping emails of the next real order.
- **Stop when.** One real order shows the buyer's dog in all five emails and on the status page.

### The cart, review and friend emails

- **Bar.** Each email reads as the dog, goes to a person once, and offers nothing the shop does not have. None is sent until Krish has said yes to it.
- **Good.** 26 December: the review draft asks "yes, no or nearly", offers nothing in return and quotes a buyer only with their words "you can quote me" ([draft](../content/emails/review.md)).
- **Bad.** None recorded yet: no email has been sent. The failure to watch for is a cheerful friend email reaching a buyer whose gift arrived wrong.
- **Check.** Blocks the merge: `node --test tools/preview/*.test.mjs` includes `tools/preview/email-drafts.test.mjs`. It fails if a draft is not marked off, holds a working link or address, or makes a claim the shop cannot keep. It cannot see Shopify's own email settings.
- **Judge.** Krish, who approved the words on 26 December, then reads each test email on a phone, as someone who has just left a cart or opened a parcel.
- **Last result.** 26 December: 5 of 5 checks passed on the three drafts, and Krish approved the words.
- **Raise it.** After the pause and with Krish's yes, set up the cart email first and send it to a test address ([steps](../content/emails/README.md)).
- **Stop when.** One real person has received each email once, with every slot filled, and could stop them.

### The help chat

- **Bar.** Common questions are answered at once from fixed words. Anything else gets a short, true answer about Heartside. Anyone can reach a person. The keyboard never hides the reply.
- **Good.** 10 November: a real question answered in about 2 seconds, with the policy and the offer of a person ([record](../n8n/HELP-CHAT.md)).
- **Bad.** 24 November: on a phone the reply sat behind the keyboard (issue #160, commit 4091e45).
- **Check.** Blocks the merge: `node --test tools/preview/help.browser.test.mjs` covers phone sizes, a reply with the keyboard up, the handoff and a failed answer. `node --test tools/preview/prices-agree.test.mjs` holds its prices to the catalog. Neither reads what the live chat writes.
- **Judge.** A person who did not write the answers reads each one beside the live policy.
- **Last result.** 22 December: opening the chat no longer raises the keyboard, proved offline (commit e34daf6). Not seen on a real phone.
- **Raise it.** After the pause, and with Krish's yes to 20 paid model calls, ask 20 awkward questions through n8n's test address, never the live one. Mark each against the policies. Start with refunds, late parcels and "does a person check my order?". Then replace the placeholder face.
- **Stop when.** All 20 are true and a test handoff is seen in the team's inbox.

### Prices, offers and claims

- **Bar.** The same price everywhere. No passed date, no ended offer, and no promise the business does not keep. The store must earn at least 30% net overall ([economics](ECONOMICS.md)).
- **Good.** [The sell sheet](SELLING.md) keeps a list of claims not to make beside the ones it makes.
- **Bad.** 15 December: the page AI assistants read still offered a card and an order-by date that had passed (commit aa919f9). 24 December: "A person checks every order" was found to be untrue, after eight weeks on the store's pages.
- **Check.** Blocks the merge: `node --test tools/preview/prices-agree.test.mjs` and `node --test tools/preview/llms-txt.test.mjs` tie typed prices to `tools/preview/catalog.mjs`. `node tools/preview/copy-lint.mjs --baseline tools/preview/copy-lint-baseline.json` refuses retired names and prices. `python3 tools/economics/test_net_margin.py` proves the margin sums. `node --test tools/preview/person-check.test.mjs` fails if the claim that a person checks every order comes back. `node --test tools/preview/shop-facts.test.mjs` holds the contact address, where the note goes, the ended offers and the delivery days to one answer. `node --test tools/preview/stale-dates.test.mjs` and `node --test tools/preview/memo-shipping.test.mjs` hold typed dates and the Christmas strip to their season. Nothing checks any other claim, or the catalog against live Shopify.
- **Judge.** Whoever changes a claim shows the policy, setting or run that makes it true. Krish sets prices.
- **Last result.** 30 December: every price agrees with live Shopify, read that day. Later that day every start button in the source was set to "See my dog painted" and every painting time to 1 to 3 minutes. The source gave two contact addresses, two gift pages put the note on the gift, and the Christmas strip had no end date; all are fixed in the source and still wrong on the live theme. The mug on its own is below the 30% floor in every modelled case.
- **Raise it.** Once Krish lifts the pause, take the claim that a person checks every order out of the live theme, the live chat in n8n, the answer articles, the shop's description and the three policies ([the policy words are ready](../content/policies/README.md)).
- **Stop when.** Every claim on the sell sheet names its proof.

### The homepage, landing and answer pages

- **Bar.** The homepage shows a painted dog and one way to start. A visitor from a post lands on the gift they saw. Each answer page answers one real question in its first lines, in the same words for people and for AI assistants.
- **Good.** The Markdown copy of each answer, made from the page's own words (commit aa919f9).
- **Bad.** In the 30 days to 16 November, 470 visits from Facebook brought no cart; most landed on the homepage ([record](evidence/2026-11-16-social-landing.md)).
- **Check.** Blocks the merge: `node --test tools/preview/*.test.mjs` includes `tools/preview/homepage-phone.browser.test.mjs`, `tools/preview/answers-md.test.mjs` (same words, same order), `tools/preview/answers.browser.test.mjs` and `tools/preview/social-landing.browser.test.mjs`. They cannot say whether anyone is persuaded.
- **Judge.** Visitors: carts per visit for each landing page, read live in Shopify.
- **Last result.** 25 December, from Shopify's sessions, read only: from 16 November to 15 December the three gift pages took 18 visits and no cart, and the whole store took 2 visits from social, so the landing pages have never met the visitors they were built for. The homepage's 88 visits and 19 carts in that window are mostly the store's own tests. From 19 October to 15 November, 541 visits from social made 1 cart; 392 of them, very probably sent by an ad through the profile link, stayed 3 seconds on average ([record](evidence/2026-12-25-value-proposition.md)).
- **Raise it.** The read is done and there was no traffic to judge by. When the store reopens, send the same visitors to two first screens, today's and one that shows a line in the dog's voice before it asks for a photo, and read carts per 250 US social visits on each. Krish approved the screen on 26 December and it is built and merged, switched off (#205). The test is graded B, one point short of an A, and waits for the shop to reopen and his yes to run it (the same record). Cut a hook only after it reads.
- **Stop when.** A landing page beats the homepage on carts per visit. Cut a hook that brings none after 200 visits.

### The look of the pages

- **Bar.** Every page looks like the two brand pictures Krish approved, the social card and the end card: warm off-white, deep burgundy, ink, and large Brygada 1918 lettering. One written rule says which face a thing is set in, at the top of `shopify/assets/hs-brand.css`: Brygada 1918 for a title, a name, a price, a filled button and a line in the dog's voice; Karla for everything read or filled in. The same rule gives one buying colour: a filled burgundy button is always the next step towards the gift, and a second choice is an ink outline. Nothing a shopper must read on a phone is under 13px, a headline is one colour, and printed things keep their own type ([fonts](../tools/fonts/README.md)).
- **Good.** The pinned price line on the phone homepage: solid cream behind it, 15px, with the button under it in burgundy with cream words at 7.1 to 1.
- **Bad.** Before 25 December the pinned strip let the page show through behind the prices, the gift page's Upload button and its Text and Style fields kept the personalizer's own look because the stylesheet named classes it no longer renders, and the company line was 11px.
- **Check.** Blocks the merge: `node --test tools/preview/*.test.mjs` includes `tools/preview/gift-page-audit.test.mjs` (the two families have one home, a gift's name and price are in the display face, no page but the printed card sets Fraunces or DM Sans, one buying colour, and no focus ring in the old pink) and `tools/preview/homepage-phone.browser.test.mjs` (the pinned button's colour, its contrast and its pulse, and no text cut off). The fleet's font rule also fails a pull request that adds a banned font. None of them looks at a page: they cannot say whether it looks like the brand pictures, and the local pages use stand-ins for Helio's and Teeinblue's own styles.
- **Judge.** Krish, on rendered pages beside the two brand pictures. Then shoppers on their own phones.
- **Last result.** 26 December: an independent review found 11 faults and a list of polish on the branch, all fixed, and every surface was rendered again at 1440 x 900, 390 x 844 and 360 x 640, with the later steps of the journey and the cart drawer. Nobody but the maker has checked the fixes. Krish has not seen a shop page in this look. Since 27 December it is on one unpublished copy of the theme, and nobody has seen it on a real phone.
- **Raise it.** Show Krish the rendered pages. After his yes and the end of the pause, push the source again to the unpublished theme copy and read every page on a mid-range Android and an iPhone at 320, 360 and 390 wide, with the real pictures loaded.
- **Stop when.** He approves the pages on the unpublished copy and publishes it. After that, change the look only for something a shopper could not read or find.

### The link in the social profiles

- **Bar.** One link in each profile opens a page of the posts that are really live, and every tap ends on the right gift with its tags intact. No badge, no made-up proof, and prices only from Shopify.
- **Good.** 26 December: links from all five profiles kept their four tags to every gift's page, its button and the cart ([how it works](../tools/bio/README.md)).
- **Bad.** 26 December: the first version of these links gave video posts the wrong label, so the growth engine would have counted them in the wrong group. Comparing them with its own links showed it.
- **Check.** Blocks the merge: `node --test tools/preview/*.test.mjs` includes `tools/preview/bio-links.test.mjs` and `tools/preview/bio-links.browser.test.mjs`. They cannot see whether a listed post is really live.
- **Judge.** Krish, from the preview, then by tapping the link in one profile on a phone.
- **Last result.** 26 December: 12 of 12 checks passed on a preview, on a small phone, a phone and a desktop. Krish approved the drawing. The page is built and not live.
- **Raise it.** Fill it with the posts that are really live, once Krish says the shop reopens. Set the first profile's link after that.
- **Stop when.** A real tap from each profile shows in the growth engine's count for that profile.

### The counts for the growth engine

- **Bar.** Visits, cart additions, orders by payment status and survey answers, as whole numbers for a window that has finished. No customer detail. Something nobody read is never shown as zero.
- **Good.** 26 December: the growth engine's own importer accepted the output with no change ([how to use it](../tools/readback/README.md)).
- **Bad.** No reading has been wrong yet. The risk is a missing page of orders counted as if it were all of them; the check refuses it.
- **Check.** Blocks the merge: `node --test tools/readback/*.test.mjs` feeds it made-up answers, including missing pages, refused questions and a customer's email address. It cannot say whether Shopify's own numbers are right.
- **Judge.** Whoever takes a live reading compares it with Shopify's own report for the same days.
- **Last result.** 26 December: every check passes on made-up data. No live reading has been taken.
- **Raise it.** Take one reading for 16 November to 15 December and compare it with the reading of 25 December ([record](evidence/2026-12-25-value-proposition.md)). It reads the store and changes nothing.
- **Stop when.** Two readings of the same finished window agree with Shopify's own report.

### The question on the thank-you page

- **Bar.** One question and six answers, over in one tap. It sends one word and nothing about the order or the buyer, and the answers arrive as weekly counts.
- **Good.** 26 December: made-up answers went from the tap, through the counter, into the counts for the growth engine ([how it works](../shopify/apps/thank-you-survey/README.md)).
- **Bad.** None recorded yet: it has never run in a real checkout.
- **Check.** Blocks the merge: `node --test tools/readback/*.test.mjs` includes `tools/readback/thank-you-survey.test.mjs`. It cannot see how Shopify draws the question.
- **Judge.** Krish, who approved the drawing on 26 December, then from one test order on a phone.
- **Last result.** 26 December: 7 of 7 checks passed on made-up answers, and the code matched Shopify's published types. Not deployed.
- **Raise it.** After the pause and with Krish's yes, install it and answer once on a test order.
- **Stop when.** One test answer shows as one count, and four weeks of answers never outnumber the paid orders.

## The loop

1. Say which part moves the [North Star](NORTH_STAR.md) and take its current reading.
2. For the painting, follow the evaluation order in [the artwork system](../tools/print-art/ARTWORK-SYSTEM.md): one dog first, then varied dogs, then samples. Write a dated prompt spec and a new recipe version.
3. Change one thing. Agree the number of paintings and the cost with Krish before any are made.
4. Run the part's checks. Add a test that fails on the old version where one can be written.
5. Put it before a judge who did not make it, with the versions unlabelled, beside the current one.
6. Keep it only if it wins and nothing else drops. Record the pictures, scores and his words under `docs/evidence/`. This repository is public: a customer's photo, painting, name or order never goes in it.
7. After two rounds with no gain, stop and pick another part.

## Focus on

- **Is it my dog?** Likeness averaged 6.9 across eight paintings on 5 November. It is what the customer is buying.
- **Which file prints.** The check exists since 24 December and sits outside the order path. The gap had been open since 28 October ([NOW.md](../NOW.md)).
- **The three unexplained failed buyers.** They may be real buyers' failures too (issue #139).
- **One sample of each gift.** Until one is held, nobody can claim physical quality ([sell sheet](SELLING.md)).
- **True claims.** Get the changed words about who checks an order onto the live store before it reopens.

## Avoid

- **Jokes that change the face.** The smug look of v18 cost the likeness (4 November). Tell the joke with the scene.
- **Letting an extra block the sale.** The checkout picture did on 6 November ([runbook](RUNBOOK-cart.md)).
- **Testing on live n8n addresses.** About 50 test calls used half a day's allowance on 17 November, and at the cap every order stops too ([n8n guide](../n8n/README.md)).
- **Pressing Update on a Teeinblue campaign without checking addresses after.** It changed the blanket's address, title and price on 30 October ([log](history/LOG.md)) and the portrait's address the next day.
- **Fixed dates in tests.** Five tests failed on every pull request from 4 December, so nothing could merge itself (commit 54bf292).
- **Calling AI judges proof.** On 5 November one gave the shipped Roast "yes, just". Krish, on the same sheet: "None of them really look like roast as such."

## Misses that became checks

| Date | What got through | What stops it now |
| --- | --- | --- |
| 28 to 30 October | An Update in Teeinblue gave a product a new address | `tools/preview/handle-check.mjs`, hourly and around each theme push. It reports; it cannot prevent |
| 31 October | Note paper printed across the bottom of the portrait | `tools/qc/test_print_file_check.py`, since 24 December; not yet on real orders |
| 2 November | The first live note was cut at 200 characters | no check yet: fixed in n8n, with no copy here to test |
| 4 November | Every lying dog was painted too long | `tools/print-art/artwork-system.test.mjs` refuses "stretch" in a tone |
| 4 November | The note writer copied its own example | no check yet |
| 6 November | A checkout picture that was not ready stopped the sale | `tools/preview/checkout-image.browser.test.mjs` |
| 24 November | The chat's reply sat behind the phone keyboard | `tools/preview/help.browser.test.mjs`, since 24 December; the fix itself had no test |
| 4 December | Tests pinned to passed dates failed every pull request | The browser clock is fixed in the two files concerned (54bf292); no general check |
| 15 December | A passed offer on the page AI assistants read | `tools/preview/llms-txt.test.mjs` |
| 22 December | A weekly buyer "failed" because the script ignored the store's question | `tools/preview/real-buyer.test.mjs` |
| 24 December | "A person checks every order" stayed up after orders began confirming themselves | `tools/preview/person-check.test.mjs`, since 27 December, when Krish chose to change the words |

## Open

- **The old claim is still live.** Krish chose on 27 December to stop saying a person checks every order. The words are changed here. The live theme, the help chat in n8n and the answer articles in Shopify keep the old ones until he lifts the pause and they are updated.
- **When the pause ends.** Krish's move ([NOW.md](../NOW.md)).
- **Physical quality, colour and wash.** Nothing has been inspected. The real blanket order is Krish's to place, at the cost of one blanket.
- **The Artist's touch.** A paid extra where an artist reworks the painting by hand. It is on sale whenever the store is open, and no order for one is recorded here, so its quality has never been judged. A session's move: when the first one comes, compare it with the original painting, and record the verdict without the pictures.
- **The mug price.** Krish's move. On its own it misses the 30% floor ([economics](ECONOMICS.md)).
- **Three failed weekly buyers.** A session's move, as soon as the store is open.
- **The order workflows' code.** A session's move: copy them out of n8n with the private ids replaced.
- **`.github/workflows/order-qc.yml` still runs twice a day** and matches only a retired mug. Turning it off is a workflow change, so it waits for the pause to lift.
