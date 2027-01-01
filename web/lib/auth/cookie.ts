/*
 * The session cookie holds the bearer token Auth Manager issued. Shared by
 * Proxy (which only checks that it exists) and the session helpers.
 */

export const SESSION_COOKIE = "msd_session";
/** Auth Manager's sessions last 30 days; the cookie goes with them. */
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

/** Paths anyone can open. */
export const PUBLIC_PATHS = new Set(["/login", "/signup", "/session/expired"]);
