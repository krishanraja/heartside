# Heartside: current execution contract

**The site is paused** ("Heartside site is paused till further notice", Krish, 2026-12-20). The scope below stands and resumes when Krish reopens it.

Owner: Krish. Issued October 24, 2026; reconciled December 21. Status: scope approved. The 27 October implementation, the 28 October acceptance fixes (PR #65, live 30 October), the one-screen journey (live 2 November), the 4 and 5 November changes, and the 16 November painting-first change below are on the live theme, which has been behind the store password since 16 December. Independent live acceptance and the owner's real physical sample remain open. [`../NOW.md`](../NOW.md) owns current operational state and next action.

This file holds the approved scope and enduring product constraints for the revamp. Read it with [`../NOW.md`](../NOW.md) for release state, configured prices and the single next action. Older task queues, handoffs, initial economics scenarios and implementation snapshots are in [`history/`](history/README.md). Later explicit owner rulings take precedence.

## Outcome

**Latest owner ruling (October 26):** Maximize expected total net operating profit, subject to a 30% net operating margin floor after all attributable business costs. The 26 October ruling supersedes the mandatory 50% floor; supplier-only margin is not net margin. Retrieve actual costs or use explicit conservative bounds without restarting the deferred labor interview. Exact future price/discount changes, spending and product acceptance retain their own gates. See the [ruling](evidence/2026-10-26-pricing-ruling.md). The earlier 50% instructions are retained only in [`history/ECONOMICS-2026-10-24.md`](history/ECONOMICS-2026-10-24.md).

Finish a US-only gift range that convincingly looks like the buyer's actual dog, reflects its real personality, shares a choice of substantially different art styles and a four-tone control (Sentimental, Warm, Hilarious, Roast), is simple to personalize, and is priced to maximize **total net operating profit subject to at least 30% net operating margin after all attributable business costs**. Net margin is a release requirement, not an outcome already achieved. Confirm the accounting treatment of business income taxes from available records or with Krish if necessary before certifying net margin; owner personal income taxes are not assumed to be product costs.

The work serves Heartside's North Star: a recognizable, shareable gift business US dog owners reach for. The repository's `docs/NORTH_STAR.md` owns the business ambition and metric. Do not change it or update revenue from inference.

## Approved scope

| Role | Format |
|---|---|
| Core | 11 oz color-inside ceramic mug, existing five colors |
| Core | 50 x 60 sherpa personality blanket, word-free |
| Core | 12 x 18 unframed dog/city portrait |
| Core | Same 12 x 18 portrait, framed, black/white/red oak |
| Conditional seasonal addition | Round ornament with separate art front and short note back; replacement supplier must qualify |
| Bounded pilot | 16 x 16 square personality pillow with insert |
| Later development | Compact dog-narrated book for 2027 |
| Outside this launch | Calendar, shaped pillow and broad novelty accessories/apparel |

The scope is approved. Do not ask Krish to approve it again. Current configured core retail prices are USD45 mug, USD129 blanket, USD59 unframed portrait and USD119 framed portrait; [`../NOW.md`](../NOW.md) owns the dated price readback. A future price or offer change requires fresh economics and its own authorization. Modeled margins do not certify realized net margin. The pillow pilot and conditional ornament are not automatically core launch products.

### The 4 and 5 November journey rulings

- **Order of the journey.** Photo first, then the look, the feel, where the dog rules the house, and the gifts. Every choice is made once, in order, then the purchase (Krish, 4 Nov: "one step at a time, non-duplicative, in the right order"; the place question added 5 Nov).
- **The painting before the note's questions** (Ruling, Krish, 2026-11-16: show the painting as soon as it is ready; the note's questions come after the reveal. His words, asked whether to build it: "Whatever you recommend for the best quality."). On the first gift's page the questions about the dog and the note still run while it paints, but the painting shows the moment it is ready, at the next question's boundary, and the questions still open follow it. The tick and Add to cart wait for them, so no order goes without its note and names. This replaces the 4 Nov order on the gift page, where every question came before the painting.
- **The painting.** It is the exact dog in the chosen style, with less invented scene. Each gift looks like the same dog, even if the design is per gift. The four tones change the picture without making the dog look arrogant, grumpy, mean or different (Krish, 5 Nov).
- **Product views.** Real product photos, big and full width, with several views and a close-up of the print.
- **Look and transitions.** Premium and consistent everywhere. The painting screen shows for a few seconds, then fades into the questions. Nothing changes size while text is generating.
- **Christmas delivery.** Earlier date, both true: the article, the countdown and the gifts screen say December 4. It is early on purpose: at the shipping policy's slowest times (5 business days to print, then 7 to deliver), an order on December 4 arrives by December 22.
- **Go live.** Yes, once ten buyers through the real engine pass and CI is green.
- **The answers reach the painting through one home-page question** (Ruling, Krish, 2026-11-05). After the feel, the buyer says where the dog rules the house: the couch, the bed, your feet, or wherever you are. That place stages the painting on the mug, the portrait and the card. The blanket's figures carry no setting. The gift page asks nothing before it paints.
- **Roast winks** (Ruling, Krish, 2026-11-05: "Wink 1 is good"). A situation alone did not read as Roast in thirteen real paintings. Roast is the one tone whose expression changes: one eye closed in a playful wink, the rest of the face the dog in the photo, never smug, grumpy or mean. The other tones keep the calm face.
- **No lettering on the Roast mug** (Ruling, Krish, 2026-11-05): "too many more variables that might go wrong, not to mention design issues." Every gift stays artwork only.
- **The cart offers one more gift** from a drawer that slides in from the left. It offers the existing bundle, 15% off two gifts and 20% off three or more, with the real saving in dollars (Ruling, Krish, 2026-11-05).
- **The dog detector loads only after a photo is chosen**, on a fast connection, and keeps checking out of sight (Ruling, Krish, 2026-11-05).
- **Cart first** (Ruling, Krish, 2026-11-06: "yes to both", on pushing the fix live): a failed checkout picture never blocks the sale. Teeinblue's saved design is the only essential part of an add; the checkout picture, the AI note, the dog detector and the cart drawer are optional and skip themselves when they fail. `docs/RUNBOOK-cart.md` lists every step, its failure and its fix.
- **Text never sprawls** (Krish, 2026-11-06: "I hate it when text just sprawls around ... the image or the generated copy should have more room to breathe"): the line under a title takes two lines at most, and the gift page's dock line one, at every phone size the journey tests visit (`journey-flow.browser.test.mjs` `roomy`).
- **Buddy guides the journey** (Ruling, Krish, 2026-11-06: "yes to both, but buddy in a classy way and dont just shoe horn him in"): he says the line under each question and keeps the buyer company in the studio, in place of the paw icons; one Buddy on a screen; the dog's own voice stays in the note.
- **The studio and the screen changes** (Ruling, Krish, 2026-11-05: "Whatever is the most customer-experience-friendly"):
  - The status line sits above the button, so the button never moves.
  - A tap during the 340 ms change of screen does nothing, so a double tap never skips a screen.
  - Buddy's first studio line is fixed.
  - The motion is content only: 16 px and about 340 ms, instant with reduced motion.
  - There is no transition between the home page and the gift page.

