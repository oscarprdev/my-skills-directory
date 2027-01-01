import Link from "next/link";
import { Suspense } from "react";

import { SessionMenu } from "@/components/session-menu";

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pt-5 sm:px-10">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-sm text-sm font-semibold tracking-label outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden className="size-2.5 rounded-[3px] bg-brand inset-shadow-sm inset-shadow-white/40" />
        Skills Directory
      </Link>
      {/* The session comes from a cookie, so it's only known at request time. */}
      <Suspense fallback={null}>
        <SessionMenu />
      </Suspense>
    </header>
  );
}
