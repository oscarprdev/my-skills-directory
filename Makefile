-include .env
export

.PHONY: dev api web test test-api test-web install

install:
	cd backend && go mod download
	cd web && pnpm install

api:
	cd backend && go run ./cmd/server

web:
	cd web && pnpm dev

dev:
	$(MAKE) -j2 api web

test: test-api test-web

test-api:
	cd backend && go vet ./... && go test ./...

test-web:
	cd web && pnpm lint && pnpm build
