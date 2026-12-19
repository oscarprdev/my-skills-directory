import { cn } from "@/lib/cn";
import { tagStyle } from "@/lib/tag-color";

export function Tag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      style={tagStyle(children)}
      className={cn("tag-chip inline-flex items-center rounded-sm px-1.5 py-px font-mono text-[11px]", className)}
    >
      #{children}
    </span>
  );
}
