"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Check, FolderUp, Loader2, X } from "lucide-react";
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
import { cn } from "@/lib/cn";
import { fromPicker, groupSkills, readDropped, type PickedFile, type PickedSkill } from "@/lib/skill-folders";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: string[];
  tagSuggestions: string[];
};

type Status =
  | { state: "uploading" }
  | { state: "done"; skill: Skill }
  | { state: "conflict"; message: string }
  | { state: "error"; message: string };

export function UploadImportDialog({ open, onOpenChange, categories, tagSuggestions }: Props) {
  // Changing the key remounts the form, which is how "Import more" starts over.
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

function UploadForm({
  categories,
  tagSuggestions,
  onAnother,
}: Pick<Props, "categories" | "tagSuggestions"> & { onAnother: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<PickedSkill[]>([]);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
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
      setNotice("No SKILL.md found there. Pick or drop a skill's folder, or a folder that holds several skill folders.");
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
      setNotice(err instanceof Error ? err.message : "Could not read what you dropped.");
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
      ...Object.fromEntries(targets.map((t) => [t.id, { state: "uploading" } as Status])),
    }));

    // Every skill uploads at once; each is its own request, so one failing does not stop the others.
    const results = await Promise.all(
      targets.map(async (item): Promise<[string, Status]> => {
        try {
          const skill = await api.importUpload(item.files, {
            name: single ? name.trim() : "",
            category,
            tags,
            overwrite,
          });
          return [item.id, { state: "done", skill }];
        } catch (err) {
          const message = err instanceof Error ? err.message : "Could not import this skill.";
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

  const label = pending.length === 1 ? "Import 1 skill" : `Import ${pending.length} skills`;

  return (
    <form
      className="flex flex-col gap-4"
      // Missing the drop zone by a few pixels must not make the browser open the dropped folder.
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <DialogHeader
        title="Import from your computer"
        description="Drop one or more skill folders, or a folder that holds several. Each becomes its own skill, with the same category and tags."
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
            "flex flex-col items-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors",
            dragging ? "border-ring bg-accent" : "border-input",
          )}
        >
          {scanning ? (
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          ) : (
            <FolderUp className="size-5 text-muted-foreground" />
          )}
          <p className="text-sm text-foreground/80">
            {scanning ? "Reading folders…" : "Drop several skill folders here"}
          </p>
          <button type="button" onClick={() => inputRef.current?.click()} className={secondaryButtonClass}>
            {items.length > 0 ? "Add another folder" : "Browse for a folder"}
          </button>
          <p className="max-w-xs text-[11px] text-pretty text-muted-foreground/70">
            Browsers only let you pick one folder at a time. To add many at once, select them in Finder and drop them
            here, or browse for the folder that contains them all. Dropping never shows the browser&apos;s confirmation.
          </p>
        </div>
        {notice && <p className="text-xs text-pretty text-destructive">{notice}</p>}
      </div>

      {items.length > 0 && (
        <ul className="max-h-48 overflow-y-auto rounded-md border border-border">
          {items.map((item) => {
            const status = statuses[item.id];
            const message =
              item.problem ?? (status?.state === "conflict" || status?.state === "error" ? status.message : null);
            return (
              <li key={item.id} className="flex items-start gap-3 border-b border-border px-3 py-2 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between gap-3 font-mono text-xs">
                    <span className="truncate text-foreground">{item.folder}/</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {item.files.length} {item.files.length === 1 ? "file" : "files"} · {formatBytes(item.bytes)}
                    </span>
                  </p>
                  {message && <p className="mt-1 text-[11px] text-pretty text-destructive">{message}</p>}
                </div>
                <div className="flex size-5 shrink-0 items-center justify-center">
                  {status?.state === "uploading" && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
                  {status?.state === "done" && <Check className="size-3.5 text-foreground" />}
                  {status?.state !== "uploading" && status?.state !== "done" && (
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      aria-label={`Remove ${item.folder}`}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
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
        tags={tags}
        onTagsChange={setTags}
        categories={categories}
        tagSuggestions={tagSuggestions}
        conflict={hasConflict}
        overwrite={overwrite}
        onOverwriteChange={setOverwrite}
        error={null}
      />

      <div className="flex justify-end gap-2">
        <Dialog.Close className={secondaryButtonClass}>{done.length > 0 ? "Close" : "Cancel"}</Dialog.Close>
        <button
          type="submit"
          disabled={importing || pending.length === 0 || (hasConflict && !overwrite)}
          className={primaryButtonClass}
        >
          {importing ? "Importing…" : pending.length === 0 ? "Import" : label}
        </button>
      </div>
    </form>
  );
}
