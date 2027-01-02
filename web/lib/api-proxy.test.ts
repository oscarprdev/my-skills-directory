import { describe, expect, it, vi } from "vitest";

import { downstreamHeaders, isPublicPath, upstreamHeaders, upstreamPath, upstreamSignal } from "./api-proxy";
import { API_TIMEOUT_MS } from "./timeouts";

describe("upstreamPath", () => {
  it("lets the skills, categories and imports endpoints through", () => {
    expect(upstreamPath(["api", "skills"])).toBe("/api/skills");
    expect(upstreamPath(["api", "categories"])).toBe("/api/categories");
    expect(upstreamPath(["api", "imports", "upload"])).toBe("/api/imports/upload");
  });

  it("encodes each segment", () => {
    expect(upstreamPath(["api", "skills", "a b", "files", "ref", "x.md"])).toBe("/api/skills/a%20b/files/ref/x.md");
  });

  it("refuses other roots", () => {
    expect(upstreamPath(["api", "health"])).toBeNull();
    expect(upstreamPath(["u", "abc", "api", "skills"])).toBeNull();
    expect(upstreamPath([])).toBeNull();
  });

  it("refuses dot segments", () => {
    expect(upstreamPath(["api", "skills", "..", "health"])).toBeNull();
  });
});

describe("upstreamHeaders", () => {
  it("adds the bearer token and keeps only what the API needs", () => {
    const headers = upstreamHeaders(
      new Headers({ "content-type": "application/json", cookie: "msd_session=secret", authorization: "Bearer other" }),
      "token-1",
    );
    expect(headers.get("authorization")).toBe("Bearer token-1");
    expect(headers.get("content-type")).toBe("application/json");
    expect(headers.get("cookie")).toBeNull();
  });
});

describe("downstreamHeaders", () => {
  it("passes the content headers and turns caching off", () => {
    const headers = downstreamHeaders(
      new Headers({ "content-type": "application/gzip", "content-disposition": "attachment", "set-cookie": "a=b" }),
    );
    expect(headers.get("content-type")).toBe("application/gzip");
    expect(headers.get("content-disposition")).toBe("attachment");
    expect(headers.get("cache-control")).toBe("no-store");
    expect(headers.get("set-cookie")).toBeNull();
  });
});

describe("upstreamSignal", () => {
  it("bounds ordinary calls", () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    expect(upstreamSignal("/api/skills/a")).toBeInstanceOf(AbortSignal);
    expect(timeout).toHaveBeenCalledWith(API_TIMEOUT_MS);
  });

  it.each(["/api/imports/upload", "/api/imports/github"])("lets %s take as long as it needs", (path) => {
    expect(upstreamSignal(path)).toBeUndefined();
  });
});

describe("isPublicPath", () => {
  it("opens published skills and users, and nothing private", () => {
    expect(isPublicPath("/api/published")).toBe(true);
    expect(isPublicPath("/api/users/u1/skills/a")).toBe(true);
    expect(isPublicPath("/api/skills/users")).toBe(false);
  });
});

describe("security headers", () => {
  it("are set when the API sends none", () => {
    const headers = downstreamHeaders(new Headers());
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("content-security-policy")).toBe("default-src 'none'; sandbox");
  });
});
