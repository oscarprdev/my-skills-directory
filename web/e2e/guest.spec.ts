import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { card, resetApi } from "./helpers";

test.beforeEach(({ request }) => resetApi(request));

/** Opens the import dialog on the overview and picks the folder. */
async function pickFolder(page: Page, folder: string) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("button", { name: "Import", exact: true }).click();
  await page.getByRole("menuitem", { name: "From my computer" }).click();
  await page.getByRole("dialog").locator('input[type="file"]').setInputFiles(folder);
}

test("a guest imports a folder, finds it after a reload, opens it and deletes it", async ({ page }, testInfo) => {
  const folder = testInfo.outputPath("hello-skill");
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, "SKILL.md"), "---\nname: hello-skill\ndescription: Says hello.\n---\n# Hello\n");

  await pickFolder(page, folder);
  await page.getByRole("button", { name: "Import 1 skill" }).click();
  await expect(page.getByRole("dialog", { name: "Imported “hello-skill”" })).toBeVisible();

  await page.reload();
  await page.getByRole("link", { name: "hello-skill", exact: true }).click();
  await expect(page).toHaveURL(/\/local\/hello-skill$/);
  await expect(page.getByRole("heading", { name: "hello-skill", level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete skill" }).click();
  await expect(page).toHaveURL(/\/$/);
  // The other users' skills are in, so the list has rendered.
  await expect(card(page, "commit-helper")).toBeVisible();
  await expect(card(page, "hello-skill")).toHaveCount(0);
});

test("a folder without SKILL.md is turned down with a notice", async ({ page }, testInfo) => {
  const folder = testInfo.outputPath("not-a-skill");
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, "notes.md"), "# Notes\n");

  await pickFolder(page, folder);
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("No SKILL.md found there.");
});
