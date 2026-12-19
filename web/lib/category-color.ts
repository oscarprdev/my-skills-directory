import type { CSSProperties } from "react";

// Hues spread around the oklch wheel. Category badges are the only colored element in the UI.
const HUES = [25, 60, 100, 145, 180, 220, 260, 300, 340];

/** The same category always gets the same hue, on every page. */
export function categoryStyle(category: string): CSSProperties {
  let hash = 5381;
  for (let i = 0; i < category.length; i++) hash = ((hash << 5) + hash + category.charCodeAt(i)) >>> 0;
  return { "--category-hue": HUES[hash % HUES.length] } as CSSProperties;
}
