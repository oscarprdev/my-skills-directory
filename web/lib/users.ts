export const USERS_PAGE_SIZE = 50;

/** The ids the API accepts. Check before putting one in a request. */
export function isUserId(value: string): boolean {
  return /^[A-Za-z0-9_-]{1,128}$/.test(value);
}

/** The `?page=` value, from 1. Anything else is page 1. */
export function parsePage(value: unknown): number {
  return typeof value === "string" && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}

/** Enough of an id to tell two people of the same name apart. */
export function shortId(id: string): string {
  return id.slice(0, 6);
}
