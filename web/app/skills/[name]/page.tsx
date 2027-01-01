import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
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
import { ApiError } from "@/lib/api";
import { listSkills, serverApi } from "@/lib/api-server";
import { requireSession } from "@/lib/auth/session";
import { pluralize } from "@/lib/format";
import { categoryFacets, categoryOf, formatDate, UNCATEGORIZED } from "@/lib/skills-query";

export default function SkillPage({ params }: PageProps<"/skills/[name]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      <Suspense fallback={<DetailSkeleton />}>
        <SkillLoader params={params} />
      </Suspense>
    </main>
  );
}

async function SkillLoader({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!(await requireSession(`/skills/${encodeURIComponent(name)}`))) return <SessionUnavailable />;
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
    return (
      <ApiUnavailable
        title="Can't load this skill"
        message={
          result.error instanceof ApiError
            ? result.error.message
            : "The skills API didn't answer. Check that it's running, then try again."
        }
      />
    );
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
