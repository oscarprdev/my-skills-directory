"use client";

import { Delete02Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, browserApi } from "@/lib/api";
import type { LocalSkill } from "@/lib/local-skills/local-skills";
import { localSkills } from "@/lib/local-skills/use-local-skills";

export function DeleteLocalSkillDialog({
  name,
  open,
  onOpenChange,
  onDeleted,
}: {
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (pending) return;
    setError(null);
    onOpenChange(next);
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      try {
        await localSkills.remove(name);
        toast.success(`Deleted “${name}”`);
        onOpenChange(false);
        onDeleted?.();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't delete the skill. Try again.");
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-all">Delete “{name}”?</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty">
            It is removed from this browser for good. There is no undo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-pretty text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost" disabled={pending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={pending} onClick={confirm}>
            {pending && <Spinner data-icon="inline-start" />}
            Delete skill
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** The trash button of a local skill's card, with its confirmation. */
export function DeleteLocalSkillButton({ name }: { name: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" size="icon-sm" aria-label={`Delete ${name}`} onClick={() => setOpen(true)}>
        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
      </Button>
      <DeleteLocalSkillDialog name={name} open={open} onOpenChange={setOpen} />
    </>
  );
}

type AddState =
  | { state: "idle" }
  | { state: "conflict"; category: string }
  | { state: "added" }
  | { state: "error"; message: string };

/** Uploads a local skill into the account. Only ever from a click; the local copy stays. */
function AddToAccount({ skill }: { skill: LocalSkill }) {
  const router = useRouter();
  const [status, setStatus] = useState<AddState>({ state: "idle" });
  const [pending, startTransition] = useTransition();

  function add(overwrite: boolean, category: string) {
    startTransition(async () => {
      try {
        const files = await localSkills.pickedFiles(skill.name);
        await browserApi.importUpload(files, { name: skill.name, category, overwrite });
        toast.success(`Added “${skill.name}” to your account`);
        setStatus({ state: "added" });
        router.refresh();
      } catch (err) {
        if (err instanceof ApiError && err.status === 409 && !overwrite) {
          // Replacing without a category keeps the one the account's skill has.
          const kept =
            category ||
            (await browserApi.getSkill(skill.name).then(
              (s) => s.category,
              () => "",
            ));
          setStatus({ state: "conflict", category: kept });
          return;
        }
        setStatus({
          state: "error",
          message: err instanceof Error ? err.message : "Couldn't add the skill. Try again.",
        });
      }
    });
  }

  if (status.state === "added") {
    return (
      <Button variant="secondary" render={<Link href={`/skills/${skill.name}`} />}>
        Open in your account
      </Button>
    );
  }

  return (
    <>
      <Button variant="secondary" disabled={pending} onClick={() => add(false, skill.category)}>
        {pending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <HugeiconsIcon icon={Upload04Icon} strokeWidth={2} data-icon="inline-start" />
        )}
        Add to account
      </Button>
      {status.state === "error" && (
        <p role="alert" className="w-full text-sm text-pretty text-destructive">
          {status.message}
        </p>
      )}
      <AlertDialog
        open={status.state === "conflict"}
        onOpenChange={(open) => !open && !pending && setStatus({ state: "idle" })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="break-all">Replace “{skill.name}” in your account?</AlertDialogTitle>
            <AlertDialogDescription className="text-pretty">
              Your account already has a skill with this name. Its files are replaced by the ones stored here.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost" disabled={pending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={pending}
              onClick={() => status.state === "conflict" && add(true, status.category)}
            >
              {pending && <Spinner data-icon="inline-start" />}
              Replace
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** What can be done with a local skill: delete it and, signed in, add it to the account. */
export function LocalSkillActions({ skill, signedIn }: { skill: LocalSkill; signedIn: boolean }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {signedIn && <AddToAccount skill={skill} />}
      <Button variant="destructive" onClick={() => setDeleting(true)}>
        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} data-icon="inline-start" />
        Delete
      </Button>
      <DeleteLocalSkillDialog
        name={skill.name}
        open={deleting}
        onOpenChange={setDeleting}
        onDeleted={() => router.push("/")}
      />
    </div>
  );
}
