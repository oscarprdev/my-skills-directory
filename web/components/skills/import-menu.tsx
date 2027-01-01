"use client";

import { Add01Icon, FolderUploadIcon, GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
import type { ExistingSkill } from "@/lib/skills-query";

type Source = "github" | "upload";

/** The Import button: a menu that opens the dialog for the chosen source. */
export function ImportMenu({
  skills,
  variant = "default",
  align = "end",
}: {
  /** The skills in the directory now, so the dialogs can suggest names and categories and spot replacements. */
  skills: ExistingSkill[];
  variant?: "default" | "secondary";
  align?: "start" | "center" | "end";
}) {
  const [source, setSource] = useState<Source | null>(null);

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
          <DropdownMenuItem onClick={() => setSource("github")}>
            <HugeiconsIcon icon={GithubIcon} strokeWidth={2} />
            From GitHub
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <GitHubImportDialog
        open={source === "github"}
        onOpenChange={(open) => setSource(open ? "github" : null)}
        skills={skills}
      />
      <UploadImportDialog
        open={source === "upload"}
        onOpenChange={(open) => setSource(open ? "upload" : null)}
        skills={skills}
      />
    </>
  );
}
