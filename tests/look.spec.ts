import { test, expect, type Page } from "@playwright/test";
import { pagesOf } from "./pages";

// An update merges without a person, and no other test sees that it moved a
// photo or changed a color. This one draws the site before the update and
// after it, and compares the pictures. CI runs it for each update.
//
// `npm run test:look` takes the site before the change from ../before:
//   git worktree add ../before $(git merge-base origin/main HEAD)
//   npm ci --prefix ../before
test.skip(!process.env.BEFORE, "Only `npm run test:look` has two sites");

const before = "http://127.0.0.1:4323";
const options = { animations: "disabled", scale: "css" } as const;
// Two drawings of the same site differ in one pixel at most. A different icon
// changes about a hundred.
const limits = { maxDiffPixels: 10, threshold: 0.01 };

async function compare(
  page: Page,
  name: string,
  fullPage: boolean,
  show: (origin: string) => Promise<void>,
) {
  const file = `${name}.png`;
  const path = test.info().snapshotPath(file, { kind: "screenshot" });
  await show(before);
  await page.screenshot({ ...options, fullPage, path });
  await show("");
  await expect
    .soft(page)
    .toHaveScreenshot(file, { ...options, ...limits, fullPage });
}

for (const language of ["Czech", "English"] as const) {
  test(`every ${language} page looks the same`, async ({ page, request }) => {
    test.setTimeout(300_000);
    const paths = await pagesOf(language, request, before);
    // The sitemap does not list the page for a wrong address.
    for (const path of [...paths, "/404"]) {
      const name = path.slice(1).replaceAll("/", "-") || "home";
      await compare(page, name, true, async (origin) => {
        await page.goto(origin + path);
        // A photo far below the screen loads only when the visitor gets there.
        await page.evaluate(() =>
          Promise.all(
            Array.from(document.images, (image) => {
              image.loading = "eager";
              return image.decode().catch(() => {});
            }),
          ),
        );
      });
    }
  });
}

test("the menu and the windows look the same", async ({ page, isMobile }) => {
  const open = (name: string) =>
    page.evaluate(
      (name) => document.dispatchEvent(new CustomEvent(`open-${name}-modal`)),
      name,
    );
  const menu = isMobile
    ? page.locator("#mobile-menu-btn")
    : page.getByRole("button", { name: "Programy" });

  await compare(page, "menu", false, async (origin) => {
    await page.goto(`${origin}/`);
    await menu.click();
  });
  await compare(page, "contact", false, async (origin) => {
    await page.goto(`${origin}/`);
    await open("contact");
  });
  await compare(page, "donation", false, async (origin) => {
    await page.goto(`${origin}/`);
    await open("donation");
    await expect(page.getByRole("img", { name: "QR Platba" })).toBeVisible();
  });
});
