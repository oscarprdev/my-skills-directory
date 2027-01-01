import Link from "next/link";

import { SkeletonLine } from "@/components/skeleton-line";
import { CardTag } from "@/components/skills/skill-card";
import type { PublicUser } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { userHref } from "@/lib/skill-entry";
import { formatDate } from "@/lib/skills-query";
import { shortId } from "@/lib/users";

const CARD = "surface flex flex-col gap-1 rounded-2xl p-4";

/** A person in the directory. The whole card links to their skills. */
export function UserCard({ user, you }: { user: PublicUser; you: boolean }) {
  return (
    <article
      className={`${CARD} relative h-full transition-[background-color,box-shadow] hover:bg-muted hover:[--surface-line:var(--input)]`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="min-w-0 truncate text-sm font-medium">
          <Link
            href={userHref(user.id)}
            className="rounded-2xl outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            <bdi>{user.displayName}</bdi>
          </Link>
        </h2>
        <span className="shrink-0 font-mono text-xs text-muted-foreground">{shortId(user.id)}</span>
        {you && <CardTag>You</CardTag>}
      </div>
      <p className="truncate text-xs text-muted-foreground tabular-nums">
        {pluralize(user.publishedCount, "published skill")} · last on {formatDate(user.lastPublishedAt)}
      </p>
    </article>
  );
}

export function UserCardSkeleton() {
  return (
    <div className={CARD}>
      <SkeletonLine className="w-2/5" />
      <SkeletonLine line="h-4" className="h-2.5 w-3/5" />
    </div>
  );
}
