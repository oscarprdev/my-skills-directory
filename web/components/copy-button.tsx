"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Copies `value` and says so. `label` names what is copied, for example “Copy install command”. */
export function CopyButton({
  value,
  label = "Copy",
  size = "icon-sm",
  variant = "ghost",
  className,
  disabled = false,
}: {
  value: string;
  label?: string;
  size?: "icon-sm" | "icon-xs";
  variant?: "ghost" | "secondary";
  className?: string;
  disabled?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      toast.error("Couldn't copy. Your browser blocked clipboard access.");
      return;
    }
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant={variant}
            size={size}
            aria-label={copied ? "Copied" : label}
            onClick={() => void copy()}
            disabled={disabled}
            className={cn("text-muted-foreground", className)}
          />
        }
      >
        <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} strokeWidth={2} />
      </TooltipTrigger>
      <TooltipContent>{copied ? "Copied" : label}</TooltipContent>
    </Tooltip>
  );
}
