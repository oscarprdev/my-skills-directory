"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signUp } from "@/app/login/actions";
import { AuthButton, AuthField } from "@/components/auth-form";

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, null);
  const error = state && "error" in state ? state.error : undefined;

  if (state && "sent" in state) {
    return (
      <div role="status" className="flex flex-col gap-4">
        <p className="rounded-md bg-muted px-3 py-2.5 text-sm text-pretty text-foreground/80">
          Check your email. Click the link we sent you to verify your address, then sign in.
        </p>
        <Link
          href="/login"
          className="inline-flex h-10 items-center justify-center rounded-md border border-border text-sm text-foreground/80 hover:bg-accent"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <AuthField id="name" label="Name" autoComplete="name" autoFocus />
      <AuthField id="email" label="Email" type="email" autoComplete="email" invalid={Boolean(error)} />
      <AuthField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        placeholder="8+ characters"
        invalid={Boolean(error)}
        error={error}
      />
      <AuthButton pending={pending}>Create account</AuthButton>
      <p className="text-center text-sm text-muted-foreground">
        Already have one?{" "}
        <Link href="/login" className="hover:text-foreground">
          Sign in
        </Link>
      </p>
    </form>
  );
}
