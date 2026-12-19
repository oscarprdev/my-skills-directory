"use client";

import { Popover } from "@base-ui/react/popover";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { tagStyle } from "@/lib/tag-color";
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
          "inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-foreground/80 hover:bg-accent data-[popup-open]:bg-accent",
          selected.length > 0 && "border-input text-foreground",
        )}
      >
        Tags
        {selected.length > 0 && (
          <span className="rounded-sm bg-primary px-1.5 font-mono text-[11px] text-primary-foreground tabular-nums">{selected.length}</span>
        )}
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className="z-30">
          <Popover.Popup className="origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 w-64 rounded-md border border-input bg-popover shadow-sm">
            <div className="border-b border-border p-2">
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter tags"
                aria-label="Filter tags"
                className="h-8 w-full rounded bg-muted px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
              />
            </div>
            <ul className="max-h-72 overflow-y-auto p-1">
              {visible.length === 0 && <li className="px-2 py-3 text-sm text-muted-foreground/70">No tags match.</li>}
              {visible.map((tag) => {
                const active = selected.includes(tag.name);
                return (
                  <li key={tag.name}>
                    <button
                      type="button"
                      onClick={() => toggle(tag.name)}
                      aria-pressed={active}
                      className={cn(
                        "flex w-full items-center justify-between rounded px-2 py-1.5 text-left font-mono text-xs text-foreground/80 hover:bg-accent",
                        active && "bg-accent text-foreground",
                      )}
                    >
                      <span className="tag-text flex items-center gap-2" style={tagStyle(tag.name)}>
                        <span
                          className={cn(
                            "size-3 rounded-sm border border-input",
                            active && "border-foreground bg-primary",
                          )}
                        />
                        #{tag.name}
                      </span>
                      <span className="text-muted-foreground/70 tabular-nums">{tag.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {selected.length > 0 && (
              <div className="border-t border-border p-1">
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="w-full rounded px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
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
