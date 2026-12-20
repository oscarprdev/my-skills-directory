"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";

const links = [{ href: "/", label: "Directory" }];

/** The directory is the only section, so it's active on every known page. */
function isActive(pathname: string | null, _href: string) {
  if (pathname === null) return false;
  return pathname === "/" || pathname.startsWith("/skills");
}

/** Static links, used as the prerendered fallback before the pathname is known. */
export function NavLinks({ pathname = null }: { pathname?: string | null }) {
  return (
    <nav className="flex h-full items-stretch gap-1">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "flex items-center border-b-2 px-3 text-sm transition-colors",
            isActive(pathname, link.href)
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground/80",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}
