# The shop's counts, for the growth engine

`counts.mjs` turns three saved answers into counts: visits and cart additions, orders by payment status, and answers to "How did you first hear about Heartside?". The growth engine ([`krishanraja/growth-heartside`](https://github.com/krishanraja/growth-heartside)) reads the result. It contacts nothing, changes nothing and holds no credential.

## Use it

1. `node tools/readback/counts.mjs queries --start 2026-11-16 --end 2026-12-16` prints the two questions. `--end` is the day after the last day read.
2. Whoever may read the store runs them and saves each answer to a file outside this repository. The orders question returns a page at a time: repeat it with the `endCursor` until `hasNextPage` is false, and save every page.
3. `node tools/readback/counts.mjs read --start ... --end ... --observed-at 2026-12-26T09:00:00Z --sessions s.json --orders o1.json --orders o2.json --survey v.json` prints the counts. Leave out a file you do not have.
4. `ledger`, with the same arguments, prints the visit and cart counts in the exact form the growth engine's `import` command accepts. Checked against its real importer on 26 December 2026.
5. `till`, with the same arguments over exactly seven days, prints the paid orders in the form the growth engine's test cards read (`till-readback/1`). Whether the shop accepts payments, or is in test mode, is not in these reports: add `accepting_payments` and `test_mode` by hand after looking in Shopify, or leave them out, which means unknown.

## What the words mean

- **`unread`**: the answer is missing, was refused, or is incomplete. Every count in that part is `null`. It is never zero. `partly read` means Shopify left some columns out.
- **`orders_that_took_payment`**: orders made in the window, by the London day, whose status is paid, partly paid, partly refunded or refunded. Test orders, cancelled orders and orders tagged `hs-internal` are left out, and `left_out` says how many.
- **A declined card is not here.** Shopify makes no order for it. The nearest sign is visits that reached checkout less visits that completed it.
- **`do not use`** on the survey: it has more answers than there were paying orders, so some did not come from buyers.
- **The survey is a cross-check.** It never credits a post with a sale. A week counts only when all of it falls inside the window.

## What each read needs from Shopify

| Read | Access it needs | Today |
| --- | --- | --- |
| Orders by payment status | `read_orders` | The growth engine's app has it |
| Visits and cart additions, by an app | `read_reports`, and Shopify's approval for Level 2 protected customer data ([Shopify's page](https://shopify.dev/docs/apps/build/shopifyql/graphql-admin-api)) | The growth engine's app has neither. Krish decides whether to widen it |
| Survey answers | The survey's counting workflow (`n8n/build-survey-workflow.mjs`, merged in #202) | Built and not switched on |

Until Krish widens that app, a session he has connected to Shopify can run the visits question, as one did on 25 December.
