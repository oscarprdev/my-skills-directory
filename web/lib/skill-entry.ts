// One list, three sources. Names repeat across sources and users, so a mixed list is never keyed or
// linked by name alone.

import type { Author, PublishedSkill, Skill } from "@/lib/api";
import type { Viewer } from "@/lib/auth/gate";
import type { LocalSkill } from "@/lib/local-skills/local-skills";

export type SkillEntry =
  | { source: "account"; skill: Skill }
  | { source: "device"; skill: LocalSkill }
  | { source: "user"; skill: PublishedSkill };

export function entryKey(entry: SkillEntry): string {
  return entry.source === "user"
    ? `user:${entry.skill.author.id}/${entry.skill.name}`
    : `${entry.source}:${entry.skill.name}`;
}

const enc = encodeURIComponent;

export function userHref(userId: string): string {
  return `/users/${enc(userId)}`;
}

export function publishedHref(userId: string, name: string): string {
  return `${userHref(userId)}/skills/${enc(name)}`;
}

export function entryHref(entry: SkillEntry): string {
  switch (entry.source) {
    case "account":
      return `/skills/${enc(entry.skill.name)}`;
    case "device":
      return `/local/${enc(entry.skill.name)}`;
    case "user":
      return publishedHref(entry.skill.author.id, entry.skill.name);
  }
}

/**
 * Only the publisher can remove a published skill. The app role and permissions never count, and the
 * API decides in the end.
 */
export function canUnpublish(viewer: Viewer, author: Pick<Author, "id">): boolean {
  return viewer.kind === "user" && viewer.session.user.id === author.id;
}
