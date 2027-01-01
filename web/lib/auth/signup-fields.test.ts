import { describe, expect, it } from "vitest";

import { readSignUp } from "./signup-fields";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.append(name, value);
  return data;
};

describe("readSignUp", () => {
  it("returns the trimmed details with a lower-case email", () => {
    expect(readSignUp(form({ name: " Ada ", email: "A@B.c", password: "secret-12" }))).toEqual({
      ok: true,
      details: { name: "Ada", email: "a@b.c", password: "secret-12" },
    });
  });

  it("gives name and email back with the error, never the password", () => {
    expect(readSignUp(form({ name: "Ada", email: "a@b.c", password: "short" }))).toEqual({
      ok: false,
      state: { error: "Use a password of at least 8 characters.", name: "Ada", email: "a@b.c" },
    });
    expect(readSignUp(form({ name: "Ada" }))).toEqual({
      ok: false,
      state: { error: "Fill in your name, email and password.", name: "Ada" },
    });
  });
});
