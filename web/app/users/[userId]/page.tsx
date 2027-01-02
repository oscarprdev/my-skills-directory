import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { SkeletonLine } from "@/components/skeleton-line";
import { SKILL_GRID } from "@/components/skills/layout";
import { SkillCardSkeleton } from "@/components/skills/skill-card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { UserSkills } from "@/components/users/user-skills";
import { ApiError, apiMessage } from "@/lib/api";
import { listSkills, publicApi } from "@/lib/api-server";
import { getViewer } from "@/lib/auth/session";
import { pluralize } from "@/lib/format";
import { PUBLISHED_PAGE_SIZE } from "@/lib/published-pages";
import { canUnpublish } from "@/lib/skill-entry";
import { formatDate } from "@/lib/skills-query";
import { isUserId, shortId } from "@/lib/users";

export default function UserPage({ params }: PageProps<"/users/[userId]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      <RefreshOnReturn />
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}

async function Profile({ params }: { params: PageProps<"/users/[userId]">["params"] }) {
  const { userId } = await params;
  if (!isUserId(userId)) notFound();
  const viewer = await getViewer();
  const own = canUnpublish(viewer, { id: userId });

  const result = await Promise.all([
    publicApi.listPublished({ author: userId, limit: PUBLISHED_PAGE_SIZE }),
    // The user endpoint answers 404 when nothing is published, so your own page doesn't ask it.
    own ? null : publicApi.getUser(userId),
    // Only tags the copies without a private skill: unpublishing works without this list.
    own
      ? listSkills().then(
          (skills) => skills.map((skill) => skill.name),
          () => null,
        )
      : null,
  ]).then(
    ([page, user, privateNames]) => ({ ok: true as const, page, user, privateNames }),
    (error: unknown) => ({ ok: false as const, error }),
  );

  if (!result.ok) {
    if (result.error instanceof ApiError && result.error.status === 404) notFound();
    return <ApiUnavailable title="Can't load this user" message={apiMessage(result.error)} />;
  }

  const { page, user, privateNames } = result;
  // Newest first, so the first one is the last publication.
  const latest = page.items[0];
  const ownName = viewer.kind === "user" ? viewer.session.user.name : "";
  const name = user?.displayName ?? latest?.author.displayName ?? ownName;
  const lastPublishedAt = user?.lastPublishedAt ?? latest?.publishedAt;

  return (
    <>
      <header className="flex flex-col gap-6">
        <Crumbs
          current={
            <BreadcrumbPage className="truncate">
              <bdi>{own ? "You" : name}</bdi>
            </BreadcrumbPage>
          }
        />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-3xl font-semibold text-balance break-words">
            {own ? "Your published skills" : <bdi>{name}</bdi>}
          </h1>
          <p className="text-sm text-muted-foreground tabular-nums">
            {own && name && (
              <>
                <bdi>{name}</bdi> ·{" "}
              </>
            )}
            <span className="font-mono text-xs">{shortId(userId)}</span> · {pluralize(page.total, "published skill")}
            {lastPublishedAt && ` · last on ${formatDate(lastPublishedAt)}`}
          </p>
        </div>
      </header>
      <UserSkills userId={userId} first={page} own={own} privateNames={privateNames} />
    </>
  );
}

function Crumbs({ current }: { current: React.ReactNode }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/users" />}>Users</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">{current}</BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-busy="true" aria-label="Loading user">
      <header className="flex flex-col gap-6">
        <Crumbs current={<SkeletonLine className="w-24" />} />
        <div className="flex min-w-0 flex-col gap-2">
          <SkeletonLine line="h-9" className="h-6 w-64" />
          <SkeletonLine className="w-48" />
        </div>
      </header>
      <div className={SKILL_GRID}>
        {Array.from({ length: 3 }, (_, i) => (
          <SkillCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
