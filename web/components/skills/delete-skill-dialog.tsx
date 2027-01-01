"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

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
import { Spinner } from "@/components/ui/spinner";
import { browserApi, type Skill } from "@/lib/api";
import { reloadAfterRemoval } from "@/lib/removal";

type Props = {
  skill: Skill;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeleteSkillDialog({ skill, open, onOpenChange }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // Stays busy until the page goes away.
  const [removed, setRemoved] = useState(false);
  const busy = pending || removed;

  function handleOpenChange(next: boolean) {
    if (busy) return; // Closing mid-delete would hide the outcome.
    setError(null);
    onOpenChange(next);
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      try {
        await browserApi.deleteSkill(skill.name);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't delete the skill. Try again.");
        // The API unpublishes before it deletes, so half of it may have happened.
        router.refresh();
        return;
      }
      setRemoved(true);
      reloadAfterRemoval(skill.name);
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-all">Delete “{skill.name}”?</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty">
            The skill and all its files are deleted for good. Copies already installed in projects stay.
            {skill.publication &&
              " This also removes the public copy. Nobody will be able to view or install it from here."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-pretty text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost" disabled={busy}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={busy} onClick={confirm}>
            {busy && <Spinner data-icon="inline-start" />}
            Delete skill
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
