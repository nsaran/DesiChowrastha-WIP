# Practice tasks

Do them in order. Each one lists what "done" looks like. Ask a teammate to review your pull request.

## Level 1: Warm-up

**1. Add a search box to the Menu page.**
Done when: typing filters the table by dish name (case-insensitive). No server change needed.

**2. Add a "Cancelled" count to the Orders page.**
Done when: a number above the table shows how many orders in the current filter are cancelled.

**3. Seed a third restaurant.**
Done when: `npm run reset` creates it with its own menu, inventory, and a manager account, and the manager can log in.

## Level 2: Small features

**4. Menu item "Chef's special" flag.**
Add a boolean `special` field. Done when: it can be set in the menu form, it shows as a tag in the table, the server validates it is a boolean, and a test covers it.

**5. Order notes.**
Customers can attach a note when ordering (max 200 characters). Done when: the server rejects longer notes, the Orders table shows the note, and a test covers the limit.

**6. Low-stock banner.**
Done when: the restaurant dashboard shows how many inventory items are low for owners, and nothing for other roles.

## Level 3: A full feature

**7. Discount codes.**
Build the whole thing with the recipe in ONBOARDING.md.
- Owner creates codes (`code`, `percentOff` 1-100, `active`) per restaurant.
- `POST /api/orders` accepts an optional `discountCode` and applies it on the server.
- The order stores the discount amount.
- Done when: invalid and inactive codes are rejected, totals are correct to the cent, there are tests, there is an owner page, and a link on the owner dashboard.

**8. Daily sales report.**
Done when: owners see revenue and order count per day for the last 7 days, excluding cancelled orders. Compute it on the server.

## Level 4: Stretch

**9. Stub a new external service.**
Pretend the restaurant sends an SMS when an order is ready. Add `server/src/services/sms.js` that only logs the message, call it on the `ready` status, and mark the log `[stub]`.

**10. Port a real screen.**
Pick one screen from the real app that the playground lacks (for example Party Orders), read its client and server code with a mentor, and rebuild a simplified version here.
