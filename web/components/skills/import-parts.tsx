"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";

import { InstallSlip } from "@/components/install-slip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { Skill } from "@/lib/api";
import { pluralize } from "@/lib/format";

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] grid-cols-[minmax(0,1fr)] overflow-y-auto overscroll-contain"
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function ImportHeader({ title, description }: { title: string; description: string }) {
  return (
    <DialogHeader>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription className="text-pretty">{description}</DialogDescription>
    </DialogHeader>
  );
}

/** Name and category, plus the replace checkbox and error that follow a name conflict. */
export function ImportMetaFields({
  name,
  onNameChange,
  category,
  onCategoryChange,
  categories,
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
  categories: string[];
  conflict: boolean;
  overwrite: boolean;
  onOverwriteChange: (overwrite: boolean) => void;
  error: string | null;
}) {
  const id = useId();
  return (
    <div className="grid gap-3">
      {showName && (
        <div className="grid">
          <FieldLabel htmlFor={`${id}-name`} className="sr-only">
            Name, optional
          </FieldLabel>
          <Input
            id={`${id}-name`}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={64}
            placeholder="Name, taken from the skill if empty"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      )}
      <div className="grid">
        <FieldLabel htmlFor={`${id}-category`} className="sr-only">
          Category
        </FieldLabel>
        <Input
          id={`${id}-category`}
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          list={`${id}-categories`}
          placeholder="Category"
          autoComplete="off"
        />
        <datalist id={`${id}-categories`}>
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>
      {conflict && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={overwrite}
            onChange={(e) => onOverwriteChange(e.target.checked)}
            className="size-4 accent-primary"
          />
          Replace the existing skill
        </label>
      )}
      <FieldError>{error}</FieldError>
    </div>
  );
}

/** Shown after a successful import of one or more skills. */
export function ImportDone({ skills, onAnother }: { skills: Skill[]; onAnother: () => void }) {
  const [only] = skills;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <DialogHeader>
        <DialogTitle>
          {skills.length === 1 ? `Imported “${only.name}”` : `Imported ${skills.length} skills`}
        </DialogTitle>
        <DialogDescription className="text-pretty">
          {skills.length === 1
            ? `${pluralize(only.fileCount, "file")} copied into your directory. Install it in a project with this command.`
            : "They are in your directory now, with the same category."}
        </DialogDescription>
      </DialogHeader>
      {skills.length === 1 ? (
        <InstallSlip command={only.install.project} />
      ) : (
        <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto overscroll-contain">
          {skills.map((skill) => (
            <li
              key={skill.name}
              className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-4 py-2.5"
            >
              <Link
                href={`/skills/${skill.name}`}
                className="truncate rounded-lg text-sm font-medium outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {skill.name}
              </Link>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {pluralize(skill.fileCount, "file")}
              </span>
            </li>
          ))}
        </ul>
      )}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onAnother}>
          Import more
        </Button>
        {skills.length === 1 ? (
          <Button render={<Link href={`/skills/${only.name}`} />}>Open skill</Button>
        ) : (
          <DialogClose render={<Button />}>Done</DialogClose>
        )}
      </DialogFooter>
    </div>
  );
}
