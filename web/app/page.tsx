import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { ImportMenu } from "@/components/skills/import-menu";
import { SkillBrowser } from "@/components/skills/skill-browser";
import { SkillCardSkeleton } from "@/components/skills/skill-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { serverApi } from "@/lib/api-server";
import { requireSession } from "@/lib/auth/session";
import { categoryFacets, UNCATEGORIZED } from "@/lib/skills-query";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-3xl font-semibold text-balance">Your skills</h1>
          <p className="text-sm text-pretty text-muted-foreground">
            Find a skill, copy its install command, run it in your project.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Suspense fallback={<ImportMenu categories={[]} />}>
            <ImportAction />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<BrowserSkeleton />}>
        <Skills />
      </Suspense>
    </main>
  );
}

/** The import button, with existing categories offered as suggestions. */
async function ImportAction() {
  await requireSession();
  const skills = await serverApi.listSkills().catch(() => []);
  const categories = categoryFacets(skills)
    .map((c) => c.name)
    .filter((c) => c !== UNCATEGORIZED);
  return <ImportMenu categories={categories} />;
}

async function Skills() {
  await requireSession();
  const [result, categoryInstalls] = await Promise.all([
    serverApi.listSkills().then(
      (skills) => ({ skills, error: null }),
      (err: unknown) => ({
        skills: null,
        error:
          err instanceof ApiError
            ? err.message
            : "The skills API didn't answer. Check that it's running, then try again.",
      }),
    ),
    // The install-all commands are a bonus: the overview still works without them.
    serverApi.listCategories().catch(() => []),
  ]);
  if (result.error !== null) return <ApiUnavailable message={result.error} />;
  return <SkillBrowser skills={result.skills} categoryInstalls={categoryInstalls} />;
}

function BrowserSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-busy="true" aria-label="Loading skills">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 rounded-4xl" />
        <Skeleton className="h-8 w-2/3 rounded-4xl" />
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <SkillCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
