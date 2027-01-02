import { describe, expect, it } from "vitest";

import { externalLink } from "./safe-link";

describe("externalLink", () => {
  it.each(["javascript:alert(1)", "JaVaScRiPt:alert(1)", "  javascript:alert(1)", "//evil.test/x", "../x", "#top"])(
    "refuses %s",
    (href) => {
      expect(externalLink(href)).toBeNull();
    },
  );

  it("lets absolute web and mail addresses through", () => {
    expect(externalLink("https://example.com/a")).toBe("https://example.com/a");
    expect(externalLink("mailto:a@example.com")).toBe("mailto:a@example.com");
  });
});
