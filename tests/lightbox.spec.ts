import { test, expect } from "@playwright/test";

for (const path of ["/", "/kontakty"]) {
  test(`a photo on ${path} opens enlarged and closes with Escape`, async ({
    page,
  }) => {
    await page.goto(path);
    const thumbnail = page.locator("[data-full-src]").first();
    const alt = (await thumbnail.getByRole("img").getAttribute("alt"))!;
    await thumbnail.focus();
    await page.keyboard.press("Enter");

    const lightbox = page.getByRole("dialog", { name: "Zvětšená fotografie" });
    const photo = lightbox.getByRole("img", { name: alt });
    await expect(photo).toBeVisible();
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(1000);

    await page.keyboard.press("Escape");
    await expect(lightbox).toBeHidden();
    await expect(thumbnail).toBeFocused();
  });
}
