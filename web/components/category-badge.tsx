import { cn } from "@/lib/utils";

/** A category as a quiet tag. */
export function CategoryBadge({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "surface inline-flex max-w-full items-center rounded-sm px-2 py-0.5 text-xs text-muted-foreground",
        className,
      )}
    >
      <span className="truncate">{name}</span>
    </span>
  );
}
