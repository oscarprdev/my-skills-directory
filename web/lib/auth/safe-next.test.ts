import { describe, expect, it } from "vitest";

import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it.each(["/", "/?q=a", "/skills/a", "/skills/a?tab=files"])("keeps %s", (path) => {
    expect(safeNext(path)).toBe(path);
  });

  it.each([null, "", "//evil.test", "https://evil.test", "/\\evil.test", "/session/expired", "/skills/a/b"])(
    "replaces %s with the overview",
    (path) => {
      expect(safeNext(path)).toBe("/");
    },
  );
});
