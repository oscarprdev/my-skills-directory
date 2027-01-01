import { expect, test, type Page } from "@playwright/test";

import { E2E_API_URL, E2E_TOKEN, E2E_USER } from "./env";
import { card, resetApi, signIn, source } from "./helpers";

test.beforeEach(({ request }) => resetApi(request));

const profile = `/users/${E2E_USER.id}`;

/** The page's own title: a SKILL.md can have a level 1 heading with the same text. */
const title = (page: Page, name: string) => page.locator("main header").getByRole("heading", { name, level: 1 });

/** The header link is the way to your own copies, private skill or not. */
async function openOwnPublished(page: Page) {
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Your published skills" }).click();
  await expect(page).toHaveURL(new RegExp(`${profile}$`));
}

async function confirmUnpublish(page: Page) {
  await page.getByRole("alertdialog").getByRole("button", { name: "Unpublish" }).click();
}

test("an unpublished skill is gone everywhere, also after Back", async ({ browser, context, page, baseURL }) => {
  await signIn(context, baseURL);

  // Someone else has the skill open, then moves on.
  const guestContext = await browser.newContext({ baseURL });
  const guest = await guestContext.newPage();
  await guest.goto(`${profile}/skills/code-review`);
  await expect(title(guest, "code-review")).toBeVisible();
  await guest.getByRole("banner").getByRole("link", { name: "Users", exact: true }).click();
  await expect(card(guest, "E2E Tester")).toContainText("2 published skills");

  await openOwnPublished(page);
  await page.getByRole("link", { name: "code-review", exact: true }).click();
  // The list's own Unpublish buttons are there until the skill's page is.
  await expect(title(page, "code-review")).toBeVisible();
  await page.getByRole("button", { name: "Unpublish" }).click();
  await confirmUnpublish(page);
  await expect(page).toHaveURL(/\/$/);
  await expect(card(page, "code-review")).toBeVisible();
  await expect(card(page, "code-review").getByText("Published", { exact: true })).toHaveCount(0);

  await page.goBack();
  await expect(card(page, "old-notes")).toBeVisible();
  await expect(card(page, "code-review")).toHaveCount(0);

  await page.getByRole("banner").getByRole("link", { name: "Users", exact: true }).click();
  await expect(card(page, "E2E Tester")).toContainText("1 published skill");

  await guest.goBack();
  await expect(guest.getByText("This skill isn't published")).toBeVisible();
  await guest.getByRole("banner").getByRole("link", { name: "Skills", exact: true }).click();
  await expect(source(guest, "From users", 2)).toBeVisible();
  await expect(card(guest, "code-review")).toHaveCount(0);

  await guestContext.close();
});

test("Back to a page the app no longer keeps asks for it again", async ({ page, request }) => {
  // TEMPORARY diagnostics.
  await page.addInitScript(() => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- it runs in the browser
    const log = (text: string) => console.log(`DIAG ${Math.round(performance.now())} ${location.pathname} ${text}`);
    for (const target of [window, document]) {
      const add = target.addEventListener.bind(target);
      const remove = target.removeEventListener.bind(target);
      target.addEventListener = (type: string, listener: EventListenerOrEventListenerObject, options?: unknown) => {
        if (/popstate|pageshow|visibility/.test(type))
          log(`add ${type} ${typeof listener === "function" ? listener.toString().slice(0, 60) : "object"}`);
        add(type, listener, options as boolean);
      };
      target.removeEventListener = (type: string, listener: EventListenerOrEventListenerObject, options?: unknown) => {
        if (/popstate|pageshow|visibility/.test(type))
          log(`remove ${type} ${typeof listener === "function" ? listener.toString().slice(0, 60) : "object"}`);
        remove(type, listener, options as boolean);
      };
    }
    window.addEventListener("popstate", () => log("POPSTATE"), true);
    const originalFetch = window.fetch;
    window.fetch = (input, init) => {
      log(
        `fetch ${String(input instanceof Request ? input.url : input)} ${JSON.stringify(init?.headers ?? {}).slice(0, 90)}`,
      );
      return originalFetch(input, init);
    };
  });
  await page.goto(`${profile}/skills/code-review`);
  await expect(title(page, "code-review")).toBeVisible();

  // Three other sections, so the app drops the skill's page and only its cached data is left.
  const banner = page.getByRole("banner");
  await banner.getByRole("link", { name: "Skills", exact: true }).click();
  await expect(card(page, "code-review")).toBeVisible();
  await banner.getByRole("link", { name: "Sign in" }).click();
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL(/\/signup$/);

  await request.delete(`${E2E_API_URL}/api/skills/code-review/publish`, {
    headers: { authorization: `Bearer ${E2E_TOKEN}` },
  });
  // In one jump: stopping on the overview would refresh it and empty the cache.
  await page.evaluate(() => history.go(-3));

  await expect(page.getByText("This skill isn't published")).toBeVisible();
});

