// Typed client for the Go API. Published skills and users are public; everything else needs the session
// token, which sits in an HttpOnly cookie. Every call goes through a transport: the server talks to the API
// itself (`api-server.ts`) and the browser goes through the app's own `/backend/*` route, which adds the token.

import type { PickedFile } from "@/lib/skill-folders";

export type InstallCommands = {
  project: string;
  global: string;
};

export type Publication = {
  publishedAt: string;
  warningCount: number;
};

/** A private skill of the signed-in user. Its install links are signed and expire. */
export type Skill = {
  name: string;
  description: string;
  category: string;
  fileCount: number;
  updatedAt: string;
  install: InstallCommands;
  /** Signed link to the skill's tarball. */
  archiveUrl: string;
  /** When `install` and `archiveUrl` stop working. */
  installExpiresAt: string;
  /** Null when you have not published the skill. */
  publication: Publication | null;
};

export type SkillFile = {
  path: string;
  size: number;
};

export type SkillDetail = Skill & {
  /** SKILL.md without its frontmatter. */
  body: string;
  files: SkillFile[];
  /** False when not published. */
  hasUnpublishedChanges: boolean;
};

export type Suggestion = {
  name: string;
  category: string;
};

export type Category = {
  name: string;
  count: number;
  skills: string[];
  install: InstallCommands;
  installExpiresAt: string;
};

export type Author = { id: string; displayName: string };

export type Finding = {
  /** New rules may appear: treat an unknown one like any other. */
  rule: string;
  severity: "block" | "warn";
  /** Path in the skill, "" when it concerns the whole skill. */
  file: string;
  /** 1-based, 0 when it concerns the whole file. */
  line: number;
  message: string;
  excerpt: string;
};

export type CheckReport = {
  ok: boolean;
  /** Send it back to publish; "" when `ok` is false. */
  revision: string;
  findings: Finding[];
  truncated: boolean;
};

/** A skill anyone published. It is identified by `author.id` and `name` together. */
export type PublishedSkill = {
  name: string;
  description: string;
  category: string;
  fileCount: number;
  /** Same value as `publishedAt`, so it can be used like a `Skill`. */
  updatedAt: string;
  publishedAt: string;
  author: Author;
  warningCount: number;
  /** Public links: they never expire. */
  install: InstallCommands;
  archiveUrl: string;
};

export type PublishedSkillDetail = PublishedSkill & {
  body: string;
  files: SkillFile[];
  warnings: Finding[];
};

export type PublicUser = {
  id: string;
  /** Not unique. */
  displayName: string;
  publishedCount: number;
  lastPublishedAt: string;
};

export type Page<T> = { items: T[]; total: number; limit: number; offset: number };

export type PageQuery = { q?: string; limit?: number; offset?: number };

export type PublishedQuery = PageQuery & { author?: string; excludeAuthor?: string; category?: string };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Machine code, on the errors that have one. */
    public code?: string,
    /** Why a publish was refused. */
    public report?: CheckReport,
  ) {
    super(message);
  }
}

type ErrorBody = { error?: string; code?: unknown; report?: Partial<CheckReport> } | null;

function toApiError(status: number, body: ErrorBody, fallback: string): ApiError {
  const code = typeof body?.code === "string" ? body.code : undefined;
  const report = Array.isArray(body?.report?.findings) ? (body.report as CheckReport) : undefined;
  return new ApiError(status, body?.error ?? fallback, code, report);
}

/** "?a=1&b=2", leaving out what is empty. An offset of 0 is the API's default anyway. */
function queryString(query: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

/** What to show when a call fails. */
export function apiMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "The skills API didn't answer. Check that it's running, then try again.";
}

/** How a call reaches the API. One implementation per place the code runs. */
export interface ApiTransport {
  fetch(path: string, init: RequestInit): Promise<Response>;
}

/** Calls from the browser go through the app's route, which attaches the session token. */
export class BrowserTransport implements ApiTransport {
  constructor(private readonly base = "/backend") {}

