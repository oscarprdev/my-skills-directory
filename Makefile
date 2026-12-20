-include .env
export

.PHONY: install dev test e2e

# Root install sets up the git hooks (lefthook); web/ holds the app.
install:
	pnpm install
	cd web && pnpm install

dev:
	cd web && pnpm dev

# The same checks the pre-commit hook and CI run.
test:
	cd web && pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build

# Playwright against a production build and a fake Auth Manager (needs `pnpm exec playwright install chromium` once).
e2e:
	cd web && pnpm test:e2e
