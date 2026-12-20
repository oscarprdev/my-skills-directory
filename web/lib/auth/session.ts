import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "./cookie";
import { createAuthManager, type AppSession } from "./manager";

/*
 * Data access layer for the session. Pages check it inside their Suspense
 * boundaries and Server Actions check it first thing. Proxy only does an early
 * redirect. The cookie holds Auth Manager's bearer token, and Auth Manager is
 * asked who it belongs to once per request.
 */

export const getSession = cache(async (): Promise<AppSession | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return createAuthManager().getSession(token);
});

/** Sends signed-out visitors to the login page, remembering where they were. */
export async function requireSession(next = "/"): Promise<AppSession> {
  const session = await getSession();
  if (!session) redirect(next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`);
  return session;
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
