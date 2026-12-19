-include .env
export

.PHONY: install dev test

install:
	cd web && pnpm install

dev:
	cd web && pnpm dev

test:
	cd web && pnpm lint && pnpm build
