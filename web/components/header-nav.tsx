"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/", label: "Skills", sections: ["/skills/", "/local/"] },
  { href: "/users", label: "Users", sections: ["/users/"] },
];

/** The two places of the app, marking the one you are in. */
export function HeaderNav() {
  return <NavLinks pathname={usePathname()} />;
}

/** `pathname` is null while it isn't known yet, so nothing is marked. */
export function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main" className="order-last flex w-full items-center gap-1 sm:order-none sm:w-auto">
      {LINKS.map(({ href, label, sections }) => {
        const current = pathname === href || sections.some((section) => pathname?.startsWith(section));
        return (
          <Button
            key={href}
            variant="ghost"
            size="sm"
            className="text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
            render={<Link href={href} aria-current={current ? "page" : undefined} />}
          >
            {label}
          </Button>
        );
      })}
    </nav>
  );
}
