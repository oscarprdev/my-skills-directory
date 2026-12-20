import Link from "next/link";

import { CopyButton } from "@/components/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Skill } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { formatDate, UNCATEGORIZED } from "@/lib/skills-query";

/** A skill tile: name, a short caption, its description and a hover-revealed copy button for the install command. */
export function SkillCard({ skill, showCategory = false }: { skill: Skill; showCategory?: boolean }) {
  const caption = [
    showCategory ? skill.category || UNCATEGORIZED : null,
    pluralize(skill.fileCount, "file"),
    formatDate(skill.updatedAt),
  ].filter(Boolean);

  return (
    <article className="group/item relative flex h-full flex-col gap-3 rounded-2xl bg-muted/60 p-4 transition-colors hover:bg-muted">
      <div className="flex min-w-0 flex-col gap-0.5 pr-9">
        <h3 className="truncate text-sm font-medium" title={skill.name}>
          <Link
            href={`/skills/${skill.name}`}
            className="rounded-2xl outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
          >
            {skill.name}
          </Link>
        </h3>
        <p className="truncate text-xs text-muted-foreground tabular-nums">{caption.join(" · ")}</p>
      </div>
      <p className="line-clamp-3 text-sm text-pretty text-muted-foreground">
        {skill.description || "No description in SKILL.md."}
      </p>
      <CopyButton
        value={skill.install.project}
        label={`Copy install command for ${skill.name}`}
        variant="secondary"
        className="absolute top-3 right-3 z-10 opacity-0 transition-opacity group-hover/item:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
      />
    </article>
  );
}

export function SkillCardSkeleton() {
  return (
    <div className="flex h-36 flex-col gap-3 rounded-2xl bg-muted/60 p-4">
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  );
}
