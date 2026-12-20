import { categoryStyle } from "@/lib/category-color";
import { cn } from "@/lib/cn";
import { UNCATEGORIZED } from "@/lib/skills-query";

/** A category as a colored badge. Skills without one get a plain, uncolored badge. */
export function CategoryBadge({ name, className }: { name: string; className?: string }) {
  const plain = name === UNCATEGORIZED;
  return (
    <span
      style={plain ? undefined : categoryStyle(name)}
      className={cn(
        "inline-flex max-w-full items-center rounded-sm px-1.5 py-px font-mono text-[11px]",
        plain ? "border border-border text-muted-foreground" : "category-badge",
        className,
      )}
    >
      <span className="truncate">{name}</span>
    </span>
  );
}
