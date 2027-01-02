"use client";

import { usePathname, useRouter } from "next/navigation";
import { useId, useMemo, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { SuggestInput } from "@/components/skills/suggest-input";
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
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, browserApi, type Skill } from "@/lib/api";
import { validateSkillName } from "@/lib/skill-name";

type Props = {
  skill: Skill;
  categories: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditSkillDialog({ skill, categories, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false}>
        {/* A child component so its state resets every time the dialog opens. */}
        <EditForm skill={skill} categories={categories} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function EditForm({ skill, categories, onDone }: Pick<Props, "skill" | "categories"> & { onDone: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const id = useId();
  const [name, setName] = useState(skill.name);
  const [category, setCategory] = useState(skill.category);
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // The API refuses to rename a published skill.
  const published = skill.publication !== null;
  const categoryOptions = useMemo(() => categories.map((value) => ({ value })), [categories]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateSkillName(name);
    if (problem) {
      setNameError(problem);
      return;
    }
    const changes: { name?: string; category?: string } = {};
    if (name.trim() !== skill.name) changes.name = name.trim();
    if (category.trim() !== skill.category) changes.category = category.trim();
    if (Object.keys(changes).length === 0) {
      onDone();
      return;
    }

    startTransition(async () => {
      try {
        const updated = await browserApi.updateMeta(skill.name, changes);
        toast.success("Skill saved");
        onDone();
        // The page of a renamed skill has a new address.
        if (pathname === `/skills/${skill.name}` && updated.name !== skill.name) {
          router.replace(`/skills/${encodeURIComponent(updated.name)}`);
        } else {
          router.refresh();
        }
      } catch (err) {
        if (err instanceof ApiError && err.code === "published") {
          setNameError("Unpublish to rename this skill.");
        } else if (err instanceof ApiError && err.status === 409) {
          setNameError("A skill with that name already exists. Choose a different name.");
        } else {
          setFormError(err instanceof Error ? err.message : "Couldn't save the skill. Try again.");
        }
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <DialogHeader>
        <DialogTitle>Edit “{skill.name}”</DialogTitle>
        <DialogDescription className="text-pretty">
          The name is part of the install command, so renaming a skill changes that command.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-3">
        <Field data-invalid={Boolean(nameError)}>
          <FieldLabel htmlFor={`${id}-name`} className="sr-only">
            Name
          </FieldLabel>
          <Input
            id={`${id}-name`}
            value={name}
            placeholder="Name"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(nameError)}
            disabled={published}
            aria-describedby={published ? `${id}-name-hint` : undefined}
            onChange={(event) => {
              setName(event.target.value);
              setNameError(null);
              setFormError(null);
            }}
          />
          <FieldError>{nameError}</FieldError>
          {published && (
            <p id={`${id}-name-hint`} className="text-xs text-muted-foreground">
              Unpublish to rename.
            </p>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-category`} className="sr-only">
            Category
          </FieldLabel>
          <SuggestInput
            id={`${id}-category`}
            value={category}
            placeholder="Category"
            options={categoryOptions}
            openOnFocus
            onValueChange={(value) => {
              setCategory(value);
              setFormError(null);
            }}
          />
        </Field>
        <FieldError>{formError}</FieldError>
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          Save changes
        </Button>
      </DialogFooter>
    </form>
  );
}
