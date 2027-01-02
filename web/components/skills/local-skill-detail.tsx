"use client";

import { Alert02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { SkeletonLine } from "@/components/skeleton-line";
import { LocalSkillActions } from "@/components/skills/local-skill-actions";
import { SkillFileBrowser } from "@/components/skills/skill-detail";
import { SkillDetailSkeleton } from "@/components/skills/skill-detail-skeleton";
import { StateMessage } from "@/components/state-message";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import type { SkillFile } from "@/lib/api";
import { formatBytes, pluralize } from "@/lib/format";
import type { LocalSkill } from "@/lib/local-skills/local-skills";
import { localSkills, useLocalSkills } from "@/lib/local-skills/use-local-skills";
import { formatDate, UNCATEGORIZED } from "@/lib/skills-query";

/** A skill stored in this browser. Only the browser can read it, so all of it renders on the client. */
export function LocalSkillDetail({ name, signedIn }: { name: string; signedIn: boolean }) {
  const local = useLocalSkills();
  if (local.status === "loading") return <LocalSkillSkeleton />;
  if (local.status === "error") {
    return <StateMessage icon={Alert02Icon} title="Can't read this device's skills" description={local.message} />;
  }
  const skill = local.skills.find((s) => s.name === name);
  if (!skill) return <Missing />;
  // A re-import changes the date, which drops the files read before.
  return <LocalSkillView key={skill.updatedAt} skill={skill} signedIn={signedIn} />;
}

function Missing() {
  return (
    <StateMessage
      icon={Search01Icon}
      title="This skill isn't on this device"
      description="It may have been deleted, or it was imported in another browser."
      action={
        <Button variant="secondary" render={<Link href="/" />}>
          Back to skills
        </Button>
      }
    />
  );
}

function Crumbs({ current }: { current: React.ReactNode }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/" />}>Skills</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">{current}</BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

const STORAGE_NOTE =
  "Stored only in this browser. Clearing site data removes it, and some browsers remove it after a period without visits.";

function LocalSkillView({ skill, signedIn }: { skill: LocalSkill; signedIn: boolean }) {
  const [files, setFiles] = useState<SkillFile[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    localSkills.get(skill.name).then(
      (found) => !cancelled && setFiles(found?.files ?? []),
      (err: Error) => !cancelled && setError(err.message),
    );
    return () => {
      cancelled = true;
    };
  }, [skill.name]);

  const load = useCallback(
    async (path: string) => {
      const data = await localSkills.file(skill.name, path);
      if (!data) throw new Error("It isn't stored here. Import the skill again.");
      try {
        return new TextDecoder("utf-8", { fatal: true }).decode(data);
      } catch {
        throw new Error("This file is not text.");
      }
    },
    [skill.name],
  );

  const summary = [
    "On this device",
    skill.category || UNCATEGORIZED,
    pluralize(skill.fileCount, "file"),
    formatBytes(skill.bytes),
    formatDate(skill.updatedAt),
  ];

  return (
    <>
      <header className="flex flex-col gap-6">
        <Crumbs
          current={
            <BreadcrumbPage className="truncate">
              <bdi>{skill.name}</bdi>
            </BreadcrumbPage>
          }
        />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-3xl font-semibold text-balance break-words">
            <bdi>{skill.name}</bdi>
          </h1>
          <p className="text-sm text-muted-foreground tabular-nums">{summary.join(" · ")}</p>
        </div>
        {skill.description && (
          <p className="max-w-3xl text-sm text-pretty text-muted-foreground">
            <bdi>{skill.description}</bdi>
          </p>
        )}
      </header>
      {error ? (
        <StateMessage icon={Alert02Icon} title="Can't read this skill" description={error} />
      ) : !files ? (
        <SkillDetailSkeleton aside={<StorageSection />} />
      ) : (
        <SkillFileBrowser files={files} load={load}>
          <StorageSection>
            <LocalSkillActions skill={skill} signedIn={signedIn} />
          </StorageSection>
        </SkillFileBrowser>
      )}
    </>
  );
}

/** Where the install section would be: a local skill has no install command. */
function StorageSection({ children }: { children?: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-medium">On this device</h2>
      <p className="text-xs text-pretty text-muted-foreground">{STORAGE_NOTE}</p>
      {children}
    </section>
  );
}

export function LocalSkillSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-busy="true" aria-label="Loading skill">
      <header className="flex flex-col gap-6">
        <Crumbs current={<SkeletonLine className="w-32" />} />
        <div className="flex min-w-0 flex-col gap-2">
          <SkeletonLine line="h-9" className="h-6 w-64" />
          <SkeletonLine className="w-48" />
        </div>
      </header>
      <SkillDetailSkeleton aside={<StorageSection />} />
    </div>
  );
}
