# My Skills Directory

A directory for Claude agent skills: browse them in a grid grouped by category, filter and search them, import your own from your computer or GitHub, publish them for others, and install a skill into a project with one command. No account is needed to look around.

This repo is the Next.js UI. The Go API that stores and serves the skills lives in [my-skills-directory-backend](https://github.com/oscarprdev/my-skills-directory-backend). Signing in goes through [Auth Manager](https://github.com/oscarprdev/auth-manager), the Better Auth server shared by all my apps, so one account works everywhere.

## Quick start

Requirements: Node 24 and pnpm, plus the API running (see the backend repo, `make dev` there starts it on `http://localhost:8787`).

```bash
cp .env.example .env
make install
make dev                    # UI on http://localhost:3000
```

## Features

**Without an account.** A guest sees everything other users published and the user directory, and can import skill folders from their computer. Those local skills are stored in the browser (IndexedDB), are never uploaded on their own, and are visible to anyone who uses the same browser profile. Clearing site data removes them, and some browsers remove them after a period without visits.

**Overview.** Skills appear as tiles grouped under their category. The **Source** filter shows all of them, the ones on this device, the ones in your account, or the ones from other users. Search matches name, description, category and author. Filter by category (any of), sort by name, last update or file count, and switch between grouped and flat layouts. Press `/` to focus search. A category group with skills from your account has a button with the commands that install all of yours at once.

**Skill detail.** Browse every file of a skill and read SKILL.md rendered. On your own skills, edit the name and category, publish or delete from the three-dots menu, copy install commands or download the tarball. Images in Markdown are never loaded, and only `http`, `https` and `mailto` links are clickable.

**Publishing.** Publishing takes a snapshot of one of your skills that anyone can read and install. The API checks it first: a blocked skill shows why, and risky commands are flagged for you and for everyone who views it. Later edits stay private until you publish the changes. Only you can remove what you published: unpublish it, or delete the skill. It disappears from this app at once, but copies people already installed stay with them. **Your published skills** in the header lists your public copies, including one whose private skill no longer exists.

**Users.** The Users page lists everyone who has published something, with a search by name. A skill from another user carries a chip with their name that opens their skills. Names are not unique.

**Import.** The Import button on the overview is a menu. *From my computer* takes one or more skill folders, or a folder that holds several: every folder with a SKILL.md at its top becomes its own skill, uploaded in parallel with the same category. Dropping never triggers the browser's "upload files?" confirmation, browsing for a folder does (that prompt is the browser's and cannot be disabled). Signed in, they go to your account; as a guest, they stay in this browser. A local skill can be added to your account later from its page. Limits per skill: 200 files, 2 MB per file, 20 MB.

**Import from GitHub** (needs an account). Paste the link to a skill's `SKILL.md` or its folder, for example `https://github.com/oscarprdev/my-prompts/blob/main/src/skills/review/SKILL.md`. The whole folder (references, scripts, assets) is downloaded into your directory. Name defaults to the skill's own name, and you can set the category on the way in.

**Install.** A published skill has a public command that never expires. Copy it from its page, for example:

```bash
# into ./.claude/skills/<name>
curl -fsSL 'http://localhost:8787/api/users/<user id>/skills/<name>/install.sh' | sh

# into ~/.claude/skills/<name>, for every project
curl -fsSL 'http://localhost:8787/api/users/<user id>/skills/<name>/install.sh' | sh -s -- --global
```

The commands for your private skills are signed links that work for 1 hour. The app asks for new ones while a page is open, so copy them from there instead of saving them.

## Configuration

| Variable              | Default                                | Purpose                                                                                                  |
| --------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `API_URL`             | `http://localhost:8787`                | API URL, read by the server only. A bare host gets `https://` added. `NEXT_PUBLIC_API_URL` still works as a fallback |
| `AUTH_URL`            | `https://tiny-auth-manager.vercel.app` | Auth Manager, where accounts live                                                                        |
| `AUTH_APP_ID`         | `my-skills-directory`                  | This app's slug in Auth Manager, sent as `x-app-id`                                                      |
| `APP_URL`             | Vercel's production URL, else `http://localhost:3000` | This app's public URL, where verification links come back to. Must be a registered origin of the app |

Locally they are read from `.env` through the Makefile. On Vercel set them in the project environment.

## Sign-in

The overview, local skills, users and published skills are public. Private skill pages and everything that writes to an account need a session. The login page posts the email and password to Auth Manager from a Server Action, keeps the bearer token it returns in a 30-day HttpOnly cookie on this domain, and asks Auth Manager whether the token is still valid. New accounts verify their email before they can sign in, forgotten passwords go through Auth Manager's hosted page, and signing out ends the session there too. `proxy.ts` only redirects visits without a cookie away from private pages; the pages check the session again inside their `Suspense` boundaries.

## Architecture

Next.js 16 with Cache Components, styled with shadcn `base-maia` on Base UI, Hugeicons and Tailwind v4, dark and light by system setting. Pages fetch from the API on the server inside `Suspense`, and nothing from the API is cached, so a removed skill is not served again. Interactive parts (overview, imports, file viewer, publishing) are client components that call this app's own `/backend/*` route. For private paths that route adds the session token from the HttpOnly cookie; the public `published` and `users` paths are read-only and never get it. The browser never talks to the API directly, so the API doesn't need CORS for this app.

## Development

```bash
make test   # format check, oxlint, types, unit tests and build, the same as CI
make e2e    # Playwright against a production build, a fake Auth Manager and a fake API
```

- **Before each commit:** lefthook (installed by `make install`) checks the formatting of staged files, runs oxlint and the unit tests, and commitlint requires a [Conventional Commit](https://www.conventionalcommits.org) message.
- **On GitHub:** [CI](.github/workflows/ci.yml) runs the checks and the end-to-end tests on every push to `main` and every pull request.
- **Unit tests** (Vitest) sit next to the code as `*.test.ts`, for the logic in `web/lib/` and the Markdown renderer.
- **End-to-end tests** (Playwright, `web/e2e/`) cover signing in, guest imports, publishing, users and removal, each with a happy and an error path, against `web/e2e/fake-auth.ts` and `web/e2e/fake-api.ts`.

## Deployment

See [DEPLOY.md](DEPLOY.md) for Vercel.
