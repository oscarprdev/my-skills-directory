/*
 * What to do with a request once the token behind its cookie has been checked.
 * Pure functions, so the redirect rules can be tested without Next.js.
 */
import type { AppSession, SessionCheck } from "./manager";
import { safeNext } from "./safe-next";

/** `anonymous` means the request carried no session cookie. */
export type SessionState = SessionCheck | { status: "anonymous" };

export type Gate = { kind: "allow"; session: AppSession } | { kind: "redirect"; to: string } | { kind: "retry" };

/** The route that deletes a rejected cookie: Server Components can't. */
export const EXPIRED_SESSION_PATH = "/session/expired";

/**
 * Who is looking at a public page. `sessionEnded` means there was a cookie and Auth Manager
 * rejected it. `unavailable` is not a guest: nobody knows who this is.
 */
export type Viewer =
  | { kind: "user"; session: AppSession }
  | { kind: "guest"; sessionEnded: boolean }
  | { kind: "unavailable" };

export function viewerFrom(state: SessionState): Viewer {
  switch (state.status) {
    case "valid":
      return { kind: "user", session: state.session };
    case "anonymous":
      return { kind: "guest", sessionEnded: false };
    case "invalid":
      return { kind: "guest", sessionEnded: true };
    case "unavailable":
      return { kind: "unavailable" };
  }
}

const withNext = (path: string, next: string) => (next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`);

export function gateSession(state: SessionState, next: string): Gate {
  switch (state.status) {
    case "valid":
      return { kind: "allow", session: state.session };
    case "anonymous":
      return { kind: "redirect", to: withNext("/login", next) };
    case "invalid":
      return { kind: "redirect", to: withNext(EXPIRED_SESSION_PATH, next) };
    case "unavailable":
      return { kind: "retry" };
  }
}

/**
 * Any site can link to the expired-session route, so the token is checked again
 * and the cookie is only deleted when Auth Manager rejects it.
 */
export async function expireSession({
  token,
  next,
  check,
}: {
  token: string | undefined;
  next: string | null;
  check: (token: string) => Promise<SessionCheck>;
}): Promise<{ deleteCookie: boolean; location: string }> {
  const back = safeNext(next);
  if (!token) return { deleteCookie: false, location: withNext("/login", back) };
  const { status } = await check(token);
  if (status === "invalid") return { deleteCookie: true, location: withNext("/login", back) };
  return { deleteCookie: false, location: back };
}
