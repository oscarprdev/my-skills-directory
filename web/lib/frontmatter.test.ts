import { describe, expect, it } from "vitest";

import { splitFrontmatter } from "./frontmatter";

describe("splitFrontmatter", () => {
  it("joins a block description into one line", () => {
    const text = "---\nname: a\ndescription: >\n  Writes notes\n  from commits.\n---\nBody";
    expect(splitFrontmatter(text)).toEqual({ name: "a", description: "Writes notes from commits.", body: "Body" });
  });

  it("leaves a file without frontmatter as it is", () => {
    expect(splitFrontmatter("# Title")).toEqual({ body: "# Title" });
  });
});
