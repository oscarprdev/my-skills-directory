import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPage } from "@/components/auth-form";
import { RedirectSignedIn } from "@/components/redirect-signed-in";

import { SignUpForm } from "./signup-form";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <AuthPage title="Create an account" description="One account signs you in to Skills Directory and the other apps.">
      <Suspense fallback={null}>
        <RedirectSignedIn />
      </Suspense>
      <SignUpForm />
    </AuthPage>
  );
}
