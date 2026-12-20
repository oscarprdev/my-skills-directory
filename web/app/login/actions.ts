"use server";

import { redirect } from "next/navigation";

import { demoCredentials } from "@/lib/auth/demo";
import { MIN_PASSWORD_LENGTH, createAuthManager } from "@/lib/auth/manager";
import { endSession, startSession } from "@/lib/auth/session";

/** `email` is what was typed, so the form can keep it after a failed attempt. */
export type LoginState = { error: string; email?: string } | null;
export type SignUpState = { error: string } | { sent: true } | null;

/** Slows down each wrong guess a little on top of Auth Manager's rate limit. */
const FAILED_LOGIN_DELAY_MS = 750;
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 1024;
const MAX_NAME_LENGTH = 100;

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = text(formData.get("email"), MAX_EMAIL_LENGTH)?.toLowerCase();
  const password = text(formData.get("password"), MAX_PASSWORD_LENGTH);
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
  const name = text(formData.get("name"), MAX_NAME_LENGTH);
  const email = text(formData.get("email"), MAX_EMAIL_LENGTH)?.toLowerCase();
  const password = text(formData.get("password"), MAX_PASSWORD_LENGTH);
  if (!name || !email || !password) return { error: "Fill in your name, email and password." };
  if (password.length < MIN_PASSWORD_LENGTH)
    return { error: `Use a password of at least ${MIN_PASSWORD_LENGTH} characters.` };

  const result = await createAuthManager().signUp({ name, email, password });
  if (!result.ok) return { error: result.error };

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

function text(value: FormDataEntryValue | null, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= maxLength ? trimmed : null;
}

/** Only follow redirects back into the app, never to another site. */
function safeNext(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || value.length > 2048) return "/";
  if (!/^\/(skills\/[^/\\]+)?(\?|$)/.test(value) || value.includes("\\") || value.startsWith("//")) return "/";
  return value;
}
