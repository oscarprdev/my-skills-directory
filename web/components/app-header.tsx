import Link from "next/link";
import { Suspense } from "react";

import { ActiveNavLinks, NavLinks } from "@/components/nav-links";
import { SessionMenu } from "@/components/session-menu";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-8 px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-mono text-sm font-medium text-foreground">skills/</span>
          <span className="text-sm text-muted-foreground">directory</span>
        </Link>
        {/* The active link depends on the URL, which is only known at request time. */}
        <Suspense fallback={<NavLinks />}>
          <ActiveNavLinks />
        </Suspense>
        {/* The session comes from a cookie, so it's only known at request time too. */}
        <Suspense fallback={null}>
          <SessionMenu />
        </Suspense>
      </div>
    </header>
  );
}
