import { getCollection, type CollectionEntry } from "astro:content";
import { translatePath, type Locale, type PageVersions } from "../i18n";

export type Article = CollectionEntry<"clanky">;

/** Articles in one language, the newest first. */
export async function getArticles(lang: Locale): Promise<Article[]> {
  const articles = await getCollection(
    "clanky",
    ({ data }) => data.lang === lang,
  );
  return articles.sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime(),
  );
}

export function articlePath({ id, data }: Article): string {
  return translatePath(`/clanky/${id}`, data.lang);
}

/** The article and its translation, by language. */
function articleVersions(article: Article, all: Article[]): PageVersions {
  const original = article.data.translationOf ?? article.id;
  return Object.fromEntries(
    all
      .filter(
        ({ id, data }) => id === original || data.translationOf === original,
      )
      .map((version) => [version.data.lang, articlePath(version)]),
  );
}

/**
 * `getStaticPaths` of the article pages in one language. A translation names
 * its Czech original in `translationOf`; a name that does not exist stops the
 * build, because the language menu would lose its link without a word.
 */
export async function articleStaticPaths(lang: Locale) {
  const all = await getCollection("clanky");
  for (const { id, data } of all) {
    const original = all.find((article) => article.id === data.translationOf);
    if (data.translationOf && original?.data.lang !== "cs") {
      throw new Error(`${id}: no Czech article "${data.translationOf}".`);
    }
  }
  return (await getArticles(lang)).map((article) => ({
    params: { slug: article.id },
    props: { article, versions: articleVersions(article, all) },
  }));
}
