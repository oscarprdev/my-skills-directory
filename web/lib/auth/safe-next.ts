/** Only follow redirects back into the app, never to another site. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || value.length > 2048) return "/";
  if (!/^\/(skills\/[^/\\]+)?(\?|$)/.test(value) || value.includes("\\") || value.startsWith("//")) return "/";
  return value;
}
