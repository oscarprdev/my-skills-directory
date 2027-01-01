import Link from "next/link";

import { logout } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/lib/auth/session";
import { userHref } from "@/lib/skill-entry";

/**
 * Who is signed in and a way out, or the ways in for a guest. Renders nothing when Auth Manager
 * is down: it can't tell which of the two applies.
 */
export async function SessionMenu() {
  const viewer = await getViewer();
  if (viewer.kind === "unavailable") return null;

  if (viewer.kind === "guest") {
    return (
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" className="text-muted-foreground" render={<Link href="/login" />}>
          Sign in
        </Button>
        <Button variant="secondary" size="sm" render={<Link href="/signup" />}>
          Sign up
        </Button>
      </div>
    );
  }

  const { user } = viewer.session;
  return (
    <form action={logout} className="flex items-center gap-1">
      <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:inline" title={user.email}>
        {user.name || user.email}
      </span>
      <Button variant="ghost" size="sm" className="text-muted-foreground" render={<Link href={userHref(user.id)} />}>
        Your published skills
      </Button>
      <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground">
        Sign out
      </Button>
    </form>
  );
}
