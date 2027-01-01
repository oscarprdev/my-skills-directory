import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";

import { ApiClient, type ApiTransport } from "@/lib/api";
import { normalizeApiUrl } from "@/lib/api-url";
import { SESSION_COOKIE } from "@/lib/auth/cookie";
import { API_TIMEOUT_MS } from "@/lib/timeouts";

/**
 * Where the skills API lives. Server only, so it can stay private. NEXT_PUBLIC_API_URL
 * still works as a fallback for deployments that set it before this one existed.
 */
export const API_URL = normalizeApiUrl(
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787",
);

/** Calls from server components: the session token comes from the request's cookie. */
class ServerTransport implements ApiTransport {
  async fetch(path: string, init: RequestInit): Promise<Response> {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    // Server components only read JSON, so every call gets a time limit.
    const signal = AbortSignal.timeout(API_TIMEOUT_MS);
    return fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store", signal });
  }
}

export const serverApi = new ApiClient(new ServerTransport());

/** Once per request: a fetch with an abort signal isn't memoized by Next. */
export const listSkills = cache(serverApi.listSkills);
