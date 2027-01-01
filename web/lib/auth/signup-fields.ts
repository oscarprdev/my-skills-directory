import { MIN_PASSWORD_LENGTH } from "./manager";

export const MAX_EMAIL_LENGTH = 254;
export const MAX_PASSWORD_LENGTH = 1024;
const MAX_NAME_LENGTH = 100;

/** `name` and `email` are what was typed, so the form can keep them after a failed attempt. */
export type SignUpError = { error: string; name?: string; email?: string };

export type SignUpFields =
  | { ok: true; details: { name: string; email: string; password: string } }
  | { ok: false; state: SignUpError };

/** A trimmed form value, or null when it's missing, empty or too long. */
export function formText(value: FormDataEntryValue | null, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= maxLength ? trimmed : null;
}

export function readSignUp(formData: FormData): SignUpFields {
  const name = formText(formData.get("name"), MAX_NAME_LENGTH) ?? undefined;
  const email = formText(formData.get("email"), MAX_EMAIL_LENGTH)?.toLowerCase();
  const password = formText(formData.get("password"), MAX_PASSWORD_LENGTH);
  const fail = (error: string): SignUpFields => ({ ok: false, state: { error, name, email } });

  if (!name || !email || !password) return fail("Fill in your name, email and password.");
  if (password.length < MIN_PASSWORD_LENGTH)
    return fail(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`);
  return { ok: true, details: { name, email, password } };
}
