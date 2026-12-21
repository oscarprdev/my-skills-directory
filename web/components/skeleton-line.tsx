import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * One line of text. The row is as tall as the line it stands for (`line`, h-5 for text-sm,
 * h-4 for text-xs), so wrapping and gaps match the real text; the bar is a little shorter.
 * Give the bar a fixed or fractional width through `className`.
 */
export function SkeletonLine({ line = "h-5", className }: { line?: string; className?: string }) {
  return (
    <div className={cn("flex items-center", line)}>
      <Skeleton className={cn("h-3 w-full", className)} />
    </div>
  );
}
