import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { ImportMenu } from "@/components/skills/import-menu";
import { SkillBrowser } from "@/components/skills/skill-browser";
import { SkillCardSkeleton } from "@/components/skills/skill-card";
import { api, ApiError } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { categoryFacets, UNCATEGORIZED } from "@/lib/skills-query";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-balance">Your skills</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Find a skill, copy its install command, run it in your project.
          </p>
        </div>
        <Suspense fallback={<ImportMenu categories={[]} />}>
          <ImportAction />
        </Suspense>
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
  const skills = await api.listSkills().catch(() => []);
  const categories = categoryFacets(skills)
    .map((c) => c.name)
    .filter((c) => c !== UNCATEGORIZED);
  return <ImportMenu categories={categories} />;
}

async function Skills() {
  await requireSession();
  const [result, categoryInstalls] = await Promise.all([
    api.listSkills().then(
      (skills) => ({ skills, error: null }),
      (err: unknown) => ({ skills: null, error: err instanceof ApiError ? err.message : "Unexpected error." }),
    ),
    // The install-all commands are a bonus: the overview still works without them.
    api.listCategories().catch(() => []),
  ]);
  if (result.error !== null) return <ApiUnavailable message={result.error} />;
  return <SkillBrowser skills={result.skills} categoryInstalls={categoryInstalls} />;
}

function BrowserSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_1fr]">
      <div className="hidden flex-col gap-2 lg:flex">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-7 rounded bg-muted" />
        ))}
      </div>
      <div>
        <div className="h-9 rounded-md bg-muted" />
        <div className="mt-11 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <SkillCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
