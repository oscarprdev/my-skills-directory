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
