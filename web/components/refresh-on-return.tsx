"use client";

import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useTransition, type ReactNode } from "react";

/** Several of these events can announce one return. */
const ONE_RETURN_MS = 1000;

let refreshStartedAt = 0;
/** When the person last went Back or Forward without leaving the app. */
let traversedAt = 0;

// In the capture phase, so it is noted before the router renders the page it restores.
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => (traversedAt = Date.now()), true);
}

/** Whether something else on the page asked for its data a moment ago. */
export function refreshJustStarted(now: number): boolean {
  return now - refreshStartedAt < ONE_RETURN_MS;
}

/** `router.refresh()` in a transition, so the caller knows when the new data is in. */
export function useRouteRefresh(): [pending: boolean, refresh: () => void] {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const refresh = useCallback(() => {
    refreshStartedAt = Date.now();
    startTransition(() => router.refresh());
  }, [router]);
  return [pending, refresh];
}

/**
 * Calls `onReturn` when someone comes back to this page: a route Next kept hidden is shown again, Back
 * or Forward rebuilds one it dropped from data it cached, the browser restores the document from its
 * back/forward cache, or the tab becomes visible. Keep `onReturn` stable.
 */
export function useOnReturn(onReturn: () => void) {
  const wasHidden = useRef(false);
  const lastRef = useRef(0);

  // A layout effect, so what `onReturn` changes is applied before old content is painted.
  useLayoutEffect(() => {
    function back() {
      const now = Date.now();
      if (now - lastRef.current < ONE_RETURN_MS) return;
      lastRef.current = now;
      onReturn();
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) back();
    }
    function onVisibilityChange() {
      if (document.visibilityState === "visible") back();
    }

    // Effects run again when a hidden route is shown. A route Next no longer kept mounts anew, but Back
    // and Forward give it cached data however old. Any other first mount has nothing to refresh.
    console.warn(`DIAG effect hidden=${wasHidden.current} age=${Date.now() - traversedAt}`);
    let later: ReturnType<typeof setTimeout> | undefined;
    if (wasHidden.current) {
      wasHidden.current = false;
      lastRef.current = 0;
      back();
    } else if (Date.now() - traversedAt < ONE_RETURN_MS) {
      // After the commit that restores the page, not inside it.
      later = setTimeout(() => {
        console.warn("DIAG deferred back");
        lastRef.current = 0;
        back();
      });
    }
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      wasHidden.current = true;
      clearTimeout(later);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [onReturn]);
}

/**
 * Reloads the page's data on every return, so skills removed meanwhile go away. With a `fallback`,
 * `children` are hidden until the new data is in: nothing of a removed skill can be read or copied.
 * Without one, the page refreshes in place and keeps its scroll position.
 */
export function RefreshOnReturn({ children, fallback }: { children?: ReactNode; fallback?: ReactNode }) {
  const [pending, refresh] = useRouteRefresh();
  useOnReturn(refresh);

  if (!fallback) return children ?? null;
  return (
    <>
      <div className={pending ? "hidden" : "contents"}>{children}</div>
      {pending && fallback}
    </>
  );
}
