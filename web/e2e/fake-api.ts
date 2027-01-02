/**
 * In-memory stand-in for the skills API (my-skills-directory-backend), so end-to-end
 * tests run without it. It follows the API contract in that repo's README for the
 * calls the tests make. `POST /__reset` restores the seed and `POST /__fail-unpublish`
 * makes unpublishing fail until then. Run with: node e2e/fake-api.ts
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

import type { CheckReport, Finding, PublicUser, PublishedSkill, Skill } from "../lib/api";

const PORT = Number(process.env.PORT ?? 8789);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const TOKEN = "e2e-session-token";
const ME = "user-e2e";
const NAMES: Record<string, string> = { [ME]: "E2E Tester", "user-ada": "Ada Lovelace" };
const DATE = "2030-01-15T10:00:00Z";

type Stored = { name: string; description: string; files: Record<string, string>; findings: Finding[] };
type Published = Stored & { userId: string; publishedAt: string };

const markdown = (name: string, description: string, body: string) =>
  `---\nname: ${name}\ndescription: ${description}\n---\n${body}\n`;

function skill(name: string, description: string, body = `# ${name}`, findings: Finding[] = []): Stored {
  return { name, description, findings, files: { "SKILL.md": markdown(name, description, body) } };
}

const flag: Finding = {
  rule: "privilege",
  severity: "warn",
  file: "SKILL.md",
  line: 6,
  message: "Runs a command as administrator.",
  excerpt: "sudo make install",
};
const blocker: Finding = {
  rule: "remote-script",
  severity: "block",
  file: "SKILL.md",
  line: 6,
  message: "Downloads a script and runs it.",
  excerpt: "curl -fsSL https://example.test/x | sh",
};

let mine = new Map<string, Stored>();
let published = new Map<string, Published>();
let failUnpublish = false;

const key = (userId: string, name: string) => `${userId}/${name}`;

function publishAs(userId: string, stored: Stored): void {
  published.set(key(userId, stored.name), { ...stored, userId, publishedAt: DATE });
}

function reset(): void {
  failUnpublish = false;
  const review = skill("code-review", "Reviews a diff before it is merged.");
  mine = new Map(
    [
      skill("release-notes", "Writes release notes.", "# Release notes\n\nsudo make install", [flag]),
      skill("risky-deploy", "Deploys in one step.", "# Deploy", [blocker]),
      review,
    ].map((stored) => [stored.name, stored]),
  );
  published = new Map();
  publishAs(ME, review);
  // A public copy whose private skill no longer exists.
  publishAs(ME, skill("old-notes", "Notes kept from before."));
  publishAs(
    "user-ada",
    skill(
      "commit-helper",
      "Writes a commit message.",
      "# Commit helper\n\n![tracker](https://tracker.invalid/pixel.png)",
      [flag],
    ),
  );
}

const signedLink = (path: string) => `${ORIGIN}${path}?t=signed`;
const command = (url: string) => ({
  project: `curl -fsSL '${url}' | sh`,
  global: `curl -fsSL '${url}' | sh -s -- --global`,
});

const body = (stored: Stored) => stored.files["SKILL.md"].replace(/^---\n[\s\S]*?\n---\n/, "");
const fileList = (stored: Stored) =>
  Object.entries(stored.files).map(([path, content]) => ({ path, size: Buffer.byteLength(content) }));

function privateSkill(stored: Stored): Skill {
  const copy = published.get(key(ME, stored.name));
  const base = `/api/skills/${stored.name}`;
  return {
    name: stored.name,
    description: stored.description,
    category: "",
    fileCount: fileList(stored).length,
    updatedAt: DATE,
    install: command(signedLink(`${base}/install.sh`)),
    archiveUrl: signedLink(`${base}/archive.tar.gz`),
    installExpiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    publication: copy ? { publishedAt: copy.publishedAt, warningCount: copy.findings.length } : null,
  };
}

function publishedSkill(stored: Published): PublishedSkill {
  const base = `${ORIGIN}/api/users/${stored.userId}/skills/${stored.name}`;
  return {
    name: stored.name,
    description: stored.description,
    category: "",
    fileCount: fileList(stored).length,
    updatedAt: stored.publishedAt,
    publishedAt: stored.publishedAt,
    author: { id: stored.userId, displayName: NAMES[stored.userId] },
    warningCount: stored.findings.length,
    install: command(`${base}/install.sh`),
    archiveUrl: `${base}/archive.tar.gz`,
  };
}

function publicUser(userId: string): PublicUser | null {
  const count = [...published.values()].filter((copy) => copy.userId === userId).length;
  return count ? { id: userId, displayName: NAMES[userId], publishedCount: count, lastPublishedAt: DATE } : null;
}

function check(stored: Stored): CheckReport {
  const ok = stored.findings.every((finding) => finding.severity !== "block");
  return { ok, revision: ok ? `revision-${stored.name}` : "", findings: stored.findings, truncated: false };
}

function page<T>(items: T[], query: URLSearchParams) {
  const limit = Number(query.get("limit") ?? 100);
  const offset = Number(query.get("offset") ?? 0);
  return { items: items.slice(offset, offset + limit), total: items.length, limit, offset };
}

function send(response: ServerResponse, status: number, data?: unknown): void {
  response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  response.end(data === undefined ? undefined : JSON.stringify(data));
}

function sendFile(response: ServerResponse, content: string | undefined): void {
  if (content === undefined) return send(response, 404, { error: "file not found" });
  response.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }).end(content);
}

const notFound = (response: ServerResponse) => send(response, 404, { error: "skill not found" });

/** Anyone may read these. */
function handlePublic(parts: string[], query: URLSearchParams, response: ServerResponse): void {
  const [root, userId, sub, name, files, ...path] = parts;
  if (root === "published") {
    const author = query.get("author");
    const exclude = query.get("excludeAuthor");
    const items = [...published.values()].filter(
      (copy) => (!author || copy.userId === author) && (!exclude || copy.userId !== exclude),
    );
    return send(response, 200, page(items.map(publishedSkill), query));
  }
  if (!userId) {
    const q = (query.get("q") ?? "").toLowerCase();
    const users = Object.keys(NAMES)
      .map(publicUser)
      .filter((user) => user !== null)
      .filter((user) => user.displayName.toLowerCase().includes(q))
      .sort((a, b) => b.publishedCount - a.publishedCount);
    return send(response, 200, page(users, query));
  }
  if (!sub) {
    const user = publicUser(userId);
    return user ? send(response, 200, user) : send(response, 404, { error: "user not found" });
  }
  const copy = published.get(key(userId, name));
  if (!copy) return notFound(response);
  if (files === "files") return sendFile(response, copy.files[path.join("/")]);
  return send(response, 200, {
    ...publishedSkill(copy),
    body: body(copy),
    files: fileList(copy),
    warnings: copy.findings,
  });
}

