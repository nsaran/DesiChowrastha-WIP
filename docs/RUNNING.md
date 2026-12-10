# Running the app

Finish [SETUP.md](SETUP.md) first. On Windows PowerShell, use `npm.cmd` in place of `npm` if you get an execution-policy error.

## Start the app

From the repo root:

```bash
npm run dev
```

This starts two processes in one terminal:

| Label | What it is | Address |
|---|---|---|
| `api` | Mock Express server | http://localhost:3010 |
| `web` | React app | http://localhost:3000 |

The browser usually opens by itself. If it does not, go to http://localhost:3000.

Both processes reload when you save a file. The server restarts and the browser refreshes.

Press `Ctrl+C` to stop both.

## Log in

Click one of the demo account buttons on the login page. Every account uses the password `playground`.

| Account | Role | Can open |
|---|---|---|
| owner@playground.dev | owner | All restaurants, menu, orders, inventory, data reset |
| manager.downtown@playground.dev | manager | DOWNTOWN menu and orders |
| chef.downtown@playground.dev | chef | DOWNTOWN orders |
| manager.uptown@playground.dev | manager | UPTOWN menu and orders |

To switch accounts, click **Log out** in the top right.

## Try it out

1. Log in as the owner and open a restaurant.
2. On **Orders**, click **Create test order**, then move it through the steps: preparing, ready, completed.
3. On **Menu**, add a dish, then turn **Available** off and on.
4. On **Inventory**, record usage until an item shows **Low**.
5. Log in as the Downtown chef. Notice that Menu and Inventory are missing.

## Reset the data

Your changes are saved in `server/data/db.json`. Only you have this file, because it is git-ignored. You can restore the starting data in any of these ways:

- **While the app is running:** log in as the owner and click **Reset playground data** on the Restaurants page.
- **From the terminal:** stop the app first, then run `npm run reset`. If the server is running, it keeps the old data in memory and overwrites the file on the next change.
- **By hand:** stop the app and delete `server/data/db.json`. It is recreated on the next start.

To change the starting data itself, edit `server/src/db/seed.js`, then reset.

## Run the tests

```bash
npm test
```

The tests use a temporary data file, so they never change your playground data. They do not need the app to be running.

## Other commands

| Command | What it does |
|---|---|
| `npm run dev --prefix server` | Start only the API (restarts on save) |
| `npm start --prefix server` | Start only the API (no restart on save) |
| `npm start --prefix client` | Start only the React app. API calls fail unless the API is also running. |
| `npm run build --prefix client` | Make a production build in `client/build` |
| `npm run reset` | Restore the starting data |
| `npm test` | Run the server tests |

## Call the API directly

The API works without the React app, which helps when you are building a new endpoint. Here is an example in PowerShell:

```powershell
$login = Invoke-RestMethod http://localhost:3010/api/auth/login -Method Post `
  -ContentType 'application/json' `
  -Body '{"email":"owner@playground.dev","password":"playground"}'

Invoke-RestMethod "http://localhost:3010/api/orders?location=DOWNTOWN" `
  -Headers @{ Authorization = "Bearer $($login.token)" }
```

Here is the same example with curl (macOS, Linux, or Git Bash):

```bash
curl -s -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@playground.dev","password":"playground"}'
# copy the token from the reply, then:
curl -s "http://localhost:3010/api/orders?location=DOWNTOWN" -H "Authorization: Bearer mock-u_owner"
```

Check that the API is up: http://localhost:3010/api/health should return `{"ok":true}`.

## Change the ports

- **API:** set `PORT` before starting the server, for example `$env:PORT=3011` in PowerShell or `PORT=3011` in bash. Then change `"proxy"` in `client/package.json` to the same port, because the React app sends `/api` calls there.
- **React app:** set `PORT` before running `npm start --prefix client`. React also offers another port by itself if 3000 is taken.

## Running problems

| Problem | Fix |
|---|---|
| `EADDRINUSE: address already in use :::3010` | The API is already running in another terminal. Stop it, or find it with `netstat -ano \| findstr :3010` (Windows) or `lsof -i :3010` (macOS/Linux). |
| `Proxy error: Could not proxy request ... ECONNREFUSED` | The React app is running but the API is not. Use `npm run dev`, or start the API. |
| A page shows "Not allowed" | Your role cannot open that page, or it belongs to another restaurant. Log out and log in as the owner. |
| Data looks wrong or strange | Reset it (see above). |
| `db.json is unreadable, re-seeding` in the server log | The file was damaged, so the server rebuilt it from the seed. No action needed. |
| Changes to `seed.js` do not show up | The seed only runs on reset. Run a reset. |
