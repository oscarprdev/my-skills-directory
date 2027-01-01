"use server";

import { redirect } from "next/navigation";

import { demoCredentials } from "@/lib/auth/demo";
import { createAuthManager } from "@/lib/auth/manager";
import { safeNext } from "@/lib/auth/safe-next";
import { endSession, startSession } from "@/lib/auth/session";
import {
  formText,
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
  readSignUp,
  type SignUpError,
} from "@/lib/auth/signup-fields";

/** `email` is what was typed, so the form can keep it after a failed attempt. */
export type LoginState = { error: string; email?: string } | null;
export type SignUpState = SignUpError | { sent: true } | null;

/** Slows down each wrong guess a little on top of Auth Manager's rate limit. */
const FAILED_LOGIN_DELAY_MS = 750;

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = formText(formData.get("email"), MAX_EMAIL_LENGTH)?.toLowerCase();
  const password = formText(formData.get("password"), MAX_PASSWORD_LENGTH);
  const next = formData.get("next");
  if (!email || !password) return { error: "Enter your email and password.", email: email ?? undefined };

  const result = await createAuthManager().signIn({ email, password });
  if (!result.ok) {
    if (result.code === "invalid_credentials") {
      await new Promise((resolve) => setTimeout(resolve, FAILED_LOGIN_DELAY_MS));
    }
    return { error: result.error, email };
  }

  await startSession(result.data.token);
  redirect(safeNext(next));
}

/** Signs in as the shared demo account, if this deployment has one. */
export async function loginAsDemo(next: string): Promise<{ error: string } | undefined> {
  const demo = demoCredentials();
  if (!demo) return { error: "The demo account isn't available right now." };

  const result = await createAuthManager().signIn(demo);
  if (!result.ok) return { error: "Couldn't open the demo. Try again in a moment." };

  await startSession(result.data.token);
  redirect(safeNext(next));
}

export async function signUp(_previous: SignUpState, formData: FormData): Promise<SignUpState> {
  const fields = readSignUp(formData);
  if (!fields.ok) return fields.state;

  const result = await createAuthManager().signUp(fields.details);
  if (!result.ok) return { error: result.error, name: fields.details.name, email: fields.details.email };

  // Auth Manager signs the account in right away only when it doesn't require
  // email verification (local setups); otherwise the user verifies first.
  if (!result.data.token) return { sent: true };
  await startSession(result.data.token);
  redirect("/");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/login");
}
