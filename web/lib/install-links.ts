// A private skill's install links are signed and stop working. This decides when to ask for new ones.

/** Early enough that a copied command can still be pasted and run. */
const REFRESH_BEFORE_MS = 5 * 60_000;

export function needsRefresh(expiresAt: string, now: number): boolean {
  return now >= Date.parse(expiresAt) - REFRESH_BEFORE_MS;
}

export function earliestExpiry(items: { installExpiresAt: string }[]): string | undefined {
  let earliest: string | undefined;
  for (const { installExpiresAt } of items) {
    if (earliest === undefined || Date.parse(installExpiresAt) < Date.parse(earliest)) earliest = installExpiresAt;
  }
  return earliest;
}

/** `asked`: the expiry a refresh was asked for. `trusted`: one that only looks expired. */
export type LinkMemory = { asked: string | null; trusted: string | null };

export type LinkCheck = { stale: boolean; refresh: boolean; memory: LinkMemory };

/**
 * Asks for a refresh once per expiry. When the answer to it already looks expired, the clock of this
 * computer is wrong: the link is trusted, or the page would refresh forever.
 */
export function checkLinks(expiresAt: string | undefined, now: number, memory: LinkMemory): LinkCheck {
  if (!expiresAt || expiresAt === memory.trusted) return { stale: false, refresh: false, memory };
  if (!needsRefresh(expiresAt, now)) return { stale: false, refresh: false, memory: { ...memory, asked: null } };
  if (memory.asked === null) return { stale: true, refresh: true, memory: { ...memory, asked: expiresAt } };
  if (memory.asked === expiresAt) return { stale: true, refresh: false, memory };
  return { stale: false, refresh: false, memory: { asked: null, trusted: expiresAt } };
}
