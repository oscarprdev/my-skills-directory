"use client";

import { Dialog } from "@base-ui/react/dialog";
import { FolderUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  DialogHeader,
  ImportDialogFrame,
  ImportDone,
  ImportMetaFields,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/skills/import-parts";
import { api, ApiError, type Skill } from "@/lib/api";

// Mirrors the API limits so a bad pick fails here, before any upload starts.
const MAX_FILES = 200;
const MAX_FILE_BYTES = 2 << 20;
const MAX_TOTAL_BYTES = 20 << 20;

// Folders the API ignores anyway. Dropping them here keeps a repo checkout's .git from being uploaded.
const IGNORED = /(^|\/)(\.git|node_modules)\//;
const IGNORED_FILE = /(^|\/)\.DS_Store$/;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: string[];
  tagSuggestions: string[];
};

export function UploadImportDialog({ open, onOpenChange, categories, tagSuggestions }: Props) {
  // Changing the key remounts the form, which is how "Import another" starts over.
  const [round, setRound] = useState(0);
  return (
    <ImportDialogFrame open={open} onOpenChange={onOpenChange}>
      <UploadForm
        key={round}
        categories={categories}
        tagSuggestions={tagSuggestions}
        onAnother={() => setRound((r) => r + 1)}
      />
    </ImportDialogFrame>
  );
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns what is wrong with the picked folder, or null when it can be uploaded. */
function checkFolder(files: File[]): string | null {
  if (files.length === 0) return null;
  const root = files[0].webkitRelativePath.split("/")[0];
  if (!files.some((f) => f.webkitRelativePath === `${root}/SKILL.md`)) {
    return `There is no SKILL.md at the top of "${root}". Pick the skill's own folder.`;
  }
  if (files.length > MAX_FILES) return `${files.length} files is too many for a skill (the limit is ${MAX_FILES}).`;
  if (files.some((f) => f.size > MAX_FILE_BYTES)) return "One of the files is larger than 2 MB.";
  if (files.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL_BYTES) return "The folder is larger than 20 MB.";
  return null;
}

function UploadForm({
  categories,
  tagSuggestions,
  onAnother,
}: Pick<Props, "categories" | "tagSuggestions"> & { onAnother: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [conflict, setConflict] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<Skill | null>(null);

  const folder = files[0]?.webkitRelativePath.split("/")[0];
  const problem = checkFolder(files);
  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);

  function clearConflict() {
    setConflict(false);
    setOverwrite(false);
  }

  function pick(list: FileList | null) {
    const picked = Array.from(list ?? []).filter(
      (f) => !IGNORED.test(f.webkitRelativePath) && !IGNORED_FILE.test(f.webkitRelativePath),
    );
    setFiles(picked);
    setError(null);
    clearConflict();
  }

  async function submit() {
    setImporting(true);
    setError(null);
    try {
      const skill = await api.importUpload(files, { name: name.trim(), category, tags, overwrite });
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

  if (imported) return <ImportDone skill={imported} onAnother={onAnother} />;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <DialogHeader
        title="Import from your computer"
        description="Choose a skill's folder, the one that holds SKILL.md. Its references, scripts and assets come along."
      />

      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          multiple
          // Not in React's typings as a boolean, but it makes the picker choose a folder.
          webkitdirectory=""
          tabIndex={-1}
          aria-hidden
          className="sr-only"
          onChange={(e) => {
            pick(e.target.files);
            e.target.value = ""; // lets the same folder be picked again after changes
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-20 items-center justify-center gap-2 rounded-md border border-dashed border-input text-sm text-foreground/80 hover:bg-accent"
        >
          <FolderUp className="size-4" />
          {folder ? "Choose a different folder" : "Choose a skill folder"}
        </button>

        {folder && (
          <div className="rounded-md border border-border bg-muted/40 p-3">
            <p className="flex items-baseline justify-between gap-3 font-mono text-xs">
              <span className="truncate text-foreground">{folder}/</span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {files.length} {files.length === 1 ? "file" : "files"} · {formatBytes(totalBytes)}
              </span>
            </p>
            <ul className="mt-2 max-h-28 overflow-y-auto font-mono text-[11px] text-muted-foreground">
              {files.map((f) => (
                <li key={f.webkitRelativePath} className="truncate">
                  {f.webkitRelativePath.slice(folder.length + 1)}
                </li>
              ))}
            </ul>
          </div>
        )}
        {problem && <p className="text-xs text-pretty text-destructive">{problem}</p>}
      </div>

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
          disabled={importing || files.length === 0 || problem !== null || (conflict && !overwrite)}
          className={primaryButtonClass}
        >
          {importing ? "Importing…" : "Import"}
        </button>
      </div>
    </form>
  );
}
