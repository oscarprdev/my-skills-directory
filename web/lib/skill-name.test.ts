import { describe, expect, it } from "vitest";

import { defaultSkillName, slugify, validateOptionalSkillName, validateSkillName } from "./skill-name";

describe("validateSkillName", () => {
  it("accepts kebab-case names", () => {
    expect(validateSkillName("go-code-review")).toBeNull();
    expect(validateSkillName("  skill2 ")).toBeNull();
  });

  it("asks for a name when it is empty", () => {
    expect(validateSkillName("   ")).toBe("Enter a name.");
  });

  it("refuses capitals, spaces, underscores and doubled dashes", () => {
    for (const name of ["Go-Review", "go review", "go_review", "go--review", "-go", "go-"]) {
      expect(validateSkillName(name)).toBe("Use lowercase letters, digits and single dashes.");
    }
  });

  it("refuses names over 64 characters", () => {
    expect(validateSkillName("a".repeat(65))).toBe("That name is too long.");
    expect(validateSkillName("a".repeat(64))).toBeNull();
  });
});

describe("validateOptionalSkillName", () => {
  it("lets the name stay empty", () => {
    expect(validateOptionalSkillName("")).toBeNull();
    expect(validateOptionalSkillName("   ")).toBeNull();
  });

  it("checks a name once there is one", () => {
    expect(validateOptionalSkillName("go-review")).toBeNull();
    expect(validateOptionalSkillName("Go Review")).toBe("Use lowercase letters, digits and single dashes.");
  });
});

describe("slugify", () => {
  it("turns text into kebab-case", () => {
    expect(slugify("Go Code_Review!")).toBe("go-code-review");
    expect(slugify("  --Review--  ")).toBe("review");
  });

  it("gives an empty string when nothing usable is left", () => {
    expect(slugify("日本語")).toBe("");
  });

  it("cuts to 64 characters without leaving a trailing dash", () => {
    const slug = slugify(`${"a".repeat(63)} b`);
    expect(slug).toBe("a".repeat(63));
    expect(slugify("a".repeat(80))).toHaveLength(64);
  });
});

describe("defaultSkillName", () => {
  it("prefers the name in the SKILL.md header", () => {
    expect(defaultSkillName("---\nname: Go Review\ndescription: x\n---\n# Body", "folder")).toBe("go-review");
  });

  it("reads quoted names and Windows line endings", () => {
    expect(defaultSkillName('---\r\nname: "api-design"\r\n---\r\nBody', "folder")).toBe("api-design");
    expect(defaultSkillName("---\nname: 'api-design'\n---\n", "folder")).toBe("api-design");
  });

  it("falls back to the folder when the header has no usable name", () => {
    expect(defaultSkillName("# Just a body", "My Skill")).toBe("my-skill");
    expect(defaultSkillName("---\ndescription: x\n---\n", "my-skill")).toBe("my-skill");
    expect(defaultSkillName("---\nname:\n---\n", "my-skill")).toBe("my-skill");
  });

  it("ignores a name line that is not in the header", () => {
    expect(defaultSkillName("# Title\nname: not-this\n", "folder")).toBe("folder");
  });

  it("uses “skill” when neither gives anything", () => {
    expect(defaultSkillName("", "日本語")).toBe("skill");
  });
});
