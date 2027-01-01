import { cookies } from "next/headers";

import { downstreamHeaders, upstreamHeaders, upstreamPath, upstreamSignal } from "@/lib/api-proxy";
import { API_URL } from "@/lib/api-server";
import { SESSION_COOKIE } from "@/lib/auth/cookie";

/*
 * The browser's way to the skills API. The session token is an HttpOnly cookie, so scripts can't
 * read it: this handler reads it, adds it as a bearer token and forwards the call. The API checks
 * the token with Auth Manager and answers from the caller's own skills.
 */

function json(error: string, status: number): Response {
  return Response.json({ error }, { status, headers: { "cache-control": "no-store" } });
}

async function forward(request: Request, context: RouteContext<"/backend/[...path]">): Promise<Response> {
  const { path } = await context.params;
  const target = upstreamPath(path);
  if (!target) return json("That page doesn't exist.", 404);

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return json("You've been signed out. Refresh the page to sign in again.", 401);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}${target}${new URL(request.url).search}`, {
      method: request.method,
      headers: upstreamHeaders(request.headers, token),
      body: hasBody ? request.body : undefined,
      // Streams an upload through without holding it in memory.
      duplex: "half",
      redirect: "manual",
      cache: "no-store",
      signal: upstreamSignal(target),
    } as RequestInit);
  } catch {
    return json("Can't reach the API. Check that it's running and try again.", 502);
  }

  return new Response(upstream.status === 204 ? null : upstream.body, {
    status: upstream.status,
    headers: downstreamHeaders(upstream.headers),
  });
}

export { forward as DELETE, forward as GET, forward as PATCH, forward as POST };