test("a failed unpublish shows the error and keeps the skill", async ({ context, page, request, baseURL }) => {
  await signIn(context, baseURL);
  await request.post(`${E2E_API_URL}/__fail-unpublish`);

  await openOwnPublished(page);
  await card(page, "old-notes").getByRole("button", { name: "Unpublish" }).click();
  await confirmUnpublish(page);

  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByRole("alert")).toHaveText("internal error");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(card(page, "old-notes")).toBeVisible();
});

test("a public copy without a private skill can be unpublished", async ({ context, page, baseURL }) => {
  await signIn(context, baseURL);
  await openOwnPublished(page);
  await expect(card(page, "old-notes").getByText("No private copy")).toBeVisible();

  await card(page, "old-notes").getByRole("button", { name: "Unpublish" }).click();
  await confirmUnpublish(page);

  await expect(card(page, "old-notes")).toHaveCount(0);
  await expect(card(page, "code-review")).toBeVisible();
});

test("another user's skill has no remove action", async ({ context, page, baseURL }) => {
  await signIn(context, baseURL);
  await page.goto("/");
  const theirs = card(page, "commit-helper");
  await expect(theirs).toBeVisible();
  await expect(theirs.getByRole("button", { name: /Unpublish|Delete|Actions/ })).toHaveCount(0);

  await theirs.getByRole("link", { name: "commit-helper", exact: true }).click();
  await expect(page.getByRole("heading", { name: "commit-helper", level: 1 })).toBeVisible();
  await expect(page.getByRole("main").getByRole("button", { name: /Unpublish|Delete|Actions/ })).toHaveCount(0);
});

test("deleting a published skill says that the public copy goes too", async ({ context, page, baseURL }) => {
  await signIn(context, baseURL);
  await page.goto("/");
  await page.getByRole("button", { name: "Actions for code-review" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();

  await expect(page.getByRole("alertdialog")).toContainText("This also removes the public copy.");
});

test("viewing another user's skill stores nothing of it in the browser", async ({ page }) => {
  await page.goto("/users/user-ada/skills/commit-helper");
  await page.getByRole("group", { name: "View" }).getByRole("button", { name: "Raw" }).click();
  await expect(page.getByRole("main")).toContainText("description: Writes a commit message.");

  const stored = await page.evaluate(async () => {
    const dump: unknown[] = [Object.entries(localStorage), Object.entries(sessionStorage), await caches.keys()];
    for (const { name } of await indexedDB.databases()) {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open(name!);
        open.addEventListener("success", () => resolve(open.result));
        open.addEventListener("error", () => reject(open.error));
      });
      for (const store of db.objectStoreNames) {
        const all = db.transaction(store).objectStore(store).getAll();
        dump.push(await new Promise((resolve) => all.addEventListener("success", () => resolve(all.result))));
      }
      db.close();
    }
    return JSON.stringify(dump);
  });

  expect(stored).not.toContain("commit-helper");
  expect(stored).not.toContain("Writes a commit message.");
});
