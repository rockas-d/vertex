import { expect, test } from "@playwright/test";

test("landing page renders the hero", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("explore page finishes loading and shows a result count or empty state", async ({
  page,
}) => {
  await page.goto("/explore");
  await expect(page.getByRole("heading", { name: "EXPLORE" })).toBeVisible();
  // Either the result count or the empty state — both mean loading finished.
  await expect(
    page
      .getByText(/\d+ visualizations?|No visualizations found/i)
      .first()
  ).toBeVisible({ timeout: 15_000 });
});

test("login page is reachable", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveURL(/\/login$/);
});

test("visualizations API rejects anonymous access", async ({ request }) => {
  const res = await request.get("/api/visualizations");
  expect(res.status()).toBe(401);
});
