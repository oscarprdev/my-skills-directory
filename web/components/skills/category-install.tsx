"use client";

import { Popover } from "@base-ui/react/popover";
import { Terminal } from "lucide-react";

import { InstallSlip } from "@/components/install-slip";
import type { Category } from "@/lib/api";

/** A button that opens the commands installing every skill of a category at once. */
export function CategoryInstall({ category }: { category: Category }) {
  return (
    <Popover.Root>
      <Popover.Trigger className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-foreground/80 hover:bg-accent data-[popup-open]:bg-accent">
        <Terminal className="size-3.5" />
        Install all
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="end" className="z-30">
          <Popover.Popup className="w-[min(30rem,calc(100vw-2rem))] origin-(--transform-origin) rounded-md border border-input bg-popover p-4 shadow-sm transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <Popover.Title className="text-sm font-medium text-balance">
              Install all {category.count} {category.count === 1 ? "skill" : "skills"} in {category.name}
            </Popover.Title>
            <Popover.Description className="mt-1 text-xs text-pretty text-muted-foreground">
              Skills that are already installed are skipped. Add <code className="font-mono">--force</code> to replace
              them.
            </Popover.Description>
            <div className="mt-3 flex flex-col gap-2">
              <InstallSlip label="This project · .claude/skills" command={category.install.project} />
              <InstallSlip label="All projects · ~/.claude/skills" command={category.install.global} />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
