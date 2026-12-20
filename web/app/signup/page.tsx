import type { Metadata } from "next";

import { AuthPage } from "@/components/auth-form";
import { DemoToast } from "@/components/demo-toast";
import { demoCredentials } from "@/lib/auth/demo";

import { SignUpForm } from "./signup-form";

export const metadata: Metadata = { title: "Create an account · Skills Directory" };

export default function SignUpPage() {
  return (
    <AuthPage title="Create an account" description="One account signs you in to Skills Directory and the other apps.">
      {demoCredentials() && <DemoToast />}
      <SignUpForm />
    </AuthPage>
  );
}
