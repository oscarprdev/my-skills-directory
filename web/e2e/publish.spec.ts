import { expect, test, type Page } from "@playwright/test";

import { card, resetApi, signIn } from "./helpers";

test.beforeEach(async ({ context, request, baseURL }) => {
  await resetApi(request);
  await signIn(context, baseURL);
});

async function startPublishing(page: Page, name: string) {
  await page.goto("/");
  await page.getByRole("button", { name: `Actions for ${name}` }).click();
  await page.getByRole("menuitem", { name: "Publish", exact: true }).click();
}

test("checks a skill, shows its flag, publishes it and marks the card", async ({ page }) => {
  await startPublishing(page, "release-notes");

  const dialog = page.getByRole("dialog", { name: "Publish “release-notes”" });
  await expect(dialog.getByRole("heading", { name: "Everyone will see these" })).toBeVisible();
  await expect(dialog).toContainText("Runs a command as administrator.");
  await dialog.getByRole("button", { name: "Publish", exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(card(page, "release-notes").getByText("Published", { exact: true })).toBeVisible();
});

test("a blocked skill shows the reason and can't be published", async ({ page }) => {
  await startPublishing(page, "risky-deploy");

  const dialog = page.getByRole("dialog", { name: "“risky-deploy” can't be published" });
  await expect(dialog).toContainText("Downloads a script and runs it.");
  await expect(dialog.getByRole("button", { name: "Check again" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Publish", exact: true })).toHaveCount(0);
});
