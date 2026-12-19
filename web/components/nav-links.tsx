"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [
  { href: "/", label: "Directory" },
  { href: "/create", label: "Create a skill" },
];

function isActive(pathname: string | null, href: string) {
  if (pathname === null) return false;
  return href === "/" ? pathname === "/" || pathname.startsWith("/skills") : pathname.startsWith(href);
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
              ? "border-stamp text-ink"
              : "border-transparent text-ink-3 hover:text-ink-2",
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
