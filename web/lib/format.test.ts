import { describe, expect, it } from "vitest";

import { formatBytes, pluralize } from "./format";

describe("pluralize", () => {
  it("uses the singular for one", () => {
    expect(pluralize(1, "file")).toBe("1 file");
  });

  it("uses the plural for zero and for many", () => {
    expect(pluralize(0, "file")).toBe("0 files");
    expect(pluralize(12, "file")).toBe("12 files");
  });

  it("accepts an irregular plural", () => {
    expect(pluralize(2, "category", "categories")).toBe("2 categories");
  });

  it("separates thousands", () => {
    expect(pluralize(10000, "skill")).toBe("10,000 skills");
  });
});

describe("formatBytes", () => {
  it("shows small sizes in bytes", () => {
    expect(formatBytes(512)).toBe("512 B");
  });

  it("shows kilobytes with one decimal", () => {
    expect(formatBytes(48230)).toBe("47.1 KB");
  });

  it("shows megabytes with one decimal", () => {
    expect(formatBytes(4.2 * 1024 * 1024)).toBe("4.2 MB");
  });
});
