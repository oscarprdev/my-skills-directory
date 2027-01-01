import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";

/** Skips the sign-in pages for a verified session. Renders nothing otherwise. */
export async function RedirectSignedIn() {
  if ((await getSession()).status === "valid") redirect("/");
  return null;
}
