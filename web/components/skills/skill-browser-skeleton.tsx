import { SkeletonLine } from "@/components/skeleton-line";
import { SKILL_GRID } from "@/components/skills/layout";
import { SkillCardSkeleton } from "@/components/skills/skill-card";
import { Skeleton } from "@/components/ui/skeleton";

const SOURCE_WIDTHS = ["w-14", "w-36", "w-28"];
const CATEGORY_WIDTHS = ["w-24", "w-32", "w-20", "w-28", "w-36"];

/**
 * `SkillBrowser` while the skills load, with the same boxes and gaps: toolbar (h-9 controls),
 * category pills (h-8), the count row (min-h-8), then two groups of a min-h-8 title and a grid.
 */
export function SkillBrowserSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-busy="true" aria-label="Loading skills">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-9 min-w-60 flex-1 rounded-4xl" />
          <Skeleton className="h-9 w-44 rounded-4xl" />
          <div className="flex items-center gap-1">
            <Skeleton className="size-9 rounded-4xl" />
            <Skeleton className="size-9 rounded-4xl" />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SOURCE_WIDTHS.map((width) => (
            <Skeleton key={width} className={`h-8 rounded-4xl ${width}`} />
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_WIDTHS.map((width) => (
            <Skeleton key={width} className={`h-8 rounded-4xl ${width}`} />
          ))}
        </div>
        <div className="flex min-h-8 flex-wrap items-center gap-2">
          <SkeletonLine className="w-16" />
        </div>
      </div>
      {[0, 1].map((group) => (
        <section key={group} className="flex flex-col gap-4">
          <div className="flex min-h-8 items-center justify-between gap-3">
            <SkeletonLine className="w-32" />
          </div>
          <div className={SKILL_GRID}>
            {Array.from({ length: 3 }, (_, i) => (
              <SkillCardSkeleton key={i} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
