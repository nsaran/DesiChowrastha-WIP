# API reference

Base URL: `http://localhost:3010`. In the browser, the React app calls `/api/...` and the dev server forwards it to port 3010.

All request and response bodies are JSON. Responses are never cached (`Cache-Control: no-store`).

## Authentication

1. Call `POST /api/auth/login` to get a token.
2. Send the token on protected calls in a header: `Authorization: Bearer <token>`.

Tokens look like `mock-u_owner`. They never expire, and they stay valid after a data reset. They are fake. The real app uses Firebase ID tokens instead.

### Roles

| Role | Restaurant access |
|---|---|
| `owner` | All restaurants |
| `manager` | Only their assigned restaurant |
| `chef` | Only their assigned restaurant |

The real app also has an `accountsManager` role for financial screens. The playground does not include it.

### Who can call what

**Public** means no token is needed. On endpoints marked **own restaurant**, managers and chefs get `403` if they ask for another restaurant.

| Endpoint | Public | owner | manager | chef |
|---|---|---|---|---|
| `POST /api/auth/login` | yes | | | |
| `GET /api/auth/me` | | yes | yes | yes |
| `GET /api/restaurants` | | all | own | own |
| `POST /api/restaurants` | | yes | | |
| `GET /api/menu` | yes | | | |
| `POST/PUT/DELETE /api/menu/items` | | yes | own restaurant | |
| `GET /api/orders` | | yes | own restaurant | own restaurant |
| `POST /api/orders` | yes | | | |
| `PUT /api/orders/:id/status` | | yes | own restaurant | own restaurant |
| `/api/inventory` (all) | | yes | | |
| `POST /api/dev/reset` | | yes | | |
| `POST /api/menu/ask`, `POST /api/menu/generate-details`, `POST /api/feedback` | yes (stubs) | | | |
| `GET /api/health` | yes | | | |

## Errors

Errors come back in one of two formats:

```json
{ "error": "Order not found" }
```

```json
{ "errors": ["name is required", "price must be a number >= 0"] }
```

The list format is only used for menu item validation. On the client, `errorMessage(err)` in `client/src/utils/api.js` handles both.

| Status | Meaning |
|---|---|
| `400` | The input is invalid. The message says what is wrong. |
| `401` | There is no token, or the token is not valid (`"Unauthorized"`). |
| `403` | The role is not allowed (`"Insufficient permissions"`), or the restaurant is not yours (`"Not your restaurant"`). |
| `404` | The record or the endpoint does not exist. |
| `409` | A duplicate ID. |
| `500` | A bug on the server (`"Internal server error"`). Check the server terminal. |

Restaurant IDs are uppercase, for example `DOWNTOWN`. Always send them in uppercase. The role check compares them exactly.

---

## Auth

### `POST /api/auth/login`

Request:

```json
{ "email": "owner@playground.dev", "password": "playground" }
```

Response `200`:

```json
{
  "token": "mock-u_owner",
  "user": { "uid": "u_owner", "email": "owner@playground.dev", "name": "Olivia Owner", "role": "owner", "restaurantId": null }
}
```

Errors: `401` if the email or password is wrong. The email check ignores case.

### `GET /api/auth/me`

Returns `{ "user": { ... } }` for the token you send. The client uses it to restore a session after a page reload.

---

## Restaurants

### `GET /api/restaurants`

Owners get every restaurant. Managers and chefs get a list with only their own restaurant.

```json
[{ "id": "DOWNTOWN", "name": "Playground Bistro - Downtown", "city": "Springfield", "address": "1 Main St" }]
```

### `POST /api/restaurants` (owner)

```json
{ "id": "MIDTOWN", "name": "Playground Bistro - Midtown", "city": "Capital City", "address": "5 Elm St" }
```

| Field | Rule |
|---|---|
| `id` | Required. 2-20 characters, using only `A-Z`, `0-9`, `_` and `-`. |
| `name` | Required. |
| `city`, `address` | Optional. Default `""`. |

Response `201`: the new restaurant. Errors: `400` if a rule is broken, `409` if the ID already exists.

---

## Menu

### `GET /api/menu?location=DOWNTOWN` (public)

Returns every menu item for the restaurant, including unavailable ones. An unknown location returns `[]`. A missing `location` returns `400`.

```json
[{
  "id": "m_downtown_1", "restaurantId": "DOWNTOWN", "name": "Vegetable Samosa (2 pcs)",
  "category": "Appetizers", "price": 5.5, "type": "veg", "spicy": false,
  "description": "", "available": true
}]
```

### `POST /api/menu/items` (owner, manager)

```json
{ "restaurantId": "DOWNTOWN", "name": "Masala Dosa", "category": "Entrees", "price": 10.99, "type": "veg" }
```

