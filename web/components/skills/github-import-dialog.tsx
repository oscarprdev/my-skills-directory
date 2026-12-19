"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DialogHeader,
  ImportDialogFrame,
  ImportDone,
  ImportMetaFields,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/skills/import-parts";
import { api, ApiError, type Skill } from "@/lib/api";

const EXAMPLE_URL = "https://github.com/owner/repo/blob/main/skills/review/SKILL.md";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: string[];
  tagSuggestions: string[];
};

export function GitHubImportDialog({ open, onOpenChange, categories, tagSuggestions }: Props) {
  // Changing the key remounts the form, which is how "Import another" starts over.
  const [round, setRound] = useState(0);
  return (
    <ImportDialogFrame open={open} onOpenChange={onOpenChange}>
      <GitHubForm
        key={round}
        categories={categories}
        tagSuggestions={tagSuggestions}
        onAnother={() => setRound((r) => r + 1)}
      />
    </ImportDialogFrame>
  );
}

function GitHubForm({
  categories,
  tagSuggestions,
  onAnother,
}: Pick<Props, "categories" | "tagSuggestions"> & { onAnother: () => void }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [conflict, setConflict] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<Skill | null>(null);

  function clearConflict() {
    setConflict(false);
    setOverwrite(false);
  }

  async function submit() {
    setImporting(true);
    setError(null);
    try {
      const skill = await api.importFromGitHub({ url: url.trim(), name: name.trim(), category, tags, overwrite });
      setImported(skill);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && !overwrite) {
        setConflict(true);
        setError(`${err.message}. Tick replace to overwrite it, or pick another name.`);
      } else {
        setError(err instanceof Error ? err.message : "Could not import the skill.");
      }
    } finally {
      setImporting(false);
    }
  }

  if (imported) return <ImportDone skills={[imported]} onAnother={onAnother} />;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <DialogHeader
        title="Import from GitHub"
        description="Paste the link to a skill's SKILL.md or to its folder. The whole folder is copied into your directory."
      />
      <label className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">GitHub link</span>
        <input
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            clearConflict();
          }}
          type="url"
          required
          autoFocus
          placeholder={EXAMPLE_URL}
          className={`${inputClass} font-mono text-xs`}
        />
      </label>
      <ImportMetaFields
        name={name}
        onNameChange={(value) => {
          setName(value);
          clearConflict();
        }}
        category={category}
        onCategoryChange={setCategory}
        tags={tags}
        onTagsChange={setTags}
        categories={categories}
        tagSuggestions={tagSuggestions}
        conflict={conflict}
        overwrite={overwrite}
        onOverwriteChange={setOverwrite}
        error={error}
      />
      <div className="flex justify-end gap-2">
        <Dialog.Close className={secondaryButtonClass}>Cancel</Dialog.Close>
        <button
          type="submit"
          disabled={importing || !url.trim() || (conflict && !overwrite)}
          className={primaryButtonClass}
        >
          {importing ? "Importing…" : "Import"}
        </button>
      </div>
    </form>
  );
}
