import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/** A labelled input for the sign-in and sign-up forms, with its error underneath. */
export function AuthField({
  id,
  label,
  error,
  invalid = false,
  className,
  ...props
}: ComponentProps<"input"> & { id: string; label: string; error?: string; invalid?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        name={id}
        required
        aria-invalid={invalid || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "h-10 w-full rounded-md border border-transparent bg-muted px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-ring",
          invalid && "border-destructive/60",
          className,
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:opacity-60"
    >
      {pending ? "One moment…" : children}
    </button>
  );
}

/** The centred card the auth pages share. */
export function AuthPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-balance">{title}</h1>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">{description}</p>
      </div>
      {children}
    </main>
  );
}