| Field | Rule |
|---|---|
| `restaurantId` | Required. Must exist. |
| `name`, `category` | Required. Not blank. |
| `price` | Required. A number of 0 or more. |
| `type` | `veg`, `nonveg` or `egg`. Default `veg`. |
| `spicy`, `available` | Optional. Default `false` and `true`. |
| `description` | Optional. Default `""`. |

Response `201`: the new item. Errors: `400` with an `errors` list, `400` if the restaurant is unknown, `403` if it is not your restaurant.

### `PUT /api/menu/items/:id` (owner, manager)

This is a partial update. Send only the fields you want to change: `name`, `category`, `price`, `type`, `spicy`, `description`, `available`. Other fields are ignored.

```json
{ "available": false }
```

Response `200`: the updated item. Errors: `400`, `403`, `404`.

### `DELETE /api/menu/items/:id` (owner, manager)

Response `204` with no body. Errors: `403`, `404`.

Existing orders keep the dish name and price, so deleting a dish does not change past orders.

---

## Orders

### `GET /api/orders?location=DOWNTOWN&status=pending` (owner, manager, chef)

| Query | Rule |
|---|---|
| `location` | Required for owners. For managers and chefs it defaults to their own restaurant. |
| `status` | Optional. One of the statuses below. |

The newest order comes first.

```json
[{
  "id": "o_downtown_3", "restaurantId": "DOWNTOWN", "customerName": "Priya Shah",
  "items": [{ "menuItemId": "m_downtown_4", "name": "Chicken Biryani", "price": 15.99, "qty": 2 }],
  "total": 31.98, "status": "pending", "createdAt": "2025-01-01T12:00:00.000Z"
}]
```

### `POST /api/orders` (public)

This endpoint acts like a customer ordering from the tablet menu.

```json
{ "restaurantId": "DOWNTOWN", "customerName": "Sam Lee", "items": [{ "menuItemId": "m_downtown_4", "qty": 2 }] }
```

| Field | Rule |
|---|---|
| `restaurantId` | Required. Must exist. |
| `customerName` | Required. Not blank. |
| `items` | Required. Not empty. Each `menuItemId` must belong to this restaurant and be available. `qty` must be a whole number of 1 or more. |

The server looks up each price on the menu and works out `total` itself. Any `price` or `total` in the request is ignored. New orders start as `pending`.

Response `201`: the new order. Errors: `400` with a message naming the problem.

### `PUT /api/orders/:id/status` (owner, manager, chef)

```json
{ "status": "preparing" }
```

Only these moves are allowed:

```
pending ──> preparing ──> ready ──> completed
   │            │
   └────────────┴──> cancelled
```

`completed` and `cancelled` are final.

Response `200`: the updated order. Errors: `400` for an unknown status or a move that is not allowed (`"cannot move from pending to completed"`), `403`, `404`.

---

## Inventory (owner only)

### `GET /api/inventory?location=DOWNTOWN`

```json
[{ "id": "i_downtown_1", "restaurantId": "DOWNTOWN", "name": "Basmati Rice", "unit": "kg", "quantity": 40, "reorderLevel": 15 }]
```

An item is "low" when `quantity <= reorderLevel`. The client works this out. The API does not return it.

### `POST /api/inventory`

```json
{ "restaurantId": "DOWNTOWN", "name": "Ghee", "unit": "kg", "quantity": 5, "reorderLevel": 2 }
```

`restaurantId`, `name`, `unit` and `quantity` are required. `quantity` and `reorderLevel` must be numbers of 0 or more. `reorderLevel` defaults to `0`. Response `201`.

### `POST /api/inventory/usage`

Subtracts stock.

```json
{ "id": "i_downtown_1", "amount": 2.5 }
```

`amount` must be more than 0 and no more than what is on hand. Response `200`: the updated item. Errors: `400`, `404`.

### `DELETE /api/inventory/:id`

Response `204`. Errors: `404`.

---

## Stubs

These endpoints call outside services in the real app. Here they return fixed replies and never contact anything.

| Endpoint | Real app | Playground reply |
|---|---|---|
| `POST /api/menu/ask` `{ question }` | OpenAI | `{ "answer": "[stub] ..." }` |
| `POST /api/menu/generate-details` `{ name }` | OpenAI | `{ "description": "[stub] ..." }` |
| `POST /api/feedback` | Email to the owner | `{ "success": true, "stub": true }`. The body is logged in the server terminal. |

## Playground utilities

| Endpoint | Description |
|---|---|
| `POST /api/dev/reset` (owner) | Restores the seed data. Returns `{ "success": true, "message": "Data reset to seed" }`. |
| `GET /api/health` | Returns `{ "ok": true }`. |

---

## Keep this document current

If you add or change an endpoint, update this file in the same pull request.
