import Link from "next/link";
import type { ReactNode } from "react";

import { CopyButton } from "@/components/copy-button";
import { SkeletonLine } from "@/components/skeleton-line";
import { DeleteLocalSkillButton } from "@/components/skills/local-skill-actions";
import { SkillActions } from "@/components/skills/skill-actions";
import type { FreshLinks } from "@/components/skills/use-fresh-links";
import { AuthorChip } from "@/components/users/author-chip";
import { pluralize } from "@/lib/format";
import { entryHref, type SkillEntry } from "@/lib/skill-entry";
import { formatDate, UNCATEGORIZED } from "@/lib/skills-query";
import { cn } from "@/lib/utils";

/** The card's box, shared with its skeleton. */
const CARD = "surface flex flex-col gap-3 rounded-2xl p-4";
/** Title and caption; the end padding leaves room for the hover buttons. */
const CARD_HEADER = "flex min-w-0 flex-col gap-0.5 pe-20";

const NO_CATEGORIES: string[] = [];

/**
 * A skill tile: name, a short caption, its description, where it comes from and what can be done with
 * it. The title link covers the card; everything else that can be pressed sits above it.
 */
export function SkillCard({
  entry,
  categories = NO_CATEGORIES,
  showCategory = false,
  showAuthor = true,
  footer,
  linkStatus = "fresh",
}: {
  entry: SkillEntry;
  /** For the category suggestions of an account skill's edit dialog. */
  categories?: string[];
  showCategory?: boolean;
  showAuthor?: boolean;
  /** Extra tags or actions under the description. */
  footer?: ReactNode;
  /** Whether the signed link of an account skill still works. */
  linkStatus?: FreshLinks["status"];
}) {
  const { skill } = entry;
  const caption = [
    showCategory ? skill.category || UNCATEGORIZED : null,
    pluralize(skill.fileCount, "file"),
    formatDate(skill.updatedAt),
  ].filter(Boolean);
  const flags = entry.source === "user" ? entry.skill.warningCount : 0;
  const author = entry.source === "user" && showAuthor ? entry.skill.author : null;
  const tag =
    entry.source === "device" ? "On this device" : entry.source === "account" && entry.skill.publication && "Published";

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
            href={entryHref(entry)}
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
      {(tag || author || flags > 0 || footer) && (
        <div className="mt-auto flex min-w-0 flex-wrap items-center gap-2">
          {tag && <CardTag>{tag}</CardTag>}
          {author && <AuthorChip author={author} className="relative z-10" />}
          {flags > 0 && <span className="text-xs text-warning tabular-nums">{pluralize(flags, "flag")}</span>}
          {footer}
        </div>
      )}
      {entry.source === "account" && (
        <CardCorner>
          <CopyButton
            value={entry.skill.install.project}
            label={`Copy install command for ${skill.name}`}
            variant="secondary"
            disabled={linkStatus !== "fresh"}
          />
          <SkillActions skill={entry.skill} categories={categories} />
        </CardCorner>
      )}
      {entry.source === "device" && (
        <CardCorner>
          <DeleteLocalSkillButton name={skill.name} />
        </CardCorner>
      )}
    </article>
  );
}

export function CardTag({ children }: { children: ReactNode }) {
  return <span className="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">{children}</span>;
}

/** Buttons revealed on hover or focus, always there on touch screens. */
function CardCorner({ children }: { children: ReactNode }) {
  return (
    <div className="absolute end-3 top-3 z-10 flex gap-1 opacity-0 transition-opacity group-focus-within/item:opacity-100 group-hover/item:opacity-100 has-data-[popup-open]:opacity-100 pointer-coarse:opacity-100">
      {children}
    </div>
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
