import Link from "next/link";

import { CopyButton } from "@/components/copy-button";
import { SkeletonLine } from "@/components/skeleton-line";
import { SkillActions } from "@/components/skills/skill-actions";
import type { Skill } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { formatDate, UNCATEGORIZED } from "@/lib/skills-query";
import { cn } from "@/lib/utils";

/** The card's box, shared with its skeleton. */
const CARD = "surface flex flex-col gap-3 rounded-2xl p-4";
/** Title and caption; the end padding leaves room for the hover buttons. */
const CARD_HEADER = "flex min-w-0 flex-col gap-0.5 pe-20";

/** A skill tile: name, a short caption, its description and hover-revealed buttons to copy its install command and edit or delete it. */
export function SkillCard({
  skill,
  categories,
  showCategory = false,
}: {
  skill: Skill;
  categories: string[];
  showCategory?: boolean;
}) {
  const caption = [
    showCategory ? skill.category || UNCATEGORIZED : null,
    pluralize(skill.fileCount, "file"),
    formatDate(skill.updatedAt),
  ].filter(Boolean);

  return (
    <article
      className={cn(
        CARD,
        "group/item relative h-full transition-[background-color,box-shadow] hover:bg-muted hover:[--surface-line:var(--input)]",
      )}
    >
      <div className={CARD_HEADER}>
        <h3 className="truncate text-sm font-medium" title={skill.name}>
          <Link
            href={`/skills/${skill.name}`}
            className="rounded-2xl outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            <bdi>{skill.name}</bdi>
          </Link>
        </h3>
        <p className="truncate text-xs text-muted-foreground tabular-nums">{caption.join(" · ")}</p>
      </div>
      <p className="line-clamp-3 text-sm text-pretty text-muted-foreground">
        {skill.description ? <bdi>{skill.description}</bdi> : "No description in SKILL.md."}
      </p>
      <div className="absolute end-3 top-3 z-10 flex gap-1 opacity-0 transition-opacity group-focus-within/item:opacity-100 group-hover/item:opacity-100 has-data-[popup-open]:opacity-100 pointer-coarse:opacity-100">
        <CopyButton
          value={skill.install.project}
          label={`Copy install command for ${skill.name}`}
          variant="secondary"
        />
        <SkillActions skill={skill} categories={categories} />
      </div>
    </article>
  );
}

/** A card with a three-line description, the height most cards in a row have. */
export function SkillCardSkeleton() {
  return (
    <div className={CARD}>
      <div className={CARD_HEADER}>
        <SkeletonLine className="w-2/5" />
        <SkeletonLine line="h-4" className="h-2.5 w-3/5" />
      </div>
      <div className="flex flex-col">
        <SkeletonLine />
        <SkeletonLine />
        <SkeletonLine className="w-4/5" />
      </div>
    </div>
  );
}
