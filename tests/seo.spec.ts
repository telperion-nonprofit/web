import { test, expect, type Page } from "@playwright/test";

// `npm run check:site` checks addresses, language links, titles and the sitemap
// of every page. This is about what a search result shows.

const structuredData = async (page: Page) =>
  JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  )["@graph"] as Record<string, unknown>[];

for (const { path, title } of [
  { path: "/", title: "Telperion | Mladí učí o klimatu" },
  { path: "/en", title: "Telperion | Young people teach about climate" },
]) {
  test(`${path} gives the short name of the site`, async ({ page }) => {
    await page.goto(path);

    await expect(page).toHaveTitle(title);
    const description = (await page
      .locator('meta[name="description"]')
      .getAttribute("content"))!;
    for (const [property, content] of Object.entries({
      "og:site_name": "Telperion",
      "og:title": title,
      "og:description": description,
      "og:type": "website",
    })) {
      await expect(
        page.locator(`meta[property="${property}"]`),
      ).toHaveAttribute("content", content);
    }

    // Google shows the name from here, and it used to show "Telperion zs".
    const [website, organization] = await structuredData(page);
    expect(website).toMatchObject({
      "@type": "WebSite",
      name: "Telperion",
      url: "https://www.telperion.cz/",
    });
    expect(organization).toMatchObject({
      "@type": "NGO",
      name: "Telperion",
      legalName: "Telperion, z.s.",
    });
  });
}

test("an article describes itself and its place on the site", async ({
  page,
}) => {
  await page.goto("/clanky/voda-a-sucho");

  await expect(page).toHaveTitle("Voda a sucho | Telperion");
  const [article, breadcrumbs] = await structuredData(page);
  expect(article).toMatchObject({
    "@type": "Article",
    headline: "Voda a sucho",
    inLanguage: "cs-CZ",
  });
  expect(breadcrumbs).toMatchObject({
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Domů" },
      { name: "Články" },
      { name: "Voda a sucho" },
    ],
  });
});

test("the error page stays out of search results", async ({ page }) => {
  await page.goto("/neexistuje");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});
