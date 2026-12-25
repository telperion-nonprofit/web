import { expect, type APIRequestContext } from "@playwright/test";

export type Language = "Czech" | "English";

/** Reads the addresses of all pages in one language from the sitemap. */
export async function pagesOf(
  language: Language,
  request: APIRequestContext,
  origin = "",
) {
  const sitemap = await (await request.get(`${origin}/sitemap-0.xml`)).text();
  const paths = Array.from(
    sitemap.matchAll(/<loc>https:\/\/www\.telperion\.cz(.*?)<\/loc>/g),
    ([, path]) => path || "/",
  ).filter((path) => /^\/en\b/.test(path) === (language === "English"));
  expect(paths.length).toBeGreaterThan(15);
  return paths;
}
