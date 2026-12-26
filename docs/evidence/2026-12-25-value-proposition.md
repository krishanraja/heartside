# The value proposition: what the record says, and one test for reopening day

25 December 2026. A strategy session Krish asked for: "Figure out how this value proposition can be 10x more compelling for a user."

**Status: a proposal. Nothing shipped.** The site is paused ("Heartside site is paused till further notice", Krish, 2026-12-20). No theme, store, order or workflow was changed, nothing was sent or posted, and no price moved. The readings below are read only. The test waits for Krish's yes and for the day he reopens.

**North Star:** this works on "something that sounds like their dog" and prepares "most orders come from people who saw someone else's". It moves nothing on the number today: the number reads $0 and cannot move while the store is shut.

The laid-out version, with the two first screens side by side, is a private page of Krish's: https://claude.ai/artifact/RPxCfceFZboJHrwiJ3wWpL

## The call

Sell what the dog says, and let the painting and the gift carry it. That is a direction with thin evidence. On 25 December the strategist's gate graded its test C, not ready to run, because nobody outside was known to have acted or paid.

**First, one fact only Krish has:** did any of the nine people quoted on the homepage pay for their gift? If at least one did, unprompted, the grade can rise and the test below can be prepared for reopening day. If none did, something smaller comes first: ten dog owners he knows read a line in their own dog's voice, and he counts who asks for theirs.

**Answered on 26 December.** Krish: all nine paid, and he had asked each of them. None of the payments went through this store. The test's grade rose to B.

