import { expect, test } from "@playwright/test";

import { E2E_USER } from "./env";

test("signs in and lands on the skills overview, signed in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel("Email").fill(E2E_USER.email);
  await page.getByLabel("Password").fill(E2E_USER.password);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Your skills", level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});

test("a wrong password shows an error and stays on the login page", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(E2E_USER.email);
  await page.getByLabel("Password").fill("definitely-not-it");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByText("That email or password isn't right.")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test("the demo toast signs in with the demo account", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByText("A demo account is ready")).toBeVisible();
  await page.getByRole("button", { name: "Try demo" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});
