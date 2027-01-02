import type { APIRequestContext, BrowserContext, Page } from "@playwright/test";

import { E2E_API_URL, E2E_TOKEN } from "./env";

/** Puts the skills back as every test expects them. */
export async function resetApi(request: APIRequestContext) {
  await request.post(`${E2E_API_URL}/__reset`);
}

/** Signs in without the form, which login.spec.ts covers. */
export async function signIn(context: BrowserContext, baseURL: string | undefined) {
  await context.addCookies([{ name: "msd_session", value: E2E_TOKEN, url: baseURL }]);
}

/** The card of the skill or person whose link is `name`. */
export function card(page: Page, name: string) {
  return page.getByRole("article").filter({ has: page.getByRole("link", { name, exact: true }) });
}

/** A source filter button, whatever the spacing between its label and its count. */
export function source(page: Page, label: string, count: number) {
  return page
    .getByRole("group", { name: "Source" })
    .getByRole("button", { name: new RegExp(`^${label}\\s*${count}$`) });
}
