# Query Cheat Sheet

| Variant | No match | Many matches | Async |
|---------|----------|--------------|-------|
| `getBy` | throws | throws | no |
| `queryBy` | `null` | throws | no |
| `findBy` | rejects | rejects | yes |
| `getAllBy` | throws | array | no |
| `queryAllBy` | `[]` | array | no |
| `findAllBy` | rejects | array | yes |

Use `queryBy*` only to assert that something is absent:

```tsx
expect(screen.queryByRole("alert")).not.toBeInTheDocument();
```
