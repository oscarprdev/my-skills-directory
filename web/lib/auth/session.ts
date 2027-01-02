import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "./cookie";
import { gateSession, viewerFrom, type SessionState, type Viewer } from "./gate";
import { createAuthManager, type AppSession } from "./manager";

/*
 * Data access layer for the session. Pages check it inside their Suspense
 * boundaries and Server Actions check it first thing. Proxy only does an early
 * redirect. The cookie holds Auth Manager's bearer token, and Auth Manager is
 * asked who it belongs to once per request.
 */

export const getSession = cache(async (): Promise<SessionState> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return { status: "anonymous" };
  return createAuthManager().getSession(token);
});

/** For public pages: says who is looking and never redirects. */
export async function getViewer(): Promise<Viewer> {
  return viewerFrom(await getSession());
}

/**
 * For private pages. Sends signed-out visitors to the login page, remembering where they were.
 * Returns null when Auth Manager can't say who this is: the page must then show
 * `<SessionUnavailable />` and no data.
 */
export async function requireSession(next = "/"): Promise<AppSession | null> {
  const gate = gateSession(await getSession(), next);
  if (gate.kind === "redirect") redirect(gate.to);
  return gate.kind === "allow" ? gate.session : null;
}

export async function startSession(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/** Ends the session in Auth Manager too, so the token can't be reused. */
export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await createAuthManager().signOut(token);
  store.delete(SESSION_COOKIE);
}
