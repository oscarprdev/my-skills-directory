import { PRIVATE_PREFIX } from "./cookie";

/**
 * Where Proxy sends a request, or null to let it through. Only private paths need the cookie, so a
 * mistyped address still shows not-found. It only sees whether the cookie exists, which says nothing
 * about the token being valid: the private page's own check is the real one.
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
  if (hasCookie || !pathname.startsWith(PRIVATE_PREFIX)) return null;
  return `/login?next=${encodeURIComponent(`${pathname}${search}`)}`;
}
