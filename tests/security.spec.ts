import { test, expect } from "@playwright/test";
import { pagesOf } from "./pages";

for (const language of ["Czech", "English"] as const) {
  // The tests run with the headers from vercel.json. A script or a style that
  // the Content-Security-Policy blocks ends up in the console as an error.
  test(`every ${language} page works under the production headers`, async ({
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

    for (const path of await pagesOf(language, request)) {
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
