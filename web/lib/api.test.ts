import { describe, expect, it } from "vitest";

import { ApiClient, ApiError, type ApiTransport } from "./api";

/** Answers every call with `respond` and remembers what was asked. */
class FakeTransport implements ApiTransport {
  calls: { path: string; init: RequestInit }[] = [];

  constructor(private readonly respond: () => Response | Promise<Response>) {}

  async fetch(path: string, init: RequestInit): Promise<Response> {
    this.calls.push({ path, init });
    return this.respond();
  }
}

const json = (body: unknown, status = 200) => Response.json(body, { status });

describe("ApiClient", () => {
  it("encodes the skill name and the file path", async () => {
    const transport = new FakeTransport(() => new Response("text", { headers: { "content-type": "text/plain" } }));
    await new ApiClient(transport).getSkillFile("my skill", "references/a b.md");
    expect(transport.calls[0].path).toBe("/api/skills/my%20skill/files/references/a%20b.md");
  });

  it("sends JSON bodies as JSON", async () => {
    const transport = new FakeTransport(() => json({ name: "a" }));
    await new ApiClient(transport).updateMeta("a", { category: "go" });
    const { init } = transport.calls[0];
    expect(init.method).toBe("PATCH");
    expect(new Headers(init.headers).get("content-type")).toBe("application/json");
    expect(init.body).toBe('{"category":"go"}');
  });

  it("deletes a skill by name with a DELETE call", async () => {
    const transport = new FakeTransport(() => new Response(null, { status: 204 }));
    await new ApiClient(transport).deleteSkill("my skill");
    expect(transport.calls[0].path).toBe("/api/skills/my%20skill");
    expect(transport.calls[0].init.method).toBe("DELETE");
  });

  it("leaves the content type of an upload to the browser", async () => {
    const transport = new FakeTransport(() => json({ name: "a" }, 201));
    const file = new File(["x"], "SKILL.md");
    await new ApiClient(transport).importUpload([{ path: "SKILL.md", file }], {
      name: "a",
      category: "",
      overwrite: false,
    });
    expect(new Headers(transport.calls[0].init.headers).has("content-type")).toBe(false);
  });

  it("turns an error answer into an ApiError with the API's message", async () => {
    const transport = new FakeTransport(() => json({ error: "skill already exists" }, 409));
    await expect(
      new ApiClient(transport).importFromGitHub({ url: "u", name: "", category: "", overwrite: false }),
    ).rejects.toMatchObject({
      status: 409,
      message: "skill already exists",
    });
  });

  it("reports an unreachable API as status 0", async () => {
    const transport = new FakeTransport(() => {
      throw new TypeError("fetch failed");
    });
    const error = await new ApiClient(transport).listSkills().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0 });
  });
});

/** The error of a publish the API answered with this report. */
const publish = (report: unknown) =>
  new ApiClient(new FakeTransport(() => json({ error: "blocked", code: "unsafe", report }, 422)))
    .publish("a", "r1")
    .catch((error: unknown) => error);

describe("refused publishing", () => {
  it("keeps the code and the report", async () => {
    const report = { ok: false, revision: "", findings: [], truncated: false };
    expect(await publish(report)).toMatchObject({ status: 422, code: "unsafe", report });
  });

  it("ignores a report without findings", async () => {
    expect(await publish({ findings: "none" })).toMatchObject({ code: "unsafe", report: undefined });
  });
});
