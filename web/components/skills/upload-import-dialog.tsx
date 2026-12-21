"use client";

import { Cancel01Icon, FolderUploadIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { ImportDialogFrame, ImportDone, ImportHeader, ImportMetaFields } from "@/components/skills/import-parts";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { browserApi, ApiError, type Skill } from "@/lib/api";
import { formatBytes, pluralize } from "@/lib/format";
import { fromPicker, groupSkills, readDropped, type PickedFile, type PickedSkill } from "@/lib/skill-folders";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: string[];
};

type Status =
  | { state: "uploading" }
  | { state: "done"; skill: Skill }
  | { state: "conflict"; message: string }
  | { state: "error"; message: string };

export function UploadImportDialog({ open, onOpenChange, categories }: Props) {
  // Changing the key remounts the form, which is how “Import more” starts over.
  const [round, setRound] = useState(0);
  return (
    <ImportDialogFrame open={open} onOpenChange={onOpenChange}>
      <UploadForm key={round} categories={categories} onAnother={() => setRound((r) => r + 1)} />
    </ImportDialogFrame>
  );
}

function UploadForm({ categories, onAnother }: Pick<Props, "categories"> & { onAnother: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<PickedSkill[]>([]);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [overwrite, setOverwrite] = useState(false);
  const [importing, setImporting] = useState(false);

  const single = items.length === 1;
  const hasConflict = Object.values(statuses).some((s) => s.state === "conflict");
  const done = items.flatMap((item) => {
    const status = statuses[item.id];
    return status?.state === "done" ? [status.skill] : [];
  });
  const pending = items.filter((item) => statuses[item.id]?.state !== "done" && !item.problem);

  function add(files: PickedFile[]) {
    const found = groupSkills(files);
    if (found.length === 0) {
      setNotice("No SKILL.md found there. Choose or drop a skill's folder, or a folder that holds several.");
      return;
    }
    setNotice(null);
    setItems((prev) => [...prev.filter((p) => !found.some((f) => f.id === p.id)), ...found]);
    setStatuses((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !found.some((f) => f.id === id))));
  }

  async function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    setScanning(true);
    try {
      add(await readDropped(e.dataTransfer.items));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Couldn't read what you dropped. Try again.");
    } finally {
      setScanning(false);
    }
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((p) => p.id !== id));
    setStatuses((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id)));
  }

  async function submit() {
    const targets = pending;
    setImporting(true);
    setStatuses((prev) => ({
      ...prev,
      ...Object.fromEntries(targets.map((t) => [t.id, { state: "uploading" } satisfies Status])),
    }));

    // Every skill uploads at once; each is its own request, so one failing does not stop the others.
    const results = await Promise.all(
      targets.map(async (item): Promise<[string, Status]> => {
        try {
          const skill = await browserApi.importUpload(item.files, {
            name: single ? name.trim() : "",
            category,
            overwrite,
          });
          return [item.id, { state: "done", skill }];
        } catch (err) {
          const message = err instanceof Error ? err.message : "Couldn't import this skill. Try again.";
          if (err instanceof ApiError && err.status === 409 && !overwrite) {
            return [item.id, { state: "conflict", message }];
          }
          return [item.id, { state: "error", message }];
        }
      }),
    );

    setStatuses((prev) => ({ ...prev, ...Object.fromEntries(results) }));
    setImporting(false);
    if (results.some(([, status]) => status.state === "done")) router.refresh();
  }

  if (items.length > 0 && done.length === items.length) return <ImportDone skills={done} onAnother={onAnother} />;

  const label = `Import ${pluralize(pending.length, "skill")}`;

  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)] gap-6"
      // Missing the drop zone by a few pixels must not make the browser open the dropped folder.
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <ImportHeader
        title="Import from your computer"
        description="Drop one or more skill folders, or a folder that holds several. Each becomes its own skill, with the same category."
      />

      <div className="grid gap-3">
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
            add(fromPicker(e.target.files));
            e.target.value = ""; // lets the same folder be picked again after changes
          }}
        />
        <div
          onDragEnter={() => setDragging(true)}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => void onDrop(e)}
          className={cn(
            "flex flex-col items-center gap-3 rounded-2xl px-4 py-8 text-center transition-colors",
            dragging ? "bg-muted" : "bg-muted/60",
          )}
        >
          {scanning ? (
            <Spinner className="size-6 text-muted-foreground" />
          ) : (
            <HugeiconsIcon
              icon={FolderUploadIcon}
              strokeWidth={1.5}
              aria-hidden
              className="size-6 text-muted-foreground"
            />
          )}
          <p className="text-sm text-pretty" aria-live="polite">
            {scanning ? "Reading folders" : "Drop skill folders here"}
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
            {items.length > 0 ? "Add another folder" : "Choose a folder"}
          </Button>
          <p className="max-w-xs text-xs text-pretty text-muted-foreground">
            Browsers pick one folder at a time. To add several at once, drop them here or choose the folder that holds
            them all.
          </p>
        </div>
        {notice && (
          <p role="alert" className="text-sm text-pretty text-destructive">
            {notice}
          </p>
        )}
      </div>

      {items.length > 0 && (
        <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto overscroll-contain">
          {items.map((item) => {
            const status = statuses[item.id];
            const message =
              item.problem ?? (status?.state === "conflict" || status?.state === "error" ? status.message : null);
            return (
              <li key={item.id} className="flex items-start gap-3 rounded-2xl bg-muted/60 py-2.5 pr-2.5 pl-4">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="truncate text-sm font-medium" title={item.folder}>
                    {item.folder}
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {pluralize(item.files.length, "file")} · {formatBytes(item.bytes)}
                  </p>
                  {message && (
                    <p role="alert" className="text-xs text-pretty text-destructive">
                      {message}
                    </p>
                  )}
                </div>
                <div className="flex size-6 shrink-0 items-center justify-center">
                  {status?.state === "uploading" && <Spinner className="size-4 text-muted-foreground" />}
                  {status?.state === "done" && (
                    <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} aria-label="Imported" className="size-4" />
                  )}
                  {status?.state !== "uploading" && status?.state !== "done" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => remove(item.id)}
                      aria-label={`Remove “${item.folder}”`}
                      className="text-muted-foreground"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ImportMetaFields
        showName={single}
        name={name}
        onNameChange={setName}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        conflict={hasConflict}
        overwrite={overwrite}
        onOverwriteChange={setOverwrite}
        error={null}
      />

      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>{done.length > 0 ? "Close" : "Cancel"}</DialogClose>
        <Button type="submit" disabled={importing || pending.length === 0 || (hasConflict && !overwrite)}>
          {importing && <Spinner data-icon="inline-start" />}
          {pending.length === 0 ? "Import" : label}
        </Button>
      </DialogFooter>
    </form>
  );
}
