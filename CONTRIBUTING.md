# Contributing

This repo is for practice, but work here the way the team works on the real app. The habits are part of what you are learning.

## Workflow

1. Pick a task from [docs/TASKS.md](docs/TASKS.md), or agree one with your mentor.
2. Update `main` and make a branch:
   ```bash
   git checkout main
   git pull
   git checkout -b task/04-chefs-special
   ```
3. Make small commits as you go.
4. Run the checks below.
5. Push and open a pull request. Ask your mentor to review it.
6. Make the requested changes. Merge after approval.

## Branch names

| Type | Pattern | Example |
|---|---|---|
| A practice task | `task/<number>-<short-name>` | `task/07-discount-codes` |
| A new feature | `feature/<short-name>` | `feature/daily-report` |
| A bug fix | `fix/<short-name>` | `fix/order-total-rounding` |
| Docs only | `docs/<short-name>` | `docs/api-inventory` |

Use lowercase letters and hyphens.

## Commit messages

- Write in the imperative: "Add order notes", not "Added order notes".
- Keep the first line under about 70 characters.
- Make one logical change per commit.
- Add a blank line and a short paragraph if the reason is not obvious.

```
Validate discount code on the server

The client sent the discounted total, which a user could change.
The server now applies the code itself.
```

## Checks before opening a pull request

Run these from the repo root:

```bash
npm test                          # server tests must pass
npm run build --prefix client     # client must compile
```

To catch lint warnings the same way the reviewers do, make the build treat warnings as errors:

```powershell
$env:CI='true'; npm run build --prefix client      # PowerShell
```

```bash
CI=true npm run build --prefix client              # bash
```

Then click through your change in the browser with each role that can reach it.

## Pull request checklist

Copy this into your pull request description and tick each item:

```markdown
## What and why
<one or two sentences>

## How to test
<steps a reviewer can follow, including which demo account to use>

## Checklist
- [ ] `npm test` passes
- [ ] Client build passes with `CI=true`
- [ ] New server rules have tests (valid input, invalid input, wrong role)
- [ ] Role and restaurant checks are on the server, not only in the UI
- [ ] Prices, totals and other trusted values are calculated on the server
- [ ] Errors are shown to the user with `errorMessage()`
- [ ] docs/API.md is updated if an endpoint changed
- [ ] seed.js is updated if new data is needed to try the feature
- [ ] No real keys, customer data or production URLs
```

## Code style

The repo has no formatter config. Match the style of the existing code:

- 4-space indents, single quotes and semicolons.
- The server uses CommonJS (`require`, `module.exports`). The client uses ES modules (`import`, `export`).
- Use Ant Design components for UI. Do not add another UI library.
- Ask your mentor before adding a dependency. Fewer dependencies keep the playground simple.
- Name React components in `PascalCase`, and give each page its own folder with an `index.js`.
- Use `camelCase` for variables and functions, and `UPPER_SNAKE_CASE` for constants.
- Write comments that explain *why*, not *what*.

### Server

- Put each resource in its own file in `server/src/routes/`, and register it in `app.js`.
- Protect routes with `requireRole(...)`. If a route loads a record by `:id`, also check `record.restaurantId` against `req.user.restaurantId` for non-owners.
- Check every input field and return `400` with a clear message.
- Read and write data only through `db/store.js`, and call `save()` after a change.
- Mark stubs of outside services with `[stub]`.

### Client

- Use `protectedApi` for endpoints that need login, and `publicApi` for the rest.
- Add new pages to `App.js` with a `RoleProtectedRoute`. Add a card in `Restaurant/Dashboard/index.js` with the same roles.
- Follow the page pattern described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#how-pages-are-built).

## Reviewing other people's code

You will learn as much from reviewing as from writing. When you review a teammate's pull request:

- Pull the branch and run it.
- Check the items on the checklist.
- Ask questions instead of giving orders: "What happens if qty is 0?"
- Approve when it works and is clear. It does not need to be perfect.

## Getting help

Ask in the team channel or ask your mentor. Include what you tried, the exact error message, and the command you ran.
