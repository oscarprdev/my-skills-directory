/*
 * What the browser may ask the skills API for through `/backend/*`. The session
 * token lives in an HttpOnly cookie, so the browser can't send it itself: the
 * route handler adds it and forwards the call. Only these paths go through.
 * Public paths are read only and never get the token.
 */

import { API_TIMEOUT_MS } from "./timeouts";

const PRIVATE_ROOTS = new Set(["skills", "categories", "imports"]);
const PUBLIC_ROOTS = new Set(["published", "users"]);

/** Hop-by-hop and server details that must not travel in either direction. */
const REQUEST_HEADERS = ["content-type", "content-length", "accept"];
const RESPONSE_HEADERS = ["content-type", "content-disposition"];
/** Set on every answer: skill files are written by anyone and must never run or be cached here. */
const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; sandbox",
  "cache-control": "no-store",
};

/** `["api", "skills", "a b"]` becomes `/api/skills/a%20b`, or null when the path isn't one the API serves to users. */
export function upstreamPath(segments: string[]): string | null {
  const [api, root] = segments;
  if (api !== "api" || !root || !(PRIVATE_ROOTS.has(root) || PUBLIC_ROOTS.has(root))) return null;
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) return null;
  return `/${segments.map(encodeURIComponent).join("/")}`;
}

/** Whether a path from `upstreamPath` is one anyone may read. */
export function isPublicPath(target: string): boolean {
  return PUBLIC_ROOTS.has(target.split("/")[2] ?? "");
}

/** How long the API has to answer `target`. Imports and uploads get no limit. */
export function upstreamSignal(target: string): AbortSignal | undefined {
  return target.startsWith("/api/imports/") ? undefined : AbortSignal.timeout(API_TIMEOUT_MS);
}

/** The headers sent to the API: a few from the browser plus the bearer token, if there is one to send. */
export function upstreamHeaders(incoming: Headers, token?: string): Headers {
  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = incoming.get(name);
    if (value) headers.set(name, value);
  }
  if (token) headers.set("authorization", `Bearer ${token}`);
  return headers;
}

/** The headers sent back to the browser. */
export function downstreamHeaders(upstream: Headers): Headers {
  const headers = new Headers();
  for (const name of RESPONSE_HEADERS) {
    const value = upstream.get(name);
    if (value) headers.set(name, value);
  }
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  return headers;
}
