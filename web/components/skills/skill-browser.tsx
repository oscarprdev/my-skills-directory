"use client";

import { FolderOpenIcon, GridViewIcon, ListViewIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useMemo, useRef, useState } from "react";

import { CategoryInstall } from "@/components/skills/category-install";
import { ImportMenu } from "@/components/skills/import-menu";
import { SKILL_GRID } from "@/components/skills/layout";
import { SkillCard } from "@/components/skills/skill-card";
import { SortSelect } from "@/components/skills/sort-select";
import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import type { Category, Skill } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { isSearchShortcut } from "@/lib/search-shortcut";
import {
  categoryFacets,
  filterSkills,
  groupByCategory,
  sortSkills,
  UNCATEGORIZED,
  type SortKey,
} from "@/lib/skills-query";

/** `categoryInstalls` holds the install-all commands the API offers for each category. */
export function SkillBrowser({
  skills,
  categoryInstalls,
  destination = "account",
}: {
  skills: Skill[];
  categoryInstalls: Category[];
  /** Where an import from the empty state goes. */
  destination?: "account" | "device";
}) {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("name");
  const [grouped, setGrouped] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);

  // On the document, so the shortcut works before anything on the page has focus.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const typing =
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, select, [contenteditable='true']") !== null;
      const dialogOpen = document.querySelector("[role='dialog'], [role='alertdialog']") !== null;
      if (!searchRef.current || !isSearchShortcut(event, { typing, dialogOpen })) return;
      event.preventDefault();
      searchRef.current.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const allCategories = useMemo(() => categoryFacets(skills), [skills]);
  const categoryNames = useMemo(
    () => allCategories.filter((c) => c.name !== UNCATEGORIZED).map((c) => c.name),
    [allCategories],
  );
  const installs = useMemo(() => new Map(categoryInstalls.map((c) => [c.name, c])), [categoryInstalls]);
  const results = useMemo(
    () => sortSkills(filterSkills(skills, { search, categories, sort }), sort),
    [skills, search, categories, sort],
  );
  const groups = grouped ? groupByCategory(results) : [{ category: "", skills: results }];
  const filtering = search !== "" || categories.length > 0;

  function toggleCategory(name: string) {
    setCategories((prev) => (prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]));
  }

  function clearAll() {
    setSearch("");
    setCategories([]);
  }

  if (skills.length === 0) {
    return (
      <StateMessage
        icon={FolderOpenIcon}
        title="No skills yet"
        description="Import a skill folder from your computer or from GitHub and it will show up here."
        action={
          destination === "account" ? (
            <ImportMenu destination="account" skills={[]} variant="secondary" align="center" />
          ) : (
            <ImportMenu destination="device" variant="secondary" align="center" />
          )
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-60 flex-1">
            <HugeiconsIcon
              icon={Search01Icon}
              strokeWidth={2}
              aria-hidden
              className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search skills"
              placeholder="Search skills"
              autoComplete="off"
              spellCheck={false}
              className="ps-9 pe-10"
            />
            <Kbd className="absolute end-3 top-1/2 -translate-y-1/2">/</Kbd>
          </div>
          <SortSelect value={sort} onChange={setSort} />
          <div className="flex items-center gap-1" role="group" aria-label="Layout">
            <Button
              variant={grouped ? "secondary" : "ghost"}
              size="icon"
              aria-label="Group by category"
              aria-pressed={grouped}
              onClick={() => setGrouped(true)}
            >
              <HugeiconsIcon icon={ListViewIcon} strokeWidth={2} />
            </Button>
            <Button
              variant={grouped ? "ghost" : "secondary"}
              size="icon"
              aria-label="Show as one grid"
              aria-pressed={!grouped}
              onClick={() => setGrouped(false)}
            >
              <HugeiconsIcon icon={GridViewIcon} strokeWidth={2} />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Categories">
          {allCategories.map((cat) => {
            const active = categories.includes(cat.name);
            return (
              <Button
                key={cat.name}
                variant={active ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={active}
                className="aria-pressed:border-brand/50"
                onClick={() => toggleCategory(cat.name)}
              >
                {cat.name}
                <span className="text-xs text-muted-foreground tabular-nums">{cat.count}</span>
              </Button>
            );
          })}
        </div>

        <div className="flex min-h-8 flex-wrap items-center gap-2">
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {filtering
              ? `${results.length} of ${pluralize(skills.length, "skill")}`
              : pluralize(skills.length, "skill")}
          </p>
          {filtering && (
            <Button variant="ghost" size="xs" className="text-muted-foreground" onClick={clearAll}>
              Clear filters
            </Button>
          )}
          {!grouped && categories.length === 1 && installs.get(categories[0]) && (
            <div className="ms-auto">
              <CategoryInstall category={installs.get(categories[0])!} />
            </div>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <StateMessage
          icon={Search01Icon}
          title={search.trim() ? `No skills match “${search.trim()}”` : "No skills in these categories"}
          description={
            search.trim() && categories.length > 0
              ? "Try different words, or clear the search and categories."
              : search.trim()
                ? "Try fewer or different words."
                : "Pick other categories, or clear them to see every skill."
          }
          action={
            <Button variant="secondary" onClick={clearAll}>
              Clear filters
            </Button>
          }
        />
      ) : (
        groups.map((group) => (
          <section
            key={group.category || "all"}
            aria-label={grouped ? group.category : "Skills"}
            className="flex flex-col gap-4"
          >
            {grouped && (
              <div className="flex min-h-8 items-center justify-between gap-3">
                <h2 className="truncate text-sm font-medium">
                  {group.category}
                  <span className="font-normal text-muted-foreground tabular-nums"> · {group.skills.length}</span>
                </h2>
                {installs.get(group.category) && <CategoryInstall category={installs.get(group.category)!} />}
              </div>
            )}
            <ul className={SKILL_GRID}>
              {group.skills.map((skill) => (
                <li key={skill.name}>
                  <SkillCard skill={skill} categories={categoryNames} showCategory={!grouped} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
