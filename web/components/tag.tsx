import { cn } from "@/lib/cn";

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border border-border px-1.5 py-px font-mono text-[11px] text-muted-foreground",
        className,
      )}
    >
      #{children}
    </span>
  );
}
