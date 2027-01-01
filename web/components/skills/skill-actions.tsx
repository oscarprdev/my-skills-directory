"use client";

import { Delete02Icon, Edit02Icon, MoreHorizontalIcon, Share08Icon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { DeleteSkillDialog } from "@/components/skills/delete-skill-dialog";
import { EditSkillDialog } from "@/components/skills/edit-skill-dialog";
import { PublishDialog } from "@/components/skills/publish-dialog";
import { UnpublishDialog } from "@/components/skills/unpublish-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Skill, SkillDetail } from "@/lib/api";
import { publishLabel } from "@/lib/publish-flow";

type Dialog = "publish" | "unpublish" | "edit" | "delete";

/** The three dots of a skill: publishing, Edit and Delete, each opening its own dialog. */
export function SkillActions({
  skill,
  categories,
  className,
}: {
  skill: Skill | SkillDetail;
  categories: string[];
  className?: string;
}) {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const publish = publishLabel(skill);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="secondary" size="icon-sm" aria-label={`Actions for ${skill.name}`} className={className} />
          }
        >
          <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          {publish && (
            <DropdownMenuItem onClick={() => setDialog("publish")}>
              <HugeiconsIcon icon={Share08Icon} strokeWidth={2} />
              {publish}
            </DropdownMenuItem>
          )}
          {skill.publication && (
            <DropdownMenuItem onClick={() => setDialog("unpublish")}>
              <HugeiconsIcon icon={ViewOffIcon} strokeWidth={2} />
              Unpublish
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => setDialog("edit")}>
            <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => setDialog("delete")}>
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <PublishDialog
        skill={skill}
        open={dialog === "publish"}
        onOpenChange={(open) => setDialog(open ? "publish" : null)}
      />
      <UnpublishDialog
        name={skill.name}
        open={dialog === "unpublish"}
        onOpenChange={(open) => setDialog(open ? "unpublish" : null)}
      />
      <EditSkillDialog
        skill={skill}
        categories={categories}
        open={dialog === "edit"}
        onOpenChange={(open) => setDialog(open ? "edit" : null)}
      />
      <DeleteSkillDialog
        skill={skill}
        open={dialog === "delete"}
        onOpenChange={(open) => setDialog(open ? "delete" : null)}
      />
    </>
  );
}
