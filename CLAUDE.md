# My Skills Directory

Web UI to browse, categorize, import and install Claude agent skills. Next.js app in `web/` that talks to the Go API in the `my-skills-directory-backend` repo. Skills are plain folders with a `SKILL.md`, served by the API.

## Rules

- Do not write or run behavior tests while implementing. Implement the code, make sure it compiles, and tell the user when it is ready for them to test.
- Commit in small work units with Conventional Commit messages.
- Swappable implementations (fetchers, tools) use the Strategy pattern: a shared interface, one type per implementation, injected through constructors.

## Skills to read before implementing anything

| Work | Skills |
|------|--------|
| Any task | `implement-task`, `work-unit-commits` |
| UI in `web/` | `frontend-craft` → `interface-design` and `baseline-ui` |
| Next.js code | `web/AGENTS.md` and the bundled docs in `web/node_modules/next/dist/docs/` (Next 16, Cache Components on) |

## Structure

```
web/                         Next.js UI
  app/                       routes (overview grid, skill detail)
  components/                UI components; `components/skills/` holds the skill-specific ones
  lib/api.ts                 typed client for the API, reads NEXT_PUBLIC_API_URL
```

## Run

Start the API from the backend repo (`make dev` there, on :8787), then here `cp .env.example .env`, `make install` and `make dev` (UI on :3000).
