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
        className="h-8 rounded-md bg-stamp px-3 text-sm font-medium text-card hover:bg-stamp-hover disabled:cursor-not-allowed disabled:bg-ink-4/40 disabled:text-ink-3"
      >
        Save to directory
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-ink/20" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-rule-strong bg-card-raised p-6">
          {saved ? (
            <div className="flex flex-col gap-4">
              <Dialog.Title className="text-lg font-semibold">Saved {saved.name}</Dialog.Title>
              <Dialog.Description className="text-sm text-ink-2">
                It is in your directory now. Install it in a project with:
              </Dialog.Description>
              <InstallSlip command={saved.install.project} />
              <div className="flex justify-end gap-2">
                <Dialog.Close className="h-8 rounded-md border border-rule px-3 text-sm hover:border-rule-strong">
                  Keep editing
                </Dialog.Close>
                <Link
                  href={`/skills/${saved.name}`}
                  className="inline-flex h-8 items-center rounded-md bg-stamp px-3 text-sm font-medium text-card hover:bg-stamp-hover"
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
                <Dialog.Description className="mt-1 text-sm text-ink-3">
                  The draft is copied into your skills folder. You can keep chatting and save again later.
                </Dialog.Description>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-ink-3">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={64}
                  className="h-9 rounded-md border border-transparent bg-inset px-2.5 font-mono text-sm text-ink outline-none focus:border-rule-strong"
                />
                <span className="text-[11px] text-ink-4">Lowercase letters, digits and dashes.</span>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-ink-3">Category</span>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Uncategorized"
                  className="h-9 rounded-md border border-transparent bg-inset px-2.5 text-sm text-ink outline-none placeholder:text-ink-4 focus:border-rule-strong"
                />
              </label>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="save-tags" className="text-xs text-ink-3">
                  Tags
                </label>
                <TagsInput id="save-tags" value={tags} onChange={setTags} />
              </div>
              {conflict && (
                <label className="flex items-center gap-2 text-sm text-ink-2">
                  <input type="checkbox" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} className="accent-stamp" />
                  Replace the existing skill
                </label>
              )}
              {error && <p className="text-xs text-redline">{error}</p>}
              <div className="flex justify-end gap-2">
                <Dialog.Close className="h-8 rounded-md border border-rule px-3 text-sm hover:border-rule-strong">Cancel</Dialog.Close>
                <button
                  type="submit"
                  disabled={saving || (conflict && !overwrite)}
                  className="h-8 rounded-md bg-stamp px-3 text-sm font-medium text-card hover:bg-stamp-hover disabled:cursor-not-allowed disabled:bg-ink-4/40 disabled:text-ink-3"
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
