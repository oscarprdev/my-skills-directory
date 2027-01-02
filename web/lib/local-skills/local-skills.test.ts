import { describe, expect, it } from "vitest";

import type { NamedSkill } from "../skill-folders";
import { LocalSkills, SkillExistsError, type LocalFile, type LocalSkill, type LocalSkillStore } from "./local-skills";

class MemoryStore implements LocalSkillStore {
  private readonly skills = new Map<string, { skill: LocalSkill; files: LocalFile[] }>();
  /** Makes the next write fail as a full browser does. */
  full = false;

  async list() {
    return [...this.skills.values()].map(({ skill }) => skill);
  }

  async get(name: string) {
    const found = this.skills.get(name);
    return found ? { skill: found.skill, files: found.files.map(({ path, size }) => ({ path, size })) } : null;
  }

  async file(name: string, path: string) {
    return this.skills.get(name)?.files.find((file) => file.path === path)?.data ?? null;
  }

  async put(skill: LocalSkill, files: LocalFile[]) {
    if (this.full) throw Object.assign(new Error("full"), { name: "QuotaExceededError" });
    this.skills.set(skill.name, { skill, files });
  }

  async remove(name: string) {
    this.skills.delete(name);
  }
}

function picked(description: string): NamedSkill {
  const file = new File([`---\nname: notes\ndescription: ${description}\n---\n`], "SKILL.md");
  return {
    id: "notes",
    folder: "notes",
    defaultName: "notes",
    files: [{ path: "notes/SKILL.md", file }],
    bytes: file.size,
    problem: null,
  };
}

const meta = { name: "", category: "", overwrite: false };

describe("LocalSkills", () => {
  it("replaces a skill of the same name only when asked to", async () => {
    const skills = new LocalSkills(new MemoryStore());
    await skills.save(picked("first"), meta);

    await expect(skills.save(picked("second"), meta)).rejects.toThrow(SkillExistsError);
    await skills.save(picked("second"), { ...meta, overwrite: true });

    expect(await skills.list()).toMatchObject([{ name: "notes", description: "second" }]);
  });

  it("says that the browser is out of space", async () => {
    const store = new MemoryStore();
    store.full = true;
    await expect(new LocalSkills(store).save(picked("a"), meta)).rejects.toThrow("out of space");
  });
});
