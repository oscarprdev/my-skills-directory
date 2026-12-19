import Link from "next/link";
import { Suspense } from "react";
import { ApiUnavailable } from "@/components/api-unavailable";
import { SkillBrowser } from "@/components/skills/skill-browser";
import { SkillCardSkeleton } from "@/components/skills/skill-card";
import { api, ApiError } from "@/lib/api";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-balance">Your skills</h1>
          <p className="mt-1 text-sm text-ink-3">Find a skill, copy its install command, run it in your project.</p>
        </div>
        <Link
          href="/create"
          className="inline-flex h-9 items-center rounded-md bg-stamp px-4 text-sm font-medium text-card hover:bg-stamp-hover"
        >
          Create a skill
        </Link>
      </div>
      <Suspense fallback={<BrowserSkeleton />}>
        <Skills />
      </Suspense>
    </main>
  );
}

async function Skills() {
  const result = await api.listSkills().then(
    (skills) => ({ skills, error: null }),
    (err: unknown) => ({ skills: null, error: err instanceof ApiError ? err.message : "Unexpected error." }),
  );
  if (result.error !== null) return <ApiUnavailable message={result.error} />;
  return <SkillBrowser skills={result.skills} />;
}

function BrowserSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_1fr]">
      <div className="hidden flex-col gap-2 lg:flex">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-7 rounded bg-inset" />
        ))}
      </div>
      <div>
        <div className="h-9 rounded-md bg-inset" />
        <div className="mt-11 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <SkillCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
