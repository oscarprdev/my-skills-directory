"use client";

import { Dialog } from "@base-ui/react/dialog";
import Link from "next/link";
import { useState } from "react";
import { InstallSlip } from "@/components/install-slip";
import { TagsInput } from "@/components/tags-input";
import { api, ApiError, type Skill, type Suggestion } from "@/lib/api";

export function SaveDialog({
  sessionId,
  initial,
  disabled,
}: {
  sessionId: string;
  initial: Suggestion;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initial.name);
  const [category, setCategory] = useState(initial.category);
  const [tags, setTags] = useState(initial.tags);
  const [conflict, setConflict] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Skill | null>(null);

  function openWith(next: boolean) {
    if (next) {
      setName(initial.name);
      setCategory(initial.category);
      setTags(initial.tags);
      setConflict(false);
      setOverwrite(false);
      setError(null);
      setSaved(null);
    }
    setOpen(next);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      setSaved(await api.saveDraft(sessionId, { name: name.trim(), category, tags, overwrite }));
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && !overwrite) {
        setConflict(true);
        setError(`A skill named "${name.trim()}" already exists. Tick replace to overwrite it.`);
      } else {
        setError(err instanceof Error ? err.message : "Could not save.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={openWith}>
      <Dialog.Trigger
        disabled={disabled}
        className="h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
      >
        Save to directory
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60 transition-opacity duration-150 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 top-1/2 left-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-input bg-popover p-6">
          {saved ? (
            <div className="flex flex-col gap-4">
              <Dialog.Title className="text-lg font-semibold">Saved {saved.name}</Dialog.Title>
              <Dialog.Description className="text-sm text-foreground/80">
                It is in your directory now. Install it in a project with:
              </Dialog.Description>
              <InstallSlip command={saved.install.project} />
              <div className="flex justify-end gap-2">
                <Dialog.Close className="h-8 rounded-md border border-border px-3 text-sm hover:bg-accent">
                  Keep editing
                </Dialog.Close>
                <Link
                  href={`/skills/${saved.name}`}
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
                void save();
              }}
            >
              <div>
                <Dialog.Title className="text-lg font-semibold">Save to directory</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                  The draft is copied into your skills folder. You can keep chatting and save again later.
                </Dialog.Description>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={64}
                  className="h-9 rounded-md border border-transparent bg-muted px-2.5 font-mono text-sm text-foreground outline-none focus:border-ring"
                />
                <span className="text-[11px] text-muted-foreground/70">Lowercase letters, digits and dashes.</span>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">Category</span>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Uncategorized"
                  className="h-9 rounded-md border border-transparent bg-muted px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-ring"
                />
              </label>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="save-tags" className="text-xs text-muted-foreground">
                  Tags
                </label>
                <TagsInput id="save-tags" value={tags} onChange={setTags} />
              </div>
              {conflict && (
                <label className="flex items-center gap-2 text-sm text-foreground/80">
                  <input type="checkbox" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} className="accent-primary" />
                  Replace the existing skill
                </label>
              )}
              {error && <p className="text-xs text-destructive">{error}</p>}
              <div className="flex justify-end gap-2">
                <Dialog.Close className="h-8 rounded-md border border-border px-3 text-sm hover:bg-accent">Cancel</Dialog.Close>
                <button
                  type="submit"
                  disabled={saving || (conflict && !overwrite)}
                  className="h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
