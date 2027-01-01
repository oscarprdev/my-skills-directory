import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { SessionUnavailable } from "@/components/session-unavailable";
import { SkeletonLine } from "@/components/skeleton-line";
import { SkillActions } from "@/components/skills/skill-actions";
import { SkillDetailView } from "@/components/skills/skill-detail";
import { SkillDetailSkeleton } from "@/components/skills/skill-detail-skeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, apiMessage } from "@/lib/api";
import { listSkills, serverApi } from "@/lib/api-server";
import { requireSession } from "@/lib/auth/session";
import { pluralize } from "@/lib/format";
import { publishedHref } from "@/lib/skill-entry";
import { categoryFacets, categoryOf, formatDate, UNCATEGORIZED } from "@/lib/skills-query";

export default function SkillPage({ params }: PageProps<"/skills/[name]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      {/* Publishing or removing elsewhere changes what this page says and what Delete warns about. */}
      <RefreshOnReturn />
      <Suspense fallback={<DetailSkeleton />}>
        <SkillLoader params={params} />
      </Suspense>
    </main>
  );
}

async function SkillLoader({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const session = await requireSession(`/skills/${encodeURIComponent(name)}`);
  if (!session) return <SessionUnavailable />;
  const result = await Promise.all([
    serverApi.getSkill(name),
    // Only feeds the category suggestions of the edit dialog: the page works without it.
    listSkills().catch(() => []),
  ]).then(
    ([skill, all]) => ({ ok: true as const, skill, all }),
    (error: unknown) => ({ ok: false as const, error }),
  );

  if (!result.ok) {
    if (result.error instanceof ApiError && (result.error.status === 404 || result.error.status === 400)) notFound();
    return <ApiUnavailable title="Can't load this skill" message={apiMessage(result.error)} />;
  }

  const categories = categoryFacets(result.all)
    .map((c) => c.name)
    .filter((c) => c !== UNCATEGORIZED);
  const summary = [
    categoryOf(result.skill),
    pluralize(result.skill.fileCount, "file"),
    formatDate(result.skill.updatedAt),
  ];

  return (
    <>
      <header className="flex flex-col gap-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>Skills</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">
                <bdi>{result.skill.name}</bdi>
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="text-3xl font-semibold text-balance break-words">
              <bdi>{result.skill.name}</bdi>
            </h1>
            <p className="text-sm text-muted-foreground tabular-nums">{summary.join(" · ")}</p>
          </div>
          <SkillActions skill={result.skill} categories={categories} />
        </div>
        {result.skill.description && (
          <p className="max-w-3xl text-sm text-pretty text-muted-foreground">
            <bdi>{result.skill.description}</bdi>
          </p>
        )}
        {result.skill.publication && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>
              Published {formatDate(result.skill.publication.publishedAt)}
              {result.skill.hasUnpublishedChanges && " · has unpublished changes"}
            </span>
            <Link
              href={publishedHref(session.user.id, result.skill.name)}
              className="rounded-sm underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              View public page
            </Link>
          </p>
        )}
      </header>
      <SkillDetailView skill={result.skill} />
    </>
  );
}

/** Mirrors `SkillLoader`: the same header boxes (36px title, 20px lines, 32px actions), then the body. */
function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-busy="true" aria-label="Loading skill">
      <header className="flex flex-col gap-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>Skills</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <SkeletonLine className="w-32" />
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <SkeletonLine line="h-9" className="h-6 w-64" />
            <SkeletonLine className="w-48" />
          </div>
          <Skeleton className="size-8 shrink-0 rounded-4xl" />
        </div>
        <div className="flex max-w-3xl flex-col">
          <SkeletonLine />
          <SkeletonLine className="w-3/5" />
        </div>
      </header>
      <SkillDetailSkeleton />
    </div>
  );
}
