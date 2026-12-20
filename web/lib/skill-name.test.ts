import { describe, expect, it } from "vitest";

import { validateSkillName } from "./skill-name";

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
