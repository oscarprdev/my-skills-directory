const FRONTMATTER = /^---\n([\s\S]*?)\n---(?:\n|$)/;
const BLOCK_MARKERS = new Set([">", "|", ">-", "|-"]);

/** One header field. Block values ("description: >") are joined into one line. */
function field(header: string, key: string): string | undefined {
  const match = new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(header);
  if (!match) return undefined;
  const value = match[1].trim();
  if (!BLOCK_MARKERS.has(value)) return value.replace(/^(["'])(.*)\1$/, "$2");

  const lines: string[] = [];
  for (const line of header
    .slice(match.index + match[0].length)
    .split("\n")
    .slice(1)) {
    if (!/^\s+/.test(line)) break;
    lines.push(line.trim());
  }
  return lines.join(" ");
}

/** Splits a "---" YAML header from a Markdown file and reads its name and description. */
export function splitFrontmatter(text: string): { name?: string; description?: string; body: string } {
  const normalized = text.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  const match = FRONTMATTER.exec(normalized);
  if (!match) return { body: normalized };
  return {
    name: field(match[1], "name"),
    description: field(match[1], "description"),
    body: normalized.slice(match[0].length),
  };
}
