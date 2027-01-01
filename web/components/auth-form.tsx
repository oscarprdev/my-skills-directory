import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

/** An input for the sign-in and sign-up forms, with its error underneath. The label is read by screen readers only. */
export function AuthField({
  id,
  label,
  error,
  invalid = false,
  ...props
}: ComponentProps<"input"> & { id: string; label: string; error?: string; invalid?: boolean }) {
  return (
    <Field data-invalid={invalid || Boolean(error)}>
      <FieldLabel htmlFor={id} className="sr-only">
        {label}
      </FieldLabel>
      <Input
        id={id}
        name={id}
        required
        placeholder={label}
        aria-invalid={invalid || Boolean(error)}
        className="h-10"
        {...props}
      />
      <FieldError>{error}</FieldError>
    </Field>
  );
}

export function AuthButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full">
      {pending && <Spinner data-icon="inline-start" />}
      {children}
    </Button>
  );
}

/** The centered single-task page the auth screens share. */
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
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="surface flex w-full max-w-sm flex-col gap-8 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-balance">{title}</h1>
          <p className="text-sm text-pretty text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
