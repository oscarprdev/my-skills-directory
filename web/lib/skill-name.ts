export const MAX_SKILL_NAME_LENGTH = 64;

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The message to show for a name the API would refuse, or null when it is fine. */
export function validateSkillName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Enter a name.";
  if (trimmed.length > MAX_SKILL_NAME_LENGTH) return "That name is too long.";
  if (!KEBAB_CASE.test(trimmed)) return "Use lowercase letters, digits and single dashes.";
  return null;
}

/** Like `validateSkillName`, for fields where leaving the name empty is fine. */
export function validateOptionalSkillName(name: string): string | null {
  return name.trim() ? validateSkillName(name) : null;
}

/** Lowercase kebab-case, at most 64 characters, or "" when nothing usable is left. Mirrors the API's slug. */
export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");
  return slug.slice(0, MAX_SKILL_NAME_LENGTH).replace(/-+$/, "");
}

const FRONTMATTER = /^---\n([\s\S]*?)\n---(?:\n|$)/;
const NAME_LINE = /^name:[ \t]*(.*)$/m;

/** The `name` in a SKILL.md header, or "" when there is none. */
function frontmatterName(markdown: string): string {
  const text = markdown.replace(/^﻿/, "").replaceAll("\r\n", "\n");
  const header = FRONTMATTER.exec(text)?.[1];
  const raw = header ? (NAME_LINE.exec(header)?.[1] ?? "") : "";
  return raw.trim().replace(/^(["'])(.*)\1$/, "$2");
}

/**
 * The name the API gives an uploaded skill when none is typed: the SKILL.md header name, then the
 * folder name. Knowing it up front lets the upload say whether a skill will replace an existing one.
 */
export function defaultSkillName(skillMarkdown: string, folder: string): string {
  return slugify(frontmatterName(skillMarkdown)) || slugify(folder) || "skill";
}
