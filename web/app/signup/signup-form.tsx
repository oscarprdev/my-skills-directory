"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signUp } from "@/app/login/actions";
import { AuthButton, AuthField } from "@/components/auth-form";
import { Button } from "@/components/ui/button";

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, null);
  const failed = state && "error" in state ? state : undefined;
  const error = failed?.error;

  if (state && "sent" in state) {
    return (
      <div role="status" className="flex flex-col gap-4">
        <p className="surface rounded-2xl px-4 py-3 text-sm text-pretty">
          Check your email. Click the link we sent you to verify your address, then sign in.
        </p>
        <Button variant="secondary" size="lg" render={<Link href="/login" />}>
          Back to sign in
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      {/* React resets the form after each attempt; what was typed comes back from the action. */}
      <AuthField id="name" label="Name" autoComplete="name" autoFocus defaultValue={failed?.name ?? ""} />
      <AuthField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={failed?.email ?? ""}
        invalid={Boolean(error)}
      />
      <AuthField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="Password, 8+ characters"
        minLength={8}
        invalid={Boolean(error)}
        error={error}
      />
      <AuthButton pending={pending}>Create account</AuthButton>
      <p className="text-center text-sm text-muted-foreground">
        Already have one?{" "}
        <Link
          href="/login"
          className="rounded-lg text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
