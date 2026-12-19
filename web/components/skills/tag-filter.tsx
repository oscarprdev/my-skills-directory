"use client";

import { Popover } from "@base-ui/react/popover";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Facet } from "@/lib/skills-query";

export function TagFilter({
  tags,
  selected,
  onChange,
}: {
  tags: Facet[];
  selected: string[];
  onChange: (tags: string[]) => void;
}) {
  const [filter, setFilter] = useState("");
  const visible = tags.filter((t) => t.name.includes(filter.trim().toLowerCase()));

  function toggle(tag: string) {
    onChange(selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag]);
  }

  return (
    <Popover.Root>
      <Popover.Trigger
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-md border border-rule bg-card px-3 text-sm text-ink-2 hover:border-rule-strong data-[popup-open]:border-rule-strong",
          selected.length > 0 && "border-stamp/40 text-ink",
        )}
      >
        Tags
        {selected.length > 0 && (
          <span className="rounded-sm bg-stamp px-1.5 font-mono text-[11px] text-card tabular-nums">{selected.length}</span>
        )}
        <ChevronDown className="size-3.5 text-ink-3" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className="z-30">
          <Popover.Popup className="w-64 rounded-md border border-rule-strong bg-card-raised shadow-sm">
            <div className="border-b border-rule p-2">
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter tags"
                aria-label="Filter tags"
                className="h-8 w-full rounded bg-inset px-2 text-sm text-ink outline-none placeholder:text-ink-4"
              />
            </div>
            <ul className="max-h-72 overflow-y-auto p-1">
              {visible.length === 0 && <li className="px-2 py-3 text-sm text-ink-4">No tags match.</li>}
              {visible.map((tag) => {
                const active = selected.includes(tag.name);
                return (
                  <li key={tag.name}>
                    <button
                      type="button"
                      onClick={() => toggle(tag.name)}
                      aria-pressed={active}
                      className={cn(
                        "flex w-full items-center justify-between rounded px-2 py-1.5 text-left font-mono text-xs text-ink-2 hover:bg-rule-soft",
                        active && "bg-stamp-wash text-ink",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "size-3 rounded-sm border border-rule-strong",
                            active && "border-stamp bg-stamp",
                          )}
                        />
                        #{tag.name}
                      </span>
                      <span className="text-ink-4 tabular-nums">{tag.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {selected.length > 0 && (
              <div className="border-t border-rule p-1">
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="w-full rounded px-2 py-1.5 text-left text-xs text-ink-3 hover:bg-rule-soft hover:text-ink"
                >
                  Clear tags
                </button>
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
