import { CopyButton } from "@/components/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * A copy-paste install command. Long commands truncate to one line by default; pass `wrap`
 * where there is room to show the whole command.
 */
export function InstallSlip({
  command,
  label,
  wrap = false,
  className,
}: {
  command: string;
  label?: string;
  wrap?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {label && <p className="px-1 text-xs text-muted-foreground">{label}</p>}
      <div className={cn("flex gap-1 rounded-3xl bg-muted py-1.5 ps-4 pe-1.5", wrap ? "items-start" : "items-center")}>
        <span
          className={cn("font-mono text-xs text-muted-foreground select-none", wrap && "py-2 leading-4")}
          aria-hidden
        >
          $
        </span>
        <code
          className={cn(
            "min-w-0 flex-1 font-mono text-xs",
            wrap ? "py-2 leading-4 break-all whitespace-pre-wrap" : "truncate",
          )}
          title={wrap ? undefined : command}
        >
          {command}
        </code>
        <CopyButton value={command} label="Copy install command" />
      </div>
    </div>
  );
}

/** The wrapped slip while its command loads, as tall as a three-line command: 12 + 16 + 3 × 16 = 76px. */
export function InstallSlipSkeleton({ label }: { label: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="px-1 text-xs text-muted-foreground">{label}</p>
      <Skeleton className="h-19 rounded-3xl" />
    </div>
  );
}
