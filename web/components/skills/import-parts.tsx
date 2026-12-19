"use client";

import { Dialog } from "@base-ui/react/dialog";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { InstallSlip } from "@/components/install-slip";
import { TagsInput } from "@/components/tags-input";
import type { Skill } from "@/lib/api";

export const inputClass =
  "h-9 rounded-md border border-transparent bg-muted px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-ring";
export const secondaryButtonClass = "h-8 rounded-md border border-border px-3 text-sm hover:bg-accent";
export const primaryButtonClass =
  "h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

/** The shared dialog shell. Its children mount when it opens, so each open starts with a fresh form. */
export function ImportDialogFrame({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60 transition-opacity duration-150 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-input bg-popover p-6 transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function DialogHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <Dialog.Title className="text-lg font-semibold text-balance">{title}</Dialog.Title>
      <Dialog.Description className="mt-1 text-sm text-pretty text-muted-foreground">{description}</Dialog.Description>
    </div>
  );
}

/** Name, category and tags, plus the replace checkbox and error that follow a name conflict. */
export function ImportMetaFields({
  name,
  onNameChange,
  category,
  onCategoryChange,
  tags,
  onTagsChange,
  categories,
  tagSuggestions,
  conflict,
  overwrite,
  onOverwriteChange,
  error,
  showName = true,
}: {
  showName?: boolean;
  name: string;
  onNameChange: (name: string) => void;
  category: string;
  onCategoryChange: (category: string) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  categories: string[];
  tagSuggestions: string[];
  conflict: boolean;
  overwrite: boolean;
  onOverwriteChange: (overwrite: boolean) => void;
  error: string | null;
}) {
  const id = useId();
  return (
    <>
      {showName && (
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground">Name (optional)</span>
          <input
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={64}
            placeholder="Taken from the skill"
            className={`${inputClass} font-mono placeholder:font-sans`}
          />
        </label>
      )}
      <label className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">Category</span>
        <input
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          list={`${id}-categories`}
          placeholder="Uncategorized"
          className={inputClass}
        />
        <datalist id={`${id}-categories`}>
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-tags`} className="text-xs text-muted-foreground">
          Tags
        </label>
        <TagsInput id={`${id}-tags`} value={tags} onChange={onTagsChange} suggestions={tagSuggestions} />
      </div>
      {conflict && (
        <label className="flex items-center gap-2 text-sm text-foreground/80">
          <input
            type="checkbox"
            checked={overwrite}
            onChange={(e) => onOverwriteChange(e.target.checked)}
            className="accent-primary"
          />
          Replace the existing skill
        </label>
      )}
      {error && <p className="text-xs text-pretty text-destructive">{error}</p>}
    </>
  );
}

/** Shown after a successful import of one or more skills. */
export function ImportDone({ skills, onAnother }: { skills: Skill[]; onAnother: () => void }) {
  const [only] = skills;
  return (
    <div className="flex flex-col gap-4">
      <Dialog.Title className="text-lg font-semibold text-balance">
        {skills.length === 1 ? `Imported ${only.name}` : `Imported ${skills.length} skills`}
      </Dialog.Title>
      {skills.length === 1 ? (
        <>
          <Dialog.Description className="text-sm text-pretty text-foreground/80">
            {only.fileCount} {only.fileCount === 1 ? "file" : "files"} copied into your directory. Install it in a
            project with:
          </Dialog.Description>
          <InstallSlip command={only.install.project} />
        </>
      ) : (
        <>
          <Dialog.Description className="text-sm text-pretty text-foreground/80">
            They are in your directory now, with the same category and tags.
          </Dialog.Description>
          <ul className="max-h-48 overflow-y-auto rounded-md border border-border">
            {skills.map((skill) => (
              <li key={skill.name} className="flex items-center justify-between gap-3 border-b border-border px-3 py-2 last:border-b-0">
                <Link href={`/skills/${skill.name}`} className="truncate font-mono text-sm hover:underline">
                  {skill.name}
                </Link>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                  {skill.fileCount} {skill.fileCount === 1 ? "file" : "files"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onAnother} className={secondaryButtonClass}>
          Import more
        </button>
        {skills.length === 1 ? (
          <Link href={`/skills/${only.name}`} className={`inline-flex items-center ${primaryButtonClass}`}>
            Open skill
          </Link>
        ) : (
          <Dialog.Close className={primaryButtonClass}>Done</Dialog.Close>
        )}
      </div>
    </div>
  );
}
