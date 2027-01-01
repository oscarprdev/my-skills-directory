"use client";

import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useTransition, type ReactNode } from "react";

/** Several of these events can announce one return. */
const ONE_RETURN_MS = 1000;

/**
 * Calls `onReturn` when someone comes back to this page: a route Next kept hidden is shown again, the
 * browser restores it from its back/forward cache, or the tab becomes visible. Keep `onReturn` stable.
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

    // Effects run again when a hidden route is shown. The first mount has nothing to refresh.
    if (wasHidden.current) {
      wasHidden.current = false;
      lastRef.current = 0;
      back();
    }
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      wasHidden.current = true;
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
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useOnReturn(useCallback(() => startTransition(() => router.refresh()), [router]));

  if (!fallback) return children ?? null;
  return (
    <>
      <div className={pending ? "hidden" : "contents"}>{children}</div>
      {pending && fallback}
    </>
  );
}
