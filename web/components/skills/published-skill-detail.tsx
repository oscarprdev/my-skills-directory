"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { FindingList } from "@/components/skills/finding-list";
import { SafetyNotice } from "@/components/skills/safety-notice";
import { InstallSection, SkillFileBrowser, skillMarkdown } from "@/components/skills/skill-detail";
import { ApiError, browserApi, type PublishedSkillDetail } from "@/lib/api";

/**
 * A published skill. The warnings come before the install commands, on every screen size. `own` is the
 * publisher looking at their own skill, who needs no notice about another user.
 */
export function PublishedSkillView({ skill, own }: { skill: PublishedSkillDetail; own: boolean }) {
  const { id } = skill.author;
  const router = useRouter();
  const load = useCallback(
    async (path: string) => {
      try {
        return await browserApi.getPublishedFile(id, skill.name, path);
      } catch (error) {
        // The skill may be gone: a refresh shows whether it is.
        if (error instanceof ApiError && error.status === 404) router.refresh();
        throw error;
      }
    },
    [id, skill.name, router],
  );

  return (
    <SkillFileBrowser files={skill.files} load={load} skillMd={skillMarkdown(skill)} allowRaw>
      {(!own || skill.warnings.length > 0) && (
        <div className="flex flex-col gap-4">
          {!own && <SafetyNotice />}
          {skill.warnings.length > 0 && (
            <section aria-labelledby="flags-heading" className="flex flex-col gap-3">
              <h2 id="flags-heading" className="text-sm font-medium">
                Flags
              </h2>
              <FindingList findings={skill.warnings} />
            </section>
          )}
        </div>
      )}
      <InstallSection install={skill.install} archiveUrl={skill.archiveUrl} />
    </SkillFileBrowser>
  );
}
