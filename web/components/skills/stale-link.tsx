import type { FreshLinks } from "@/components/skills/use-fresh-links";
import { Button } from "@/components/ui/button";

/** What to show instead of a command whose link stopped working. */
export function StaleLink({ links }: { links: FreshLinks }) {
  return (
    <span role="status" className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
      <span className="text-xs text-muted-foreground">
        {links.status === "updating" ? "Updating the link" : "This link expired"}
      </span>
      {links.status === "expired" && (
        <Button type="button" variant="secondary" size="xs" onClick={links.refresh}>
          Refresh
        </Button>
      )}
    </span>
  );
}
