import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { SkillDetailView } from "@/components/skills/skill-detail";
import { api, ApiError } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { categoryFacets, UNCATEGORIZED } from "@/lib/skills-query";

export default function SkillPage({ params }: PageProps<"/skills/[name]">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All skills
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <SkillLoader params={params} />
      </Suspense>
    </main>
  );
}

async function SkillLoader({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  await requireSession(`/skills/${encodeURIComponent(name)}`);
  const result = await Promise.all([api.getSkill(name), api.listSkills()]).then(
    ([skill, all]) => ({ ok: true as const, skill, all }),
    (error: unknown) => ({ ok: false as const, error }),
  );

  if (!result.ok) {
    if (result.error instanceof ApiError && (result.error.status === 404 || result.error.status === 400)) notFound();
    return <ApiUnavailable message={result.error instanceof ApiError ? result.error.message : "Unexpected error."} />;
  }

  const categories = categoryFacets(result.all)
    .map((c) => c.name)
    .filter((c) => c !== UNCATEGORIZED);

  return (
    <>
      <header className="mb-8">
        <h1 className="font-mono text-2xl font-medium text-balance text-foreground">{result.skill.name}</h1>
        {result.skill.description && (
          <p className="mt-2 max-w-3xl text-pretty text-foreground/80">{result.skill.description}</p>
        )}
      </header>
      <SkillDetailView skill={result.skill} categories={categories} />
    </>
  );
}

function DetailSkeleton() {
  return (
    <div>
      <div className="h-8 w-64 rounded bg-muted" />
      <div className="mt-3 h-4 w-2/3 rounded bg-muted" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)_18rem]">
        <div className="h-40 rounded bg-muted" />
        <div className="h-96 rounded-lg border border-border bg-card" />
        <div className="h-64 rounded bg-muted" />
      </div>
    </div>
  );
}
