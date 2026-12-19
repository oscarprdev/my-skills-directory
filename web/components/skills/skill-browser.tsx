"use client";

import { LayoutGrid, Rows3, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { SkillCard } from "@/components/skills/skill-card";
import { SortSelect } from "@/components/skills/sort-select";
import { TagFilter } from "@/components/skills/tag-filter";
import { cn } from "@/lib/cn";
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
      <div className="mx-auto mt-16 max-w-md rounded-lg border border-dashed border-rule-strong p-8 text-center">
        <p className="font-medium text-ink">The directory is empty</p>
        <p className="mt-1 text-sm text-pretty text-ink-3">
          Add folders with a SKILL.md to your skills directory, or let the agent write your first one.
        </p>
        <Link
          href="/create"
          className="mt-5 inline-flex h-9 items-center rounded-md bg-stamp px-4 text-sm font-medium text-card hover:bg-stamp-hover"
        >
          Create a skill
        </Link>
      </div>
    );
  }

  return (
    <div
      className="grid gap-8 lg:grid-cols-[13rem_1fr]"
      onKeyDown={(e) => {
        if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
          e.preventDefault();
          searchRef.current?.focus();
        }
      }}
    >
      {/* Catalog drawers: one per category */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <p className="mb-2 font-mono text-[11px] text-ink-4 uppercase">Drawers</p>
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
                      ? "border-stamp/40 bg-stamp-wash text-ink"
                      : "border-transparent text-ink-2 hover:bg-rule-soft",
                  )}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="font-mono text-xs text-ink-4 tabular-nums">{cat.count}</span>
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
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-4" />
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search names, descriptions, tags"
              className="h-9 w-full rounded-md border border-transparent bg-inset pr-9 pl-9 text-sm text-ink outline-none placeholder:text-ink-4 focus:border-rule-strong"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-[11px] text-ink-4">
              /
            </kbd>
          </label>
          <TagFilter tags={allTags} selected={tags} onChange={setTags} />
          <SortSelect value={sort} onChange={setSort} />
          <div className="flex h-9 items-center rounded-md border border-rule bg-card p-0.5" role="group" aria-label="Layout">
            <button
              type="button"
              aria-label="Group by category"
              aria-pressed={grouped}
              onClick={() => setGrouped(true)}
              className={cn("rounded p-1.5 text-ink-3 hover:text-ink", grouped && "bg-inset text-ink")}
            >
              <Rows3 className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Show as one grid"
              aria-pressed={!grouped}
              onClick={() => setGrouped(false)}
              className={cn("rounded p-1.5 text-ink-3 hover:text-ink", !grouped && "bg-inset text-ink")}
            >
              <LayoutGrid className="size-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex min-h-7 flex-wrap items-center gap-2 text-sm text-ink-3">
          <span className="tabular-nums">
            {results.length} of {skills.length} skills
          </span>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTags(tags.filter((t) => t !== tag))}
              className="inline-flex items-center gap-1 rounded-sm bg-stamp-wash px-1.5 py-0.5 font-mono text-[11px] text-stamp"
            >
              #{tag}
              <X className="size-3" aria-label={`Remove ${tag}`} />
            </button>
          ))}
          {filtering && (
            <button type="button" onClick={clearAll} className="text-xs text-ink-3 underline underline-offset-2 hover:text-ink">
              Clear filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="mt-10 rounded-lg border border-dashed border-rule-strong p-8 text-center">
            <p className="text-ink-2">No skills match these filters.</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-3 inline-flex h-8 items-center rounded-md border border-rule bg-card px-3 text-sm hover:border-rule-strong"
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
                    <h2 className="rounded-sm border border-rule-strong bg-card px-2 py-0.5 font-mono text-xs text-ink-2 uppercase">
                      {group.category}
                    </h2>
                    <span className="font-mono text-xs text-ink-4 tabular-nums">{group.skills.length}</span>
                    <div className="flex-1 border-t border-rule" />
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
