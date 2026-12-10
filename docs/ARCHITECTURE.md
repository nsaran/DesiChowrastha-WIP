# Architecture

## Overview

```
 Browser (http://localhost:3000)
 ┌──────────────────────────────────────┐
 │ React app (client/)                  │
 │  AuthProvider ── token in localStorage│
 │  Pages ── publicApi / protectedApi   │
 └──────────────┬───────────────────────┘
                │  /api/*  (dev server forwards to :3010)
 ┌──────────────▼───────────────────────┐
 │ Express API (server/)  :3010         │
 │  routes/*  ── middleware/auth.js     │
 │       │                              │
 │  db/store.js (data held in memory)   │
 └──────────────┬───────────────────────┘
                │ whole file written after every change
        server/data/db.json   (created from db/seed.js)
```

Two processes run on your machine. `npm run dev` starts both. Nothing in them connects to the internet.

## Folder layout

```
desichowrastha-playground/
├── package.json             root scripts: setup, dev, reset, test
├── docs/                    these guides
├── server/
│   ├── src/
│   │   ├── index.js         starts the server on PORT (default 3010)
│   │   ├── app.js           Express app: middleware, routes, stubs, error handler
│   │   ├── middleware/
│   │   │   └── auth.js      requireAuth, requireRole, mock tokens
│   │   ├── routes/          one file per resource
│   │   │   ├── auth.js
│   │   │   ├── restaurants.js
│   │   │   ├── menu.js
│   │   │   ├── orders.js
│   │   │   └── inventory.js
│   │   └── db/
│   │       ├── store.js     load, save, reset, newId
│   │       └── seed.js      starting data
│   ├── scripts/reset.js     `npm run reset`
│   ├── test/api.test.js     API tests (node:test)
│   └── data/db.json         your data (git-ignored, created on first run)
└── client/
    ├── package.json         "proxy": "http://localhost:3010"
    └── src/
        ├── App.js           route table
        ├── config/api.js    API base URL
        ├── utils/
        │   ├── api.js               publicApi, protectedApi, errorMessage
        │   ├── AuthProvider.js      login state for the whole app
        │   └── RoleProtectedRoute.js  page access by role and restaurant
        └── components/
            ├── common/PageLayout.js     header, log out, breadcrumbs
            ├── Auth/                    login, owner dashboard, "Not allowed" page
            └── Restaurant/              restaurant dashboard, Menu, Orders, Inventory
```

## Server

### Handling a request

1. `express.json()` reads the body.
2. The router in `app.js` picks the route file by path, for example `/api/orders` goes to `routes/orders.js`.
3. On protected routes, `requireRole(...)` runs first. It is two middleware functions:
   - `requireAuth` reads `Authorization: Bearer mock-<uid>`, finds the user, and sets `req.user` to `{ uid, email, name, role, restaurantId }`. If this fails, it returns `401`.
   - The role check returns `403` if `req.user.role` is not in the allowed list. For non-owners, it also returns `403` if `?location` or `body.restaurantId` names a different restaurant.
4. The handler checks the input, reads or changes `getDb()`, calls `save()`, and sends the reply.
5. Unknown `/api` paths return `404`. Errors that are not caught reach the final error handler in `app.js`, which returns `500`.

Some routes load a record by `:id`, for example `PUT /api/orders/:id/status`. The restaurant is not in the request, so these handlers check `record.restaurantId` against `req.user.restaurantId` themselves. Do the same in any new route of this kind.

### Data store

`db/store.js` is the only module that touches the data file.

| Function | Purpose |
|---|---|
| `getDb()` | Returns the data object. On the first call, it loads `db.json`. If the file is missing or damaged, it builds the data from `seed.js` and writes the file. |
| `save()` | Writes the whole object to the file, synchronously. Call it after every change. |
| `reset()` | Replaces the data with a fresh seed and saves it. |
| `newId(prefix)` | Makes an ID such as `o_3f9a1c2b`. |

The data stays in memory while the server runs. As a result:

- Editing `db.json` by hand while the server runs has no effect, and the next save overwrites your edit.
- `npm run reset` from a terminal while the server runs does not reach the running server. Use the Reset button, or stop the server first.

Set the `DB_FILE` environment variable to use a different file. The tests use this to keep a temporary copy.

The real app uses Firebase and the Toast POS system instead of this file.

### Seed data

`seed.js` builds the same data on every reset. It uses a fixed random number generator, so the same orders appear each time. Only the order times differ, because they are relative to now. The seed contains:

- 2 restaurants: `DOWNTOWN` and `UPTOWN`.
- 4 users. All use the password `playground`.
- 9 menu items per restaurant.
- 6 inventory items per restaurant.
- 12 orders per restaurant, with mixed statuses.

### Tests

`test/api.test.js` starts the app on a free port and calls it with `fetch`, the same way the browser does. Each test calls `reset()` first, so tests do not depend on each other. Run them with `npm test`.

## Data model

The data file is one JSON object with five lists.

```json
{ "restaurants": [], "users": [], "menu": [], "inventory": [], "orders": [] }
```

Each record except a restaurant points to its restaurant through `restaurantId`.

