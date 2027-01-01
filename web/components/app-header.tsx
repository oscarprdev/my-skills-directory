import Link from "next/link";
import { Suspense } from "react";

import { HeaderNav, NavLinks } from "@/components/header-nav";
import { SessionMenu } from "@/components/session-menu";

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-2 px-5 pt-5 sm:gap-x-4 sm:px-10">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-sm text-sm font-semibold tracking-label outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden className="size-2.5 rounded-[3px] bg-brand inset-shadow-sm inset-shadow-white/40" />
        Skills Directory
      </Link>
      {/* The path is only known at request time on dynamic routes. */}
      <Suspense fallback={<NavLinks pathname={null} />}>
        <HeaderNav />
      </Suspense>
      {/* The session comes from a cookie, so it's only known at request time. */}
      <div className="ms-auto flex min-h-8 items-center">
        <Suspense fallback={null}>
          <SessionMenu />
        </Suspense>
      </div>
    </header>
  );
}
