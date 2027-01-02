"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** Says how much of the published list is on screen, and fetches the next page. */
export function LoadMore({
  shown,
  total,
  pending,
  error,
  onLoad,
}: {
  shown: number;
  total: number;
  pending: boolean;
  error: string | null;
  onLoad: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-sm text-muted-foreground tabular-nums">
        Showing the newest {shown.toLocaleString("en")} of {total.toLocaleString("en")}
      </p>
      <Button variant="secondary" disabled={pending} onClick={onLoad}>
        {pending && <Spinner data-icon="inline-start" />}
        Load more
      </Button>
      {error && (
        <p role="alert" className="text-sm text-pretty text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
