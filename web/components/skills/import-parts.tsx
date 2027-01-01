"use client";

import Link from "next/link";
import { useId, useMemo, type ReactNode } from "react";

import { InstallSlip } from "@/components/install-slip";
import { SuggestInput } from "@/components/skills/suggest-input";
import { useFreshLinks } from "@/components/skills/use-fresh-links";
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { pluralize } from "@/lib/format";
import type { ImportedSkill } from "@/lib/import-target";
import { validateOptionalSkillName } from "@/lib/skill-name";
import { usedCategories, type ExistingSkill } from "@/lib/skills-query";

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

/** What to tell the user when the name they typed is already taken. */
function takenNotice(existing: ExistingSkill, replaces: boolean) {
  const where = existing.category ? ` in “${existing.category}”` : "";
  if (!replaces) return `“${existing.name}” already exists${where}. Replace it, or choose another name.`;
  const keeps = existing.category ? " It keeps its category unless you pick another." : "";
  return `“${existing.name}” already exists${where}. Importing replaces its files.${keeps}`;
}

/**
 * Name and category, each suggesting what already exists as you type. Typing the name of an existing skill
 * says so right away: with `replaces` the import will overwrite it, without it a replace checkbox shows.
 */
export function ImportMetaFields({
  skills,
  name,
  onNameChange,
  category,
  onCategoryChange,
  replaces = false,
  conflict = false,
  overwrite = false,
  onOverwriteChange,
  error = null,
  showName = true,
}: {
  /** The skills already in the directory. */
  skills: ExistingSkill[];
  showName?: boolean;
  name: string;
  onNameChange: (name: string) => void;
  category: string;
  onCategoryChange: (category: string) => void;
  /** The import overwrites a skill with the same name without asking again. */
  replaces?: boolean;
  /** The name is taken and the user has to confirm the replacement. */
  conflict?: boolean;
  overwrite?: boolean;
  onOverwriteChange?: (overwrite: boolean) => void;
  error?: string | null;
}) {
  const id = useId();
  const nameOptions = useMemo(() => skills.map((s) => ({ value: s.name, hint: s.category || undefined })), [skills]);
  const categoryOptions = useMemo(() => usedCategories(skills).map((value) => ({ value })), [skills]);

  const nameProblem = validateOptionalSkillName(name);
  const existing = skills.find((s) => s.name === name.trim());
  const needsConfirm = !replaces && (conflict || existing !== undefined);

  return (
    <div className="grid gap-3">
      {showName && (
        <Field data-invalid={Boolean(nameProblem)}>
          <FieldLabel htmlFor={`${id}-name`} className="sr-only">
            Name, optional
          </FieldLabel>
          <SuggestInput
            id={`${id}-name`}
            value={name}
            onValueChange={onNameChange}
            options={nameOptions}
            maxLength={64}
            placeholder="Name, taken from the skill if empty"
            aria-invalid={Boolean(nameProblem)}
            aria-describedby={`${id}-name-note`}
          />
          <FieldError>{nameProblem}</FieldError>
          <div id={`${id}-name-note`} aria-live="polite" className="empty:hidden">
            {!nameProblem && existing && (
              <p className="text-xs text-pretty text-warning">{takenNotice(existing, replaces)}</p>
            )}
          </div>
        </Field>
      )}
      <Field>
        <FieldLabel htmlFor={`${id}-category`} className="sr-only">
          Category
        </FieldLabel>
        <SuggestInput
          id={`${id}-category`}
          value={category}
          onValueChange={onCategoryChange}
          options={categoryOptions}
          placeholder="Category"
          openOnFocus
        />
      </Field>
      {needsConfirm && onOverwriteChange && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={overwrite}
            onChange={(e) => onOverwriteChange(e.target.checked)}
            className="size-4 accent-brand"
          />
          Replace the existing skill
        </label>
      )}
      <FieldError>{error}</FieldError>
    </div>
  );
}

const NO_NAMES: string[] = [];

/** Shown after a successful import of one or more skills. `replaced` names the ones that overwrote an existing skill. */
export function ImportDone({
  skills,
  replaced = NO_NAMES,
  onAnother,
}: {
  skills: ImportedSkill[];
  replaced?: string[];
  onAnother: () => void;
}) {
  const [only] = skills;
  // These links live in the dialog's state, which a refresh doesn't update.
  const links = useFreshLinks(only.installExpiresAt);
  const replacedCount = skills.filter((s) => replaced.includes(s.name)).length;

  const title =
    skills.length === 1
      ? `${replacedCount === 1 ? "Updated" : "Imported"} “${only.name}”`
      : `${replacedCount === skills.length ? "Updated" : "Imported"} ${skills.length} skills`;

  // Only skills in the account have an install command.
  const onDevice = !only.install;
  const kept = onDevice ? "saved in this browser" : "in your directory now";
  const description =
    skills.length === 1
      ? onDevice
        ? `${pluralize(only.fileCount, "file")} ${replacedCount === 1 ? "now replace the old ones" : "saved in this browser"}.`
        : `${pluralize(only.fileCount, "file")} ${replacedCount === 1 ? "now replace the old ones" : "copied into your directory"}. Install it in a project with this command.`
      : replacedCount === 0
        ? `They are ${kept}, with the same category.`
        : `They are ${kept}. ${pluralize(replacedCount, "skill")} replaced the existing version.`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="text-pretty">{description}</DialogDescription>
      </DialogHeader>
      {skills.length === 1 ? (
        only.install &&
        (links.status === "fresh" ? (
          <div className="flex flex-col gap-1.5">
            <InstallSlip command={only.install.project} />
            <p className="px-1 text-xs text-pretty text-muted-foreground">
              This link works for 1 hour. Publish the skill to get a permanent one.
            </p>
          </div>
        ) : (
          <p className="text-sm text-pretty text-muted-foreground">
            This link expired.{" "}
            <Link href={only.href} className="underline underline-offset-4 hover:text-foreground">
              Open the skill to get a new one
            </Link>
            .
          </p>
        ))
      ) : (
        <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto overscroll-contain">
          {skills.map((skill) => (
            <li key={skill.name} className="surface flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
              <Link
                href={skill.href}
                className="truncate rounded-lg text-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                <bdi>{skill.name}</bdi>
              </Link>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {replaced.includes(skill.name) ? "Updated · " : ""}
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
          <Button render={<Link href={only.href} />}>Open skill</Button>
        ) : (
          <DialogClose render={<Button />}>Done</DialogClose>
        )}
      </DialogFooter>
    </div>
  );
}
