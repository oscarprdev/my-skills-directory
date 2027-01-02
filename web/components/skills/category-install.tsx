"use client";

import { CommandLineIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { InstallSlip } from "@/components/install-slip";
import type { FreshLinks } from "@/components/skills/use-fresh-links";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Category } from "@/lib/api";
import { pluralize } from "@/lib/format";

/** A button that opens the commands installing every skill of a category at once. */
export function CategoryInstall({
  category,
  label = "Install all",
  links,
}: {
  category: Category;
  label?: string;
  links: FreshLinks;
}) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="sm" className="text-muted-foreground" />}>
        <HugeiconsIcon icon={CommandLineIcon} strokeWidth={2} data-icon="inline-start" />
        {label}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(30rem,calc(100vw-2rem))]">
        <PopoverHeader>
          <PopoverTitle className="text-balance">
            Install {pluralize(category.count, "skill")} from “{category.name}”
          </PopoverTitle>
          <PopoverDescription className="text-pretty">
            Skills that are already installed are skipped. Add <code className="font-mono text-xs">--force</code> to
            replace them.
          </PopoverDescription>
        </PopoverHeader>
        <div className="flex flex-col gap-3">
          <InstallSlip label="This project · .claude/skills" command={category.install.project} links={links} wrap />
          <InstallSlip label="All projects · ~/.claude/skills" command={category.install.global} links={links} wrap />
        </div>
        <p className="text-xs text-pretty text-muted-foreground">
          These links work for 1 hour. Publish a skill to get a permanent one.
        </p>
      </PopoverContent>
    </Popover>
  );
}