**The screen is approved and built, switched off.** Krish, 26 December, on the working preview (https://claude.ai/artifact/5cAobeMifrWnhmHwNSwyKH, a private page of his): "yes, build it switched off and open the pull requests, and move it to an A". The build is its own pull request, with the `keep` label, so it waits for the shop to reopen. It uses the store's own 16 lines for place and feel (`LINES` in `shopify/assets/hs-journey.js`). With the switch off, every rendered page is the same as before. How to switch it on, read it and stop it is in `shopify/README.md` on that branch.

**The grade is B, 14 of 18, one point short of an A.** Krish, 26 December: all nine quoted people paid, and none came without being asked. Building the screen moved the seven-day test from 2 to 3, and nine named buyers move "buyer pays now" to 3. "Shown pull" stays at 1, because it counts people who act without being pushed and nobody has yet. One such person takes the card to an A. What they paid is on the private card, not here.

**What that says beyond the grade.** Every sale so far came from Krish asking someone, and 543 visits from social brought none. So the way of selling that is known to work is a person asking a person, which is also the North Star's "people who saw someone else's". The cheapest place to look for the first unasked buyer is around the nine gifts already given: who saw one, and did anyone ask about it. How many people Krish asked to get nine buyers is not on record.

**Then the test:** a one-week split on reopening. Half of the visitors read a line in their dog's voice after three taps, before any photo is asked for, and half get today's homepage. Prices, gifts and every other idea stay frozen until it reads.

> **Corrected the same day, before this record merged.** The first draft said a stranger had bought once, on 2 November. That order, #1013, was Krish's own (`n8n/MARK-FULFILLED.md`, `docs/review/COWORK-FULFILLMENT-AND-THUMBNAILS.md`). It also called the visits of 11 to 13 November a Facebook boost; no boost is on record for them (the 26 December reading below found the likely ad). And it described words on the first screen that the theme does not show. The grade fell from B to C when the first of these was put right.

## Readings taken on 25 December (Shopify Admin API, read only)

| Reading | Value |
|---|---|
| Orders from customers, ever | 0. The store has two real orders: #1001 of 12 October, refunded, and #1013 of 2 November, $45, Krish's own. Orders #1002 to #1012 are marked as tests |
| Sessions, 19 October to 15 December | 1,121 |
| Sessions from social | 543, with 1 add-to-cart and 0 checkouts |
| When they came | Two bursts: 116 on 6 and 7 November, while a $25 ad ran, and 414 on 11 to 13 November |
| What sent the second burst | 392 of its visits carry the profile link's campaign tag (`bio`) with a long number in place of `link_in_bio`, in the form Meta gives an ad. So an ad that used the profile link very probably sent them. No such ad is on record here or in the growth repository (read 26 December) |
| How long they stayed | Those 392: 3 seconds on average, and 88% left from the page they landed on. The $25 ad's 115 US visits: 10 seconds and 73% |
| Of those, Facebook | 472 sessions and 0 add-to-carts; 379 of them on 11 to 13 November |
| Instagram, TikTok | 47 sessions and 1 add-to-cart; 23 and 0 |
| Where social visitors landed | 423 on the homepage, 118 on the mug page |
| US phones, from social | 492 sessions and 0 add-to-carts |
| 16 November to 15 December, all sources | 109 sessions; 2 from social; the three gift pages took 18 sessions and no cart |
| Customers on file | 13 |

Most "direct" sessions and their carts are the store's own: Krish's tests and the weekly test buyers. Shopify counts seven completed checkouts in the window; six fall in the week of 26 October, when the mock orders ran, and the seventh is Krish's order.

The growth engine's record is the source for the two bursts (`krishanraja/growth-heartside`, `docs/plans/2026-11-16-velocity-sprint.md` and `docs/audits/2026-11-16-buffer-all-posts.md`). It says the second looks paid and has no boost on record; the tags read on 26 December support that. Ads Manager would settle it. Most of these visitors left within seconds, before any first screen could persuade them. So "1 cart from 543" is weak evidence against the photo-first screen, and the test has to compare both screens on the same visitors in the same week.

## What the repository's own record adds

- **The words were the product until 31 October.** Version 3 (13 October) sold "the same words on a mug, a blanket, a print". On 31 October the gifts became artwork only, because the mock-ups looked stretched, and the note moved to the packing slip (200 characters at most, dropped when a backup print site takes the order) and to a digital card emailed to the buyer. On 5 November: no lettering on the Roast mug.
- **The photo-first journey went live on 5 November.** Nearly all the social visitors came after it, so there is no reading of strangers on any earlier version to compare it with.
- **All nine published customer quotes are about what the dog said or its personality.** The painting is named once (`docs/SELLING.md`). Krish confirmed on 16 November that all nine are real. All nine paid, after he asked them (Krish, 26 December).
- **The store's research of 4 October already said it:** "A photo of your dog on a thing is a commodity." and "Nobody owns the dog's side of the relationship." (`docs/history/V2-FROM-THE-DOG-2026-10-04.md`).
- **Today's first screen** shows the line "Your dog loves you too.", six example dogs on real gifts, the prices and one button (`shopify/sections/hs-journey.liquid`). The button asks for a photo. The visitor then picks a look, a feel, where the dog rules the house and the gifts, and only after that reads anything in the dog's voice. The untrue claim that a person checks every design is not on this screen; it is on the landing page for social visitors and other store pages (`docs/SELLING.md`).
- **Reach was never there.** The growth engine's 55 live posts averaged 56 views (13 November), and 14 of 105 scheduled posts had a counted way to an order (24 December).
- **An earlier chat that asks about the dog before the photo is still in the theme** (`shopify/templates/index.chat.json`). It asks seven questions, so the three-tap version was built fresh on 26 December.

## Diagnosis (strategist method, stall diagnosis)

- **Missing:** an offer a stranger can see, and reach.
- **Cover story:** "Nothing else moves the number while the shop is shut." (`NOW.md`, 24 December). True, and it hides that no customer bought in the eight weeks the shop was open.
- **A week of waiting costs:** in orders, nothing on the record: there have been none. In dates: a posted gift for Valentine's Day (14 February 2027) must be ordered by 27 January at the shipping policy's slowest times (5 business days to print, then 7 to deliver), so each week shut after about 11 January is a week of the only dated buying moment before the North Star deadline.
- **The real problem:** no customer has ever bought. The shop does not show a visitor the one thing it has that rivals do not, and few people who might buy were sent to look.
- **Diagnosis:** unknown, between offer and distribution. The record cannot separate them. The first play is the check that does.

## The market, read by research agents on 25 December

Each figure was read from the public page named. This session did not open the pages again.

- **Price.** Heartside is priced above every verified rival on three of four gifts: the mug $45 against $28.99 to $40, the 50 x 60 blanket $129 against $49.95 to $99.95, and the framed print $119 against $59.99 to $105.95 (theirs are 12 x 16). The $59 print sits between $28.99 and $69.95. Sources: crownandpaw.com, westandwillow.com, popyourpup.com, cuddleclones.com, each shop's public pages and catalog feed.
- **Price is not ruled out.** The prices are on the first screen, so the visitors who left had seen them.
- **The mug is the worst of both.** It is dearer than every verified rival and still below the 30% floor in every modeled case (`docs/ECONOMICS.md`).
- **Nobody pairs a portrait with the dog's words.** A scan of 2,297 products in six portrait brands' public catalogs found none with words in the pet's voice, and no roast product was found anywhere.
- **The dog's voice already sells in other shapes:** cards from the dog at about $4 to $12 (hallmark.com, Etsy) and books in the dog's voice at about $30 to $47 (iseeme.com, wonderbly.com). One of those books is titled "Your Dog Loves You", which is the store's lead line with one word removed.
- **Mother's Day is the one occasion with measured gifts from the dog.** In a 2021 survey of about 500 women, nearly a third of dog moms had received one and another third liked the idea (Rover, reported by dogoday.com). Mother's Day 2027 is 9 May.
- **Late buying.** Holiday lists were about half done in early December (NRF, December 2026), and nearly half of Valentine's flower, candy and card spending falls on 11 to 14 February (Numerator, reported by Fortune). An order-by date twelve business days out loses much of that.
- **A preview sent ahead of a posted gift is an established pattern** (Etsy's gift teasers). A purely digital gift feels impersonal to 57% of people (reported by RetailWire), so it is the first half of a gift and never the whole.
- **A caution on AI-written words.** A University of Kent study (February 2026, about 4,000 UK participants) found that AI-written personal messages made senders seem less caring, even when they were open about it. About half of US adults say they would like a painting less on learning AI made it, and the young mind most (Pew, June 2025). The answer is to make the buyer's own answers and in-jokes the content, and to say plainly how it is made.
- **Gifts for someone whose dog has died: not recommended.** This repository's rule is that grief is never used to sell. That market sells at about $10 to $35, one retailer says most buyers are the owners themselves, and AI-made memorial content draws the sharpest complaints on record.

## The test (strategist gate: grade B, 14 of 18, since 26 December)

The card is `state/mvps/heartside/words-before-photo.json` in `krishanraja/strategist`. It was graded C, 10 of 18, on 25 December, and B, 14 of 18, on 26 December after Krish's answers and the build. Its weakest axis is still shown pull, 1 of 3: "find one person who acted or paid without being pushed."

- **Bet:** at least 5 add-to-carts and the store's first order from a customer, from 250 US social visitors on the words-first arm, against 1 add-to-cart from 543 on the photo-first store.
- **Buyer:** one half of a couple with a dog, on a phone, buying for a partner who loves that dog, with a dated occasion close.
- **What people see:** two links, one for each version, each with its own ad to the same kind of US audience in the same week. The words-first link shows a line in the dog's voice from the first moment, which changes as the visitor taps who it is for, where the dog rules the house and how it should feel; then the photo. Same headline, prices, gifts and checkout. The picture stands still and the button says "See my dog painted", so those two small things differ too.
- **The first line needs no model call.** It comes from the breed and the taps, because the n8n monthly cap also carries the orders.
- **Signal:** Shopify sessions with an add-to-cart, by `utm_campaign` (`first_words` and `first_photo`), for US sessions. The same query on November's tags returned the readings above, so the count is known to work. Time on the page is read beside it.
- **Pass 5, kill 1,** out of the first 250 US social sessions on the words-first arm.
- **Cost:** $100 in all across the two ads, at most $20 a day. At the November pilot's rate ($25, and 116 social visits on its two days) $100 buys about 460 visits, a little short of the 500 both arms need. The ad's own click report has not been read.
- **Window:** provisional, 11 to 17 January 2027. It moves with the day Krish reopens.
- **Must be true, and assumed:** somebody who is not Krish will pay for a gift from this store; a visitor who reads the dog's line early carries on at least ten times as often; a line built from the breed and two taps is good enough to feel like their dog.
- **Not doing:** any price or bundle change until this reads; words on any gift; a letter in the "Dear Linda" form; a model call for the first line; new gifts; anything for someone whose dog has died.

Before the test starts, the work already listed in `NOW.md` for reopening has to be closed: the untrue claim that a person checks every order, the three unexplained failed test buyers (#139), the payments readback and the passed Christmas dates.

## What comes after, each as its own test, none asked for now

1. **The gift arrives twice.** The dog's note and the painting reach the person's phone on the day, and the gift follows in the post. The card page exists. It lets the store sell until the morning of the occasion.
2. **The dog asks for it.** The visitor sees what their dog says about them, then sends their partner a message from the dog with a link to finish the gift. The visitor sends it from their own phone; the shop never messages the partner. This came from the divergence engine's challenge of the call (divergent-thinker spark, challenge run of 2026-12-25, namespace `heartside:value-prop`; the engine returned no spark id). Its point: people who follow dog posts are usually the dog's own person, not someone shopping for them. It fits Mother's Day and needs a real build.
3. **A place for the words on the wall.** For the framed portrait only, the dog's lines set in type beneath the painting by a fixed template. This asks Krish to look again at the 31 October ruling for one gift. Until he rules, every gift stays artwork only.

## How it fails, and the sign that says so early

- **Nobody sees it.** At an average store's conversion of about 1.3% (a vendor benchmark), $10,000 in a month needs roughly 10,000 visits; the store had 1,121 in eight weeks. Tripwire: if $100 has not brought about 460 US visits by the end of the test week, stop site work and take reach to Krish as its own question.
- **The visitors are not gift shoppers, or the line reads like a horoscope.** Tripwire: fewer than 3 in 10 go on from the line to the photo, or 1 or fewer add-to-carts in 250.
- **The store reopens with old faults.** Tripwire: the test does not start until the reopening list is closed, and if preparing the new view takes more than two session days, the session stops and asks.

## Against the call

- The evidence that the words win is nine quotes from people Krish asked to buy, and no customer has bought through the store. The split may show the first screen makes no difference.
- No value proposition closes the gap to $50,000 by 22 February. The recalibration already proposed in `NOW.md` stands, and only Krish changes the number.
- The case for staying paused is real: Mindmake leads the queue, and this must not become another build.

## How this was made, and what was not done

- **Method:** `krishanraja/strategist`, routed with `npx tsx src/cli.ts route`: stall diagnosis, value proposition, positioning, offer and pricing, MVP qualification, pre-mortem, decision memo. The insight desk did not run, because its own rule stops it when the stall is not the idea.
- **Engines:** the divergence engine through Control Center: one free score (all eight candidate moves sat outside the consensus), one map and one challenge, about 31 cents by the engine's own count. The map listed several of this session's first ideas among the conventional answers, which is why the page names the category's shared assumptions and breaks two.
- **Not done:** no council read (the session hit its model limit before an independent read finished). No search-volume data. No walk-through of the old words-first view. No humor read, because no final line was written; final words belong to the copy and humor owners. No buyer was spoken to.
