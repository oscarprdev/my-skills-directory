import { Check, Loader2, TriangleAlert, X } from "lucide-react";
import { Markdown } from "@/components/markdown";
import type { AgentEvent } from "@/lib/api";

type Item =
  | { kind: "user"; text: string }
  | { kind: "text"; text: string }
  | { kind: "error"; text: string }
  | { kind: "tool"; id: string; label: string; status: "running" | "ok" | "failed"; detail?: string };

/** Folds the raw event stream into displayable items, pairing each tool call with its result. */
function toItems(events: AgentEvent[]): Item[] {
  const items: Item[] = [];
  const tools = new Map<string, Extract<Item, { kind: "tool" }>>();
  for (const e of events) {
    switch (e.type) {
      case "user":
        items.push({ kind: "user", text: e.text ?? "" });
        break;
      case "text":
        items.push({ kind: "text", text: e.text ?? "" });
        break;
      case "error":
        items.push({ kind: "error", text: e.text ?? "Something went wrong." });
        break;
      case "tool_call": {
        const item = { kind: "tool" as const, id: e.id ?? "", label: e.text || e.tool || "Working", status: "running" as const };
        tools.set(item.id, item);
        items.push(item);
        break;
      }
      case "tool_result": {
        const existing = tools.get(e.id ?? "");
        if (existing) {
          existing.status = e.isError ? "failed" : "ok";
          existing.detail = e.isError ? e.text : undefined;
        } else {
          items.push({ kind: "tool", id: e.id ?? "", label: e.tool ?? "tool", status: "failed", detail: e.text });
        }
        break;
      }
    }
  }
  return items;
}

export function ChatLog({ events, running }: { events: AgentEvent[]; running: boolean }) {
  const items = toItems(events);
  return (
    <ol className="flex flex-col gap-4">
      {items.map((item, i) => {
        switch (item.kind) {
          case "user":
            return (
              <li key={i} className="ml-8 rounded-lg border border-rule bg-card-raised px-4 py-3">
                <p className="mb-1 font-mono text-[11px] text-ink-4 uppercase">You</p>
                <p className="text-sm whitespace-pre-wrap text-ink">{item.text}</p>
              </li>
            );
          case "text":
            return (
              <li key={i} className="mr-4">
                <Markdown className="text-sm">{item.text}</Markdown>
              </li>
            );
          case "error":
            return (
              <li key={i} className="flex gap-2 rounded-md border border-redline/30 bg-redline/5 px-3 py-2 text-sm text-redline">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                <span className="text-pretty">{item.text}</span>
              </li>
            );
          case "tool":
            return (
              <li key={i} className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2 font-mono text-xs text-ink-3">
                  {item.status === "running" && <Loader2 className="size-3.5 animate-spin text-ink-4" />}
                  {item.status === "ok" && <Check className="size-3.5 text-stamp" />}
                  {item.status === "failed" && <X className="size-3.5 text-redline" />}
                  <span className="truncate">{item.label}</span>
                </div>
                {item.detail && <p className="pl-5.5 font-mono text-[11px] text-redline/80">{item.detail}</p>}
              </li>
            );
        }
      })}
      {running && items.at(-1)?.kind !== "tool" && (
        <li className="flex items-center gap-2 font-mono text-xs text-ink-4">
          <Loader2 className="size-3.5 animate-spin" />
          Thinking
        </li>
      )}
    </ol>
  );
}
