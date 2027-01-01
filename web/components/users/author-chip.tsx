import { UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import type { Author } from "@/lib/api";
import { userHref } from "@/lib/skill-entry";
import { cn } from "@/lib/utils";

/** Who published a skill, linking to their skills. By id: display names are not unique. */
export function AuthorChip({ author, className }: { author: Author; className?: string }) {
  return (
    <Link
      href={userHref(author.id)}
      aria-label={`See skills by ${author.displayName}`}
      className={cn(
        "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border px-2 text-xs text-muted-foreground transition-colors outline-none hover:border-input hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <HugeiconsIcon icon={UserIcon} strokeWidth={2} aria-hidden className="size-3 shrink-0" />
      <bdi className="truncate">{author.displayName}</bdi>
    </Link>
  );
}
