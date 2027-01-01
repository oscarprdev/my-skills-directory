"use client";

import { useEffect, useState } from "react";

import { ImportMenu } from "@/components/skills/import-menu";
import type { ExistingSkill } from "@/lib/skills-query";

/**
 * The import button while the skill list is still on its way. The same menu stays mounted when the
 * list arrives, so an open dialog and what was typed in it survive. A Suspense fallback would not.
 */
export function PendingImportMenu({ skills }: { skills: Promise<ExistingSkill[]> }) {
  const [loaded, setLoaded] = useState<ExistingSkill[]>([]);

  useEffect(() => {
    let cancelled = false;
    void skills.then((next) => !cancelled && setLoaded(next));
    return () => {
      cancelled = true;
    };
  }, [skills]);

  return <ImportMenu skills={loaded} />;
}