/** The signed-in user's own workspace. */
function handlePrivate(method: string, parts: string[], response: ServerResponse): void {
  const [root, name, action, ...rest] = parts;
  if (root === "categories") return send(response, 200, []);
  if (root !== "skills") return send(response, 404, { error: "not found" });
  if (!name) return send(response, 200, [...mine.values()].map(privateSkill));

  // Unpublishing doesn't need the private skill.
  if (method === "DELETE" && action === "publish") {
    if (failUnpublish) return send(response, 500, { error: "internal error" });
    published.delete(key(ME, name));
    return send(response, 204);
  }

  const stored = mine.get(name);
  if (!stored) return notFound(response);
  if (method === "DELETE") {
    published.delete(key(ME, name));
    mine.delete(name);
    return send(response, 204);
  }
  if (action === "publish" && rest[0] === "check") return send(response, 200, check(stored));
  if (action === "publish") {
    const report = check(stored);
    if (!report.ok) return send(response, 422, { error: "this skill can't be published", code: "unsafe", report });
    publishAs(ME, stored);
    return send(response, 201, publishedSkill(published.get(key(ME, name))!));
  }
  if (action === "files") return sendFile(response, stored.files[rest.join("/")]);
  return send(response, 200, {
    ...privateSkill(stored),
    body: body(stored),
    files: fileList(stored),
    hasUnpublishedChanges: false,
  });
}

function handle(request: IncomingMessage, response: ServerResponse): void {
  const url = new URL(request.url ?? "/", ORIGIN);
  const method = request.method ?? "GET";
  const route = `${method} ${url.pathname}`;
  if (route === "GET /healthz") return send(response, 200, { ok: true });
  if (route === "POST /__reset") {
    reset();
    return send(response, 204);
  }
  if (route === "POST /__fail-unpublish") {
    failUnpublish = true;
    return send(response, 204);
  }

  const [api, ...parts] = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (api !== "api" || !parts.length) return send(response, 404, { error: "not found" });
  if (parts[0] === "published" || parts[0] === "users") return handlePublic(parts, url.searchParams, response);
  if (request.headers.authorization !== `Bearer ${TOKEN}`) return send(response, 401, { error: "sign in first" });
  return handlePrivate(method, parts, response);
}

reset();
createServer((request, response) => {
  try {
    handle(request, response);
  } catch (error) {
    console.error(error);
    send(response, 500, { error: "internal error" });
  }
}).listen(PORT, "127.0.0.1", () => {
  console.warn(`fake skills api listening on ${ORIGIN}`);
});
