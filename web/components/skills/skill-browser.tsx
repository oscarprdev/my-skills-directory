"use client";

import { FolderOpenIcon, GridViewIcon, ListViewIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { RetryButton } from "@/components/retry-button";
import { CategoryInstall } from "@/components/skills/category-install";
import { ImportMenu } from "@/components/skills/import-menu";
import { SKILL_GRID } from "@/components/skills/layout";
import { LoadMore } from "@/components/skills/load-more";
import { SkillBrowserSkeleton } from "@/components/skills/skill-browser-skeleton";
import { SkillCard } from "@/components/skills/skill-card";
import { SortSelect } from "@/components/skills/sort-select";
import { StaleLink } from "@/components/skills/stale-link";
import { useFreshLinks, type FreshLinks } from "@/components/skills/use-fresh-links";
import { usePublishedPages } from "@/components/skills/use-published-pages";
import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import type { Category, Page, PublishedSkill, Skill } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { earliestExpiry } from "@/lib/install-links";
import { useLocalSkills } from "@/lib/local-skills/use-local-skills";
import { isSearchShortcut } from "@/lib/search-shortcut";
import { entryKey, type SkillEntry } from "@/lib/skill-entry";
import {
  categoryFacets,
  filterBySource,
  filterSkills,
  groupByCategory,
  parseSource,
  sortSkills,
  sourceLabels,
  usedCategories,
  type SortKey,
  type SourceFilter,
} from "@/lib/skills-query";

/** The signed-in user's skills, or why there are none to show. */
export type AccountSource =
  | { status: "ready"; skills: Skill[] }
  | { status: "error"; message: string }
  | { status: "guest"; sessionEnded: boolean }
  | { status: "unavailable" };

/** The first page of what other users published. */
export type PublishedSource =
  | { status: "ready"; page: Page<PublishedSkill>; excludeAuthor?: string }
  | { status: "error"; message: string };

const SOURCES: SourceFilter[] = ["all", "device", "account", "users"];

/**
 * The overview: skills of this browser, of the account and of other users, in one list.
 * `categoryInstalls` holds the install-all commands the API offers for each category of the account.
 */
export function SkillBrowser({
  account,
  published,
  categoryInstalls,
}: {
  account: AccountSource;
  published: PublishedSource;
  categoryInstalls: Category[];
}) {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("name");
  const [grouped, setGrouped] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);
  const local = useLocalSkills();
  const searchParams = useSearchParams();
  const signedIn = account.status === "ready" || account.status === "error";
  const from = parseSource(searchParams.get("from"), signedIn);
  const pages = usePublishedPages(published.status === "ready" ? published.page : null, {
    excludeAuthor: published.status === "ready" ? published.excludeAuthor : undefined,
  });

  const links = useFreshLinks(
    earliestExpiry(account.status === "ready" ? [...account.skills, ...categoryInstalls] : []),
  );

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

  const accountSkills = account.status === "ready" ? account.skills : NO_SKILLS;
  const entries: SkillEntry[] = [
    ...(local.status === "ready" ? local.skills.map((skill) => ({ source: "device" as const, skill })) : []),
    ...accountSkills.map((skill) => ({ source: "account" as const, skill })),
    ...pages.items.map((skill) => ({ source: "user" as const, skill })),
  ];
  const inSource = filterBySource(entries, from);
  const facets = categoryFacets(inSource.map((entry) => entry.skill));
  // A category picked under another source has no pill here, so it must not filter either.
  const selected = categories.filter((name) => facets.some((facet) => facet.name === name));
  const results = sortSkills(filterSkills(entries, { search, categories: selected, sort, from }), sort);
  const groups = grouped ? groupByCategory(results) : [{ category: "", entries: results }];
  const filtering = search !== "" || selected.length > 0;
  const categoryNames = usedCategories(accountSkills);
  const installs = new Map(categoryInstalls.map((category) => [category.name, category]));
  const showsPublished = from === "all" || from === "users";
  const destination = account.status === "guest" ? "device" : signedIn ? "account" : null;

  const counts: Record<SourceFilter, number> = {
    all: entries.length - pages.items.length + pages.total,
    device: filterBySource(entries, "device").length,
    account: accountSkills.length,
    users: pages.total,
  };

  function toggleCategory(name: string) {
    setCategories((prev) => (prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]));
  }

  function clearAll() {
    setSearch("");
    setCategories([]);
  }

  const importAction =
    destination === "account" ? (
      <ImportMenu destination="account" skills={accountSkills} variant="secondary" align="center" />
    ) : destination === "device" ? (
      <ImportMenu destination="device" variant="secondary" align="center" />
    ) : undefined;

  const notices = (
    <>
      {account.status === "guest" && account.sessionEnded && (
        <Notice
          action={
            <Button variant="secondary" size="sm" render={<Link href="/login" />}>
              Sign in
            </Button>
          }
        >
          Your session ended. Sign in to see the skills in your account.
        </Notice>
      )}
      {links.status !== "fresh" && (
        <div className="surface flex rounded-2xl p-4">
          <StaleLink links={links} />
        </div>
      )}
      {account.status === "unavailable" && (
        <Notice action={<RetryButton />}>
          The sign-in service didn't answer, so the skills in your account can't be loaded. You haven't been signed out.
        </Notice>
      )}
      {account.status === "error" && (
        <Notice action={<RetryButton />}>Can't load the skills in your account. {account.message}</Notice>
      )}
      {published.status === "error" && (
        <Notice action={<RetryButton />}>Can't load the skills from other users. {published.message}</Notice>
      )}
      {local.status === "error" && <Notice>Can't read this device's skills. {local.message}</Notice>}
    </>
  );
  const failed =
    account.status === "error" ||
    account.status === "unavailable" ||
    published.status === "error" ||
    local.status === "error";

  if (entries.length === 0) {
    // The browser's skills are still being read, so it is too soon to say there are none.
    if (local.status === "loading") return <SkillBrowserSkeleton />;
    return (
      <div className="flex flex-col gap-4">
        {notices}
        {!failed && (
          <StateMessage
            icon={FolderOpenIcon}
            title="No skills yet"
            description={
              destination === "account"
                ? "Import a skill folder from your computer or from GitHub and it will show up here."
                : "Import a skill folder from your computer and it will show up here."
            }
            action={importAction}
          />
        )}
      </div>
    );
  }

  const loadMore = showsPublished && pages.hasMore && (
    <LoadMore
      shown={pages.items.length}
      total={pages.total}
      pending={pages.pending}
      error={pages.error}
      onLoad={pages.loadMore}
    />
  );

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        {notices}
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

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Source">
          {SOURCES.filter((source) => source !== "account" || signedIn).map((source) => (
            <Pill
              key={source}
              active={from === source}
              count={counts[source]}
              onClick={() => chooseSource(source)}
              label={sourceLabels[source]}
            />
          ))}
        </div>

        {facets.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Categories">
            {facets.map((facet) => (
              <Pill
                key={facet.name}
                active={selected.includes(facet.name)}
                count={facet.count}
                onClick={() => toggleCategory(facet.name)}
                label={facet.name}
              />
            ))}
          </div>
        )}

        <div className="flex min-h-8 flex-wrap items-center gap-2">
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {filtering
              ? `${results.length} of ${pluralize(inSource.length, "skill")}`
              : pluralize(inSource.length, "skill")}
          </p>
          {filtering && (
            <Button variant="ghost" size="xs" className="text-muted-foreground" onClick={clearAll}>
              Clear filters
            </Button>
          )}
          {!grouped && selected.length === 1 && results.some((entry) => entry.source === "account") && (
            <div className="ms-auto">
              <AccountInstall category={installs.get(selected[0])} links={links} />
            </div>
          )}
        </div>
      </div>

      {inSource.length === 0 ? (
        <EmptySource from={from} failed={failed} destination={destination} action={importAction} />
      ) : results.length === 0 ? (
        <StateMessage
          icon={Search01Icon}
          title={search.trim() ? `No skills match “${search.trim()}”` : "No skills in these categories"}
          description={
            showsPublished && pages.hasMore
              ? `Only the ${pages.items.length.toLocaleString("en")} loaded skills from other users were searched.`
              : search.trim() && selected.length > 0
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
                  <span className="font-normal text-muted-foreground tabular-nums"> · {group.entries.length}</span>
                </h2>
                {group.entries.some((entry) => entry.source === "account") && (
                  <AccountInstall category={installs.get(group.category)} links={links} />
                )}
              </div>
            )}
            <ul className={SKILL_GRID}>
              {group.entries.map((entry) => (
                <li key={entryKey(entry)}>
                  <SkillCard
                    entry={entry}
                    categories={categoryNames}
                    showCategory={!grouped}
                    linkStatus={links.status}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {loadMore}
    </div>
  );
}

const NO_SKILLS: Skill[] = [];

function chooseSource(next: SourceFilter) {
  // The router follows the native history, so this updates `useSearchParams` without a request.
  window.history.replaceState(null, "", next === "all" ? window.location.pathname : `?from=${next}`);
}

/** Installs the account's skills of a category: other users' skills are installed one by one. */
function AccountInstall({ category, links }: { category: Category | undefined; links: FreshLinks }) {
  return category ? (
    <CategoryInstall category={category} label={`Install your ${category.count}`} links={links} />
  ) : null;
}

function Pill({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      size="sm"
      aria-pressed={active}
      className="aria-pressed:border-brand/50"
      onClick={onClick}
    >
      {label}
      <span className="text-xs text-muted-foreground tabular-nums">{count}</span>
    </Button>
  );
}

/** One source failed or can't be shown. The others stay. */
function Notice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div role="status" className="surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
      <p className="min-w-0 text-sm text-pretty text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}

function EmptySource({
  from,
  failed,
  destination,
  action,
}: {
  from: SourceFilter;
  failed: boolean;
  destination: "account" | "device" | null;
  action: ReactNode;
}) {
  // The notice above already says why it is empty.
  if (failed) return null;
  if (from === "device") {
    return (
      <StateMessage
        icon={FolderOpenIcon}
        title="Nothing on this device"
        description={
          destination === "device"
            ? "Import a skill folder from your computer to keep it in this browser."
            : "Skills imported while signed out are kept in this browser and show up here."
        }
        action={destination === "device" ? action : undefined}
      />
    );
  }
  if (from === "account") {
    return (
      <StateMessage
        icon={FolderOpenIcon}
        title="No skills in your account"
        description="Import a skill folder from your computer or from GitHub."
        action={action}
      />
    );
  }
  return (
    <StateMessage
      icon={FolderOpenIcon}
      title="No published skills yet"
      description="Skills that other users publish show up here."
    />
  );
}
