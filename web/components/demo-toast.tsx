"use client";

import { useState, useTransition } from "react";

import { loginAsDemo } from "@/app/login/actions";

/** Offers the shared demo account in the bottom-right corner, until it's used or dismissed. */
export function DemoToast({ next = "" }: { next?: string }) {
  const [open, setOpen] = useState(true);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (!open) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3 rounded-lg bg-muted p-4 text-sm shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <p className="font-medium">A demo account is ready</p>
          <p className="text-pretty text-muted-foreground">Try the app without creating an account.</p>
        </div>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => setOpen(false)}
          className="rounded-md px-1.5 text-muted-foreground hover:text-foreground"
        >
          ×
        </button>
      </div>
      {error && <p className="text-destructive">{error}</p>}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError("");
          startTransition(async () => {
            const result = await loginAsDemo(next);
            if (result?.error) setError(result.error);
          });
        }}
        className="inline-flex h-9 items-center justify-center rounded-md bg-primary font-medium text-primary-foreground hover:bg-primary/80 disabled:opacity-60"
      >
        {pending ? "One moment…" : "Try demo"}
      </button>
    </div>
  );
}
