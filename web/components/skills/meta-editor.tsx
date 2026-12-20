"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { browserApi, type Skill } from "@/lib/api";

export function MetaEditor({ skill, categories }: { skill: Skill; categories: string[] }) {
  const router = useRouter();
  const id = useId();
  const [category, setCategory] = useState(skill.category);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = category !== skill.category;

  function save() {
    setError(null);
    startTransition(async () => {
      try {
        const updated = await browserApi.updateMeta(skill.name, { category: category.trim() });
        setCategory(updated.category);
        toast.success("Category saved");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't save the category. Try again.");
      }
    });
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor={id} className="sr-only">
          Category
        </FieldLabel>
        <Input
          id={id}
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setError(null);
          }}
          list={`${id}-options`}
          placeholder="Uncategorized"
          autoComplete="off"
          aria-invalid={Boolean(error)}
        />
        <datalist id={`${id}-options`}>
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <FieldError>{error}</FieldError>
      </Field>
      <Button type="submit" variant="secondary" disabled={!dirty || pending}>
        {pending && <Spinner data-icon="inline-start" />}
        Save
      </Button>
    </form>
  );
}
