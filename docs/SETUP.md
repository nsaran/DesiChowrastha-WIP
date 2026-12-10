# Setup guide

Do this once on a new machine. It takes about 15 minutes, plus the time for the first install. On slow connections the client install can take up to 30 minutes.

## 1. Install the tools

| Tool | Version | Check with |
|---|---|---|
| Node.js (includes npm) | 20 or newer | `node --version` |
| Git | any recent version | `git --version` |
| A code editor | VS Code is recommended | |

### Windows

Install with winget from PowerShell:

```powershell
winget install --id OpenJS.NodeJS.LTS -e --source winget
winget install --id Git.Git -e --source winget
```

The `--source winget` flag matters. Without it, winget may also search the Microsoft Store and fail with a certificate error.

You can also use the installers from https://nodejs.org and https://git-scm.com.

**Close and reopen your terminal after installing.** Until you do, `node` and `npm` will not be found.

### macOS

```bash
brew install node git
```

### Linux

Use your package manager, or install Node with nvm (https://github.com/nvm-sh/nvm).

## 2. Get the code

```bash
git clone <playground-repo-url> desichowrastha-playground
cd desichowrastha-playground
```

Ask your mentor for the repo URL.

## 3. Install dependencies

From the repo root:

```bash
npm run setup
```

This installs the packages in three places: the root (the tool that runs both apps), `server/`, and `client/`. You will see many `npm warn deprecated` lines during the client install. They are normal and safe to ignore.

### Windows PowerShell: execution-policy error

If you see `npm.ps1 cannot be loaded because running scripts is disabled`, use `npm.cmd` instead of `npm` for every command:

```powershell
npm.cmd run setup
```

To fix this permanently for your user account, run the following once, then reopen the terminal:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## 4. Check that it works

Run the server tests:

```bash
npm test
```

You should see `pass 11` and `fail 0`.

Then start the app and log in. See [RUNNING.md](RUNNING.md).

## 5. Editor setup (optional)

In VS Code, these extensions help:

- **ESLint:** shows the same warnings the build reports.
- **Prettier:** formats code. The codebase uses 4-space indents and single quotes.

## What setup does not need

- No Firebase account, API keys, or `.env` file.
- No database install. Data lives in `server/data/db.json`, which is created on first run.
- No access to the real app or its servers.

## Setup problems

| Problem | Fix |
|---|---|
| `node` or `npm` is not recognized | Reopen the terminal. If that fails, check that `C:\Program Files\nodejs` is on your PATH. |
| `npm.ps1 cannot be loaded` | Use `npm.cmd`, or change the execution policy as shown above. |
| winget fails with `0x8a15005e` (certificate error) | Add `--source winget` to the command. |
| The client install looks stuck | It can be slow. Leave it running. If it fails, delete `client/node_modules` and run `npm install --prefix client` again. |
| `EACCES` or permission errors (macOS/Linux) | Do not use `sudo npm`. Install Node with nvm instead. |