```
Restaurant 1 ──< MenuItem
           1 ──< InventoryItem
           1 ──< Order 1 ──< order line (holds a copy of the dish name and price)
           1 ──< User (manager or chef. Owners have restaurantId = null)
```

### Restaurant

| Field | Type | Notes |
|---|---|---|
| `id` | string | Uppercase, for example `DOWNTOWN`. Used in URLs. |
| `name` | string | |
| `city` | string | |
| `address` | string | |

### User

| Field | Type | Notes |
|---|---|---|
| `uid` | string | Used in the token (`mock-<uid>`). |
| `email` | string | Lowercase. |
| `name` | string | |
| `role` | `owner` \| `manager` \| `chef` | |
| `restaurantId` | string \| null | `null` for owners. |
| `password` | string | Plain text, because this is a playground only. The API never returns it. |

### MenuItem

| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `restaurantId` | string | |
| `name` | string | |
| `category` | string | Free text, for example `Appetizers` or `Entrees`. |
| `price` | number | In dollars. |
| `type` | `veg` \| `nonveg` \| `egg` | |
| `spicy` | boolean | |
| `description` | string | |
| `available` | boolean | Unavailable items cannot be ordered. |

### Order

| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `restaurantId` | string | |
| `customerName` | string | |
| `items` | list of `{ menuItemId, name, price, qty }` | The name and price are copied when the order is placed, so later menu edits do not change old orders. |
| `total` | number | The sum of `price * qty`, rounded to the cent. Worked out on the server. |
| `status` | `pending` \| `preparing` \| `ready` \| `completed` \| `cancelled` | See the allowed moves in [API.md](API.md#put-apiordersidstatus-owner-manager-chef). |
| `createdAt` | string | An ISO 8601 timestamp. |

### InventoryItem

| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `restaurantId` | string | |
| `name` | string | |
| `unit` | string | For example `kg`, `L` or `pcs`. |
| `quantity` | number | Never below 0. |
| `reorderLevel` | number | The item counts as "low" when `quantity <= reorderLevel`. |

## Client

### Login state

`AuthProvider` wraps the whole app and provides:

| Value | Meaning |
|---|---|
| `currentUser` | The logged-in user, or `null`. |
| `role` | `owner`, `manager`, `chef`, or `null`. |
| `assignedRestaurant` | The user's `restaurantId`. `null` for owners. |
| `loading` | `true` until the saved session has been checked. |
| `login(email, password)` | Calls the API, saves the token, and returns the user. |
| `logout()` | Clears the token and the user. |

The token is saved in `localStorage` under `playground_token`. On page load, `AuthProvider` calls `/api/auth/me` to restore the session. The real app's `AuthProvider` exposes the same `currentUser`, `role`, `assignedRestaurant` and `loading` values, so pages move between the two codebases with few changes.

### Page access

`RoleProtectedRoute` wraps each page in `App.js`:

- If no one is logged in, it sends the user to `/login`.
- If the role is not in `allowedRoles`, it sends the user to `/unauthorized`.
- If a manager or chef opens another restaurant's URL, it also sends them to `/unauthorized`.

This check only improves the user experience. The server makes the same checks, and the server's checks are the ones that count.

### API calls

| Client | Use for |
|---|---|
| `publicApi` | Endpoints that need no token: the menu, placing orders, and login. |
| `protectedApi` | Everything else. It adds the `Authorization` header automatically. |
| `errorMessage(err, fallback)` | Turns an API error into text to show the user. |

### How pages are built

Every page follows the same pattern, so copy an existing one when you start a new page:

1. A `load` function wrapped in `useCallback` fetches the data, and `useEffect` calls it when the page opens.
2. Actions call the API, show `message.success` or `message.error`, and then call `load()` again. There is no shared store or cache.
3. The page is wrapped in `PageLayout`, with a title and breadcrumbs.
4. Ant Design components (`Table`, `Modal`, `Form`) handle lists and edit forms.

### Routes

| Path | Roles | Page |
|---|---|---|
| `/login` | public | Login with demo-account buttons |
| `/unauthorized` | public | "Not allowed" |
| `/dashboard` | owner | Restaurant list, add restaurant, reset data |
| `/dashboard/:restaurantId` | owner, manager, chef | Restaurant dashboard (cards filtered by role) |
| `/dashboard/:restaurantId/menu` | owner, manager | Menu |
| `/dashboard/:restaurantId/orders` | owner, manager, chef | Orders |
| `/dashboard/:restaurantId/inventoryManagement` | owner | Inventory |

These paths match the real app, so links and habits carry over.

## Design decisions

| Decision | Reason |
|---|---|
| Same stack as the real app (CRA, React 18, Ant Design 5, Express) | Skills learned here apply directly to the real app. |
| A JSON file instead of a database | No install, easy to read, and one-command reset. |
| An Express mock server instead of client-side mocks | Developers practice the real client-to-server pattern, including server checks and role rules. |
| Mock tokens that look like real auth | Code that uses `req.user` and `AuthProvider` reads the same in both codebases. |
| Stubs marked `[stub]` | Outside calls are clearly fake, and they are easy to find with search. |
| Few dependencies | Fewer moving parts for new developers to learn. |
