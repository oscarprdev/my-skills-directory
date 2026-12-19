"use client";

import { Menu } from "@base-ui/react/menu";
import { ChevronDown, FolderUp, GitBranch, Import } from "lucide-react";
import { useState } from "react";
import { GitHubImportDialog } from "@/components/skills/github-import-dialog";
import { UploadImportDialog } from "@/components/skills/upload-import-dialog";

type Source = "github" | "upload";

const itemClass =
  "flex cursor-default items-center gap-2.5 rounded px-2.5 py-2 text-sm text-foreground/80 outline-none data-[highlighted]:bg-accent data-[highlighted]:text-foreground";

/** The Import button: a menu that opens the dialog for the chosen source. */
export function ImportMenu({ categories, tagSuggestions }: { categories: string[]; tagSuggestions: string[] }) {
  const [source, setSource] = useState<Source | null>(null);
  const dialogProps = { categories, tagSuggestions };

  return (
    <>
      <Menu.Root>
        <Menu.Trigger className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80 data-[popup-open]:bg-primary/80">
          <Import className="size-4" />
          Import
          <ChevronDown className="size-3.5" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner sideOffset={6} align="end" className="z-30">
            <Menu.Popup className="min-w-52 origin-(--transform-origin) rounded-md border border-input bg-popover p-1 shadow-sm transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
              <Menu.Item className={itemClass} onClick={() => setSource("upload")}>
                <FolderUp className="size-4 text-muted-foreground" />
                From my computer
              </Menu.Item>
              <Menu.Item className={itemClass} onClick={() => setSource("github")}>
                <GitBranch className="size-4 text-muted-foreground" />
                From GitHub
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <GitHubImportDialog
        open={source === "github"}
        onOpenChange={(open) => setSource(open ? "github" : null)}
        {...dialogProps}
      />
      <UploadImportDialog
        open={source === "upload"}
        onOpenChange={(open) => setSource(open ? "upload" : null)}
        {...dialogProps}
      />
    </>
  );
}
