import { expect, test, type BrowserContext } from "@playwright/test";

const SESSION_COOKIE = "msd_session";

const sessionCookie = async (context: BrowserContext) =>
  (await context.cookies()).find((cookie) => cookie.name === SESSION_COOKIE);

test("a stale session cookie ends on the login page and is deleted", async ({ context, page, baseURL }) => {
  await context.addCookies([{ name: SESSION_COOKIE, value: "stale-token", url: baseURL }]);
  await page.goto("/skills/x");

  await expect(page).toHaveURL(/\/login\?next=%2Fskills%2Fx$/);
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  await expect.poll(() => sessionCookie(context)).toBeUndefined();
});

test("opening the expired-session address doesn't sign out a valid user", async ({ context, page, baseURL }) => {
  await context.addCookies([{ name: SESSION_COOKIE, value: "e2e-session-token", url: baseURL }]);
  await page.goto("/session/expired");

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  expect(await sessionCookie(context)).toBeDefined();
});
