import type { CSSProperties } from "react";

// Hues spread around the oklch wheel. Tags are the only colored element in the UI.
const HUES = [25, 60, 100, 145, 180, 220, 260, 300, 340];

/** The same tag always gets the same hue, on every page. */
export function tagStyle(tag: string): CSSProperties {
  let hash = 5381;
  for (let i = 0; i < tag.length; i++) hash = ((hash << 5) + hash + tag.charCodeAt(i)) >>> 0;
  return { "--tag-hue": HUES[hash % HUES.length] } as CSSProperties;
}
