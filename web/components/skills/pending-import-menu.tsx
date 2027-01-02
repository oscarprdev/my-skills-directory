"use client";

import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";

import { ImportMenu } from "@/components/skills/import-menu";
import { Button } from "@/components/ui/button";
import type { ExistingSkill } from "@/lib/skills-query";

/** Where imports go, or null when nobody knows who is looking and there is nothing to offer. */
export type ImportDestination = "account" | "device" | null;

/**
 * The import button while the session and the skill list are still on their way. The same menu stays
 * mounted when the list arrives, so an open dialog and what was typed in it survive. A Suspense
 * fallback would not.
 */
export function PendingImportMenu({
  destination,
  skills,
}: {
  destination: Promise<ImportDestination>;
  /** The account's skills; only read when the import goes there. */
  skills: Promise<ExistingSkill[]>;
}) {
  const [resolved, setResolved] = useState<ImportDestination | undefined>(undefined);
  const [loaded, setLoaded] = useState<ExistingSkill[]>([]);

  useEffect(() => {
    let cancelled = false;
    void destination.then((next) => !cancelled && setResolved(next));
    void skills.then((next) => !cancelled && setLoaded(next));
    return () => {
      cancelled = true;
    };
  }, [destination, skills]);

  if (resolved === null) return null;
  if (resolved === undefined) {
    return (
      <Button disabled>
        <HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
        Import
      </Button>
    );
  }
  return resolved === "account" ? (
    <ImportMenu destination="account" skills={loaded} />
  ) : (
    <ImportMenu destination="device" />
  );
}
