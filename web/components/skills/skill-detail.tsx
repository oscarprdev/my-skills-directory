"use client";

import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useState, type ReactNode } from "react";

import { FileContent, FileContentSkeleton, FileTree, RawContent, useFileContents } from "@/components/file-viewer";
import { InstallSlip } from "@/components/install-slip";
import { DETAIL_GRID } from "@/components/skills/layout";
import { Button } from "@/components/ui/button";
import { browserApi, type InstallCommands, type SkillDetail, type SkillFile } from "@/lib/api";

/**
 * The body of a skill page. The sidebar comes first in the DOM (`children`, then the files) so it
 * reads first on mobile and sits at the inline start on wide screens; the selected file fills the rest.
 */
export function SkillFileBrowser({
  files,
  load,
  skillMd,
  allowRaw = false,
  children,
}: {
  files: SkillFile[];
  /** Reads one file. Keep it stable, with `useCallback`. */
  load: (path: string) => Promise<string>;
  /** SKILL.md when it is already at hand; it is loaded like any other file otherwise. */
  skillMd?: string;
  /** Offers SKILL.md as written. It is read through `load`, frontmatter included. */
  allowRaw?: boolean;
  children: ReactNode;
}) {
  const [selected, setSelected] = useState("SKILL.md");
  const [raw, setRaw] = useState(false);
  const togglable = allowRaw && selected === "SKILL.md";
  const showRaw = togglable && raw;
  const known = selected === "SKILL.md" && !showRaw ? skillMd : undefined;
  const file = useFileContents(load, known === undefined ? selected : "");

  return (
    <div className={DETAIL_GRID}>
      <aside className="flex min-w-0 flex-col gap-10">
        {children}
        <section aria-labelledby="files-heading" className="flex flex-col gap-4">
          <h2 id="files-heading" className="text-sm font-medium">
            Files
          </h2>
          <FileTree files={files} selected={selected} onSelect={setSelected} />
        </section>
      </aside>

      <article key={selected} aria-label={selected} className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 font-mono text-xs break-all text-muted-foreground">
            <bdi>{selected}</bdi>
          </p>
          {togglable && (
            <div className="flex gap-1" role="group" aria-label="View">
              <Button variant={raw ? "ghost" : "secondary"} size="xs" aria-pressed={!raw} onClick={() => setRaw(false)}>
                Rendered
              </Button>
              <Button variant={raw ? "secondary" : "ghost"} size="xs" aria-pressed={raw} onClick={() => setRaw(true)}>
                Raw
              </Button>
            </div>
          )}
        </div>
        {known !== undefined ? (
          <FileContent path={selected} content={known} />
        ) : file.error ? (
          <p role="alert" className="text-sm text-pretty text-destructive">
            Couldn't open {selected}. {file.error}
          </p>
        ) : file.loading ? (
          <div aria-busy="true" aria-label="Loading file">
            <FileContentSkeleton path={selected} />
          </div>
        ) : showRaw ? (
          <RawContent content={file.content ?? ""} />
        ) : (
          <FileContent path={selected} content={file.content ?? ""} />
        )}
      </article>
    </div>
  );
}

/** The commands that install a skill, and its tarball. */
export function InstallSection({ install, archiveUrl }: { install: InstallCommands; archiveUrl: string }) {
  return (
    <section aria-labelledby="install-heading" className="flex flex-col gap-4">
      <h2 id="install-heading" className="text-sm font-medium">
        Install
      </h2>
      <div className="flex flex-col gap-3">
        <InstallSlip label="This project · .claude/skills" command={install.project} wrap />
        <InstallSlip label="All projects · ~/.claude/skills" command={install.global} wrap />
      </div>
      <p className="text-xs text-pretty text-muted-foreground">
        Add <code className="font-mono">-s -- --dir path</code> to install elsewhere, or{" "}
        <code className="font-mono">--force</code> to replace an existing copy.
      </p>
      <Button variant="secondary" className="self-start" render={<a href={archiveUrl} download />}>
        <HugeiconsIcon icon={Download01Icon} strokeWidth={2} data-icon="inline-start" />
        Download .tar.gz
      </Button>
    </section>
  );
}

/** The frontmatter the API strips from `body`, rebuilt for the rendered view. */
export function skillMarkdown({ name, description, body }: { name: string; description: string; body: string }) {
  return `---\nname: ${name}\ndescription: ${description}\n---\n${body}`;
}

/** A private skill: its install commands and files. */
export function SkillDetailView({ skill }: { skill: SkillDetail }) {
  const load = useCallback((path: string) => browserApi.getSkillFile(skill.name, path), [skill.name]);

  return (
    <SkillFileBrowser files={skill.files} load={load} skillMd={skillMarkdown(skill)}>
      <InstallSection install={skill.install} archiveUrl={skill.archiveUrl} />
    </SkillFileBrowser>
  );
}
