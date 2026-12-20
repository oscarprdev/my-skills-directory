/*
 * What the browser may ask the skills API for through `/backend/*`. The session
 * token lives in an HttpOnly cookie, so the browser can't send it itself: the
 * route handler adds it and forwards the call. Only these paths go through.
 */

const ALLOWED_ROOTS = new Set(["skills", "categories", "imports"]);

/** Hop-by-hop and server details that must not travel in either direction. */
const REQUEST_HEADERS = ["content-type", "content-length", "accept"];
const RESPONSE_HEADERS = ["content-type", "content-disposition", "cache-control"];

/** `["api", "skills", "a b"]` becomes `/api/skills/a%20b`, or null when the path isn't one the API serves to users. */
export function upstreamPath(segments: string[]): string | null {
  const [api, root] = segments;
  if (api !== "api" || !root || !ALLOWED_ROOTS.has(root)) return null;
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) return null;
  return `/${segments.map(encodeURIComponent).join("/")}`;
}

/** The headers sent to the API: a few from the browser plus the bearer token. */
export function upstreamHeaders(incoming: Headers, token: string): Headers {
  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = incoming.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("authorization", `Bearer ${token}`);
  return headers;
}

/** The headers sent back to the browser. */
export function downstreamHeaders(upstream: Headers): Headers {
  const headers = new Headers();
  for (const name of RESPONSE_HEADERS) {
    const value = upstream.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("cache-control", "no-store");
  return headers;
}
