import { Suspense } from "react";

import { RefreshOnReturn } from "@/components/refresh-on-return";
import { PendingImportMenu, type ImportDestination } from "@/components/skills/pending-import-menu";
import { SkillBrowser, type AccountSource, type PublishedSource } from "@/components/skills/skill-browser";
import { SkillBrowserSkeleton } from "@/components/skills/skill-browser-skeleton";
import { apiMessage } from "@/lib/api";
import { listSkills, publicApi, serverApi } from "@/lib/api-server";
import type { Viewer } from "@/lib/auth/gate";
import { getViewer } from "@/lib/auth/session";
import { PUBLISHED_PAGE_SIZE } from "@/lib/published-pages";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      <RefreshOnReturn />
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-3xl font-semibold text-balance">Skills</h1>
          <p className="text-sm text-pretty text-muted-foreground">
            Find a skill, copy its install command, run it in a project.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <PendingImportMenu destination={importDestination()} skills={importSuggestions()} />
        </div>
      </div>
      <Suspense fallback={<SkillBrowserSkeleton />}>
        <Skills />
      </Suspense>
    </main>
  );
}

/** Signed-in users import into their account, guests into this browser. */
async function importDestination(): Promise<ImportDestination> {
  const viewer = await getViewer();
  return viewer.kind === "user" ? "account" : viewer.kind === "guest" ? "device" : null;
}

/**
 * The existing skills, for the import dialogs to suggest names and spot replacements. Not awaited by
 * the page, and empty without a verified session.
 */
async function importSuggestions() {
  if ((await getViewer()).kind !== "user") return [];
  const skills = await listSkills().catch(() => []);
  return skills.map(({ name, category }) => ({ name, category }));
}

async function Skills() {
  const viewer = await getViewer();
  const ownId = viewer.kind === "user" ? viewer.session.user.id : undefined;
  // Each source loads and fails on its own.
  const [account, published, categoryInstalls] = await Promise.all([
    accountSource(viewer),
    // Your own published skills are in your account, not under "From users".
    publicApi.listPublished({ excludeAuthor: ownId, limit: PUBLISHED_PAGE_SIZE }).then(
      (page): PublishedSource => ({ status: "ready", page, excludeAuthor: ownId }),
      (error: unknown): PublishedSource => ({ status: "error", message: apiMessage(error) }),
    ),
    // The install-all commands are a bonus: the overview still works without them.
    viewer.kind === "user" ? serverApi.listCategories().catch(() => []) : [],
  ]);
  return <SkillBrowser account={account} published={published} categoryInstalls={categoryInstalls} />;
}

async function accountSource(viewer: Viewer): Promise<AccountSource> {
  if (viewer.kind === "guest") return { status: "guest", sessionEnded: viewer.sessionEnded };
  if (viewer.kind === "unavailable") return { status: "unavailable" };
  return listSkills().then(
    (skills): AccountSource => ({ status: "ready", skills }),
    (error: unknown): AccountSource => ({ status: "error", message: apiMessage(error) }),
  );
}
