"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

import { AuthButton, AuthField } from "@/components/auth-form";
import { DemoToast } from "@/components/demo-toast";
import { Button } from "@/components/ui/button";

import { login } from "./actions";

export function LoginForm({ forgotPasswordUrl, demo }: { forgotPasswordUrl: string; demo: boolean }) {
  const [state, action, pending] = useActionState(login, null);
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const verified = params.get("verified") === "1";

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {demo && <DemoToast next={next} />}
      {verified && (
        <p role="status" className="rounded-2xl bg-muted px-4 py-3 text-sm text-pretty">
          Your email is verified. Sign in to continue.
        </p>
      )}
      {/* React resets the form after each attempt; the typed email comes back from the action. */}
      <AuthField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        autoFocus
        defaultValue={state?.email ?? ""}
        invalid={Boolean(state?.error)}
      />
      <AuthField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        invalid={Boolean(state?.error)}
        error={state?.error}
      />
      <AuthButton pending={pending}>Sign in</AuthButton>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="text-muted-foreground" render={<a href={forgotPasswordUrl} />}>
          Forgot password?
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground" render={<Link href="/signup" />}>
          Create an account
        </Button>
      </div>
    </form>
  );
}
