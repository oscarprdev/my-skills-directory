"use client";

import { Cancel01Icon, FolderUploadIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import { ImportDialogFrame, ImportDone, ImportHeader, ImportMetaFields } from "@/components/skills/import-parts";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { formatBytes, pluralize } from "@/lib/format";
import type { ImportedSkill, ImportTarget } from "@/lib/import-target";
import {
  fromPicker,
  groupSkills,
  readDropped,
  withDefaultNames,
  type NamedSkill,
  type PickedFile,
} from "@/lib/skill-folders";
import { validateOptionalSkillName } from "@/lib/skill-name";
import type { ExistingSkill } from "@/lib/skills-query";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where the skills go. */
  target: ImportTarget;
  /** The skills already there, to tell which uploads replace one. */
  skills: ExistingSkill[];
};

type Status =
  | { state: "uploading" }
  | { state: "done"; skill: ImportedSkill; replaced: boolean }
  | { state: "error"; message: string };

export function UploadImportDialog({ open, onOpenChange, target, skills }: Props) {
  // Changing the key remounts the form, which is how “Import more” starts over.
  const [round, setRound] = useState(0);
  return (
    <ImportDialogFrame open={open} onOpenChange={onOpenChange}>
      <UploadForm key={round} target={target} skills={skills} onAnother={() => setRound((r) => r + 1)} />
    </ImportDialogFrame>
  );
}