## Non-negotiable instructions

1. **Products first. Website mockups next. Physical samples last.** The core products and mockups have reached the live release checkpoint; Krish's real sample and physical acceptance remain future evidence. Technical flat-art and print-layout checks do not replace physical inspection.
2. The customer's actual dog is the identity reference. A plausible dog of the same breed is not enough. Preserve distinctive and asymmetric markings, muzzle, ears, eyes, texture and visible proportions.
3. Personality motifs must come from actual answers. Breed does not authorize invented habits. Unknown facts stay unknown. Amended 27 October (Krish): the tone slider (sentimental to hilarious) sets the painting's mood on every gift, not only the words, and the breed's corpus archetype may set the dog's energy (pose and expression only, as a neutral code), never a fact, prop or habit. A favorite toy or accessory appears only when the buyer typed it, and then it always appears (28 October: the prompt spec dated 28 October shows a stated toy at least once, in two motifs on a repeated layout). A named cross gets a breed energy only when both parents match (Krish, 28 October), so today only Maltipoo, Peekapoo and Pomsky do. Typed answers are tidied for display and for the painter (a closed typo list, shouted words brought down, runs of exclamation marks to a period, a leading "she" or "he" dropped before a verb, a capital first letter and a closing period), while Buddy still reads the buyer's own words (Krish, 28 October; this replaces "shown exactly as typed"). Amended 4 November (Krish): the four tones are four different notes and paintings, not four strengths of one. Over the top is shown as **Roast** (its id stays `over_the_top`): the dog lightly mocking the person getting the gift, from every answer and in its breed's character, and its painting carries the joke (the dog judging its person, who stays out of frame). **Hilarious** is the dog being funny about itself, never a jab at the person. Breed facts shown while a painting is made are true and sourced; invented fun lives only in the dog's own voice.
4. One photo, one short Buddy conversation, one shared style and tone state. Carry them across gifts. No repeated text boxes or repeated questionnaire. Since 27 October the chat is one continuous journey: every step has its own address, Back keeps the answers, and the product page is its last step in the same look. An unusable photo is turned away on the device before it can be used, with the reason shown where the buyer tapped. The check takes at most 10 seconds and then lets the photo through to Teeinblue, whose own minimum-size check still applies; a HEIC photo is refused with plain guidance (Krish, 28 October). Uploads are capped at 4096 px on the long side. Chat names typed in all capitals or all lowercase are recased; a name longer than the 14 letters the signature holds is offered shorter forms. More photos (another of the dog, a toy, an accessory) go to a person with the paid Artist's touch, not to the AI. Amended 4 November (Krish): the photo check runs out of sight, so the painting is the only wait the buyer sees, and only a refused photo is shown, whole and never cropped. Every gift on the gifts screen can be unticked, the painted one included.
5. The host is **Buddy** everywhere visible, audible or accessible. Customer dog names are independent. Buddy never names a food, toy, object or place the buyer did not mention, and his chat uses no exclamation marks.
6. Use the connected Teeinblue artwork system and Shopify draft integration as the primary production route. Runway/Higgsfield are for later lead-generation content, not brainstorming or a speculative replacement production system.
7. US availability, delivery, exact costs, original image detail and end-to-end handoff must be proved. An API success, large canvas, catalog flag or attractive concept is insufficient.
8. Use only the browser session the current assignment authorizes: Codex's in-app browser when Codex runs the work, and the authorized browser session when CoWork runs the [CoWork prompt](review/COWORK-LIVE-ACCEPTANCE.md). Maximum **five critical tabs**, preferably three. Reuse an existing tab for any owner action and make that exact tab visible. Do not control the native desktop or open a system file picker.
9. Keep one active checklist and one next action. Mark pass, fail, blocked or not run with evidence. Do not restart planning on each continuation.
10. Use plain US spelling. No em dashes or exclamation marks in delivered copy. Do not invent reviews, sales, quality acceptance or approvals.

