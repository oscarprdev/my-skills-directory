import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { SkeletonLine } from "@/components/skeleton-line";
import { PublishedSkillView } from "@/components/skills/published-skill-detail";
import { SkillDetailSkeleton } from "@/components/skills/skill-detail-skeleton";
import { UnpublishButton } from "@/components/skills/unpublish-dialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AuthorChip } from "@/components/users/author-chip";
import { ApiError, apiMessage } from "@/lib/api";
import { publicApi } from "@/lib/api-server";
import { getViewer } from "@/lib/auth/session";
import { pluralize } from "@/lib/format";
import { canUnpublish, userHref } from "@/lib/skill-entry";
import { validateSkillName } from "@/lib/skill-name";
import { categoryOf, formatDate } from "@/lib/skills-query";
import { isUserId } from "@/lib/users";

type Props = PageProps<"/users/[userId]/skills/[name]">;

export default function PublishedSkillPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      <Suspense fallback={<PublishedSkillSkeleton />}>
        <PublishedSkillLoader params={params} />
      </Suspense>
    </main>
  );
}

async function PublishedSkillLoader({ params }: { params: Props["params"] }) {
  const { userId, name } = await params;
  if (!isUserId(userId) || validateSkillName(name) !== null) notFound();
  const [viewer, result] = await Promise.all([
    getViewer(),
    publicApi.getPublishedSkill(userId, name).then(
      (skill) => ({ ok: true as const, skill }),
      (error: unknown) => ({ ok: false as const, error }),
    ),
  ]);

  if (!result.ok) {
    if (result.error instanceof ApiError && (result.error.status === 404 || result.error.status === 400)) notFound();
    return <ApiUnavailable title="Can't load this skill" message={apiMessage(result.error)} />;
  }

  const { skill } = result;
  const own = canUnpublish(viewer, skill.author);
  const summary = [categoryOf(skill), pluralize(skill.fileCount, "file"), `Published ${formatDate(skill.publishedAt)}`];

  return (
    <RefreshOnReturn fallback={<PublishedSkillSkeleton />}>
      <header className="flex flex-col gap-6">
        <Crumbs
          author={
            <BreadcrumbLink render={<Link href={userHref(skill.author.id)} />} className="truncate">
              <bdi>{skill.author.displayName}</bdi>
            </BreadcrumbLink>
          }
          current={
            <BreadcrumbPage className="truncate">
              <bdi>{skill.name}</bdi>
            </BreadcrumbPage>
          }
        />
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col items-start gap-2">
            <h1 className="max-w-full text-3xl font-semibold text-balance break-words">
              <bdi>{skill.name}</bdi>
            </h1>
            <p className="text-sm text-muted-foreground tabular-nums">{summary.join(" · ")}</p>
            <AuthorChip author={skill.author} />
          </div>
          {own && <UnpublishButton name={skill.name} className="shrink-0" />}
        </div>
        {skill.description && (
          <p className="max-w-3xl text-sm text-pretty text-muted-foreground">
            <bdi>{skill.description}</bdi>
          </p>
        )}
      </header>
      {/* A new publication drops the files already read. */}
      <PublishedSkillView key={skill.publishedAt} skill={skill} own={own} />
    </RefreshOnReturn>
  );
}

function Crumbs({ author, current }: { author: React.ReactNode; current: React.ReactNode }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/users" />}>Users</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">{author}</BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">{current}</BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function PublishedSkillSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-busy="true" aria-label="Loading skill">
      <header className="flex flex-col gap-6">
        <Crumbs author={<SkeletonLine className="w-24" />} current={<SkeletonLine className="w-32" />} />
        <div className="flex min-w-0 flex-col gap-2">
          <SkeletonLine line="h-9" className="h-6 w-64" />
          <SkeletonLine className="w-48" />
          <SkeletonLine line="h-6" className="h-6 w-28" />
        </div>
      </header>
      <SkillDetailSkeleton />
    </div>
  );
}
