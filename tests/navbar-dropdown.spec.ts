import { test, expect } from "@playwright/test";

// The "Programy" menu in the desktop navbar.
test.describe("Programs menu", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  // A backdrop blur sees only what lies between the element and its nearest
  // ancestor with an opacity, a filter or a blur of its own. The wrapper used
  // to fade in together with the panel, so the blur was missing during the
  // fade and jumped in at the end.
  test("nothing cuts its blurred background off from the page", async ({
    page,
  }) => {
    const panel = page.locator("[data-navbar-dropdown-panel]");
    await expect(panel).toHaveCSS("backdrop-filter", /blur/);

    const obstacles = await panel.evaluate((element) => {
      const found: string[] = [];
      for (let node = element.parentElement; node; node = node.parentElement) {
        const { opacity, filter, backdropFilter } = getComputedStyle(node);
        if (`${opacity} ${filter} ${backdropFilter}` !== "1 none none") {
          found.push(node.outerHTML.slice(0, 100));
        }
      }
      return found;
    });
    expect(obstacles).toEqual([]);
  });

  test("stays open on the way from the button to a link", async ({
    page,
    browserName,
    isMobile,
  }) => {
    test.skip(
      browserName !== "chromium" || isMobile,
      "Only desktop Chromium has a pointer that can hover in a headless run",
    );
    const panel = page.locator("[data-navbar-dropdown-panel]");
    const button = page.getByRole("button", { name: "Programy" });
    const link = panel.getByRole("link", { name: "Pro školy" });
    await expect(panel).toBeHidden();

    await button.hover();
    await expect(panel).toHaveCSS("opacity", "1");

    const from = (await button.boundingBox())!;
    const to = (await link.boundingBox())!;
    const opacity = new Set<string>();
    for (let y = from.y + from.height / 2; y < to.y + to.height / 2; y += 2) {
      await page.mouse.move(from.x + from.width / 2, y);
      opacity.add(await panel.evaluate((el) => getComputedStyle(el).opacity));
    }
    expect([...opacity]).toEqual(["1"]);

    await link.click();
    await expect(page).toHaveURL("/programy/pro-skoly");
  });

  // Keyboard and touch screens have no hover.
  test("opens with the focus and stays open while it is inside", async ({
    page,
  }) => {
    const menu = page.locator("[data-navbar-dropdown]");
    const link = menu.getByRole("link").first();
    await expect(menu).toBeHidden();

    await page.getByRole("button", { name: "Programy" }).focus();
    await expect(link).toBeVisible();

    // Not with Tab: Safari skips links unless the visitor turns that on.
    await link.focus();
    await expect(link).toBeFocused();
    await expect(menu).toBeVisible();
  });
});
