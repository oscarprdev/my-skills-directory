import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/lib/auth/cookie";
import { loginRedirect } from "@/lib/auth/proxy-rule";

/**
 * Early redirect to the login page for visitors without a cookie who open a
 * private page. Only the cookie's presence is checked here: pages and Server
 * Actions ask Auth Manager whether the token behind it is still valid.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const to = loginRedirect({ pathname, search, hasCookie });
  return to ? NextResponse.redirect(new URL(to, request.url)) : NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|backend/|favicon.ico$).*)"],
};
