# My Skills Directory

A directory for Claude agent skills: browse them in a grid grouped by category, filter and search them, import skills from your computer or GitHub, and install any skill into a project with one command.

This repo is the Next.js UI. The Go API that stores and serves the skills lives in [my-skills-directory-backend](https://github.com/oscarprdev/my-skills-directory-backend). Signing in goes through [Auth Manager](https://github.com/oscarprdev/auth-manager), the Better Auth server shared by all my apps, so one account works everywhere.

## Quick start

Requirements: Node 24 and pnpm, plus the API running (see the backend repo, `make dev` there starts it on `http://localhost:8787`).

```bash
cp .env.example .env
make install
make dev                    # UI on http://localhost:3000
```

## Features

**Overview.** Skills appear as tiles grouped under their category. Search matches name, description and category. Filter by category (any of), sort by name, last update or file count, and switch between grouped and flat layouts. Press `/` to focus search. Every category group has an **Install all** button with the commands that install all of its skills at once.

**Skill detail.** Browse every file of a skill, read SKILL.md rendered, edit its name and category or delete it from the three-dots menu, copy install commands or download the tarball.

**Import.** The Import button on the overview is a menu: *From my computer* or *From GitHub*. From your computer, drop one or more skill folders on the dialog, or a folder that holds several: every folder with a SKILL.md at its top becomes its own skill, uploaded in parallel with the same category. Dropping never triggers the browser's "upload files?" confirmation, browsing for a folder does (that prompt is the browser's and cannot be disabled). Limits per skill: 200 files, 2 MB per file, 20 MB.

**Import from GitHub.** Paste the link to a skill's `SKILL.md` or its folder, for example `https://github.com/oscarprdev/my-prompts/blob/main/src/skills/review/SKILL.md`. The whole folder (references, scripts, assets) is downloaded into your directory. Name defaults to the skill's own name, and you can set the category on the way in.

**Install.** Every skill has a command you can run in any project (and every category has one that installs all its skills, see *Install all*):

```bash
# into ./.claude/skills/<name>
curl -fsSL http://localhost:8787/api/skills/<name>/install.sh | sh

# into ~/.claude/skills/<name>, for every project
curl -fsSL http://localhost:8787/api/skills/<name>/install.sh | sh -s -- --global
```

## Configuration

| Variable              | Default                                | Purpose                                                                                                  |
| --------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `API_URL`             | `http://localhost:8787`                | API URL, read by the server only. A bare host gets `https://` added. `NEXT_PUBLIC_API_URL` still works as a fallback |
| `AUTH_URL`            | `https://tiny-auth-manager.vercel.app` | Auth Manager, where accounts live                                                                        |
| `AUTH_APP_ID`         | `my-skills-directory`                  | This app's slug in Auth Manager, sent as `x-app-id`                                                      |
| `APP_URL`             | Vercel's production URL, else `http://localhost:3000` | This app's public URL, where verification links come back to. Must be a registered origin of the app |

Set `DEMO_EMAIL` and `DEMO_PASSWORD` too (the account from `pnpm db:seed-demo` in Auth Manager) to show a “Try demo” toast on the sign-in and sign-up pages.

Locally they are read from `.env` through the Makefile. On Vercel set them in the project environment.

## Sign-in

Every page needs a signed-in user. The login page posts the email and password to Auth Manager from a Server Action, keeps the bearer token it returns in a 30-day HttpOnly cookie on this domain, and every request asks Auth Manager whether the token is still valid. New accounts verify their email before they can sign in, forgotten passwords go through Auth Manager's hosted page, and signing out ends the session there too. `proxy.ts` redirects visitors without the cookie early; the pages check the session again inside their `Suspense` boundaries.

The API itself has no sign-in yet: the UI calls it from the browser as before.

## Architecture

Next.js 16 with Cache Components, styled with shadcn `base-maia` on Base UI, Hugeicons and Tailwind v4. It follows the tiny-bucket look: warm neutrals, fills and spacing instead of borders, light and dark by system setting. Pages fetch from the API on the server inside `Suspense`, interactive parts (category editor, imports, file viewer) are client components that call this app's own `/backend/*` route. The session token lives in an HttpOnly cookie, so that route (and the server components) add it as a bearer token, and the API answers from the signed-in user's own skills. The browser never talks to the API directly, so the API doesn't need CORS for this app.

## Development

```bash
make test   # format check, oxlint, types, unit tests and build, the same as CI
make e2e    # Playwright against a production build and a fake Auth Manager
```

- **Before each commit:** lefthook (installed by `make install`) checks the formatting of staged files, runs oxlint and the unit tests, and commitlint requires a [Conventional Commit](https://www.conventionalcommits.org) message.
- **On GitHub:** [CI](.github/workflows/ci.yml) runs the checks and the end-to-end tests on every push to `main` and every pull request.
- **Unit tests** (Vitest) sit next to the code as `*.test.ts`, starting with the Auth Manager client in `web/lib/auth/`.
- **End-to-end tests** (Playwright, `web/e2e/`) cover signing in: one happy path and one wrong password, against `web/e2e/fake-auth.ts`.

## Deployment

See [DEPLOY.md](DEPLOY.md) for Vercel.
