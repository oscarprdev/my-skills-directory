// Where an import goes: one strategy per place, so the dialogs don't care.

import { ApiError, type ApiClient, type Skill } from "@/lib/api";
import { SkillExistsError, type LocalSkills } from "@/lib/local-skills/local-skills";
import type { NamedSkill } from "@/lib/skill-folders";

export type ImportMeta = { name: string; category: string; overwrite: boolean };

/** What the dialogs show about an imported skill. Local skills have no install command. */
export type ImportedSkill = Pick<Skill, "name" | "fileCount"> &
  Partial<Pick<Skill, "install" | "installExpiresAt">> & { href: string };

export interface ImportTarget {
  readonly destination: "account" | "device";
  /** Fails with `ApiError` 409 when the name is taken and `overwrite` is off. */
  importSkill(skill: NamedSkill, meta: ImportMeta): Promise<ImportedSkill>;
}

export function accountSkill(skill: Skill): ImportedSkill {
  return { ...skill, href: `/skills/${encodeURIComponent(skill.name)}` };
}

export class AccountTarget implements ImportTarget {
  readonly destination = "account";

  constructor(private readonly api: Pick<ApiClient, "importUpload">) {}

  async importSkill(skill: NamedSkill, meta: ImportMeta): Promise<ImportedSkill> {
    return accountSkill(await this.api.importUpload(skill.files, meta));
  }
}

export class DeviceTarget implements ImportTarget {
  readonly destination = "device";

  constructor(private readonly skills: Pick<LocalSkills, "save">) {}

  async importSkill(skill: NamedSkill, meta: ImportMeta): Promise<ImportedSkill> {
    try {
      const { name, fileCount } = await this.skills.save(skill, meta);
      // Asks the browser not to evict the skills. A refusal changes nothing.
      void navigator.storage?.persist?.().catch(() => false);
      return { name, fileCount, href: `/local/${encodeURIComponent(name)}` };
    } catch (error) {
      if (error instanceof SkillExistsError) throw new ApiError(409, error.message);
      throw error;
    }
  }
}
