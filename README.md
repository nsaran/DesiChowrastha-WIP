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

New here? Follow [docs/SETUP.md](docs/SETUP.md) once, then [docs/RUNNING.md](docs/RUNNING.md).

If you already have Node.js 20 or newer:

```bash
npm run setup     # installs root, server and client dependencies
npm run dev       # API on :3010, web app on :3000
```

On Windows PowerShell, use `npm.cmd` if `npm` gives an execution-policy error.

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

1. [docs/SETUP.md](docs/SETUP.md): install the tools and dependencies (once).
2. [docs/RUNNING.md](docs/RUNNING.md): start the app, log in, reset data, and fix common problems.
3. [docs/ONBOARDING.md](docs/ONBOARDING.md): a guided tour of the code, and how to add a feature.
4. [docs/TASKS.md](docs/TASKS.md): practice tasks from easy to hard.
5. [docs/MAPPING.md](docs/MAPPING.md): how the playground differs from the real app.
6. [docs/API.md](docs/API.md): every endpoint, who can call it, and its request and response formats.
7. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the parts fit together, and the data model.
8. [CONTRIBUTING.md](CONTRIBUTING.md): branches, commits, the pull request checklist and code style.

## Rules

- Never paste real keys, customer data, or production URLs into this repo.
- The mock login is deliberately insecure. Do not copy `server/src/middleware/auth.js` into the real app.
