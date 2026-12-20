import { describe, expect, it } from "vitest";

import { normalizeApiUrl } from "./api-url";

describe("normalizeApiUrl", () => {
  it("adds https to a bare host", () => {
    expect(normalizeApiUrl("my-api.up.railway.app")).toBe("https://my-api.up.railway.app");
  });

  it("keeps the scheme it is given", () => {
    expect(normalizeApiUrl("http://localhost:8787")).toBe("http://localhost:8787");
  });

  it("drops trailing slashes and spaces", () => {
    expect(normalizeApiUrl(" https://my-api.up.railway.app// ")).toBe("https://my-api.up.railway.app");
  });
});
