import type { Skill } from "@/lib/api";
import { entryKey, type SkillEntry } from "@/lib/skill-entry";

export const UNCATEGORIZED = "Uncategorized";

export type SortKey = "name" | "updated" | "files";

export const sortLabels: Record<SortKey, string> = {
  name: "Name",
  updated: "Recently updated",
  files: "Most files",
};

/** Where the skills of the overview come from. */
export type SourceFilter = "all" | "device" | "account" | "users";

export const sourceLabels: Record<SourceFilter, string> = {
  all: "All",
  device: "On this device",
  account: "Your account",
  users: "From users",
};

/** The `?from=` value. What is unknown, or not open to a guest, shows everything. */
export function parseSource(value: string | null, signedIn: boolean): SourceFilter {
  if (value === "device" || value === "users") return value;
  return value === "account" && signedIn ? value : "all";
}

export function filterBySource(entries: SkillEntry[], from: SourceFilter) {
  if (from === "all") return entries;
  const source = from === "users" ? "user" : from;
  return entries.filter((entry) => entry.source === source);
}

export type SkillQuery = {
  search: string;
  categories: string[];
  sort: SortKey;
  from: SourceFilter;
};

export type Facet = { name: string; count: number };

/** What the import dialogs need to know about the skills already in the directory. */
export type ExistingSkill = Pick<Skill, "name" | "category">;

/** Names of the categories in use, alphabetical, to offer as suggestions. */
export function usedCategories(skills: Pick<Skill, "category">[]): string[] {
  const names = skills.map((skill) => skill.category.trim()).filter(Boolean);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
}

export function categoryOf(skill: Pick<Skill, "category">) {
  return skill.category || UNCATEGORIZED;
}

/** Every word of the search must appear in the name, description, category or author's name. */
function matchesSearch(entry: SkillEntry, search: string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const { name, description, category } = entry.skill;
  const author = entry.source === "user" ? entry.skill.author.displayName : "";
  const haystack = [name, description, category, author].join(" ").toLowerCase();
  return words.every((word) => haystack.includes(word));
}

/** Picking several categories shows the skills of any of them. */
export function filterSkills(entries: SkillEntry[], query: SkillQuery) {
  return filterBySource(entries, query.from).filter(
    (entry) =>
      matchesSearch(entry, query.search) &&
      (query.categories.length === 0 || query.categories.includes(categoryOf(entry.skill))),
  );
}

function byName(a: SkillEntry, b: SkillEntry) {
  return a.skill.name.localeCompare(b.skill.name) || entryKey(a).localeCompare(entryKey(b));
}

export function sortSkills(entries: SkillEntry[], sort: SortKey) {
  const sorted = [...entries];
  switch (sort) {
    case "updated":
      return sorted.sort((a, b) => b.skill.updatedAt.localeCompare(a.skill.updatedAt) || byName(a, b));
    case "files":
      return sorted.sort((a, b) => b.skill.fileCount - a.skill.fileCount || byName(a, b));
    default:
      return sorted.sort(byName);
  }
}

/** Groups keep the order of the input entries. Uncategorized always goes last. */
export function groupByCategory(entries: SkillEntry[]) {
  const groups = new Map<string, SkillEntry[]>();
  for (const entry of entries) {
    const key = categoryOf(entry.skill);
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === UNCATEGORIZED ? 1 : b === UNCATEGORIZED ? -1 : a.localeCompare(b)))
    .map(([category, items]) => ({ category, entries: items }));
}

function countBy(values: string[]): Facet[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function categoryFacets(skills: Pick<Skill, "category">[]) {
  return countBy(skills.map(categoryOf)).sort((a, b) =>
    a.name === UNCATEGORIZED ? 1 : b.name === UNCATEGORIZED ? -1 : a.name.localeCompare(b.name),
  );
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) || date.getFullYear() < 2000 ? "No date" : dateFormat.format(date);
}
