// Turns what the user picked or dropped into skills to upload. A skill is a folder with a SKILL.md at its top.

import { defaultSkillName } from "@/lib/skill-name";

// Mirrors the API limits so a bad pick fails here, before any upload starts.
export const MAX_FILES = 200;
export const MAX_FILE_BYTES = 2 << 20;
export const MAX_TOTAL_BYTES = 20 << 20;

// Stop walking a dropped folder that is clearly not a skill (a whole home directory, say).
const MAX_SCANNED = 5000;
const IGNORED_DIRS = new Set([".git", "node_modules"]);

/** A file with its path relative to what was picked, folder names included: "review/references/a.md". */
export type PickedFile = { path: string; file: File };

export type PickedSkill = {
  /** Where the skill sits inside what was picked. Unique per skill. */
  id: string;
  /** The skill's own folder name. */
  folder: string;
  /** Files with paths that start at the skill's folder, as the API expects. */
  files: PickedFile[];
  bytes: number;
  problem: string | null;
};

/** A skill plus the name the API will give it when the user types none. */
export type NamedSkill = PickedSkill & { defaultName: string };

function isIgnored(path: string) {
  const parts = path.split("/");
  return parts.some((p) => IGNORED_DIRS.has(p)) || parts[parts.length - 1] === ".DS_Store";
}

function problemOf(files: PickedFile[], bytes: number): string | null {
  if (files.length > MAX_FILES) return `${files.length} files is too many for a skill (the limit is ${MAX_FILES}).`;
  if (files.some((f) => f.file.size > MAX_FILE_BYTES)) return "One of the files is larger than 2 MB.";
  if (bytes > MAX_TOTAL_BYTES) return "The folder is larger than 20 MB.";
  return null;
}

/**
 * Finds every skill among the files: the outermost folders that hold a SKILL.md directly.
 * Picking one skill folder gives one skill, picking a folder of skills gives one per subfolder.
 */
export function groupSkills(all: PickedFile[]): PickedSkill[] {
  const files = all.filter((f) => !isIgnored(f.path));

  const roots = files
    .filter((f) => f.path.endsWith("/SKILL.md"))
    .map((f) => f.path.slice(0, -"/SKILL.md".length))
    .sort((a, b) => a.length - b.length);

  const outermost: string[] = [];
  for (const root of roots) {
    if (!outermost.some((kept) => root === kept || root.startsWith(`${kept}/`))) outermost.push(root);
  }

  return outermost.map((root) => {
    const folder = root.slice(root.lastIndexOf("/") + 1);
    const own = files
      .filter((f) => f.path.startsWith(`${root}/`))
      .map((f) => ({ path: `${folder}/${f.path.slice(root.length + 1)}`, file: f.file }));
    const bytes = own.reduce((sum, f) => sum + f.file.size, 0);
    return { id: root, folder, files: own, bytes, problem: problemOf(own, bytes) };
  });
}

// The header sits at the top of SKILL.md, so there is no need to read more than this.
const HEADER_BYTES = 8192;

/** Reads each skill's SKILL.md to learn its name, so the upload can tell which skills replace existing ones. */
export function withDefaultNames(skills: PickedSkill[]): Promise<NamedSkill[]> {
  return Promise.all(
    skills.map(async (skill) => {
      const skillFile = skill.files.find((f) => f.path === `${skill.folder}/SKILL.md`);
      const text = skillFile ? await skillFile.file.slice(0, HEADER_BYTES).text() : "";
      return { ...skill, defaultName: defaultSkillName(text, skill.folder) };
    }),
  );
}

/** Reads the folders dropped on the page. Unlike the folder picker, this never makes the browser ask to confirm. */
export async function readDropped(items: DataTransferItemList): Promise<PickedFile[]> {
  // Entries must be taken synchronously: the list is emptied once the drop event finishes.
  const entries = Array.from(items)
    .map((item) => item.webkitGetAsEntry())
    .filter((entry): entry is FileSystemEntry => entry !== null);

  const out: PickedFile[] = [];
  for (const entry of entries) await walk(entry, "", out);
  return out;
}

async function walk(entry: FileSystemEntry, prefix: string, out: PickedFile[]): Promise<void> {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
    out.push({ path: `${prefix}${entry.name}`, file });
    if (out.length > MAX_SCANNED)
      throw new Error("That is too many files to be skill folders. Drop the skill folders themselves.");
    return;
  }
  if (!entry.isDirectory || IGNORED_DIRS.has(entry.name)) return;

  const reader = (entry as FileSystemDirectoryEntry).createReader();
  for (;;) {
    // readEntries returns a few entries at a time and an empty batch at the end.
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
    if (batch.length === 0) break;
    for (const child of batch) await walk(child, `${prefix}${entry.name}/`, out);
  }
}

/** Reads the result of the folder picker (a single folder, which may hold many skills). */
export function fromPicker(list: FileList | null): PickedFile[] {
  return Array.from(list ?? []).map((file) => ({ path: file.webkitRelativePath, file }));
}
