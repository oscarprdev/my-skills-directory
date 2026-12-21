"use client";

import { usePathname, useRouter } from "next/navigation";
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
import { Spinner } from "@/components/ui/spinner";
import { browserApi, type Skill } from "@/lib/api";

type Props = {
  skill: Skill;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeleteSkillDialog({ skill, open, onOpenChange }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (pending) return; // Closing mid-delete would hide the outcome.
    setError(null);
    onOpenChange(next);
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      try {
        await browserApi.deleteSkill(skill.name);
        toast.success(`Deleted “${skill.name}”`);
        onOpenChange(false);
        // The page of a deleted skill has nothing left to show.
        if (pathname.startsWith("/skills/")) router.push("/");
        else router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't delete the skill. Try again.");
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-all">Delete “{skill.name}”?</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty">
            The skill and all its files are deleted for good. Copies already installed in projects stay.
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
