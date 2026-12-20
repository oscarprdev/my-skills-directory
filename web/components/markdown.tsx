import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-catalog", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}

/** Splits a "---" YAML header from a Markdown file and reads its name and description. */
export function splitFrontmatter(text: string): { name?: string; description?: string; body: string } {
  const normalized = text.replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(normalized);
  if (!match) return { body: normalized };
  const header = match[1];
  const field = (key: string) => {
    const m = new RegExp(`^${key}:\\s*(.*)$`, "m").exec(header);
    if (!m) return undefined;
    const value = m[1].trim();
    if (value === ">" || value === "|" || value === ">-" || value === "|-") {
      const rest = header.slice(header.indexOf(m[0]) + m[0].length).split("\n");
      const lines: string[] = [];
      for (const line of rest.slice(1)) {
        if (!/^\s+/.test(line)) break;
        lines.push(line.trim());
      }
      return lines.join(" ");
    }
    return value.replace(/^["']|["']$/g, "");
  };
  return { name: field("name"), description: field("description"), body: normalized.slice(match[0].length) };
}
