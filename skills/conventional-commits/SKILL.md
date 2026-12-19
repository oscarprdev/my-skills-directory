---
name: conventional-commits
description: Write commit messages that follow the Conventional Commits spec. Use when committing changes, writing a commit message, or squashing a branch.
---

# Conventional Commits

## Format

```
<type>(<optional scope>): <summary in imperative mood>

<optional body: why the change was made>

<optional footer: BREAKING CHANGE, issue refs, trailers>
```

## Types

| Type | Use for |
|------|---------|
| `feat` | A user-visible feature |
| `fix` | A bug fix |
| `docs` | Documentation only |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `test` | Adding or fixing tests |
| `chore` | Tooling, deps, build config |
| `perf` | Performance improvement |

## Rules

- Summary at most 72 characters, no trailing period.
- Use the imperative: "add", not "added" or "adds".
- The body explains why, not what. The diff already shows what.
- Mark breaking changes with `!` after the type and a `BREAKING CHANGE:` footer.

## Examples

```
feat(auth): add passkey sign-in
fix(api): return 404 when the skill folder is missing
refactor!: drop the legacy v1 routes

BREAKING CHANGE: /v1/* endpoints are removed, use /api/*.
```
