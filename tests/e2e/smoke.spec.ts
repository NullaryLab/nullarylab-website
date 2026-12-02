import { test, expect } from "@playwright/test";

test("health endpoint responds (503 in preview mode)", async ({ request }) => {
  const res = await request.get("/api/health");
  expect([200, 503]).toContain(res.status());
});

test("/admin redirects unauthenticated users to login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("login page renders a sign-in form", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
});

test("inquiry form rejects invalid input", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Name").fill("A"); // too short (min 2)
  await page.getByLabel("Email").fill("ada@example.com"); // valid (native)
  await page.getByLabel("Message").fill("short"); // too short (min 20)
  await page.getByRole("button", { name: /send inquiry/i }).click();
  await expect(
    page.getByText(/please correct the highlighted fields/i),
  ).toBeVisible({ timeout: 20_000 });
});