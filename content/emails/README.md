# Three emails, drafted and switched off

Krish approved these words on 26 December 2026. That is a yes to the words only, not to sending. They are text files: no email tool reads this folder, no recipient is chosen, and nothing here can send. `tools/preview/email-drafts.test.mjs` fails if a draft is marked as anything but off, or loses a rule below.

| Draft | Who would get it | When | What it asks |
| --- | --- | --- | --- |
| [Cart](cart.md) | Someone who left a gift at checkout | Once, 4 hours later | Finish the order |
| [Review](review.md) | A buyer whose parcel was delivered | Once, 7 days after delivery | Does it look like your dog? |
| [Referral](referral.md) | A buyer who answered the review email happily | Once, 7 days after that | Send one friend the link |

The times are proposals. The first two follow events Shopify already records. The third needs a person to read the reply first, because an unhappy buyer must never get it.

## Rules every draft keeps

- The dog is speaking, as in the note in the box. Nothing claims a person wrote it.
- No discount, prize, deadline, review score or customer count. None of those exists.
- Nothing about how well the gift is made until a sample has been inspected ([the sell sheet](../../docs/SELLING.md)).
- The review email asks everyone the same question, good or bad, and offers nothing in return. A reply is quoted only if the buyer says yes to that in the reply.
- Every email shows a postal address and a way to stop them.

## The [[slots]]

A slot such as `[[checkout_link]]` is a gap, on purpose. Shopify's email editor would print it as it stands, so a draft pasted in too early is plainly unfinished. Whoever sets an email up replaces each slot with the field that editor offers and checks it on a test address.

| Slot | What goes there |
| --- | --- |
| `[[dog]]` | The dog's name the buyer typed. With none, the line reads "Your dog" |
| `[[gift]]` | The gift's name in Shopify |
| `[[checkout_link]]` | Shopify's link back to that checkout |
| `[[friend_link]]` | The shop's first page, tagged `utm_source=friend&utm_medium=referral&utm_campaign=referral_email`, so these visits can be counted |
| `[[postal_address]]`, `[[unsubscribe_link]]` | The store's own, from Shopify |

## Before any of them is switched on

1. The site is open again, and Krish has said yes to switching on that email. If its words have changed since 26 December, he has read them again.
2. Read Shopify's own abandoned checkout email first. If it is on, this one replaces it, so nobody gets two.
3. Send it only to people who may be emailed. The review and referral emails count as marketing, so they go only to buyers who agreed to marketing email.
4. Someone is named to read the replies.
