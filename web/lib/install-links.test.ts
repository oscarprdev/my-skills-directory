import { describe, expect, it } from "vitest";

import { checkLinks, needsRefresh, type LinkMemory } from "./install-links";

const NOW = Date.parse("2030-01-01T12:00:00Z");
const inMinutes = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();
const empty: LinkMemory = { asked: null, trusted: null };

describe("needsRefresh", () => {
  it.each([
    [60, false],
    [4, true],
    [-1, true],
  ])("for a link expiring in %i minutes is %s", (minutes, expected) => {
    expect(needsRefresh(inMinutes(minutes), NOW)).toBe(expected);
  });
});

describe("checkLinks", () => {
  it("asks for a new link only once per expiry", () => {
    const first = checkLinks(inMinutes(1), NOW, empty);
    expect(first).toMatchObject({ stale: true, refresh: true });
    expect(checkLinks(inMinutes(1), NOW, first.memory)).toMatchObject({ stale: true, refresh: false });
  });

  it("trusts a new link that already looks expired: the clock is wrong", () => {
    const first = checkLinks(inMinutes(1), NOW, empty);
    expect(checkLinks(inMinutes(2), NOW, first.memory)).toMatchObject({ stale: false, refresh: false });
  });
});
