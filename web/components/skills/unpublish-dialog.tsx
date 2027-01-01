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
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { browserApi } from "@/lib/api";

type Props = {
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Removes your own published copy. The private skill is neither needed nor touched. */
export function UnpublishDialog({ name, open, onOpenChange }: Props) {
  const router = useRouter();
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
        await browserApi.unpublish(name);
        startTransition(() => {
          onOpenChange(false);
          router.refresh();
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't unpublish the skill. Try again.");
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-all">Unpublish “{name}”?</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty">
            Nobody will be able to view or install it from here any more. Copies already installed stay.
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
            Unpublish
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** “Unpublish” with its confirmation. Only render it for the publisher. */
export function UnpublishButton({ name, className }: { name: string; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="destructive" size="sm" className={className} onClick={() => setOpen(true)}>
        Unpublish
      </Button>
      <UnpublishDialog name={name} open={open} onOpenChange={setOpen} />
    </>
  );
}
