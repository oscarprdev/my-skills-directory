import { CopyButton } from "@/components/copy-button";
import { StaleLink } from "@/components/skills/stale-link";
import type { FreshLinks } from "@/components/skills/use-fresh-links";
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
  links,
}: {
  command: string;
  label?: string;
  wrap?: boolean;
  className?: string;
  /** For a signed link: the command is not offered once it stops working. */
  links?: FreshLinks;
}) {
  const stale = links && links.status !== "fresh" ? links : null;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {label && <p className="px-1 text-xs text-muted-foreground">{label}</p>}
      <div className={cn("surface flex gap-1 rounded-3xl py-1.5 ps-4 pe-1.5", wrap ? "items-start" : "items-center")}>
        <span className={cn("font-mono text-xs text-brand select-none", wrap && "py-2 leading-4")} aria-hidden>
          $
        </span>
        {stale ? (
          <span className="flex min-h-8 min-w-0 flex-1 items-center">
            <StaleLink links={stale} />
          </span>
        ) : (
          <code
            className={cn(
              "min-w-0 flex-1 font-mono text-xs",
              wrap ? "py-2 leading-4 break-all whitespace-pre-wrap" : "truncate",
            )}
            title={wrap ? undefined : command}
          >
            {command}
          </code>
        )}
        <CopyButton value={command} label="Copy install command" disabled={stale !== null} />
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
