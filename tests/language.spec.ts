import { test, expect } from "@playwright/test";

test.describe("Language menu", () => {
  test("opens on click and closes on a click elsewhere", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "On a phone the menu is inside the mobile menu");
    await page.goto("/kontakty");

    const button = page.getByRole("button", { name: "CS" });
    const menu = page.getByRole("menu");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(
      menu.getByRole("menuitem", { name: "Čeština" }),
    ).toHaveAttribute("href", "/kontakty");
    await expect(
      menu.getByRole("menuitem", { name: "English" }),
    ).toHaveAttribute("href", "/en/contacts");

    await page.getByRole("heading", { level: 1 }).click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();
  });

  test("switches the home page to English", async ({ page, isMobile }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "cs-CZ");

    if (isMobile) {
      await page.getByRole("button", { name: "Otevřít menu" }).click();
    }
    await page.getByRole("button", { name: "CS" }).click();
    await page.getByRole("menuitem", { name: "English" }).click();

    await expect(page).toHaveURL("/en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Young people teach about climate",
    );
  });

  // The two languages have different slugs, and the menu used to lead to an
  // address that does not exist.
  test("leads from an article to its translation and back", async ({
    page,
  }) => {
    const czech = "/clanky/voda-a-sucho";
    const english = "/en/articles/water-and-dryness";

    await page.goto(czech);
    await expect(page.locator("header a[hreflang=en]").first()).toHaveAttribute(
      "href",
      english,
    );

    await page.goto(english);
    await expect(page.locator("header a[hreflang=cs]").first()).toHaveAttribute(
      "href",
      czech,
    );
  });
});
