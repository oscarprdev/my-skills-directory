# My Skills Directory

Web UI to browse, categorize, import and install Claude agent skills. Next.js app in `web/` that talks to the Go API in the `my-skills-directory-backend` repo. Skills are plain folders with a `SKILL.md`, served by the API. Users sign in through Auth Manager (https://tiny-auth-manager.vercel.app, repo `auth-manager`) via `web/lib/auth/manager.ts`: a Server Action posts the credentials, the bearer token comes back in an HttpOnly cookie, and `getSession()` forwards it on every request.

## Rules

- Never start the dev server or test features yourself. Verify with `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` in `web/` (or `make test`). The user tests features manually, and the end-to-end tests (`pnpm test:e2e`) run on GitHub Actions.
- Lint is oxlint (`web/.oxlintrc.json`) and formatting is oxfmt (`web/.oxfmtrc.json`). Turn a rule off only with a reason next to it.
- Unit tests are Vitest, next to the code as `*.test.ts`. Add or update them when you change logic in `web/lib`. Keep Server Actions thin and the logic in `web/lib` as pure functions or classes with injected dependencies.
- End-to-end tests are Playwright in `web/e2e/`, one happy path and one error path per main feature, small scenarios only, against `web/e2e/fake-auth.ts` and `web/e2e/fake-api.ts`.
- Git hooks (lefthook, from the repo root) block commits unless formatting, lint and unit tests pass. Never skip them with `--no-verify`.
- Public pages are `/`, `/local/*`, `/users/*`, `/login` and `/signup`: they use `getViewer()` and must work for guests. Private pages (`/skills/*`) call `requireSession()` inside their `Suspense` boundary, and Server Actions that write check the session first. `web/proxy.ts` only redirects visits without a cookie away from private pages. Auth Manager is the only source of accounts: never add local passwords or users.
- Commit in small work units with Conventional Commit messages.
- Swappable implementations (fetchers, tools) use the Strategy pattern: a shared interface, one type per implementation, injected through constructors.

## Skills to read before implementing anything

| Work | Skills |
|------|--------|
| Any task | `implement-task`, `work-unit-commits` |
| UI in `web/` | `tiny-bucket-ui` (patterns and wording only; the look is Raycast-inspired, defined by the tokens and utilities in `web/app/globals.css`: dark and light, one red accent, squarish 4-8px corners, hairline borders, a subtle sheen, Inter and Geist Mono), then `frontend-craft` → `interface-design` and `baseline-ui` |
| Next.js code | `web/AGENTS.md` and the bundled docs in `web/node_modules/next/dist/docs/` (Next 16, Cache Components on) |

## Structure

```
web/                         Next.js UI
  app/                       routes (overview grid, private skill detail, local skill detail, users and published skills, login, signup)
  components/                UI components; `components/ui/` is shadcn `base-maia` (add with the shadcn CLI), `components/skills/` holds the skill-specific ones and `components/users/` the ones about people
  lib/api.ts                 typed API client and its types; `api-server.ts` is the server transport (reads API_URL, adds the session token), `app/backend/[...path]` forwards the browser's calls with the token
  lib/auth/                  Auth Manager client, session cookie and checks
  lib/local-skills/          skills kept in the browser (IndexedDB); only files the person picked go there
  e2e/                       Playwright tests, the fake Auth Manager and the fake skills API
.github/workflows/ci.yml     format, lint, types, unit tests, build and e2e
lefthook.yml                 pre-commit and commit-msg hooks (installed by `make install`)
```

## Run

Start the API from the backend repo (`make dev` there, on :8787), then here `cp .env.example .env`, `make install` and `make dev` (UI on :3000). Sign in with an Auth Manager account; `http://localhost:3000` is a registered origin of the app there.
