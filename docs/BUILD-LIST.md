# Build list: getting the shop ready to be measured and found

From the growth engines build plan Krish asked to have built on 26 December 2026. The site stays paused, so each step is prepared and proved here, and nothing in it reaches a customer until Krish says so. A step is ticked when its check has passed.

| Step | What it gives | Its check | State |
| --- | --- | --- | --- |
| HS4 | Payments and cart additions as counts, for the growth engine's readers | Counts only, no customer detail | [x] Built on made-up data: [`tools/readback`](../tools/readback/README.md). No live reading has been taken |
| HS1 | A page for the social profiles' one link, and a tracked route from each profile to a gift's page | Each link carries its tags through to the gift's page on a preview | [ ] Built and passing on a preview in pull request 200, from the drawing Krish approved. Waits for the shop to reopen |
| HS2 | "How did you first hear about Heartside?" on the thank-you page | The answers reach the HS4 counts on test data | [ ] Built and switched off: [the question](../shopify/apps/thank-you-survey/README.md) and its counter pass on made-up answers. Krish approved the drawing. Waits for the shop to reopen |
| HS3 | Emails for abandoned carts, reviews and referral, in the shop's voice | Drafts exist, and nothing can send | [ ] Drafted and switched off in pull request 201. The words wait for Krish's yes |

HS1, HS2 and HS3 change what a customer would see, so their pull requests carry the `keep` label and wait for Krish.
