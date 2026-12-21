import { FileContentSkeleton, FileTreeSkeleton } from "@/components/file-viewer";
import { InstallSlipSkeleton } from "@/components/install-slip";
import { SkeletonLine } from "@/components/skeleton-line";
import { DETAIL_GRID } from "@/components/skills/layout";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * `SkillDetailView` while the skill loads. The headings and the SKILL.md path are fixed text, so
 * they're real; only what comes from the skill is a skeleton.
 */
export function SkillDetailSkeleton() {
  return (
    <div className={DETAIL_GRID}>
      <aside className="flex min-w-0 flex-col gap-10">
        <section className="flex flex-col gap-4">
          <h2 className="text-sm font-medium">Install</h2>
          <div className="flex flex-col gap-3">
            <InstallSlipSkeleton label="This project · .claude/skills" />
            <InstallSlipSkeleton label="All projects · ~/.claude/skills" />
          </div>
          <div className="flex flex-col">
            <SkeletonLine line="h-4" className="h-2.5" />
            <SkeletonLine line="h-4" className="h-2.5 w-4/5" />
          </div>
          <Skeleton className="h-9 w-40 self-start rounded-4xl" />
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-sm font-medium">Files</h2>
          <FileTreeSkeleton />
        </section>
      </aside>

      <article className="min-w-0">
        <p className="mb-6 font-mono text-xs break-all text-muted-foreground">SKILL.md</p>
        <FileContentSkeleton path="SKILL.md" />
      </article>
    </div>
  );
}
