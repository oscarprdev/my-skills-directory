"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Import } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { InstallSlip } from "@/components/install-slip";
import { TagsInput } from "@/components/tags-input";
import { api, ApiError, type Skill } from "@/lib/api";

const EXAMPLE_URL = "https://github.com/owner/repo/blob/main/skills/review/SKILL.md";

export function ImportDialog({
  categories,
  tagSuggestions,
}: {
  categories: string[];
  tagSuggestions: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [conflict, setConflict] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<Skill | null>(null);

  function reset() {
    setUrl("");
    setName("");
    setCategory("");
    setTags([]);
    setConflict(false);
    setOverwrite(false);
    setError(null);
    setImported(null);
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

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) reset();
        setOpen(next);
      }}
    >
      <Dialog.Trigger className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80">
        <Import className="size-4" />
        Import from GitHub
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60 transition-opacity duration-150 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-input bg-popover p-6">
          {imported ? (
            <div className="flex flex-col gap-4">
              <Dialog.Title className="text-lg font-semibold text-balance">Imported {imported.name}</Dialog.Title>
              <Dialog.Description className="text-sm text-pretty text-foreground/80">
                {imported.fileCount} {imported.fileCount === 1 ? "file" : "files"} copied into your directory. Install it
                in a project with:
              </Dialog.Description>
              <InstallSlip command={imported.install.project} />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={reset}
                  className="h-8 rounded-md border border-border px-3 text-sm hover:bg-accent"
                >
                  Import another
                </button>
                <Link
                  href={`/skills/${imported.name}`}
                  className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
                >
                  Open skill
                </Link>
              </div>
            </div>
          ) : (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <div>
                <Dialog.Title className="text-lg font-semibold text-balance">Import from GitHub</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-pretty text-muted-foreground">
                  Paste the link to a skill&apos;s SKILL.md or to its folder. The whole folder is copied into your
                  directory.
                </Dialog.Description>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">GitHub link</span>
                <input
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setConflict(false);
                    setOverwrite(false);
                  }}
                  type="url"
                  required
                  autoFocus
                  placeholder={EXAMPLE_URL}
                  className="h-9 rounded-md border border-transparent bg-muted px-2.5 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-ring"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">Name (optional)</span>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setConflict(false);
                    setOverwrite(false);
                  }}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={64}
                  placeholder="Taken from the skill"
                  className="h-9 rounded-md border border-transparent bg-muted px-2.5 font-mono text-sm text-foreground outline-none placeholder:font-sans placeholder:text-muted-foreground/70 focus:border-ring"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">Category</span>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  list="import-category-options"
                  placeholder="Uncategorized"
                  className="h-9 rounded-md border border-transparent bg-muted px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-ring"
                />
                <datalist id="import-category-options">
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </label>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="import-tags" className="text-xs text-muted-foreground">
                  Tags
                </label>
                <TagsInput id="import-tags" value={tags} onChange={setTags} suggestions={tagSuggestions} />
              </div>
              {conflict && (
                <label className="flex items-center gap-2 text-sm text-foreground/80">
                  <input
                    type="checkbox"
                    checked={overwrite}
                    onChange={(e) => setOverwrite(e.target.checked)}
                    className="accent-primary"
                  />
                  Replace the existing skill
                </label>
              )}
              {error && <p className="text-xs text-pretty text-destructive">{error}</p>}
              <div className="flex justify-end gap-2">
                <Dialog.Close className="h-8 rounded-md border border-border px-3 text-sm hover:bg-accent">
                  Cancel
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={importing || !url.trim() || (conflict && !overwrite)}
                  className="h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                >
                  {importing ? "Importing…" : "Import"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
