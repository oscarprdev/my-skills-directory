---
name: go-error-handling
description: Apply idiomatic Go error handling with wrapping, sentinel errors and typed errors. Use when writing or reviewing Go code that returns, wraps, or inspects errors.
---

# Go Error Handling

## Rules

- Return errors, do not panic, unless the program cannot continue at all.
- Wrap with context using `fmt.Errorf("load skill %q: %w", name, err)`.
- Inspect with `errors.Is` and `errors.As`, never by comparing strings.
- Handle an error once: either log it or return it, not both.
- Keep error messages lowercase and without trailing punctuation.

## Choosing an error kind

| Need | Use |
|------|-----|
| Caller checks for a specific condition | Sentinel: `var ErrNotFound = errors.New("not found")` |
| Caller needs extra fields | Typed error implementing `error` |
| Caller only reports it | Wrapped error with `%w` |

For longer examples, read [references/patterns.md](references/patterns.md).
