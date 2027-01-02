import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

/** Shown before the install commands of another user's skill. */
export function SafetyNotice() {
  return (
    <div role="note" className="surface flex gap-3 rounded-2xl p-4">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
      <p className="min-w-0 text-sm text-pretty">
        Published by another user. This skill was checked automatically, but no check can prove it is safe. Its
        instructions tell an AI agent what to do, so read them before you install.
      </p>
    </div>
  );
}
