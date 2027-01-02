"use client";

import { File01Icon, FileScriptIcon, Folder01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";

import { Markdown } from "@/components/markdown";
import { SkeletonLine } from "@/components/skeleton-line";
import { Skeleton } from "@/components/ui/skeleton";
import type { SkillFile } from "@/lib/api";
import { formatBytes } from "@/lib/format";
import { splitFrontmatter } from "@/lib/frontmatter";
import { cn } from "@/lib/utils";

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
            style={{ paddingInlineStart: `${depth * 14 + 12}px` }}
            className={cn(
              "flex w-full min-w-0 items-center gap-2.5 rounded-xl py-2 pe-3 text-start text-sm transition-colors outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring",
              selected === node.path && "bg-accent inset-shadow-[2px_0_0_0_var(--brand)]",
            )}
          >
            <HugeiconsIcon
              icon={node.name.endsWith(".md") ? File01Icon : FileScriptIcon}
              strokeWidth={1.5}
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="truncate">
              <bdi>{node.name}</bdi>
            </span>
            <span className="ms-auto shrink-0 text-xs text-muted-foreground tabular-nums">
              {formatBytes(node.file.size)}
            </span>
          </button>
        </li>
      ) : (
        <li key={node.path}>
          <div
            style={{ paddingInlineStart: `${depth * 14 + 12}px` }}
            className="flex min-w-0 items-center gap-2.5 py-2 text-sm text-muted-foreground"
          >
            <HugeiconsIcon icon={Folder01Icon} strokeWidth={1.5} aria-hidden className="size-4 shrink-0" />
            <span className="truncate">
              <bdi>{node.name}</bdi>
            </span>
          </div>
          <ul>{render(node.children, depth + 1)}</ul>
        </li>
      ),
    );

  return <ul className="flex flex-col gap-0.5">{render(buildTree(files), 0)}</ul>;
}

/**
 * The tree while the files load. SKILL.md is always first and selected, so it's real; the rows
 * share the tree's 36px height (8px padding either side of a 20px line).
 */
export function FileTreeSkeleton() {
  return (
    <ul className="flex flex-col gap-0.5" aria-hidden>
      <li>
        <div className="flex items-center gap-2.5 rounded-xl bg-accent py-2 ps-3 pe-3 text-sm">
          <HugeiconsIcon icon={File01Icon} strokeWidth={1.5} className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">SKILL.md</span>
          <Skeleton className="ms-auto h-2.5 w-8 shrink-0 bg-background/60" />
        </div>
      </li>
      {["w-24", "w-32", "w-20"].map((width) => (
        <li key={width}>
          <div className="flex items-center gap-2.5 py-2 ps-3 pe-3">
            <Skeleton className="size-4 shrink-0 rounded-md" />
            <SkeletonLine className={width} />
            <Skeleton className="ms-auto h-2.5 w-8 shrink-0" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * A file while it loads, shaped like what `FileContent` will show for `path`: a code block, or
 * Markdown (with the frontmatter block for SKILL.md). Lines match the 24px of the prose.
 */
export function FileContentSkeleton({ path }: { path: string }) {
  if (!path.endsWith(".md")) return <Skeleton className="h-64 rounded-2xl" aria-hidden />;
  return (
    <div aria-hidden>
      {path === "SKILL.md" && (
        <div className="surface mb-8 flex flex-col gap-1.5 rounded-2xl p-5">
          <p className="text-xs text-muted-foreground">Frontmatter</p>
          <SkeletonLine className="w-48" />
          <div className="flex flex-col">
            <SkeletonLine />
            <SkeletonLine className="w-3/5" />
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3">
        <SkeletonLine line="h-8" className="h-5 w-2/5" />
        <div className="flex flex-col">
          <SkeletonLine line="h-6" />
          <SkeletonLine line="h-6" />
          <SkeletonLine line="h-6" className="w-3/5" />
        </div>
        <SkeletonLine line="h-7 mt-5" className="h-4 w-1/4" />
        <div className="flex flex-col">
          <SkeletonLine line="h-6" />
          <SkeletonLine line="h-6" className="w-4/5" />
        </div>
      </div>
    </div>
  );
}

/** Shows one file: Markdown is rendered (with the SKILL.md header as a title block), anything else as code. */
export function FileContent({ path, content }: { path: string; content: string }) {
  if (!path.endsWith(".md")) {
    return (
      <pre className="surface overflow-x-auto rounded-2xl p-5 font-mono text-[0.8125rem] leading-relaxed">
        {content}
      </pre>
    );
  }
  const { name, description, body } = splitFrontmatter(content);
  return (
    <div>
      {(name || description) && (
        <div className="surface mb-8 flex flex-col gap-1.5 rounded-2xl p-5">
          <p className="text-xs text-muted-foreground">Frontmatter</p>
          {name && (
            <p className="font-mono text-sm font-medium">
              <bdi>{name}</bdi>
            </p>
          )}
          {description && (
            <p className="text-sm text-pretty text-muted-foreground">
              <bdi>{description}</bdi>
            </p>
          )}
        </div>
      )}
      <Markdown>{body}</Markdown>
    </div>
  );
}

/** A file exactly as written, comments and frontmatter included. */
export function RawContent({ content }: { content: string }) {
  return (
    <pre className="surface rounded-2xl p-5 font-mono text-[0.8125rem] leading-relaxed break-words whitespace-pre-wrap">
      {content}
    </pre>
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
