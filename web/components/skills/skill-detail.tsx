"use client";

import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useState } from "react";

import { FileContent, FileTree, useFileContents } from "@/components/file-viewer";
import { InstallSlip } from "@/components/install-slip";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { browserApi, type SkillDetail } from "@/lib/api";

/**
 * Sidebar first in the DOM (install, then files) so it reads first on mobile and sits at the
 * inline start on wide screens; the selected file fills the rest.
 */
export function SkillDetailView({ skill }: { skill: SkillDetail }) {
  const [selected, setSelected] = useState("SKILL.md");
  const load = useCallback((path: string) => browserApi.getSkillFile(skill.name, path), [skill.name]);
  const file = useFileContents(load, selected === "SKILL.md" ? "" : selected);

  return (
    <div className="grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
      <aside className="flex min-w-0 flex-col gap-10">
        <section aria-labelledby="install-heading" className="flex flex-col gap-4">
          <h2 id="install-heading" className="text-sm font-medium">
            Install
          </h2>
          <div className="flex flex-col gap-3">
            <InstallSlip label="This project · .claude/skills" command={skill.install.project} wrap />
            <InstallSlip label="All projects · ~/.claude/skills" command={skill.install.global} wrap />
          </div>
          <p className="text-xs text-pretty text-muted-foreground">
            Add <code className="font-mono">-s -- --dir path</code> to install elsewhere, or{" "}
            <code className="font-mono">--force</code> to replace an existing copy.
          </p>
          <Button variant="secondary" className="self-start" render={<a href={skill.archiveUrl} download />}>
            <HugeiconsIcon icon={Download01Icon} strokeWidth={2} data-icon="inline-start" />
            Download .tar.gz
          </Button>
        </section>

        <section aria-labelledby="files-heading" className="flex flex-col gap-4">
          <h2 id="files-heading" className="text-sm font-medium">
            Files
          </h2>
          <FileTree files={skill.files} selected={selected} onSelect={setSelected} />
        </section>
      </aside>

      <article key={selected} aria-label={selected} className="min-w-0">
        <p className="mb-6 font-mono text-xs break-all text-muted-foreground">{selected}</p>
        {selected === "SKILL.md" ? (
          <FileContent
            path="SKILL.md"
            content={`---\nname: ${skill.name}\ndescription: ${skill.description}\n---\n${skill.body}`}
          />
        ) : file.error ? (
          <p role="alert" className="text-sm text-pretty text-destructive">
            Couldn't open {selected}. {file.error}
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
    </div>
  );
}
