import { describe, expect, it } from "vitest";

import { expireSession, gateSession, viewerFrom } from "./gate";
import type { AppSession, SessionCheck } from "./manager";

const session: AppSession = {
  user: { id: "u1", email: "a@b.c", name: "Ada", emailVerified: true },
  session: { id: "s1", expiresAt: "2030-01-01T00:00:00Z" },
  app: null,
};

describe("gateSession", () => {
  it("lets a verified session through", () => {
    expect(gateSession({ status: "valid", session }, "/")).toEqual({ kind: "allow", session });
  });

  it("sends visitors without a cookie to the login page, remembering where they were", () => {
    expect(gateSession({ status: "anonymous" }, "/")).toEqual({ kind: "redirect", to: "/login" });
    expect(gateSession({ status: "anonymous" }, "/skills/a")).toEqual({
      kind: "redirect",
      to: "/login?next=%2Fskills%2Fa",
    });
  });

  it("sends a rejected token to the route that can delete the cookie", () => {
    expect(gateSession({ status: "invalid" }, "/")).toEqual({ kind: "redirect", to: "/session/expired" });
    expect(gateSession({ status: "invalid" }, "/skills/a")).toEqual({
      kind: "redirect",
      to: "/session/expired?next=%2Fskills%2Fa",
    });
  });

  it("asks to retry, without redirecting, when Auth Manager is unavailable", () => {
    expect(gateSession({ status: "unavailable" }, "/")).toEqual({ kind: "retry" });
  });
});

const check = (status: SessionCheck["status"]) => async (): Promise<SessionCheck> =>
  status === "valid" ? { status, session } : { status };

describe("expireSession", () => {
  it("deletes the cookie of a rejected token and goes to the login page", async () => {
    expect(await expireSession({ token: "t", next: null, check: check("invalid") })).toEqual({
      deleteCookie: true,
      location: "/login",
    });
    expect(await expireSession({ token: "t", next: "/skills/a", check: check("invalid") })).toEqual({
      deleteCookie: true,
      location: "/login?next=%2Fskills%2Fa",
    });
  });

  it.each(["valid", "unavailable"] as const)("keeps the cookie when the token is %s", async (status) => {
    expect(await expireSession({ token: "t", next: "/skills/a", check: check(status) })).toEqual({
      deleteCookie: false,
      location: "/skills/a",
    });
  });

  it("deletes nothing when no cookie came with the request", async () => {
    expect(await expireSession({ token: undefined, next: null, check: check("invalid") })).toEqual({
      deleteCookie: false,
      location: "/login",
    });
  });

  it("never follows a next address out of the app", async () => {
    expect(await expireSession({ token: "t", next: "//evil.test", check: check("valid") })).toEqual({
      deleteCookie: false,
      location: "/",
    });
  });
});

describe("viewerFrom", () => {
  it("treats a rejected token as a guest whose session ended", () => {
    expect(viewerFrom({ status: "invalid" })).toEqual({ kind: "guest", sessionEnded: true });
  });

  it("doesn't treat an unreachable Auth Manager as a guest", () => {
    expect(viewerFrom({ status: "unavailable" })).toEqual({ kind: "unavailable" });
  });
});
