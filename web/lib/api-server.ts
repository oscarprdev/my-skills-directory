import "server-only";
import { cookies } from "next/headers";

import { ApiClient, type ApiTransport } from "@/lib/api";
import { normalizeApiUrl } from "@/lib/api-url";
import { SESSION_COOKIE } from "@/lib/auth/cookie";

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
    return fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
  }
}

export const serverApi = new ApiClient(new ServerTransport());
