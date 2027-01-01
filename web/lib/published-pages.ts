// Published skills arrive newest first, a page at a time. A new publication shifts the offsets, so a
// later page can repeat a skill.

import type { PublishedSkill } from "@/lib/api";

export const PUBLISHED_PAGE_SIZE = 200;

const key = (skill: PublishedSkill) => `${skill.author.id}/${skill.name}`;

/** `loaded` followed by what is new in `next`. A skill is its author and name together. */
export function appendSkills(loaded: PublishedSkill[], next: PublishedSkill[]): PublishedSkill[] {
  const seen = new Set(loaded.map(key));
  return [...loaded, ...next.filter((skill) => !seen.has(key(skill)))];
}
