import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/cn";

/** A copy-paste install command. */
export function InstallSlip({ command, label, className }: { command: string; label?: string; className?: string }) {
  return (
    <div className={cn("rounded-md border border-border bg-muted/60", className)}>
      {label && (
        <div className="border-b border-border px-3 py-1.5 font-mono text-[11px] text-muted-foreground uppercase">
          {label}
        </div>
      )}
      <div className="flex items-center gap-1 py-1 pr-1 pl-3">
        <span className="font-mono text-xs text-muted-foreground/70 select-none">$</span>
        <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground/80" title={command}>
          {command}
        </code>
        <CopyButton value={command} label="Copy install command" />
      </div>
    </div>
  );
}
