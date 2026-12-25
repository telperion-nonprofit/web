import { test, expect } from "@playwright/test";

test.describe("uMap click-to-load", () => {
  test.beforeEach(async ({ page }) => {
    // The tests check our page, not the map service.
    await page.route("https://umap.openstreetmap.fr/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Map" }),
    );
  });

  test("does not load the map iframe before explicit click", async ({
    page,
  }) => {
    await page.goto("/");

    const iframe = page.locator("#umap-iframe");
    await expect(iframe).not.toHaveAttribute("src", /./);
    await expect(
      page.locator('link[rel="preconnect"][href*="openstreetmap"]'),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Načíst mapu" }),
    ).toBeVisible();
  });

  test("loads the Czech map iframe after click", async ({ page }) => {
    await page.goto("/");

    const iframe = page.locator("#umap-iframe");
    await page.getByRole("button", { name: "Načíst mapu" }).click();

    await expect(iframe).toHaveAttribute(
      "src",
      /umap\.openstreetmap\.fr\/cs-cz\/map\/mapa-telperionu_1371476/,
    );
    await expect(iframe).toHaveCSS("opacity", "1");
    await expect(page.locator("#umap-placeholder")).toHaveCSS("opacity", "0");
  });

  test("loads the English map iframe after click", async ({ page }) => {
    await page.goto("/en");

    const iframe = page.locator("#umap-iframe");
    await page.getByRole("button", { name: "Load map" }).click();

    await expect(iframe).toHaveAttribute(
      "src",
      /umap\.openstreetmap\.fr\/en\/map\/mapa-telperionu_1371476/,
    );
  });
});
