import { test, expect } from "@playwright/test";

test.describe("Home Page", () => {
  test("should load and display core content", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Telperion | Mladí učí o klimatu");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveText(/Mladí učí o klimatu/);

    const description = page.getByText(
      "Informujeme o tématech spojených s životním prostředím",
    );
    await expect(description).toBeVisible();

    const programyLink = page.getByRole("link", { name: "Programy pro školy" });
    await expect(programyLink).toHaveAttribute("href", "/programy/pro-skoly");

    const poptatBtn = page.getByRole("button", { name: "Poptat program" });
    await expect(poptatBtn).toBeVisible();
  });

  test("should have interactive elements", async ({ page }) => {
    await page.goto("/");

    const whySectionHeading = page.getByRole("heading", {
      name: "Proč to funguje?",
      level: 2,
    });
    await expect(whySectionHeading).toBeVisible();

    for (const name of [
      "Rovnocenný přístup",
      "Ověřené informace",
      "Interaktivita",
    ]) {
      const card = page.locator(".glass-card", {
        has: page.getByRole("heading", { name, level: 3 }),
      });
      await expect(card).toBeVisible();
      await expect(card.locator("svg")).toBeVisible();
    }
  });
});
