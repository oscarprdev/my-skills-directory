import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE } from "@/lib/auth/cookie";
import { expireSession } from "@/lib/auth/gate";
import { createAuthManager } from "@/lib/auth/manager";

/** Where pages send a rejected token: a route handler can delete its cookie, a Server Component can't. */
export async function GET(request: Request): Promise<never> {
  const store = await cookies();
  const { deleteCookie, location } = await expireSession({
    token: store.get(SESSION_COOKIE)?.value,
    next: new URL(request.url).searchParams.get("next"),
    check: (token) => createAuthManager().getSession(token),
  });
  if (deleteCookie) store.delete(SESSION_COOKIE);
  redirect(location);
}
