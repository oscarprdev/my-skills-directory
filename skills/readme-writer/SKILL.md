---
name: readme-writer
description: Write or update a project README that gets a new contributor running in minutes. Use when creating a README, documenting setup, or when the user asks to improve project docs.
---

# README Writer

## Workflow

1. Read the project manifest (`package.json`, `go.mod`, `pyproject.toml`) to learn the stack and scripts.
2. Start from [assets/README.template.md](assets/README.template.md).
3. Fill in only what you verified. Leave out sections that do not apply.
4. Run `scripts/check-readme.sh README.md` and fix what it reports.

## Rules

- First paragraph: what the project does and who it is for, in two sentences.
- Every command in the README must be copy-pasteable and actually work.
- Put setup before architecture. People need to run it before they need to understand it.
