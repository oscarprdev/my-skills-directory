import { Suspense } from "react";

import { ApiUnavailable } from "@/components/api-unavailable";
import { SessionUnavailable } from "@/components/session-unavailable";
import { ImportMenu } from "@/components/skills/import-menu";
import { SkillBrowser } from "@/components/skills/skill-browser";
import { SkillBrowserSkeleton } from "@/components/skills/skill-browser-skeleton";
import { ApiError } from "@/lib/api";
import { serverApi } from "@/lib/api-server";
import { requireSession } from "@/lib/auth/session";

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
          <Suspense fallback={<ImportMenu skills={[]} />}>
            <ImportAction />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<SkillBrowserSkeleton />}>
        <Skills />
      </Suspense>
    </main>
  );
}

/** The import button, with the existing skills offered as suggestions and to spot replacements. */
async function ImportAction() {
  if (!(await requireSession())) return null;
  const skills = await serverApi.listSkills().catch(() => []);
  return <ImportMenu skills={skills.map(({ name, category }) => ({ name, category }))} />;
}

async function Skills() {
  if (!(await requireSession())) return <SessionUnavailable />;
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
