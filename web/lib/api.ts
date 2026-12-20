// Typed client for the Go API. Works from server and client components.

import type { PickedFile } from "@/lib/skill-folders";

// A bare host (as Railway shows it) has no scheme and makes fetch throw, so default it to https.
function normalizeApiUrl(raw: string): string {
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return url.replace(/\/$/, "");
}

export const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787");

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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  // A FormData body sets its own multipart Content-Type, boundary included.
  if (!(init?.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, `Cannot reach the API at ${API_URL}. Is it running?`);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(res.status, body?.error ?? res.statusText);
  }
  if (res.status === 204) return undefined as T;
  const type = res.headers.get("Content-Type") ?? "";
  return (type.includes("application/json") ? res.json() : res.text()) as Promise<T>;
}

const enc = encodeURIComponent;
const encPath = (path: string) => path.split("/").map(enc).join("/");

export const api = {
  listSkills: () => request<Skill[]>("/api/skills"),
  getSkill: (name: string) => request<SkillDetail>(`/api/skills/${enc(name)}`),
  getSkillFile: (name: string, path: string) => request<string>(`/api/skills/${enc(name)}/files/${encPath(path)}`),
  updateMeta: (name: string, meta: { category: string }) =>
    request<Skill>(`/api/skills/${enc(name)}/meta`, { method: "PATCH", body: JSON.stringify(meta) }),
  importFromGitHub: (body: { url: string; name: string; category: string; overwrite: boolean }) =>
    request<Skill>("/api/imports/github", { method: "POST", body: JSON.stringify(body) }),
  importUpload: (files: PickedFile[], meta: { name: string; category: string; overwrite: boolean }) => {
    // Multipart file names lose their folders, so the relative paths travel as a parallel list.
    const form = new FormData();
    for (const { path, file } of files) {
      form.append("paths", path);
      form.append("files", file, file.name);
    }
    form.append("name", meta.name);
    form.append("category", meta.category);
    form.append("overwrite", String(meta.overwrite));
    return request<Skill>("/api/imports/upload", { method: "POST", body: form });
  },
  listCategories: () => request<Category[]>("/api/categories"),
  archiveUrl: (name: string) => `${API_URL}/api/skills/${enc(name)}/archive.tar.gz`,
};
