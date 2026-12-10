# Desi Chowrastha Playground

A practice copy of the Desi Chowrastha admin panel. It has the same stack and the same code patterns as the real app, but everything is fake. There are no Firebase accounts, no API keys, and no real customer data. You can break anything and reset it in one command.

## What is inside

| Area | Real app | Playground |
|---|---|---|
| Frontend | React 18, Ant Design 5, React Router 6, Axios | Same |
| Backend | Express | Express |
| Database | Firebase and Toast | A JSON file (`server/data/db.json`) |
| Login | Firebase Auth with role claims | Mock token with the same roles |
| OpenAI, email, Google Sheets | Real calls | Stubs that return canned replies |

Included features: login with roles, restaurants, menu, orders (with status flow) and inventory. See [docs/MAPPING.md](docs/MAPPING.md) for how each piece maps to the real app.

## Quick start

You need Node.js 20 or newer.

```bash
npm run setup     # installs root, server and client dependencies
npm run dev       # API on :3010, web app on :3000
```

On Windows PowerShell, if `npm` fails with an execution-policy error, use `npm.cmd` instead (for example `npm.cmd run dev`). If `npm` is not found right after installing Node, open a new terminal. The first client install can take a long time.

Open http://localhost:3000 and click one of the demo accounts. All accounts use the password `playground`.

| Account | Role | Restaurant |
|---|---|---|
| owner@playground.dev | owner | all |
| manager.downtown@playground.dev | manager | DOWNTOWN |
| chef.downtown@playground.dev | chef | DOWNTOWN |
| manager.uptown@playground.dev | manager | UPTOWN |

## Everyday commands

```bash
npm run reset     # restore the starting data (stop the server first, or use the Reset button as owner)
npm test          # run the server tests
```

Your changes are saved in `server/data/db.json`. It is git-ignored, so each developer has their own copy. Deleting it also resets the data.

## Where to go next

1. [docs/ONBOARDING.md](docs/ONBOARDING.md): a guided tour of the code, and how to add a feature.
2. [docs/TASKS.md](docs/TASKS.md): practice tasks from easy to hard.
3. [docs/MAPPING.md](docs/MAPPING.md): how the playground differs from the real app.

## Rules

- Never paste real keys, customer data, or production URLs into this repo.
- The mock login is deliberately insecure. Do not copy `server/src/middleware/auth.js` into the real app.
