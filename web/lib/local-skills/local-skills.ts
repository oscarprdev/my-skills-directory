// Skills kept in this browser. Only files the person picked from their computer go in: nothing received
// from a published endpoint is ever stored.

import type { SkillFile } from "@/lib/api";
import { splitFrontmatter } from "@/lib/frontmatter";
import type { NamedSkill, PickedFile } from "@/lib/skill-folders";
import { validateSkillName } from "@/lib/skill-name";

export type LocalSkill = {
  name: string;
  description: string;
  category: string;
  fileCount: number;
  bytes: number;
  updatedAt: string;
};

/** A file to store. Its path starts inside the skill: "SKILL.md", "references/a.md". */
export type LocalFile = { path: string; size: number; data: ArrayBuffer };

export interface LocalSkillStore {
  list(): Promise<LocalSkill[]>;
  get(name: string): Promise<{ skill: LocalSkill; files: SkillFile[] } | null>;
  file(name: string, path: string): Promise<ArrayBuffer | null>;
  /** Replaces the skill of that name and all its files. */
  put(skill: LocalSkill, files: LocalFile[]): Promise<void>;
  remove(name: string): Promise<void>;
}

export class SkillExistsError extends Error {
  constructor(name: string) {
    super(`“${name}” is already on this device.`);
  }
}

/** A message a person can act on, whatever the browser threw. */
function readable(error: unknown): Error {
  switch ((error as { name?: unknown } | null)?.name) {
    case "QuotaExceededError":
      return new Error("This browser is out of space. Delete a local skill, then try again.");
    case "StorageUnavailableError":
    case "SecurityError":
    case "InvalidStateError":
      return new Error("This browser doesn't allow storing data here, as in some private windows.");
    default:
      return new Error("Couldn't use this browser's storage. Try again.");
  }
}

export class LocalSkills {
  constructor(
    private readonly store: LocalSkillStore,
    private readonly onChange: () => void = () => {},
    private readonly now: () => Date = () => new Date(),
  ) {}

  private async stored<T>(run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (error) {
      throw readable(error);
    }
  }

  list = async (): Promise<LocalSkill[]> => {
    const skills = await this.stored(() => this.store.list());
    return skills.sort((a, b) => a.name.localeCompare(b.name));
  };

  get = (name: string) => this.stored(() => this.store.get(name));

  file = (name: string, path: string) => this.stored(() => this.store.file(name, path));

  /** Saves a picked folder. An empty `name` means the one the skill gives itself. */
  async save(picked: NamedSkill, meta: { name: string; category: string; overwrite: boolean }): Promise<LocalSkill> {
    // Same limits as an upload, and the same rule for names.
    const name = meta.name.trim() || picked.defaultName;
    const problem = picked.problem ?? validateSkillName(name);
    if (problem) throw new Error(problem);
    if (!meta.overwrite && (await this.get(name))) throw new SkillExistsError(name);

    // Everything is read before the store opens its transaction.
    const files = await Promise.all(
      picked.files.map(async ({ path, file }) => ({
        path: path.slice(picked.folder.length + 1),
        size: file.size,
        data: await file.arrayBuffer(),
      })),
    );
    const skillFile = files.find((file) => file.path === "SKILL.md");
    const header = splitFrontmatter(new TextDecoder().decode(skillFile?.data));
    const skill: LocalSkill = {
      name,
      description: header.description ?? "",
      category: meta.category.trim(),
      fileCount: files.length,
      bytes: picked.bytes,
      updatedAt: this.now().toISOString(),
    };
    await this.stored(() => this.store.put(skill, files));
    this.onChange();
    return skill;
  }

  async remove(name: string): Promise<void> {
    await this.stored(() => this.store.remove(name));
    this.onChange();
  }

  /** The stored files as if picked again, for an upload. */
  async pickedFiles(name: string): Promise<PickedFile[]> {
    const found = await this.get(name);
    if (!found) throw new Error("This skill isn't on this device any more.");
    return Promise.all(
      found.files.map(async ({ path }) => {
        const data = await this.file(name, path);
        if (!data) throw new Error(`Couldn't read ${path}. Import the skill again.`);
        return { path: `${name}/${path}`, file: new File([data], path.slice(path.lastIndexOf("/") + 1)) };
      }),
    );
  }
}
