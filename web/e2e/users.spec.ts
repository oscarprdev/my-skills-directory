import { expect, test } from "@playwright/test";

import { E2E_API_URL } from "./env";
import { card, resetApi, source } from "./helpers";

test.beforeEach(({ request }) => resetApi(request));

test("finds another user's skill and reads the notice before its command", async ({ page }) => {
  const remote: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("tracker.invalid")) remote.push(request.url());
  });

  await page.goto("/");
  await source(page, "From users", 3).click();
  await expect(page).toHaveURL(/\?from=users$/);
  await card(page, "commit-helper").getByRole("link", { name: "See skills by Ada Lovelace" }).click();

  await expect(page).toHaveURL(/\/users\/user-ada$/);
  await expect(page.getByRole("heading", { name: "Ada Lovelace", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "commit-helper", exact: true }).click();

  const main = page.getByRole("main");
  await expect(main.getByRole("note")).toContainText("no check can prove it is safe");
  await expect(main.getByRole("heading", { name: "Install" })).toBeVisible();
  await expect(main).toContainText(
    `curl -fsSL '${E2E_API_URL}/api/users/user-ada/skills/commit-helper/install.sh' | sh`,
  );
  await expect(main.getByRole("link", { name: "Image: tracker" })).toBeVisible();
  expect(remote).toEqual([]);
});

test("an unknown user shows not-found", async ({ page }) => {
  await page.goto("/users/nobody");
  await expect(page.getByText("This user doesn't exist or hasn't published anything.")).toBeVisible();
});
