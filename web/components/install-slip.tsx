import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";

/** A copy-paste install command. */
export function InstallSlip({ command, label, className }: { command: string; label?: string; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {label && <p className="px-1 text-xs text-muted-foreground">{label}</p>}
      <div className="flex items-center gap-1 rounded-2xl bg-muted py-1.5 pr-1.5 pl-4">
        <span className="font-mono text-xs text-muted-foreground select-none" aria-hidden>
          $
        </span>
        <code className="min-w-0 flex-1 truncate font-mono text-xs" title={command}>
          {command}
        </code>
        <CopyButton value={command} label="Copy install command" />
      </div>
    </div>
  );
}
