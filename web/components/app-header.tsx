"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [
  { href: "/", label: "Directory" },
  { href: "/create", label: "Create a skill" },
];

export function AppHeader() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" || pathname.startsWith("/skills") : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-paper/95">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-8 px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-mono text-sm font-medium text-ink">skills/</span>
          <span className="text-sm text-ink-3">directory</span>
        </Link>
        <nav className="flex h-full items-stretch gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center border-b-2 px-3 text-sm transition-colors",
                isActive(link.href)
                  ? "border-stamp text-ink"
                  : "border-transparent text-ink-3 hover:text-ink-2",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
