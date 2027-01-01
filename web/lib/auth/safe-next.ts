/* The app's pages: the overview, a private or local skill, the users and what they published. */
const APP_PATH = /^\/(skills\/[^/\\]+|local\/[^/\\?]+|users(\/[^/\\?]+(\/skills\/[^/\\?]+)?)?)?(\?|$)/;

/** Only follow redirects back into the app, never to another site. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || value.length > 2048) return "/";
  if (!APP_PATH.test(value) || value.includes("\\") || value.startsWith("//")) return "/";
  return value;
}
