import { Search01Icon, UserIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { SKILL_GRID } from "@/components/skills/layout";
import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { UserCard, UserCardSkeleton } from "@/components/users/user-card";
import { apiMessage } from "@/lib/api";
import { publicApi } from "@/lib/api-server";
import { getViewer } from "@/lib/auth/session";
import { pluralize } from "@/lib/format";
import { parsePage, USERS_PAGE_SIZE } from "@/lib/users";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage({ searchParams }: PageProps<"/users">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      <RefreshOnReturn />
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-balance">Users</h1>
        <p className="text-sm text-pretty text-muted-foreground">People who published skills.</p>
      </div>
      <Suspense fallback={<UsersSkeleton />}>
        <Users searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function pageHref(q: string, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/users?${query}` : "/users";
}

async function Users({ searchParams }: { searchParams: PageProps<"/users">["searchParams"] }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const page = parsePage(params.page);
  const [viewer, result] = await Promise.all([
    getViewer(),
    publicApi.listUsers({ q, limit: USERS_PAGE_SIZE, offset: (page - 1) * USERS_PAGE_SIZE }).then(
      (users) => ({ users, error: null }),
      (error: unknown) => ({ users: null, error: apiMessage(error) }),
    ),
  ]);
  if (result.error !== null) return <ApiUnavailable title="Can't load users" message={result.error} />;
  const { items, total } = result.users;
  const pages = Math.max(1, Math.ceil(total / USERS_PAGE_SIZE));
  const ownId = viewer.kind === "user" ? viewer.session.user.id : null;

  return (
    <div className="flex flex-col gap-6">
      {/* The key resets the input when the search in the address changes. */}
      <Form key={q} action="/users" role="search" className="flex items-center gap-2">
        <Input
          type="search"
          name="q"
          defaultValue={q}
          aria-label="Search users"
          placeholder="Search users"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </Form>
      <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {pluralize(total, "user")}
      </p>
      {items.length > 0 ? (
        <ul className={SKILL_GRID}>
          {items.map((user) => (
            <li key={user.id}>
              <UserCard user={user} you={user.id === ownId} />
            </li>
          ))}
        </ul>
      ) : total > 0 ? (
        <StateMessage
          icon={Search01Icon}
          title="No users on this page"
          description="The list is shorter than that."
          action={
            <Button variant="secondary" render={<Link href={pageHref(q, 1)} />}>
              Go to the first page
            </Button>
          }
        />
      ) : q ? (
        <StateMessage
          icon={Search01Icon}
          title={`No users match “${q}”`}
          description="Try fewer or different words."
          action={
            <Button variant="secondary" render={<Link href="/users" />}>
              Clear search
            </Button>
          }
        />
      ) : (
        <StateMessage
          icon={UserIcon}
          title="No users yet"
          description="People show up here once they publish a skill."
        />
      )}
      {pages > 1 && items.length > 0 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-3">
          {page > 1 && (
            <Button variant="secondary" render={<Link href={pageHref(q, page - 1)} />}>
              Previous
            </Button>
          )}
          <p className="text-sm text-muted-foreground tabular-nums">
            Page {page} of {pages}
          </p>
          {page < pages && (
            <Button variant="secondary" render={<Link href={pageHref(q, page + 1)} />}>
              Next
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}

/** Mirrors `Users`: the search row, the count, then the grid. */
function UsersSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading users">
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 flex-1 rounded-4xl" />
        <Skeleton className="h-9 w-20 rounded-4xl" />
      </div>
      <Skeleton className="my-1 h-3 w-16" />
      <div className={SKILL_GRID}>
        {Array.from({ length: 6 }, (_, i) => (
          <UserCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
