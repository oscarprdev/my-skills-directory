import { logout } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth/session";

/** Who is signed in and a way out. Renders nothing on the public pages. */
export async function SessionMenu() {
  const state = await getSession();
  if (state.status !== "valid") return null;
  const { user } = state.session;

  return (
    <form action={logout} className="flex items-center gap-1">
      <span className="hidden truncate text-sm text-muted-foreground sm:inline" title={user.email}>
        {user.name || user.email}
      </span>
      <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground">
        Sign out
      </Button>
    </form>
  );
}
