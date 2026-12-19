// Typed client for the Go API. Works from server and client components.

import type { PickedFile } from "@/lib/skill-folders";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787").replace(/\/$/, "");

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

export type AgentEvent = {
  type: "user" | "text" | "tool_call" | "tool_result" | "files" | "metadata" | "error" | "done";
  id?: string;
  text?: string;
  tool?: string;
  isError?: boolean;
  files?: SkillFile[];
  suggestion?: Suggestion;
};

export type CreatorSession = {
  id: string;
  createdAt: string;
  transcript: AgentEvent[];
  files: SkillFile[];
  suggestion: Suggestion | null;
  busy: boolean;
};

export type CreatorStatus = {
  enabled: boolean;
  provider: string;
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
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      // A FormData body sets its own multipart Content-Type, boundary included.
      headers: init?.body instanceof FormData ? init.headers : { "Content-Type": "application/json", ...init?.headers },
    });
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
  getSkillFile: (name: string, path: string) =>
    request<string>(`/api/skills/${enc(name)}/files/${encPath(path)}`),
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

  creatorStatus: () => request<CreatorStatus>("/api/creator/status"),
  createSession: () => request<CreatorSession>("/api/creator/sessions", { method: "POST" }),
  getSession: (id: string) => request<CreatorSession>(`/api/creator/sessions/${enc(id)}`),
  deleteSession: (id: string) => request<void>(`/api/creator/sessions/${enc(id)}`, { method: "DELETE" }),
  getDraftFile: (id: string, path: string) =>
    request<string>(`/api/creator/sessions/${enc(id)}/files/${encPath(path)}`),
  saveDraft: (id: string, body: Suggestion & { overwrite: boolean }) =>
    request<Skill>(`/api/creator/sessions/${enc(id)}/save`, { method: "POST", body: JSON.stringify(body) }),
};

/**
 * Sends a message to the creator agent and calls onEvent for every streamed event.
 * Abort the signal to stop the run.
 */
export async function streamMessage(
  sessionId: string,
  message: string,
  onEvent: (event: AgentEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const res = await fetch(`${API_URL}/api/creator/sessions/${enc(sessionId)}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
    signal,
  });
  if (!res.ok || !res.body) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(res.status, body?.error ?? res.statusText);
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const chunk = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      for (const line of chunk.split("\n")) {
        if (line.startsWith("data: ")) onEvent(JSON.parse(line.slice(6)) as AgentEvent);
      }
      boundary = buffer.indexOf("\n\n");
    }
  }
}
