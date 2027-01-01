import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LocalSkillDetail, LocalSkillSkeleton } from "@/components/skills/local-skill-detail";
import { getViewer } from "@/lib/auth/session";
import { validateSkillName } from "@/lib/skill-name";

export default function LocalSkillPage({ params }: PageProps<"/local/[name]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 pt-8 pb-16 sm:px-10 sm:pt-12">
      <Suspense fallback={<LocalSkillSkeleton />}>
        <LocalSkillLoader params={params} />
      </Suspense>
    </main>
  );
}

async function LocalSkillLoader({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (validateSkillName(name)) notFound();
  const viewer = await getViewer();
  return <LocalSkillDetail name={name} signedIn={viewer.kind === "user"} />;
}
