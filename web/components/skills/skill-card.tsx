import Link from "next/link";
import { InstallSlip } from "@/components/install-slip";
import { Tag } from "@/components/tag";
import type { Skill } from "@/lib/api";
import { categoryOf, formatDate } from "@/lib/skills-query";

/** A skill card: category and file info, name, description, tags and the install command. */
export function SkillCard({ skill }: { skill: Skill }) {
  return (
    <article className="animate-fade-in group relative flex flex-col rounded-lg border border-border bg-card transition-colors hover:border-input hover:bg-accent/40">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span className="truncate uppercase">{categoryOf(skill)}</span>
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
        {skill.tags.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1 pt-1">
            {skill.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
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
