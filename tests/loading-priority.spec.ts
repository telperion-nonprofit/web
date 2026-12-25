import { test, expect } from "@playwright/test";

// What the visitor sees first must not wait for the rest of the page.
test("the browser loads the logo and the leaves first", async ({ page }) => {
  await page.goto("/");

  for (const image of [
    page.getByRole("link", { name: "Telperion" }).getByRole("img"),
    page.locator("div.absolute.top-0.right-0 img"),
  ]) {
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("fetchpriority", "high");
    await expect(image).toHaveAttribute("loading", "eager");
  }
});
