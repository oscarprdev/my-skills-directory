import Link from "next/link";

import { CategoryBadge } from "@/components/category-badge";
import { InstallSlip } from "@/components/install-slip";
import type { Skill } from "@/lib/api";
import { categoryOf, formatDate } from "@/lib/skills-query";

/** A skill card: category badge and file info, name, description and the install command. */
export function SkillCard({ skill }: { skill: Skill }) {
  return (
    <article className="group relative flex animate-fade-in flex-col rounded-lg border border-border bg-card transition-colors hover:border-input hover:bg-accent/40">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2 font-mono text-[11px] text-muted-foreground tabular-nums">
        <CategoryBadge name={categoryOf(skill)} />
        <span className="shrink-0">
          {skill.fileCount} {skill.fileCount === 1 ? "file" : "files"} · {formatDate(skill.updatedAt)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pt-1 pb-3">
        <h3 className="font-mono text-[15px] font-medium text-foreground">
          <Link href={`/skills/${skill.name}`} className="after:absolute after:inset-0 after:rounded-lg">
            {skill.name}
          </Link>
        </h3>
        <p className="line-clamp-3 text-sm text-pretty text-foreground/80">
          {skill.description || <span className="text-muted-foreground/70">No description in SKILL.md.</span>}
        </p>
      </div>

      <div className="relative z-10 px-3 pb-3">
        <InstallSlip command={skill.install.project} />
      </div>
    </article>
  );
}

export function SkillCardSkeleton() {
  return (
    <div className="flex h-56 flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="h-3 w-2/5 rounded bg-muted" />
      <div className="h-4 w-3/5 rounded bg-muted" />
      <div className="h-3 w-full rounded bg-muted" />
      <div className="h-3 w-4/5 rounded bg-muted" />
      <div className="mt-auto h-8 rounded bg-muted" />
    </div>
  );
}
