"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { ImportDialogFrame, ImportDone, ImportHeader, ImportMetaFields } from "@/components/skills/import-parts";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { browserApi, ApiError, type Skill } from "@/lib/api";

const EXAMPLE_URL = "https://github.com/owner/repo/blob/main/skills/review/SKILL.md";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: string[];
};

export function GitHubImportDialog({ open, onOpenChange, categories }: Props) {
  // Changing the key remounts the form, which is how “Import more” starts over.
  const [round, setRound] = useState(0);
  return (
    <ImportDialogFrame open={open} onOpenChange={onOpenChange}>
      <GitHubForm key={round} categories={categories} onAnother={() => setRound((r) => r + 1)} />
    </ImportDialogFrame>
  );
}

function GitHubForm({ categories, onAnother }: Pick<Props, "categories"> & { onAnother: () => void }) {
  const router = useRouter();
  const urlId = useId();
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [conflict, setConflict] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, startTransition] = useTransition();
  const [imported, setImported] = useState<Skill | null>(null);

  function clearConflict() {
    setConflict(false);
    setOverwrite(false);
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      try {
        const skill = await browserApi.importFromGitHub({ url: url.trim(), name: name.trim(), category, overwrite });
        setImported(skill);
        router.refresh();
      } catch (err) {
        if (err instanceof ApiError && err.status === 409 && !overwrite) {
          setConflict(true);
          setError(`${err.message}. Replace it, or choose another name.`);
        } else {
          setError(err instanceof Error ? err.message : "Couldn't import the skill. Try again.");
        }
      }
    });
  }

  if (imported) return <ImportDone skills={[imported]} onAnother={onAnother} />;

  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)] gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <ImportHeader
        title="Import from GitHub"
        description="Paste the link to a skill's SKILL.md or to its folder. The whole folder is copied into your directory."
      />
      <div className="grid gap-3">
        <div className="grid">
          <FieldLabel htmlFor={urlId} className="sr-only">
            GitHub link
          </FieldLabel>
          <Input
            id={urlId}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              clearConflict();
            }}
            type="url"
            required
            autoFocus
            autoComplete="off"
            spellCheck={false}
            placeholder={EXAMPLE_URL}
          />
        </div>
        <ImportMetaFields
          name={name}
          onNameChange={(value) => {
            setName(value);
            clearConflict();
          }}
          category={category}
          onCategoryChange={setCategory}
          categories={categories}
          conflict={conflict}
          overwrite={overwrite}
          onOverwriteChange={setOverwrite}
          error={error}
        />
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
        <Button type="submit" disabled={importing || !url.trim() || (conflict && !overwrite)}>
          {importing && <Spinner data-icon="inline-start" />}
          Import
        </Button>
      </DialogFooter>
    </form>
  );
}
