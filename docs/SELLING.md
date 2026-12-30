# Selling Heartside: the current sell sheet

> **Do not sell from this page yet.** "Heartside site is paused till further notice" (Krish, 2026-12-20), and every store link lands on the password page. No post, ad or email sends a buyer there until Krish reopens it.

Status: Current for the range, prices and claims; selling is on hold. Prices and product status read from Shopify on 21 December 2026. Policies and delivery times were last verified on 10 November 2026: read them again before the store reopens.
Owner of the facts: this repository. The growth repository ([`krishanraja/growth-heartside`](https://github.com/krishanraja/growth-heartside)) owns acquisition, channels and creative, and sells from this page. A fact here that disagrees with live Shopify loses: read Shopify again before quoting a price.

## The offer in one breath

Heartside paints your dog from one photo onto a mug, a blanket or a portrait, as a gift from the dog to the person it loves. A short note in the dog's own voice comes in the box and as a free digital card. Free US shipping.

Lead line: **"Your dog loves you too."** The Christmas line, "This year, the dog's buying.", is seasonal.

## What we sell (active in Shopify, read 21 Dec 2026)

| Gift | Price | What it is |
| --- | --- | --- |
| Your Dog's Illustrated Mug | $45 | 11 oz ceramic, painted all the way around. Black, dark blue, dark green, red or pink inside, rim and handle |
| Your Dog's Portrait | $59 unframed, $119 framed | 12 x 18 in. Frame in black, white or red oak |
| Your Dog's Personality Blanket | $129 | 50 x 60 in sherpa covered in the dog's painting |

- **Bundle:** two gifts save 15%, and three or more save 20%. It applies automatically, to gifts only.
- **Artist's touch:** an optional add-on. Our artist also paints the dog's toy or collar from the buyer's photos. It adds about 5 days, and its price is on each product page.
- **Printed Christmas card from the dog:** ended. The $12 offer closed at 11:59 pm Eastern on December 3, 2026. Do not offer it.
- **Every gift is artwork only.** No words are printed on any gift (Ruling, Krish, 2026-10-31). The note travels in the box, on the packing slip, and as the free digital card. Never show or describe a mug, print or blanket with words on it.
- **Not on sale:** the ornament (on hold), the pillow (a conditional pilot) and the book (planned for 2027).

## How it works (the buyer's two minutes)

1. Add one clear photo of the dog on heartside.io.
2. Pick a look (style) and a feel (tone). The tones run from sentimental to Roast, where the dog teases the person it loves. Answer a few taps about the dog, such as where it rules the house.
3. The painter paints the dog in 1 to 3 minutes. The buyer sees the painting on the gift before adding it to the cart.
4. The paid order goes to Printful on its own, the note is added, and Printful prints and ships it. A person looks first only when the order carries an Artist's touch, a line the workflow does not know, or an address it cannot use (`n8n/SEND-TO-PRINTFUL.md`).

## Promises we can make (each one is backed by a live policy or a live system)

- **Free standard shipping** on every US order, to US addresses only.
- **Timing:** printing usually takes 2 to 5 business days, then delivery takes another 3 to 7 business days. These are typical times, not guarantees.
- **Christmas 2026:** closed. The order-by date was December 4. Promise no Christmas delivery.
- **Something wrong:** if a gift arrives misprinted, damaged or wrong, tell us within 30 days of delivery with a photo. We refund in full, shipping included, or remake it free. Nothing needs to be sent back.
- **Cancellation:** a full refund until the order goes to print. Personalized pieces can't be returned for a change of mind after printing.
- **Tracking by email:** each parcel's tracking goes out when it ships. Since 10 November, every Printful shipment marks the Shopify order fulfilled and sends Shopify's shipping email with tracking (`n8n/MARK-FULFILLED.md`).
- **Their own dog everywhere:** every order email shows the buyer's own painting, not a stock dog. The order status page adds "Your painting" once the order-painting app is installed (`docs/review/COWORK-ORDER-PAINTING.md`).
- **Help from a real person:** the help chat in the corner of every page answers questions at once. Anyone can ask for a person, and someone from the team replies by email within 6 hours (`n8n/HELP-CHAT.md`).

## Angles that are true and sell

- **It sounds like their dog.** The note is written from the owner's own answers and the breed's personality, so a Border Collie and a Poodle don't sound alike. The story behind it is a blind model test and Krish's ruling that Claude writes the note (`NOW.md`).
- **Roast.** A tone where the dog teases the person it loves, with affection: who throws the ball badly, who steals the couch. It is shareable and funny, and it is never cruel.
- **The gift from the dog.** People already sign cards "from the dog", and Heartside makes that real for partners, parents, best friends and dog moms and dads.
- **Fast and easy on a phone.** One photo, a few taps, and the painting is ready in 1 to 3 minutes. You see it before you pay.
- **The buyer sees it first.** The painting is on the gift before anything is added to the cart, and the buyer confirms it is their dog.

## Claims we must not make (yet)

- **"A person checks every order."** This page said so until 24 December 2026, and the store's pages, `llms.txt` and the help chat did until 27 December in this repository. It is not what happens. Since 31 October the note workflow has confirmed ordinary paid orders with nobody looking (`n8n/NOTE-AND-CONFIRM.md`), and since 2 November the send workflow has passed them to Printful the same way. Krish chose on 27 December to change the words. Say what is true instead: the buyer sees and approves the painting before paying. The paid Artist's touch is the exception, because a person looks at those orders first.
- **Reviews: quote them only as published.** Since 10 November the homepage carries nine quotes from people who used the site or received Heartside gifts made by hand before it ("What people say", `templates/index.json`, Krish's own list). Quote them word for word, with the name and place as shown. Don't add star ratings, counts ("thousands of happy customers") or new quotes, and don't reword one. Each card shows the reviewer's photo, which Krish added in the theme editor on 10 November. A card without a photo shows initials. Use a reviewer's photo outside the site only with their permission. No customer has bought through the site yet: its one completed paid order (#1013, delivered on 8 November) was Krish's own. Krish confirmed on 16 November that all nine are real customers who agreed to be quoted (his word: "Yes"). Reviews and testimonials are covered by the FTC's 2024 rule.
- **Physical quality.** Don't claim physical quality, durability or "gallery quality" until the sample order has been inspected (`NOW.md`). We can say "printed and shipped by Printful".
- **Delivery dates as guarantees.** Typical times only, as listed above.
- **Words on the gifts.** None are printed, and the note comes in the box.
- **Countries outside the US.** We ship to US addresses only.
- **"Handmade" or "hand-painted".** The painting is made by the painter, an AI artwork system. The Artist's touch is the only hand rework.

## Example material

- The six example dogs and their sets (Drive `02_Imagery/Product-Examples`, and `shopify/assets/hs-ex-*.webp` on the site) are examples, not customers. They carry no "customer" label, and they are never presented as a testimonial (`docs/SYNC.md`).
- Example notes in the dog's voice, from `llms.txt`:
  - "I hear your car long before anyone else."
  - "I took your side of the bed to keep it warm."
  - "Our walks are the best part of my day."
  - "I'm your shadow, and I like it that way."

## What people say (the homepage quotes, word for word)

- "I actually got emotional opening it." (Jessica M., Austin, Texas, Framed Print)
- "The roast feature is unhinged 😂" (Mike T., Denver, Colorado, Mug)
- "This is such a clever idea" (Amanda R., Charlotte, North Carolina, Blanket)
- "They nailed my dog's attitude." (Stephanie L., Tampa, Florida, Mug)
- "Super fast to use." (Daniel P., Phoenix, Arizona, Mug)
- "It really feels personal." (Rachel S., Nashville, Tennessee, Framed Print)
- "Turns in-jokes in to the perfect home gift" (Christopher J., Chicago, Illinois, Mug)
- "Five stars for making my boyfriend jealous of a dog." (Alex C., Brooklyn, New York, Mug)
- "A gift with an actual personality." (Kayla P., Orlando, Florida, Framed Print)

Each person's full words are in `shopify/templates/index.json` (section `reviews`).

## Where social posts link (on the live theme since 16 November; behind the password since 16 December)

One landing per gift, made for a visitor from a post: the hook, the real product and price, "See your dog painted, free, before you buy.", free US shipping, and one button into the journey at the photo with the gift already ticked.

- Mug: `https://heartside.io/products/your-dogs-illustrated-mug?view=social`
- Portrait: `https://heartside.io/products/your-dogs-portrait?view=social`
- Blanket: `https://heartside.io/products/your-dogs-personality-blanket?view=social`

Add `&hook=` to match the post: `love` (the default, "Your dog loves you too."), `roast` ("Your dog has reviewed your performance."), `file` ("Your dog has been keeping a file on you.") or `christmas` ("This year, the dog's buying.", in season only). Add the usual `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`; they are carried through the journey and written to the order's attributes (`assets/hs-attribution.js`). The hooks' words are blocks in `templates/product.social.json`, editable in the theme editor.

## Where buyers get help

- The help chat in the bottom-right corner of every page.
- Email: krish@heartside.io (from the policies).
- Handoffs from the chat go to jonny@heartside.io, who replies within 6 hours.
