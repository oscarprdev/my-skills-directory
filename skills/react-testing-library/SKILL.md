---
name: react-testing-library
description: Test React components the way users use them with Testing Library. Use when writing or fixing component tests, choosing queries, or testing async UI.
---

# React Testing Library

## Principles

- Test behavior through the DOM, not component internals or state.
- Query the way a user finds things: by role and accessible name first.
- Interact with `userEvent`, not `fireEvent`.
- Await anything async with `findBy*` or `waitFor`.

## Query priority

1. `getByRole('button', { name: /save/i })`
2. `getByLabelText`
3. `getByPlaceholderText`
4. `getByText`
5. `getByTestId` as a last resort

See [references/queries.md](references/queries.md) for the full cheat sheet.

## Template

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("saves the skill", async () => {
  const user = userEvent.setup();
  render(<SkillForm onSave={vi.fn()} />);

  await user.type(screen.getByLabelText(/name/i), "my-skill");
  await user.click(screen.getByRole("button", { name: /save/i }));

  expect(await screen.findByText(/saved/i)).toBeInTheDocument();
});
```
