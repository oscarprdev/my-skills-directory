import { describe, expect, it, vi } from "vitest";

import { serverApi } from "./api-server";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "tok" }) }) }));

describe("serverApi", () => {
  it("sends the token and an abort signal, so a hung API can't hang the page", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json([]));

    await serverApi.listSkills();

    const init = fetch.mock.calls[0][1];
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer tok");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });
});
