Status: Paused by Krish. This changes test tools only: nothing under `shopify/`, `n8n/` or the workflows, so nothing ships to the store.

Changed: The weekly real buyer with two dogs now answers the store's "More than one dog in this photo" question, which it never did, so that one of the four failures in #139 was the script's fault and not the store's. A locked store no longer reads as six broken buyers: no buyer starts, nothing is painted, the issue gets no comment, and the run is red because nothing was checked. Each FAIL line now says which page the buyer was on and what went wrong last, and errors the script causes itself are left out. The other three failures need an open store to diagnose; one of them did not reproduce offline.

Next: Krish decides when the pause ends and, that day, turns off password protection in Shopify admin under Online Store > Preferences. Proof: the next storefront guard summary reads "Storefront guard: all clear". Nothing else moves the number while the shop is shut.

North Star check (2026-12-22): recalibration proposed. The ladder keeps climbing to $50,000 by 22 February 2027 while the site is paused and takes no orders; Krish sets the number to paused for as long as the site is, or gives it a new start date when it reopens.
