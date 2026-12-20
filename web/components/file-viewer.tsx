"use client";

import { FileCode2, FileText, Folder } from "lucide-react";
import { useEffect, useState } from "react";

import { Markdown, splitFrontmatter } from "@/components/markdown";
import type { SkillFile } from "@/lib/api";
import { cn } from "@/lib/cn";

type TreeNode = { name: string; path: string; children: TreeNode[]; file?: SkillFile };

function buildTree(files: SkillFile[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", children: [] };
  for (const file of files) {
    const parts = file.path.split("/");
    let node = root;
    parts.forEach((part, i) => {
      const path = parts.slice(0, i + 1).join("/");
      let child = node.children.find((c) => c.name === part);
      if (!child) {
        child = { name: part, path, children: [] };
        node.children.push(child);
      }
      if (i === parts.length - 1) child.file = file;
      node = child;
    });
  }
  // SKILL.md first, then folders, then files, alphabetically.
  const order = (n: TreeNode) => (n.path === "SKILL.md" ? 0 : n.file ? 2 : 1);
  const sort = (nodes: TreeNode[]): TreeNode[] =>
    nodes
      .sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name))
      .map((n) => ({ ...n, children: sort(n.children) }));
  return sort(root.children);
}

function formatSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}

export function FileTree({
  files,
  selected,
  onSelect,
}: {
  files: SkillFile[];
  selected: string;
  onSelect: (path: string) => void;
}) {
  const render = (nodes: TreeNode[], depth: number) =>
    nodes.map((node) =>
      node.file ? (
        <li key={node.path}>
          <button
            type="button"
            onClick={() => onSelect(node.path)}
            aria-current={selected === node.path ? "true" : undefined}
            style={{ paddingLeft: `${depth * 14 + 8}px` }}
            className={cn(
              "flex w-full items-center gap-2 rounded py-1 pr-2 text-left font-mono text-xs text-foreground/80 hover:bg-accent",
              selected === node.path && "bg-accent text-foreground",
            )}
          >
            {node.name.endsWith(".md") ? (
              <FileText className="size-3.5 shrink-0 text-muted-foreground/70" />
            ) : (
              <FileCode2 className="size-3.5 shrink-0 text-muted-foreground/70" />
            )}
            <span className="truncate">{node.name}</span>
            <span className="ml-auto shrink-0 text-[10px] text-muted-foreground/70 tabular-nums">
              {formatSize(node.file.size)}
            </span>
          </button>
        </li>
      ) : (
        <li key={node.path}>
          <div
            style={{ paddingLeft: `${depth * 14 + 8}px` }}
            className="flex items-center gap-2 py-1 font-mono text-xs text-muted-foreground"
          >
            <Folder className="size-3.5 shrink-0" />
            {node.name}/
          </div>
          <ul>{render(node.children, depth + 1)}</ul>
        </li>
      ),
    );

  return <ul className="flex flex-col gap-px">{render(buildTree(files), 0)}</ul>;
}

/** Shows one file: Markdown is rendered (with the SKILL.md header as a title block), anything else as code. */
export function FileContent({ path, content }: { path: string; content: string }) {
  if (!path.endsWith(".md")) {
    return (
      <pre className="overflow-x-auto rounded-md border border-border/50 bg-muted p-4 font-mono text-[13px] leading-relaxed text-foreground/80">
        {content}
      </pre>
    );
  }
  const { name, description, body } = splitFrontmatter(content);
  return (
    <div>
      {(name || description) && (
        <div className="mb-6 rounded-md border border-border bg-popover p-4">
          <p className="font-mono text-[11px] text-muted-foreground/70 uppercase">Frontmatter</p>
          {name && <p className="mt-1 font-mono text-sm text-foreground">{name}</p>}
          {description && <p className="mt-1 text-sm text-pretty text-foreground/80">{description}</p>}
        </div>
      )}
      <Markdown>{body}</Markdown>
    </div>
  );
}

/**
 * Loads and caches file contents on demand. Bump `version` when the files may have changed
 * (for example after the agent writes) to drop the cache.
 */
export function useFileContents(load: (path: string) => Promise<string>, path: string, version = 0) {
  const key = `${version}:${path}`;
  const [cache, setCache] = useState<Record<string, { content?: string; error?: string }>>({});

  useEffect(() => {
    if (!path || cache[key]) return;
    let cancelled = false;
    load(path).then(
      (content) => !cancelled && setCache((c) => ({ ...c, [key]: { content } })),
      (err: Error) => !cancelled && setCache((c) => ({ ...c, [key]: { error: err.message } })),
    );
    return () => {
      cancelled = true;
    };
  }, [key, path, load, cache]);

  const entry = cache[key];
  return { content: entry?.content, error: entry?.error, loading: !entry };
}
