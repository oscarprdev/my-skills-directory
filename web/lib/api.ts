// Typed client for the Go API. The API only answers signed-in callers, and the token sits in an HttpOnly
// cookie, so every call carries it through a transport: the server adds it itself (`api-server.ts`) and
// the browser goes through the app's own `/backend/*` route, which adds it.

import type { PickedFile } from "@/lib/skill-folders";

export type InstallCommands = {
  project: string;
  global: string;
};

export type Skill = {
  name: string;
  description: string;
  category: string;
  fileCount: number;
  updatedAt: string;
  install: InstallCommands;
  /** Public link to the skill's tarball. */
  archiveUrl: string;
};

export type SkillFile = {
  path: string;
  size: number;
};

export type SkillDetail = Skill & {
  body: string;
  files: SkillFile[];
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
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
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
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new ApiError(res.status, body?.error ?? res.statusText);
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
}

/** For client components. Server components use `serverApi` from `api-server.ts`. */
export const browserApi = new ApiClient(new BrowserTransport());
