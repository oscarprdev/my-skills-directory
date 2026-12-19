import Link from "next/link";
import { InstallSlip } from "@/components/install-slip";
import { Tag } from "@/components/tag";
import type { Skill } from "@/lib/api";
import { categoryOf, formatDate } from "@/lib/skills-query";

/** An index card: call-number row, red header rule, title, abstract, subject tags, checkout slip. */
export function SkillCard({ skill }: { skill: Skill }) {
  return (
    <article className="group relative flex flex-col rounded-lg border border-rule bg-card transition-colors hover:border-rule-strong hover:bg-card-raised">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2 font-mono text-[11px] text-ink-3 tabular-nums">
        <span className="truncate uppercase">{categoryOf(skill)}</span>
        <span className="shrink-0">
          {skill.fileCount} {skill.fileCount === 1 ? "file" : "files"} · {formatDate(skill.updatedAt)}
        </span>
      </div>
      <div className="mx-4 border-t border-redline/40" />

      <div className="flex flex-1 flex-col gap-2 px-4 pt-3 pb-3">
        <h3 className="font-mono text-[15px] font-medium text-ink">
          <Link href={`/skills/${skill.name}`} className="after:absolute after:inset-0 after:rounded-lg">
            {skill.name}
          </Link>
        </h3>
        <p className="line-clamp-3 text-sm text-pretty text-ink-2">
          {skill.description || <span className="text-ink-4">No description in SKILL.md.</span>}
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
    <div className="flex h-56 flex-col gap-3 rounded-lg border border-rule bg-card p-4">
      <div className="h-3 w-2/5 rounded bg-inset" />
      <div className="border-t border-redline/20" />
      <div className="h-4 w-3/5 rounded bg-inset" />
      <div className="h-3 w-full rounded bg-inset" />
      <div className="h-3 w-4/5 rounded bg-inset" />
      <div className="mt-auto h-8 rounded bg-inset" />
    </div>
  );
}
