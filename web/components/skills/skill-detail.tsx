"use client";

import { Download } from "lucide-react";
import { useCallback, useState } from "react";

import { CategoryBadge } from "@/components/category-badge";
import { FileContent, FileTree, useFileContents } from "@/components/file-viewer";
import { InstallSlip } from "@/components/install-slip";
import { MetaEditor } from "@/components/skills/meta-editor";
import { api, type SkillDetail } from "@/lib/api";
import { categoryOf, formatDate } from "@/lib/skills-query";

export function SkillDetailView({ skill, categories }: { skill: SkillDetail; categories: string[] }) {
  const [selected, setSelected] = useState("SKILL.md");
  const load = useCallback((path: string) => api.getSkillFile(skill.name, path), [skill.name]);
  const file = useFileContents(load, selected === "SKILL.md" ? "" : selected);

  return (
    <div className="grid animate-fade-in gap-8 lg:grid-cols-[14rem_minmax(0,1fr)_18rem]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <p className="mb-2 px-2 font-mono text-[11px] text-muted-foreground/70 uppercase">Files</p>
        <FileTree files={skill.files} selected={selected} onSelect={setSelected} />
      </aside>

      <article key={selected} className="min-w-0 animate-fade-in rounded-lg border border-border bg-card p-6 lg:p-8">
        <p className="mb-5 font-mono text-xs text-muted-foreground/70">{selected}</p>
        {selected === "SKILL.md" ? (
          <FileContent
            path="SKILL.md"
            content={`---\nname: ${skill.name}\ndescription: ${skill.description}\n---\n${skill.body}`}
          />
        ) : file.error ? (
          <p className="text-sm text-destructive">{file.error}</p>
        ) : file.loading ? (
          <div className="flex flex-col gap-2">
            <div className="h-4 w-1/2 rounded bg-muted" />
            <div className="h-3 w-full rounded bg-muted" />
            <div className="h-3 w-5/6 rounded bg-muted" />
          </div>
        ) : (
          <FileContent path={selected} content={file.content ?? ""} />
        )}
      </article>

      <aside className="flex flex-col gap-6 lg:sticky lg:top-20 lg:self-start">
        <section>
          <h2 className="mb-2 text-sm font-medium text-foreground">Install</h2>
          <div className="flex flex-col gap-2">
            <InstallSlip label="This project · .claude/skills" command={skill.install.project} />
            <InstallSlip label="All projects · ~/.claude/skills" command={skill.install.global} />
          </div>
          <p className="mt-2 text-xs text-pretty text-muted-foreground">
            Add <code className="font-mono">-s -- --dir path</code> to install elsewhere, or{" "}
            <code className="font-mono">--force</code> to replace an existing copy.
          </p>
          <a
            href={api.archiveUrl(skill.name)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-foreground/80 underline underline-offset-2 hover:text-foreground"
          >
            <Download className="size-3.5" />
            Download {skill.name}.tar.gz
          </a>
        </section>

        <section className="border-t border-border pt-5">
          <h2 className="mb-3 text-sm font-medium text-foreground">Catalog</h2>
          <MetaEditor key={skill.category} skill={skill} categories={categories} />
        </section>

        <dl className="grid grid-cols-2 gap-y-1 border-t border-border pt-5 font-mono text-xs text-muted-foreground">
          <dt>Category</dt>
          <dd className="flex justify-end">
            <CategoryBadge name={categoryOf(skill)} />
          </dd>
          <dt>Files</dt>
          <dd className="text-right text-foreground/80 tabular-nums">{skill.fileCount}</dd>
          <dt>Updated</dt>
          <dd className="text-right text-foreground/80 tabular-nums">{formatDate(skill.updatedAt)}</dd>
        </dl>
      </aside>
    </div>
  );
}
