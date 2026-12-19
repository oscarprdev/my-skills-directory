"use client";

import { LayoutGrid, Rows3, Search, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { SkillCard } from "@/components/skills/skill-card";
import { SortSelect } from "@/components/skills/sort-select";
import { TagFilter } from "@/components/skills/tag-filter";
import { cn } from "@/lib/cn";
import { tagStyle } from "@/lib/tag-color";
import type { Skill } from "@/lib/api";
import {
  categoryFacets,
  filterSkills,
  groupByCategory,
  sortSkills,
  tagFacets,
  type SortKey,
} from "@/lib/skills-query";

export function SkillBrowser({ skills }: { skills: Skill[] }) {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("name");
  const [grouped, setGrouped] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);

  const allCategories = useMemo(() => categoryFacets(skills), [skills]);
  const allTags = useMemo(() => tagFacets(skills), [skills]);
  const results = useMemo(
    () => sortSkills(filterSkills(skills, { search, categories, tags, sort }), sort),
    [skills, search, categories, tags, sort],
  );
  const groups = grouped ? groupByCategory(results) : [{ category: "", skills: results }];
  const filtering = search !== "" || categories.length > 0 || tags.length > 0;

  function toggleCategory(name: string) {
    setCategories((prev) => (prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]));
  }

  function clearAll() {
    setSearch("");
    setCategories([]);
    setTags([]);
  }

  if (skills.length === 0) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-lg border border-dashed border-input p-8 text-center">
        <p className="font-medium text-foreground">The directory is empty</p>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Add folders with a SKILL.md to your skills directory, or import one from GitHub with the button above.
        </p>
      </div>
    );
  }

  return (
    <div
      className="animate-fade-in grid gap-8 lg:grid-cols-[13rem_1fr]"
      onKeyDown={(e) => {
        if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
          e.preventDefault();
          searchRef.current?.focus();
        }
      }}
    >
      {/* Categories */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <p className="mb-2 font-mono text-[11px] text-muted-foreground/70 uppercase">Categories</p>
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {allCategories.map((cat) => {
            const active = categories.includes(cat.name);
            return (
              <li key={cat.name}>
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.name)}
                  aria-pressed={active}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-md border px-2.5 py-1.5 text-left text-sm transition-colors",
                    active
                      ? "border-input bg-accent text-foreground"
                      : "border-transparent text-foreground/80 hover:bg-accent",
                  )}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="font-mono text-xs text-muted-foreground/70 tabular-nums">{cat.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-60 flex-1">
            <span className="sr-only">Search skills</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search names, descriptions, tags"
              className="h-9 w-full rounded-md border border-transparent bg-muted pr-9 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-ring"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-[11px] text-muted-foreground/70">
              /
            </kbd>
          </label>
          <TagFilter tags={allTags} selected={tags} onChange={setTags} />
          <SortSelect value={sort} onChange={setSort} />
          <div className="flex h-9 items-center rounded-md border border-border bg-card p-0.5" role="group" aria-label="Layout">
            <button
              type="button"
              aria-label="Group by category"
              aria-pressed={grouped}
              onClick={() => setGrouped(true)}
              className={cn("rounded p-1.5 text-muted-foreground hover:text-foreground", grouped && "bg-muted text-foreground")}
            >
              <Rows3 className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Show as one grid"
              aria-pressed={!grouped}
              onClick={() => setGrouped(false)}
              className={cn("rounded p-1.5 text-muted-foreground hover:text-foreground", !grouped && "bg-muted text-foreground")}
            >
              <LayoutGrid className="size-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex min-h-7 flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="tabular-nums">
            {results.length} of {skills.length} skills
          </span>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTags(tags.filter((t) => t !== tag))}
              style={tagStyle(tag)}
              className="tag-chip inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-mono text-[11px] hover:brightness-125"
            >
              #{tag}
              <X className="size-3" aria-label={`Remove ${tag}`} />
            </button>
          ))}
          {filtering && (
            <button type="button" onClick={clearAll} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
              Clear filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="mt-10 rounded-lg border border-dashed border-input p-8 text-center">
            <p className="text-foreground/80">No skills match these filters.</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-3 inline-flex h-8 items-center rounded-md border border-border bg-card px-3 text-sm hover:bg-accent"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-10">
            {groups.map((group) => (
              <div key={group.category || "all"}>
                {grouped && (
                  <div className="mb-3 flex items-center gap-3">
                    <h2 className="rounded-sm border border-input bg-card px-2 py-0.5 font-mono text-xs text-foreground/80 uppercase">
                      {group.category}
                    </h2>
                    <span className="font-mono text-xs text-muted-foreground/70 tabular-nums">{group.skills.length}</span>
                    <div className="flex-1 border-t border-border" />
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {group.skills.map((skill) => (
                    <SkillCard key={skill.name} skill={skill} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
