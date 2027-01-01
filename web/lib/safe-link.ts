const PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/**
 * The address to link to from skill content anyone may have written, or null when it must not be a
 * link: relative and `#` addresses would point into this app, and other protocols can run code.
 */
export function externalLink(href: string | null | undefined): string | null {
  if (!href) return null;
  try {
    const url = new URL(href);
    return PROTOCOLS.has(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
