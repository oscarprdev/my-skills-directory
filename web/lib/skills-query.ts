import type { Skill } from "@/lib/api";

export const UNCATEGORIZED = "Uncategorized";

export type SortKey = "name" | "updated" | "files";

export const sortLabels: Record<SortKey, string> = {
  name: "Name",
  updated: "Recently updated",
  files: "Most files",
};

export type SkillQuery = {
  search: string;
  categories: string[];
  sort: SortKey;
};

export type Facet = { name: string; count: number };

/** What the import dialogs need to know about the skills already in the directory. */
export type ExistingSkill = Pick<Skill, "name" | "category">;

/** Names of the categories in use, alphabetical, to offer as suggestions. */
export function usedCategories(skills: Pick<Skill, "category">[]): string[] {
  const names = skills.map((skill) => skill.category.trim()).filter(Boolean);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
}

export function categoryOf(skill: Skill) {
  return skill.category || UNCATEGORIZED;
}

/** Every word of the search must appear in the name, description or category. */
function matchesSearch(skill: Skill, search: string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = [skill.name, skill.description, skill.category].join(" ").toLowerCase();
  return words.every((word) => haystack.includes(word));
}

/** Picking several categories shows the skills of any of them. */
export function filterSkills(skills: Skill[], query: SkillQuery) {
  return skills.filter(
    (skill) =>
      matchesSearch(skill, query.search) &&
      (query.categories.length === 0 || query.categories.includes(categoryOf(skill))),
  );
}

export function sortSkills(skills: Skill[], sort: SortKey) {
  const sorted = [...skills];
  switch (sort) {
    case "updated":
      return sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.name.localeCompare(b.name));
    case "files":
      return sorted.sort((a, b) => b.fileCount - a.fileCount || a.name.localeCompare(b.name));
    default:
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
  }
}

/** Groups keep the order of the input skills. Uncategorized always goes last. */
export function groupByCategory(skills: Skill[]) {
  const groups = new Map<string, Skill[]>();
  for (const skill of skills) {
    const key = categoryOf(skill);
    groups.set(key, [...(groups.get(key) ?? []), skill]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === UNCATEGORIZED ? 1 : b === UNCATEGORIZED ? -1 : a.localeCompare(b)))
    .map(([category, items]) => ({ category, skills: items }));
}

function countBy(values: string[]): Facet[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function categoryFacets(skills: Skill[]) {
  return countBy(skills.map(categoryOf)).sort((a, b) =>
    a.name === UNCATEGORIZED ? 1 : b.name === UNCATEGORIZED ? -1 : a.name.localeCompare(b.name),
  );
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) || date.getFullYear() < 2000 ? "No date" : dateFormat.format(date);
}
