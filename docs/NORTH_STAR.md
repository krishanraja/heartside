# North Star

Status: Current
Owner: Krish Raja
Last verified: 2026-12-30

> By February 2027, Heartside is the gift US dog owners reach for first when they want something that sounds like their dog. $10,000 is an ordinary month, not a Christmas peak, and most orders come from people who saw someone else's.

Set by Krish on 18 October 2026. It is not reached yet. It is what every session in this repository works toward.

Serves: the goal "He owns a group of companies built to last for generations", which is one of Krish's goals (they are kept in ai-harness `state/goals.yaml`). Heartside, a shop that sells gifts for dog owners, is one of Krish's four smaller products, which have to run by themselves. The goal comes from this line of his Ikigai, which is his written purpose, in his own words: "What the company is worth, sold or held."

Job: sell gifts with words that sound like the buyer's own dog, and handle everything from the order to the printing, without asking Krish for anything.

## The number

**Shopify net sales, trailing 4 weeks**: $50,000 by 29 March 2027, on a front-loaded weekly ladder. Checkpoints: 4 January 2027: $654; 1 February: $6,163; 15 February: $11,433; 1 March: $19,600; 15 March: $31,901; 29 March: $50,000. The $10,000 month in the sentence above is a milestone on the way: the weekly steps pass it in the week of 15 February 2027.

```yaml north-star-metric
metric: "Shopify net sales, trailing 4 weeks"
unit: USD
direction: up
target: 50000
deadline: 2027-03-29
ladder_shape: front-loaded
source: "Shopify Admin API, orders net of refunds"
status: active
ladder:
  - [2026-10-26, 250]
  - [2026-11-02, 658]
  - [2026-11-09, 1084]
  - [2026-11-16, 1624]
  - [2026-11-23, 2311]
  - [2026-11-30, 3178]
  - [2026-12-07, 4263]
  - [2026-12-14, 5612]
  - [2026-12-21, 7275]
  - [2026-12-28, 9312]
  - [2027-01-04, 654]
  - [2027-01-11, 1736]
  - [2027-01-18, 2873]
  - [2027-01-25, 4319]
  - [2027-02-01, 6163]
  - [2027-02-08, 8500]
  - [2027-02-15, 11433]
  - [2027-02-22, 15086]
  - [2027-03-01, 19600]
  - [2027-03-08, 25141]
  - [2027-03-15, 31901]
  - [2027-03-22, 40102]
  - [2027-03-29, 50000]
```

The date was 22 February 2027 until 30 December 2026. The shop had been paused since 20 December and the last reading was $0, read on 28 December 2026. The number keeps its size, and the shop now shares one date with its growth engine (Ruling, Krish, 2026-12-30: 29 March for both). The weekly steps start again on 4 January 2027 from the engine's own step for that week and never fall below it; the weeks already past keep their old targets.

Urgency (U1 to U5) is worked out every week from where the number stands against that week's target, by [the harness contract](https://github.com/krishanraja/ai-harness/blob/main/contract/north-star-metric.md). Set by Krish on 23 October 2026.

## How to use it

- Read it before any work, every session.
- Before you start, say which part of it the task moves. If the task moves nothing toward it, say so first and let Krish decide.
- Prefer the work that moves it furthest, and close each session by noting what moved.
- Only Krish changes this file. Record his ruling in the commit body as `Ruling (Krish, YYYY-MM-DD): ...`.
- When it is reached, say so and ask Krish for the next one.
