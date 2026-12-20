import { logout } from "@/app/login/actions";
import { getSession } from "@/lib/auth/session";

/** Who is signed in and a way out. Renders nothing on the public pages. */
export async function SessionMenu() {
  const session = await getSession();
  if (!session) return null;

  return (
    <form action={logout} className="ml-auto flex items-center gap-3">
      <span className="hidden text-sm text-muted-foreground sm:inline" title={session.user.email}>
        {session.user.name || session.user.email}
      </span>
      <button
        type="submit"
        className="inline-flex h-8 items-center rounded-md px-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        Sign out
      </button>
    </form>
  );
}
