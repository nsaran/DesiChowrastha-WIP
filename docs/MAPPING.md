# Playground vs. the real app

Use this page to translate between the two codebases.

## Frontend

| Playground | Real app | Difference |
|---|---|---|
| `client/src/App.js` | `client/src/App.js` | Same pattern, far fewer routes. |
| `utils/AuthProvider.js` | `utils/AuthProvider.js` | Same context values (`currentUser`, `role`, `assignedRestaurant`, `loading`). Real one reads Firebase token claims. Playground calls `/api/auth/me`. |
| `utils/RoleProtectedRoute.js` | `utils/RoleProtectedRoute.js` | Same idea. |
| `utils/api.js` (`protectedApi`) | `utils/api.js` | Real one attaches a Firebase ID token and retries on 403. Playground attaches `mock-<uid>`. |
| `components/Restaurant/Menu` | `components/Restaurant/Menu` | Much simpler. No Toast sync. |
| `components/Restaurant/Orders` | `components/Restaurant/Orders` | Real one uses live streams. Playground loads on demand. |
| `components/Restaurant/InventoryManagement` | same | Real one has stock orders and approvals. |

## Backend

| Playground | Real app | Difference |
|---|---|---|
| `server/src/app.js` | `server/index.js` | Real one also sets up rate limits, schedulers and streams. |
| `middleware/auth.js` | Firebase token verification | Mock only. |
| `db/store.js` | Firebase and Toast services | A JSON file. |
| `routes/*.js` | `controllers/` and `routes/` | Playground keeps each resource in one file. |

## Not in the playground

TV menus and signage, Chef's Kitchen, party orders, financials and payroll, WhatsApp orders, stock orders and receipts, Facebook posts, user management. Some are good candidates for practice tasks (see TASKS.md).

## Stubbed services

| Real behaviour | Playground behaviour |
|---|---|
| OpenAI answers (`/api/menu/ask`, `/api/menu/generate-details`) | Returns a text starting with `[stub]` |
| Feedback email (`/api/feedback`) | Logs to the server console |

When you add a new external call, add a stub the same way and mark the response with `[stub]`.
