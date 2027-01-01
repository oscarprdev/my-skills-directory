import { describe, expect, it } from "vitest";

import { loginRedirect } from "./proxy-rule";

describe("loginRedirect", () => {
  it.each(["/login", "/signup", "/session/expired"])("never bounces %s, with or without a cookie", (pathname) => {
    expect(loginRedirect({ pathname, search: "", hasCookie: true })).toBeNull();
    expect(loginRedirect({ pathname, search: "", hasCookie: false })).toBeNull();
  });

  it("lets a request with a cookie through to the page, which verifies it", () => {
    expect(loginRedirect({ pathname: "/skills/a", search: "", hasCookie: true })).toBeNull();
  });

  it.each(["/", "/users", "/local/a", "/nothing-here"])("lets guests open %s", (pathname) => {
    expect(loginRedirect({ pathname, search: "", hasCookie: false })).toBeNull();
  });

  it("sends requests for a private page without a cookie to the login page", () => {
    expect(loginRedirect({ pathname: "/skills/a", search: "?x=1", hasCookie: false })).toBe(
      "/login?next=%2Fskills%2Fa%3Fx%3D1",
    );
  });
});
