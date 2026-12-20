"use client";

import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useState } from "react";

import { FileContent, FileTree, useFileContents } from "@/components/file-viewer";
import { InstallSlip } from "@/components/install-slip";
import { MetaEditor } from "@/components/skills/meta-editor";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { browserApi, type SkillDetail } from "@/lib/api";

export function SkillDetailView({ skill, categories }: { skill: SkillDetail; categories: string[] }) {
  const [selected, setSelected] = useState("SKILL.md");
  const load = useCallback((path: string) => browserApi.getSkillFile(skill.name, path), [skill.name]);
  const file = useFileContents(load, selected === "SKILL.md" ? "" : selected);

  return (
    <div className="grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)_18rem]">
      <aside aria-label="Files" className="lg:sticky lg:top-8 lg:self-start">
        <FileTree files={skill.files} selected={selected} onSelect={setSelected} />
      </aside>

      <article key={selected} className="min-w-0">
        <p className="mb-6 text-xs text-muted-foreground">{selected}</p>
        {selected === "SKILL.md" ? (
          <FileContent
            path="SKILL.md"
            content={`---\nname: ${skill.name}\ndescription: ${skill.description}\n---\n${skill.body}`}
          />
        ) : file.error ? (
          <p role="alert" className="text-sm text-pretty text-destructive">
            {file.error}
          </p>
        ) : file.loading ? (
          <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading file">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
          </div>
        ) : (
          <FileContent path={selected} content={file.content ?? ""} />
        )}
      </article>

      <aside className="flex flex-col gap-10 lg:sticky lg:top-8 lg:self-start">
        <section className="flex flex-col gap-4">
          <h2 className="text-sm font-medium">Install</h2>
          <div className="flex flex-col gap-3">
            <InstallSlip label="This project · .claude/skills" command={skill.install.project} />
            <InstallSlip label="All projects · ~/.claude/skills" command={skill.install.global} />
          </div>
          <p className="text-xs text-pretty text-muted-foreground">
            Add <code className="font-mono">-s -- --dir path</code> to install elsewhere, or{" "}
            <code className="font-mono">--force</code> to replace an existing copy.
          </p>
          <Button variant="secondary" render={<a href={skill.archiveUrl} download />}>
            <HugeiconsIcon icon={Download01Icon} strokeWidth={2} data-icon="inline-start" />
            Download
          </Button>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-sm font-medium">Category</h2>
          <MetaEditor key={skill.category} skill={skill} categories={categories} />
        </section>
      </aside>
    </div>
  );
}
