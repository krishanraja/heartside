# Heartside thank-you survey

One question on the page a buyer sees after paying: "How did you first hear about Heartside?" It has six answers, and one tap sends one. **It is not deployed or installed, and its counter does not run.**

## What travels, and what is kept

- The page sends one word, such as `friend`. It never reads the order, name, email, address or note.
- The counter (`n8n/survey.workflow.json`) keeps three things: the Monday of that week, the answer, and how many. It saves no record of any request.
- Shopify signs each request with the app's own secret, and the counter refuses one without that signature.
- The saved table is the survey file that `tools/readback` reads: `{ "weeks": [{ "week_start", "answer", "count" }] }`.

## Known limits

- Two buyers who answer in the same second can be counted as one. That undercounts; it never invents an answer.
- The browser remembers that a buyer answered. Clearing it allows a second answer, so the readback marks the counts "do not use" when there are more answers than paid orders.
- The signature proves the request came from this app's block, not that each order answered once.
- It has not run inside a real Shopify checkout. The code was checked against Shopify's published types for version 2026-10.

## To switch it on, after the shop reopens and with Krish's yes to each step

1. In n8n, make a table with `week_start` (text), `answer` (text) and `count` (number). Import `n8n/survey.workflow.json` and choose that table in both table steps. Give the Webhook step a long random path of its own.
2. Create the app with `npx shopify app config link` and `npx shopify app deploy`, then allow network access for it in Shopify's Dev Dashboard. Do not commit the app's id.
3. In n8n, add a JWT credential holding the app's secret, algorithm HS256, and choose it in the Webhook step. Then switch the workflow on.
4. Install the app on the store. In Shopify's checkout editor, place the block on the thank-you page and paste the counter's address into "Where answers go".
5. Place one test order, tap an answer, and check that the table shows one count. Take that count off again.

To undo it, empty "Where answers go". The question disappears.

The question and answers live in `tools/readback/survey-answers.json`. A test fails if the page, the counter and that list differ.
