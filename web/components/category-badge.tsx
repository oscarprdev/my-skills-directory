import { cn } from "@/lib/utils";

/** A category as a quiet pill. */
export function CategoryBadge({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-4xl bg-muted px-2.5 py-0.5 text-xs text-muted-foreground",
        className,
      )}
    >
      <span className="truncate">{name}</span>
    </span>
  );
}
