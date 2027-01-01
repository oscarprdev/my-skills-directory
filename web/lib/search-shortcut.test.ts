import { describe, expect, it } from "vitest";

import { isSearchShortcut } from "./search-shortcut";

const press = { key: "/", ctrlKey: false, metaKey: false, altKey: false, defaultPrevented: false };
const page = { typing: false, dialogOpen: false };

describe("isSearchShortcut", () => {
  it("takes a plain slash pressed on the page", () => {
    expect(isSearchShortcut(press, page)).toBe(true);
  });

  it("leaves other keys, chords and handled events alone", () => {
    expect(isSearchShortcut({ ...press, key: "a" }, page)).toBe(false);
    expect(isSearchShortcut({ ...press, metaKey: true }, page)).toBe(false);
    expect(isSearchShortcut({ ...press, ctrlKey: true }, page)).toBe(false);
    expect(isSearchShortcut({ ...press, altKey: true }, page)).toBe(false);
    expect(isSearchShortcut({ ...press, defaultPrevented: true }, page)).toBe(false);
  });

  it("does nothing while typing or with a dialog open", () => {
    expect(isSearchShortcut(press, { ...page, typing: true })).toBe(false);
    expect(isSearchShortcut(press, { ...page, dialogOpen: true })).toBe(false);
  });
});
