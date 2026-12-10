# Onboarding guide

## 1. Get it running (15 minutes)

Follow the Quick start in the README. Then log in as each role and note what each one can see:

- **Owner:** all restaurants, menu, orders, inventory, and the reset button.
- **Manager:** menu and orders for their own restaurant.
- **Chef:** orders only.

Try opening `/dashboard/UPTOWN/menu` while logged in as the Downtown manager. You should land on the "Not allowed" page.

## 2. How a request travels

Follow "mark an order as preparing":

1. `client/src/components/Restaurant/Orders/index.js` calls `protectedApi.put('/api/orders/:id/status')`.
2. `client/src/utils/api.js` adds the `Authorization` header.
3. `server/src/app.js` sends `/api/orders` to `routes/orders.js`.
4. `middleware/auth.js` (`requireRole`) checks the token and the role.
5. The handler validates the input, changes the order in `db/store.js`, and saves.
6. The page reloads the list.

Open each file in that order and read it.

## 3. Add a feature: the recipe

Every feature follows the same five steps.

1. **Data:** add sample records in `server/src/db/seed.js`. Run `npm run reset`.
2. **API:** create `server/src/routes/<name>.js`. Validate input and use `requireRole`. Register it in `app.js`.
3. **Test:** add cases to `server/test/`. Run `npm test`.
4. **Page:** create `client/src/components/Restaurant/<Name>/index.js`.
5. **Wire up:** add a `<Route>` in `client/src/App.js` and a card in `Restaurant/Dashboard/index.js`.

## 4. Habits to build

- Validate on the server. The client check is only for convenience.
- Never trust prices or totals sent by the client. See how `routes/orders.js` rebuilds them from the menu.
- Restrict by role *and* by restaurant.
- Show the user a clear error message (`errorMessage()` in `utils/api.js`).
- Write at least one test for every rule you add.

## 5. Working with git

Make a branch per task (`git checkout -b task/menu-search`). Open a pull request for review, even though this is a playground. The review is part of the practice.
