import { describe, expect, it } from "vitest";

import { usedCategories } from "./skills-query";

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
