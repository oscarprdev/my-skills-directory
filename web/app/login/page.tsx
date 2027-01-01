import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthPage } from "@/components/auth-form";
import { RedirectSignedIn } from "@/components/redirect-signed-in";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { demoCredentials } from "@/lib/auth/demo";
import { createAuthManager } from "@/lib/auth/manager";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  const forgotPasswordUrl = createAuthManager().forgotPasswordUrl();
  return (
    <AuthPage title="Sign in" description="Use the account you share with the other apps.">
      <Suspense fallback={null}>
        <RedirectSignedIn />
      </Suspense>
      <Suspense fallback={<LoginFormSkeleton forgotPasswordUrl={forgotPasswordUrl} />}>
        <LoginForm forgotPasswordUrl={forgotPasswordUrl} demo={demoCredentials() !== null} />
      </Suspense>
    </AuthPage>
  );
}

/** Mirrors `LoginForm`: two h-10 fields and the h-10 button 16px apart, then the h-8 links, which are fixed so they're real. */
function LoginFormSkeleton({ forgotPasswordUrl }: { forgotPasswordUrl: string }) {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading sign in">
      <Skeleton className="h-10 rounded-4xl" />
      <Skeleton className="h-10 rounded-4xl" />
      <Skeleton className="h-10 rounded-4xl" />
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="text-muted-foreground" render={<a href={forgotPasswordUrl} />}>
          Forgot password?
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground" render={<Link href="/signup" />}>
          Create an account
        </Button>
      </div>
    </div>
  );
}
