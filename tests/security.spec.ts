import { test, expect } from "@playwright/test";

const SITE = "https://www.telperion.cz";

for (const { name, belongs } of [
  { name: "Czech", belongs: (path: string) => !/^\/en\b/.test(path) },
  { name: "English", belongs: (path: string) => /^\/en\b/.test(path) },
]) {
  // The tests run with the headers from vercel.json. A script or a style that
  // the Content-Security-Policy blocks ends up in the console as an error.
  test(`every ${name} page works under the production headers`, async ({
    page,
    request,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", ({ message }) =>
      errors.push(`${page.url()}: ${message}`),
    );
    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(`${page.url()}: ${message.text()}`);
      }
    });
    // Only a deployment on Vercel has the scripts of its analytics.
    await page.route("/_vercel/**", (route) =>
      route.fulfill({ contentType: "text/javascript", body: "" }),
    );

    const sitemap = await (await request.get("/sitemap-0.xml")).text();
    const paths = Array.from(
      sitemap.matchAll(/<loc>(.+?)<\/loc>/g),
      ([, url]) => url.replace(SITE, ""),
    ).filter(belongs);
    expect(paths.length).toBeGreaterThan(15);

    for (const path of paths) {
      const response = (await page.goto(path))!;
      expect(response.status(), path).toBe(200);
      expect(response.headers()["content-security-policy"]).toBeTruthy();
    }
    expect(errors).toEqual([]);
  });
}

test("the site does not say what built it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="generator"]')).toHaveCount(0);
});
