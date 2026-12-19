import { API_URL } from "@/lib/api";

/** Shown when the Go backend cannot be reached. It has nothing to do with the AI key. */
export function ApiUnavailable({ message }: { message: string }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-lg border border-border bg-card p-6">
      <p className="font-mono text-xs text-destructive uppercase">Backend not running</p>
      <p className="mt-2 text-sm text-pretty text-foreground/80">{message}</p>
      <p className="mt-4 text-sm text-muted-foreground">
        Start it with <code className="rounded bg-muted px-1 font-mono text-xs">make api</code>, it should answer at{" "}
        <code className="rounded bg-muted px-1 font-mono text-xs">{API_URL}</code>.
      </p>
    </div>
  );
}
