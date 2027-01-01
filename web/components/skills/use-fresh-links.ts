"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { refreshJustStarted, useOnReturn, useRouteRefresh } from "@/components/refresh-on-return";
import { checkLinks, type LinkMemory } from "@/lib/install-links";

/** Also how long a refresh is waited for before the link is called expired. */
const CHECK_MS = 10_000;

export type FreshLinks = {
  status: "fresh" | "updating" | "expired";
  refresh: () => void;
};

/** Keeps signed install links usable: asks the page for new ones shortly before `expiresAt`. */
export function useFreshLinks(expiresAt: string | undefined): FreshLinks {
  const [pending, refresh] = useRouteRefresh();
  const [{ stale, waiting }, setState] = useState({ stale: false, waiting: false });
  const memoryRef = useRef<LinkMemory>({ asked: null, trusted: null });
  const askedAtRef = useRef(0);

  const check = useCallback(() => {
    const now = Date.now();
    const result = checkLinks(expiresAt, now, memoryRef.current);
    memoryRef.current = result.memory;
    if (result.refresh) {
      askedAtRef.current = now;
      // Coming back to a page can refresh it already: one return, one refresh.
      if (!refreshJustStarted(now)) refresh();
    }
    const next = { stale: result.stale, waiting: result.stale && now - askedAtRef.current < CHECK_MS };
    setState((prev) => (prev.stale === next.stale && prev.waiting === next.waiting ? prev : next));
  }, [expiresAt, refresh]);

  // A timer, and again on every return: timers stop while a computer sleeps.
  useLayoutEffect(() => {
    check();
    const timer = setInterval(check, CHECK_MS);
    return () => clearInterval(timer);
  }, [check]);
  useOnReturn(check);

  if (!stale) return { status: "fresh", refresh };
  return { status: pending || waiting ? "updating" : "expired", refresh };
}
