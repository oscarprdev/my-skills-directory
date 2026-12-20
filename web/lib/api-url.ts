/** A bare host (as Railway shows it) has no scheme and makes fetch throw, so default it to https. */
export function normalizeApiUrl(raw: string): string {
  const trimmed = raw.trim();
  const url = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return url.replace(/\/+$/, "");
}
