import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPage } from "@/components/auth-form";
import { Skeleton } from "@/components/ui/skeleton";
import { demoCredentials } from "@/lib/auth/demo";
import { createAuthManager } from "@/lib/auth/manager";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthPage title="Sign in" description="Use the account you share with the other apps.">
      <Suspense fallback={<Skeleton className="h-52 rounded-4xl" />}>
        <LoginForm forgotPasswordUrl={createAuthManager().forgotPasswordUrl()} demo={demoCredentials() !== null} />
      </Suspense>
    </AuthPage>
  );
}
