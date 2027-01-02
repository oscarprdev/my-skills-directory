import { describe, expect, it } from "vitest";

import type { SkillEntry } from "./skill-entry";
import { filterSkills, usedCategories, type SkillQuery } from "./skills-query";

describe("usedCategories", () => {
  it("lists each category once, alphabetically", () => {
    const skills = [{ category: "Writing" }, { category: "Code" }, { category: "Writing" }, { category: "Data" }];
    expect(usedCategories(skills)).toEqual(["Code", "Data", "Writing"]);
  });

  it("leaves out skills without a category", () => {
    expect(usedCategories([{ category: "" }, { category: "  " }, { category: "Code" }])).toEqual(["Code"]);
  });

  it("gives an empty list when no skill has a category", () => {
    expect(usedCategories([])).toEqual([]);
  });
});

const base = { description: "", category: "", fileCount: 1, updatedAt: "2030-01-01T00:00:00Z" };
const entries: SkillEntry[] = [
  { source: "device", skill: { ...base, name: "mine", bytes: 1 } },
  {
    source: "user",
    skill: {
      ...base,
      name: "theirs",
      publishedAt: base.updatedAt,
      author: { id: "u2", displayName: "Ada Lovelace" },
      warningCount: 0,
      install: { project: "", global: "" },
      archiveUrl: "",
    },
  },
];
const query: SkillQuery = { search: "", categories: [], sort: "name", from: "all" };
const names = (changes: Partial<SkillQuery>) =>
  filterSkills(entries, { ...query, ...changes }).map((entry) => entry.skill.name);

describe("filterSkills", () => {
  it("shows only other users' skills under From users", () => {
    expect(names({ from: "users" })).toEqual(["theirs"]);
  });

  it("finds a skill by its author's name", () => {
    expect(names({ search: "lovelace" })).toEqual(["theirs"]);
  });
});
