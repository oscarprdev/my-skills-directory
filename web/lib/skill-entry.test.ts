import { describe, expect, it } from "vitest";

import type { Viewer } from "./auth/gate";
import { canUnpublish, entryKey } from "./skill-entry";

const viewer = (id: string, role = "member"): Viewer => ({
  kind: "user",
  session: {
    user: { id, email: "a@b.c", name: "Ada", emailVerified: true },
    session: { id: "s1", expiresAt: "2030-01-01T00:00:00Z" },
    app: { id: "app", slug: "my-skills-directory", name: "Skills", role, permissions: [] },
  },
});

const skill = {
  name: "notes",
  description: "",
  category: "",
  fileCount: 1,
  updatedAt: "2030-01-01T00:00:00Z",
};

describe("entryKey", () => {
  it("tells apart skills of the same name from two sources", () => {
    const device = entryKey({ source: "device", skill: { ...skill, bytes: 1 } });
    const user = entryKey({
      source: "user",
      skill: {
        ...skill,
        publishedAt: skill.updatedAt,
        author: { id: "u2", displayName: "Bo" },
        warningCount: 0,
        install: { project: "", global: "" },
        archiveUrl: "",
      },
    });
    expect([device, user]).toEqual(["device:notes", "user:u2/notes"]);
  });
});

describe("canUnpublish", () => {
  it("allows the publisher", () => {
    expect(canUnpublish(viewer("u1"), { id: "u1" })).toBe(true);
  });

  it("refuses everyone else, admins, guests and unknown visitors included", () => {
    expect(canUnpublish(viewer("u2", "admin"), { id: "u1" })).toBe(false);
    expect(canUnpublish({ kind: "guest", sessionEnded: false }, { id: "u1" })).toBe(false);
    expect(canUnpublish({ kind: "unavailable" }, { id: "u1" })).toBe(false);
  });
});