## Read order and ownership

1. [`../NOW.md`](../NOW.md): current release state, configured prices, evidence limits and one next action.
2. This file: approved scope and enduring product constraints.
3. [`ECONOMICS.md`](ECONOMICS.md): current owner ruling and modeled sensitivity; dated 50% calculations are in [`history/ECONOMICS-2026-10-24.md`](history/ECONOMICS-2026-10-24.md).
4. [`history/README.md`](history/README.md): dated creative studies, queues, handoffs and implementation evidence. No archived checklist is active.

The three supplied reference images are approved portrait direction, approved blanket direction and an explicitly **unapproved six-style candidate board**. They establish different things. Do not present the style board as production acceptance or as a supplier mockup.

## The one-screen journey (Track B), built and live

Krish asked on 28 October for a one-screen-at-a-time journey from the reveal to the cart. Its order: tone first, then the words, then one-tap chips; a clear signal that the photo is next; the photo and the painting; then more gifts; the gift named for its person; a short personalization screen; and no scrolling. Buddy's pick is painted first, then more gifts (Krish, 28 October), because a painting belongs to one product's Teeinblue campaign.

Built from Krish's 29 October brief (`shopify/assets/hs-journey.js`, `hs-journey-choose.js`) and live since 2 November; [`../NOW.md`](../NOW.md) records each later change. The order above is the original request and stays as history.

## Current action

Use the single next action in [`../NOW.md`](../NOW.md). The old six-style billing canary and unpublished-theme handoff are archived and must not be repeated from this document. No new image generation, order or supplier confirmation is authorized by reading this brief.

Use only the browser session the current assignment authorizes for any browser work. Do not control the user's native desktop or open a system file picker; ask the owner to handle a picker or authentication step when actually needed.
