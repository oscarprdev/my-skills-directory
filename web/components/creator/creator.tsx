"use client";

import { ArrowUp, Link2, Plus, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatLog } from "@/components/creator/chat-log";
import { SaveDialog } from "@/components/creator/save-dialog";
import { FileContent, FileTree, useFileContents } from "@/components/file-viewer";
import { splitFrontmatter } from "@/components/markdown";
import { Tag } from "@/components/tag";
import { api, streamMessage, type AgentEvent, type CreatorStatus, type SkillFile, type Suggestion } from "@/lib/api";

const STORAGE_KEY = "skills-directory:creator-session";
const URL_PATTERN = /https?:\/\/[^\s<>"')]+/g;

const examples = [
  "Create a skill for writing Drizzle ORM migrations. Docs: https://orm.drizzle.team/docs/migrations",
  "Make a skill that reviews Go code for error handling and context propagation.",
  "Turn https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview into a prompt-writing skill.",
];

export function Creator() {
  const [status, setStatus] = useState<CreatorStatus | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [files, setFiles] = useState<SkillFile[]>([]);
  const [filesVersion, setFilesVersion] = useState(0);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [selected, setSelected] = useState("SKILL.md");
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const startSession = useCallback(async () => {
    const session = await api.createSession();
    localStorage.setItem(STORAGE_KEY, session.id);
    setSessionId(session.id);
    setEvents([]);
    setFiles([]);
    setSuggestion(null);
    setSelected("SKILL.md");
    setFilesVersion((v) => v + 1);
  }, []);

  // Restore the last draft, or start a new one.
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        setStatus(await api.creatorStatus());
        const saved = localStorage.getItem(STORAGE_KEY);
        const session = saved ? await api.getSession(saved).catch(() => null) : null;
        if (cancelled) return;
        if (session) {
          setSessionId(session.id);
          setEvents(session.transcript);
          setFiles(session.files);
          setSuggestion(session.suggestion);
        } else {
          await startSession();
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not reach the API.");
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [startSession]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: "end" });
  }, [events, running]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || !sessionId || running) return;
    setInput("");
    setError(null);
    setRunning(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await streamMessage(
        sessionId,
        message,
        (event) => {
          switch (event.type) {
            case "files":
              setFiles(event.files ?? []);
              setFilesVersion((v) => v + 1);
              break;
            case "metadata":
              if (event.suggestion) setSuggestion(event.suggestion);
              break;
            case "done":
              break;
            default:
              setEvents((prev) => [...prev, event]);
          }
        },
        controller.signal,
      );
    } catch (err) {
      if (controller.signal.aborted) {
        setEvents((prev) => [...prev, { type: "error", text: "Stopped." }]);
      } else {
        setError(err instanceof Error ? err.message : "The message could not be sent.");
        setInput(message);
      }
    } finally {
      abortRef.current = null;
      setRunning(false);
    }
  }

  async function newDraft() {
    abortRef.current?.abort();
    if (sessionId) await api.deleteSession(sessionId).catch(() => undefined);
    await startSession().catch((err: Error) => setError(err.message));
  }

  const loadDraftFile = useCallback(
    (path: string) => (sessionId ? api.getDraftFile(sessionId, path) : Promise.resolve("")),
    [sessionId],
  );
  const activeFile = files.some((f) => f.path === selected) ? selected : (files[0]?.path ?? "");
  const file = useFileContents(loadDraftFile, activeFile, filesVersion);
  const skillMd = useFileContents(loadDraftFile, files.some((f) => f.path === "SKILL.md") ? "SKILL.md" : "", filesVersion);

  const urls = [...new Set(input.match(URL_PATTERN) ?? [])];
  const hasSkillFile = files.some((f) => f.path === "SKILL.md");
  const initialSave: Suggestion = {
    name: suggestion?.name ?? (skillMd.content ? (splitFrontmatter(skillMd.content).name ?? "") : ""),
    category: suggestion?.category ?? "",
    tags: suggestion?.tags ?? [],
  };

  return (
    <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Conversation */}
      <section className="flex min-h-0 flex-col border-border lg:border-r">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-5">
          <h1 className="text-sm font-medium">Skill creator</h1>
          <button
            type="button"
            onClick={() => void newDraft()}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <Plus className="size-3.5" />
            New draft
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {status && !status.enabled && (
            <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-pretty text-destructive">
              The agent is off. Add <code className="font-mono">ANTHROPIC_API_KEY</code> to <code className="font-mono">.env</code> and
              restart the API.
            </div>
          )}
          {events.length === 0 ? (
            <div className="flex flex-col gap-4">
              <div>
                <p className="font-medium text-foreground">Describe the skill you need</p>
                <p className="mt-1 text-sm text-pretty text-muted-foreground">
                  Paste links to documentation and the agent reads them before writing. It builds SKILL.md plus any
                  references, scripts or templates the skill needs.
                </p>
              </div>
              <ul className="flex flex-col gap-2">
                {examples.map((example) => (
                  <li key={example}>
                    <button
                      type="button"
                      onClick={() => setInput(example)}
                      className="w-full rounded-md border border-dashed border-input px-3 py-2 text-left text-sm text-pretty text-foreground/80 hover:bg-accent"
                    >
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ChatLog events={events} running={running} />
          )}
          <div ref={logEndRef} />
        </div>

        <form
          className="shrink-0 border-t border-border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          {error && <p className="mb-2 text-xs text-destructive">{error}</p>}
          {urls.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1">
              {urls.map((url) => (
                <span
                  key={url}
                  className="inline-flex max-w-full items-center gap-1 rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                >
                  <Link2 className="size-3 shrink-0" />
                  <span className="truncate">{url.replace(/^https?:\/\//, "")}</span>
                </span>
              ))}
            </div>
          )}
          <div className="flex items-end gap-2 rounded-lg border border-border bg-card p-2 focus-within:border-ring">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              rows={3}
              placeholder="A skill for… Paste documentation URLs here."
              aria-label="Message the skill creator"
              className="max-h-48 min-h-16 flex-1 resize-none bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
            />
            {running ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                aria-label="Stop the agent"
                className="inline-flex size-8 items-center justify-center rounded-md border border-input text-foreground/80 hover:text-foreground"
              >
                <Square className="size-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() || !sessionId}
                aria-label="Send"
                className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/80 disabled:bg-muted"
              >
                <ArrowUp className="size-4" />
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-muted-foreground/70">Enter to send, Shift+Enter for a new line.</p>
        </form>
      </section>

      {/* Draft */}
      <section className="flex min-h-0 flex-col bg-card/40">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-5">
          <div className="flex items-baseline gap-2">
            <h2 className="text-sm font-medium">Draft</h2>
            {initialSave.name && <span className="font-mono text-xs text-muted-foreground">{initialSave.name}</span>}
          </div>
          {sessionId && (
            <SaveDialog
              key={`${initialSave.name}|${initialSave.category}|${initialSave.tags.join(",")}`}
              sessionId={sessionId}
              initial={initialSave}
              disabled={!hasSkillFile || running}
            />
          )}
        </div>

        {files.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-8">
            <div className="max-w-xs text-center">
              <p className="font-mono text-xs text-muted-foreground/70 uppercase">Empty draft</p>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">Files appear here as the agent writes them.</p>
            </div>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 md:grid-cols-[13rem_minmax(0,1fr)]">
            <div className="overflow-y-auto border-border p-3 md:border-r">
              <FileTree files={files} selected={activeFile} onSelect={setSelected} />
              {suggestion && (
                <dl className="mt-5 flex flex-col gap-1 border-t border-border px-2 pt-4 font-mono text-[11px] text-muted-foreground">
                  <dt className="text-muted-foreground/70 uppercase">Suggested category</dt>
                  <dd className="text-foreground/80">{suggestion.category || "—"}</dd>
                  {suggestion.tags.length > 0 && (
                    <>
                      <dt className="mt-2 text-muted-foreground/70 uppercase">Tags</dt>
                      <dd className="flex flex-wrap gap-1">
                        {suggestion.tags.map((t) => (
                          <Tag key={t}>{t}</Tag>
                        ))}
                      </dd>
                    </>
                  )}
                </dl>
              )}
            </div>
            <div key={activeFile} className="animate-fade-in min-h-0 overflow-y-auto p-6">
              <p className="mb-4 font-mono text-xs text-muted-foreground/70">{activeFile}</p>
              {file.error ? (
                <p className="text-sm text-destructive">{file.error}</p>
              ) : file.loading ? (
                <div className="flex flex-col gap-2">
                  <div className="h-4 w-1/2 rounded bg-muted" />
                  <div className="h-3 w-full rounded bg-muted" />
                </div>
              ) : (
                <FileContent path={activeFile} content={file.content ?? ""} />
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
