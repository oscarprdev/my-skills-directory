"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { tagStyle } from "@/lib/tag-color";

function normalize(tag: string) {
  return tag.trim().toLowerCase().replace(/^#+/, "").replace(/\s+/g, "-");
}

/** Chips plus a text field: Enter or comma adds a tag, Backspace on an empty field removes the last one. */
export function TagsInput({
  value,
  onChange,
  suggestions = [],
  id,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  id?: string;
}) {
  const [draft, setDraft] = useState("");
  const listId = id ? `${id}-suggestions` : undefined;

  function add(raw: string) {
    const tags = raw.split(",").map(normalize).filter(Boolean);
    const next = [...value];
    for (const tag of tags) if (!next.includes(tag)) next.push(tag);
    onChange(next);
    setDraft("");
  }

  return (
    <div className="flex min-h-9 flex-wrap items-center gap-1 rounded-md border border-transparent bg-muted px-1.5 py-1 focus-within:border-ring">
      {value.map((tag) => (
        <span
          key={tag}
          style={tagStyle(tag)}
          className="tag-chip inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-mono text-[11px]"
        >
          #{tag}
          <button
            type="button"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            aria-label={`Remove tag ${tag}`}
            className="opacity-70 hover:opacity-100"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        list={listId}
        value={draft}
        onChange={(e) => {
          if (e.target.value.endsWith(",")) add(e.target.value);
          else setDraft(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (draft.trim()) add(draft);
          } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => draft.trim() && add(draft)}
        placeholder={value.length === 0 ? "Add tags" : ""}
        className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
      />
      {listId && (
        <datalist id={listId}>
          {suggestions
            .filter((s) => !value.includes(s))
            .map((s) => (
              <option key={s} value={s} />
            ))}
        </datalist>
      )}
    </div>
  );
}