  fetch(path: string, init: RequestInit): Promise<Response> {
    return fetch(`${this.base}${path}`, init);
  }
}

const enc = encodeURIComponent;
const encPath = (path: string) => path.split("/").map(enc).join("/");

export class ApiClient {
  constructor(private readonly transport: ApiTransport) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    // A FormData body sets its own multipart Content-Type, boundary included.
    if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    let res: Response;
    try {
      res = await this.transport.fetch(path, { ...init, headers });
    } catch {
      throw new ApiError(0, "Can't reach the API. Check that it's running and try again.");
    }
    if (!res.ok) {
      // A host in front of the API can refuse a large upload with a body that isn't JSON.
      const fallback = res.status === 413 ? "That upload is too large to send from here." : res.statusText;
      throw toApiError(res.status, (await res.json().catch(() => null)) as ErrorBody, fallback);
    }
    if (res.status === 204) return undefined as T;
    const type = res.headers.get("Content-Type") ?? "";
    return (type.includes("application/json") ? res.json() : res.text()) as Promise<T>;
  }

  listSkills = () => this.request<Skill[]>("/api/skills");
  getSkill = (name: string) => this.request<SkillDetail>(`/api/skills/${enc(name)}`);
  getSkillFile = (name: string, path: string) =>
    this.request<string>(`/api/skills/${enc(name)}/files/${encPath(path)}`);
  /** Renames the skill and/or sets its category. What is left out stays as it is. */
  updateMeta = (name: string, changes: { name?: string; category?: string }) =>
    this.request<Skill>(`/api/skills/${enc(name)}/meta`, { method: "PATCH", body: JSON.stringify(changes) });
  deleteSkill = (name: string) => this.request<void>(`/api/skills/${enc(name)}`, { method: "DELETE" });
  importFromGitHub = (body: { url: string; name: string; category: string; overwrite: boolean }) =>
    this.request<Skill>("/api/imports/github", { method: "POST", body: JSON.stringify(body) });
  importUpload = (files: PickedFile[], meta: { name: string; category: string; overwrite: boolean }) => {
    // Multipart file names lose their folders, so the relative paths travel as a parallel list.
    const form = new FormData();
    for (const { path, file } of files) {
      form.append("paths", path);
      form.append("files", file, file.name);
    }
    form.append("name", meta.name);
    form.append("category", meta.category);
    form.append("overwrite", String(meta.overwrite));
    return this.request<Skill>("/api/imports/upload", { method: "POST", body: form });
  };
  listCategories = () => this.request<Category[]>("/api/categories");

  listPublished = (query: PublishedQuery = {}) =>
    this.request<Page<PublishedSkill>>(`/api/published${queryString(query)}`);
  listUsers = (query: PageQuery = {}) => this.request<Page<PublicUser>>(`/api/users${queryString(query)}`);
  getUser = (id: string) => this.request<PublicUser>(`/api/users/${enc(id)}`);
  getPublishedSkill = (id: string, name: string) =>
    this.request<PublishedSkillDetail>(`/api/users/${enc(id)}/skills/${enc(name)}`);
  getPublishedFile = (id: string, name: string, path: string) =>
    this.request<string>(`/api/users/${enc(id)}/skills/${enc(name)}/files/${encPath(path)}`);

  /** A dry run that changes nothing. It answers 200 also when publishing is blocked. */
  checkPublish = (name: string) =>
    this.request<CheckReport>(`/api/skills/${enc(name)}/publish/check`, { method: "POST" });
  /** Publishes or re-publishes exactly what `checkPublish` returned `revision` for. */
  publish = (name: string, revision: string) =>
    this.request<PublishedSkill>(`/api/skills/${enc(name)}/publish`, {
      method: "POST",
      body: JSON.stringify({ revision }),
    });
  /** Removes your own published copy. The private skill doesn't have to exist. */
  unpublish = (name: string) => this.request<void>(`/api/skills/${enc(name)}/publish`, { method: "DELETE" });
}

/** For client components. Server components use `serverApi` from `api-server.ts`. */
export const browserApi = new ApiClient(new BrowserTransport());
