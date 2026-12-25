/**
 * The site as plain Markdown for AI agents: /llms.txt (https://llmstxt.org) and
 * a copy of every article. The text comes from the same dictionaries and data
 * as the pages, so there is nothing here to keep up to date.
 */
import { organization, profiles } from "../data/organization";
import { programs } from "../data/programs";
import {
  localeNames,
  locales,
  translatePath,
  useTranslations,
  type Locale,
} from "../i18n";
import { articlePath, getArticles, type Article } from "./articles";

export async function siteOverview(lang: Locale, site: URL): Promise<string> {
  const t = useTranslations(lang);
  const { account, address, companyId, email, legalName, name } = organization;
  const link = (text: string, path: string, note: string) =>
    `- [${text}](${new URL(path, site).href}): ${note}`;
  const page = (title: string, path: string, note: string) =>
    link(title, translatePath(path, lang), note);

  const otherLanguages = locales
    .filter((locale) => locale !== lang)
    .map((locale) =>
      link(
        localeNames[locale],
        locale === "cs" ? "/llms.txt" : `/${locale}/llms.txt`,
        useTranslations(locale)("meta.description"),
      ),
    );

  return [
    `# ${name}`,
    `> ${t("meta.description")}`,
    t("home.features.card1.text"),
    t("home.features.card2.text"),
    t("home.features.card3.text"),

    `## ${t("nav.programs")}`,
    programs
      .map(({ page: path, title, facts, description }) =>
        page(
          t(title),
          path,
          `${facts.map((fact) => t(fact).replace(/\.$/, "")).join("; ")}. ${t(description)}`,
        ),
      )
      .join("\n"),

    `## ${t("nav.contact")}`,
    [
      page(
        t("contacts.page_title"),
        "/kontakty",
        `${t("contacts.description")} ${t("modal.description")}`,
      ),
      `- E-mail: ${email}`,
      `- ${t("contacts.details.address")}: ${legalName}, ${address.street}, ${address.postalCode} ${address.city}`,
      `- ${t("contacts.details.company_id")}: ${companyId}`,
      `- ${t("contacts.details.account")}: [${account.number}](${account.statementUrl}), IBAN ${account.iban}`,
    ].join("\n"),

    `## ${t("nav.articles")}`,
    (await getArticles(lang))
      .map((article) =>
        link(
          article.data.title,
          `${articlePath(article)}.md`,
          article.data.description,
        ),
      )
      .join("\n"),

    `## ${t("social.page_title")}`,
    profiles
      .map((profile) => link(profile.name, profile.url, t(profile.description)))
      .join("\n"),

    // The specification reserves this heading for links that an agent may skip.
    "## Optional",
    otherLanguages.join("\n"),
  ]
    .join("\n\n")
    .concat("\n");
}

export function articleMarkdown(article: Article, site: URL): string {
  const { title, description, author, pubDate } = article.data;
  return [
    `# ${title}`,
    `> ${description}`,
    `${author}, ${pubDate.toISOString().slice(0, 10)}, ${new URL(articlePath(article), site).href}`,
    article.body?.trim(),
  ]
    .join("\n\n")
    .concat("\n");
}
