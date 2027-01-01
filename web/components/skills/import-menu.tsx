"use client";

import { Add01Icon, FolderUploadIcon, GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useState } from "react";

import { GitHubImportDialog } from "@/components/skills/github-import-dialog";
import { UploadImportDialog } from "@/components/skills/upload-import-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { browserApi } from "@/lib/api";
import { AccountTarget, DeviceTarget } from "@/lib/import-target";
import { localSkills, useLocalSkills } from "@/lib/local-skills/use-local-skills";
import type { ExistingSkill } from "@/lib/skills-query";

type Source = "github" | "upload";

const accountTarget = new AccountTarget(browserApi);
const deviceTarget = new DeviceTarget(localSkills);

type Props = {
  variant?: "default" | "secondary";
  align?: "start" | "center" | "end";
} & (
  | {
      destination: "account";
      /** The account's skills, so the dialogs can suggest names and categories and spot replacements. */
      skills: ExistingSkill[];
    }
  /** A guest: imports stay in this browser. */
  | { destination: "device" }
);

/** The Import button: a menu that opens the dialog for the chosen source. */
export function ImportMenu({ variant = "default", align = "end", ...props }: Props) {
  const [source, setSource] = useState<Source | null>(null);
  const local = useLocalSkills();
  // The existing skills must come from where the import goes, or "replaces" is wrong.
  const skills = props.destination === "account" ? props.skills : local.status === "ready" ? local.skills : [];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant={variant} />}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
          Import
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="w-auto">
          <DropdownMenuItem onClick={() => setSource("upload")}>
            <HugeiconsIcon icon={FolderUploadIcon} strokeWidth={2} />
            From my computer
          </DropdownMenuItem>
          {props.destination === "account" ? (
            <DropdownMenuItem onClick={() => setSource("github")}>
              <HugeiconsIcon icon={GithubIcon} strokeWidth={2} />
              From GitHub
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem render={<Link href="/login" />}>
              <HugeiconsIcon icon={GithubIcon} strokeWidth={2} />
              Sign in to import from GitHub
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {props.destination === "account" && (
        <GitHubImportDialog
          open={source === "github"}
          onOpenChange={(open) => setSource(open ? "github" : null)}
          skills={skills}
        />
      )}
      <UploadImportDialog
        open={source === "upload"}
        onOpenChange={(open) => setSource(open ? "upload" : null)}
        target={props.destination === "account" ? accountTarget : deviceTarget}
        skills={skills}
      />
    </>
  );
}