function UploadForm({
  target: destination,
  skills,
  onAnother,
}: Pick<Props, "target" | "skills"> & { onAnother: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<NamedSkill[]>([]);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  // Skills the API turned down as already existing, though the list here did not know of them.
  const [replaceIds, setReplaceIds] = useState<ReadonlySet<string>>(new Set());
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [importing, setImporting] = useState(false);

  const existingByName = useMemo(() => new Map(skills.map((s) => [s.name, s])), [skills]);
  const single = items.length === 1;
  const nameProblem = single ? validateOptionalSkillName(name) : null;

  // What each folder becomes: its name, whether that replaces a skill, and what stops it from importing.
  const taken = new Set<string>();
  const rows = items.map((item) => {
    const target = single && name.trim() ? name.trim() : item.defaultName;
    const twin = taken.has(target);
    taken.add(target);
    return {
      item,
      target,
      replacing: existingByName.has(target) || replaceIds.has(item.id),
      problem: item.problem ?? (twin ? `Another folder here also becomes “${target}”. Remove one of them.` : null),
    };
  });

  const done = rows.flatMap(({ item }) => {
    const status = statuses[item.id];
    return status?.state === "done" ? [status] : [];
  });
  const pending = rows.filter(({ item, problem }) => statuses[item.id]?.state !== "done" && !problem);
  const replacingCount = pending.filter((row) => row.replacing).length;
  const totalFiles = items.reduce((sum, item) => sum + item.files.length, 0);
  const totalBytes = items.reduce((sum, item) => sum + item.bytes, 0);

  async function addFiles(files: PickedFile[]) {
    const found = groupSkills(files);
    if (found.length === 0) {
      setNotice("No SKILL.md found there. Choose or drop a skill's folder, or a folder that holds several.");
      return;
    }
    const named = await withDefaultNames(found);
    const isNew = (id: string) => !named.some((n) => n.id === id);
    setNotice(null);
    setItems((prev) => [...prev.filter((p) => isNew(p.id)), ...named]);
    setStatuses((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => isNew(id))));
    setReplaceIds((prev) => new Set([...prev].filter(isNew)));
  }

  /** Runs `read` while showing that folders are being read. It is called right away, which a drop needs. */
  async function scan(read: () => PickedFile[] | Promise<PickedFile[]>) {
    if (importing) return;
    setScanning(true);
    try {
      await addFiles(await read());
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Couldn't read what you dropped. Try again.");
    } finally {
      setScanning(false);
    }
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((p) => p.id !== id));
    setStatuses((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id)));
    setReplaceIds((prev) => new Set([...prev].filter((key) => key !== id)));
  }

  async function submit() {
    const targets = pending;
    setImporting(true);
    setStatuses((prev) => ({
      ...prev,
      ...Object.fromEntries(targets.map(({ item }) => [item.id, { state: "uploading" } satisfies Status])),
    }));

    // Every skill uploads at once; each is its own request, so one failing does not stop the others.
    const results = await Promise.all(
      targets.map(async ({ item, target, replacing }): Promise<[string, Status]> => {
        try {
          const skill = await destination.importSkill(item, {
            name: single ? name.trim() : "",
            // Replacing without a category keeps the one the skill has, instead of clearing it.
            category: category.trim() || existingByName.get(target)?.category || "",
            overwrite: replacing,
          });
          return [item.id, { state: "done", skill, replaced: replacing }];
        } catch (err) {
          if (err instanceof ApiError && err.status === 409 && !replacing) {
            setReplaceIds((prev) => new Set(prev).add(item.id));
            return [item.id, { state: "error", message: `“${target}” already exists. Import again to replace it.` }];
          }
          const message = err instanceof Error ? err.message : "Couldn't import this skill. Try again.";
          return [item.id, { state: "error", message }];
        }
      }),
    );

    setStatuses((prev) => ({ ...prev, ...Object.fromEntries(results) }));
    setImporting(false);
    // The server renders the account's skills; the browser's own update by themselves.
    const imported = results.some(([, status]) => status.state === "done");
    if (imported && destination.destination === "account") router.refresh();
  }

  if (items.length > 0 && done.length === items.length) {
    const replaced = done.filter((s) => s.replaced).map((s) => s.skill.name);
    return <ImportDone skills={done.map((s) => s.skill)} replaced={replaced} onAnother={onAnother} />;
  }

  const count = pluralize(pending.length, "skill");
  // “Update” only when every skill in the batch replaces one that exists.
  const label = `${replacingCount > 0 && replacingCount === pending.length ? "Update" : "Import"} ${count}`;

  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)] gap-6"
      noValidate
      // The whole dialog takes a drop. Missing a target by a few pixels must not make the browser open the folder.
      onDragEnter={() => setDragging(true)}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void scan(() => readDropped(e.dataTransfer.items));
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!importing && pending.length > 0 && !nameProblem) void submit();
      }}
    >
      <ImportHeader
        title="Import from your computer"
        description={
          destination.destination === "account"
            ? "Drop one or more skill folders, or a folder that holds several. A skill with the name of one you already have replaces it."
            : "Drop one or more skill folders, or a folder that holds several. They are saved in this browser only, and one with the same name is replaced."
        }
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
            const files = fromPicker(e.target.files);
            e.target.value = ""; // lets the same folder be picked again after changes
            void scan(() => files);
          }}
        />
        <div
          className={cn(
            "flex flex-col items-center gap-3 rounded-2xl border border-dashed px-4 py-8 text-center transition-colors",
            dragging ? "border-brand bg-accent" : "border-input bg-muted/60",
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
            {scanning ? "Reading folders" : dragging ? "Drop to add them" : "Drop skill folders here"}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={importing}
            onClick={() => inputRef.current?.click()}
          >
            {items.length > 0 ? "Add another folder" : "Choose a folder"}
          </Button>
          <p className="max-w-xs text-xs text-pretty text-muted-foreground">
            Choosing a folder makes your browser ask you to confirm, and it picks one folder at a time. Drop folders
            here to skip both.
          </p>
        </div>
        {notice && (
          <p role="alert" className="text-sm text-pretty text-destructive">
            {notice}
          </p>
        )}
      </div>

      {items.length > 0 && (
        <div className="grid gap-2">
          {items.length > 1 && (
            <p className="text-xs text-muted-foreground tabular-nums">
              {pluralize(items.length, "skill")} · {pluralize(totalFiles, "file")} · {formatBytes(totalBytes)}
            </p>
          )}
          <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto overscroll-contain">
            {rows.map(({ item, target, replacing, problem }) => {
              const status = statuses[item.id];
              const message = problem ?? (status?.state === "error" ? status.message : null);
              return (
                <li key={item.id} className="surface flex items-start gap-3 rounded-2xl py-2.5 pr-2.5 pl-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="truncate text-sm font-medium" title={item.folder}>
                      {item.folder}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {pluralize(item.files.length, "file")} · {formatBytes(item.bytes)}
                    </p>
                    {!problem && replacing && (
                      <p className="text-xs text-pretty text-warning">Replaces the existing “{target}”</p>
                    )}
                    {!problem && !replacing && target !== item.folder && (
                      <p className="text-xs text-pretty text-muted-foreground">Imported as “{target}”</p>
                    )}
                    {message && (
                      <p role="alert" className="text-xs text-pretty text-destructive">
                        {message}
                      </p>
                    )}
                  </div>
                  <div className="flex size-6 shrink-0 items-center justify-center">
                    {status?.state === "uploading" && <Spinner className="size-4 text-muted-foreground" />}
                    {status?.state === "done" && (
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        strokeWidth={2}
                        aria-label="Imported"
                        className="size-4 text-success"
                      />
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
        </div>
      )}

      <ImportMetaFields
        skills={skills}
        showName={single}
        name={name}
        onNameChange={setName}
        category={category}
        onCategoryChange={setCategory}
        replaces
      />

      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>{done.length > 0 ? "Close" : "Cancel"}</DialogClose>
        <Button type="submit" disabled={importing || pending.length === 0 || Boolean(nameProblem)}>
          {importing && <Spinner data-icon="inline-start" />}
          {pending.length === 0 ? "Import" : label}
        </Button>
      </DialogFooter>
    </form>
  );
}
