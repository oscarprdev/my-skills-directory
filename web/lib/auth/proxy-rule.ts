import { PUBLIC_PATHS } from "./cookie";

/**
 * Where Proxy sends a request, or null to let it through. It only sees whether
 * the cookie exists, which says nothing about the token being valid, so it never
 * sends anyone away from a public page: that would loop on a stale cookie.
 */
export function loginRedirect({
  pathname,
  search,
  hasCookie,
}: {
  pathname: string;
  search: string;
  hasCookie: boolean;
}): string | null {
  if (hasCookie || PUBLIC_PATHS.has(pathname)) return null;
  return pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(`${pathname}${search}`)}`;
}
