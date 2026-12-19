import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/cn";

/** The "checkout slip": a perforated strip holding a copy-paste install command. */
export function InstallSlip({ command, label, className }: { command: string; label?: string; className?: string }) {
  return (
    <div className={cn("rounded-md border border-dashed border-rule-strong bg-inset/60", className)}>
      {label && (
        <div className="border-b border-dashed border-rule px-3 py-1.5 font-mono text-[11px] text-ink-3 uppercase">
          {label}
        </div>
      )}
      <div className="flex items-center gap-1 py-1 pr-1 pl-3">
        <span className="font-mono text-xs text-ink-4 select-none">$</span>
        <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink-2" title={command}>
          {command}
        </code>
        <CopyButton value={command} label="Copy install command" />
      </div>
    </div>
  );
}
