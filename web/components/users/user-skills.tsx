"use client";

import { FolderOpenIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";

import { SKILL_GRID } from "@/components/skills/layout";
import { LoadMore } from "@/components/skills/load-more";
import { CardTag, SkillCard } from "@/components/skills/skill-card";
import { UnpublishButton } from "@/components/skills/unpublish-dialog";
import { usePublishedPages } from "@/components/skills/use-published-pages";
import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";
import type { Page, PublishedSkill } from "@/lib/api";
import { entryKey } from "@/lib/skill-entry";

/**
 * One user's published skills. `own` is the publisher's view, the only one with a remove action.
 * `privateNames` are their private skills, or null when that list isn't known.
 */
export function UserSkills({
  userId,
  first,
  own,
  privateNames,
}: {
  userId: string;
  first: Page<PublishedSkill>;
  own: boolean;
  privateNames: string[] | null;
}) {
  const pages = usePublishedPages(first, { author: userId });

  if (pages.items.length === 0) {
    return (
      <StateMessage
        icon={FolderOpenIcon}
        title="Nothing published yet"
        description="Publish a skill from your account and it will show up here."
        action={
          <Button variant="secondary" render={<Link href="/?from=account" />}>
            Go to your skills
          </Button>
        }
      />
    );
  }

  return (
    <section aria-label="Published skills" className="flex flex-col gap-10">
      <ul className={SKILL_GRID}>
        {pages.items.map((skill) => {
          const entry = { source: "user" as const, skill };
          return (
            <li key={entryKey(entry)}>
              <SkillCard
                entry={entry}
                showAuthor={false}
                showCategory
                footer={
                  own && (
                    <>
                      {privateNames && !privateNames.includes(skill.name) && <CardTag>No private copy</CardTag>}
                      <UnpublishButton name={skill.name} className="relative z-10 ms-auto" />
                    </>
                  )
                }
              />
            </li>
          );
        })}
      </ul>
      {pages.hasMore && (
        <LoadMore
          shown={pages.items.length}
          total={pages.total}
          pending={pages.pending}
          error={pages.error}
          onLoad={pages.loadMore}
        />
      )}
    </section>
  );
}
