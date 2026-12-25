/**
 * Structured data (schema.org) for search engines. `WebSite.name` on the home
 * page is what Google shows as the name of the site, so it must stay the short
 * "Telperion"; the registered name belongs only to `legalName`.
 * https://developers.google.com/search/docs/appearance/site-names
 */
import { organization, profiles } from "../data/organization";
import { htmlLang } from "../i18n";
import type { Article } from "./articles";

const organizationId = (site: URL) => new URL("/#organization", site).href;

export function homeStructuredData(
  site: URL,
  description: string,
  logo: string,
): object {
  const url = new URL("/", site).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: organization.name,
        alternateName: site.hostname.replace(/^www\./, ""),
        url,
        inLanguage: Object.values(htmlLang),
        publisher: { "@id": organizationId(site) },
      },
      {
        "@type": "NGO",
        "@id": organizationId(site),
        name: organization.name,
        legalName: organization.legalName,
        url,
        description,
        logo: new URL(logo, site).href,
        email: organization.email,
        identifier: {
          "@type": "PropertyValue",
          propertyID: "IČO",
          value: organization.companyId,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: organization.address.street,
          postalCode: organization.address.postalCode,
          addressLocality: organization.address.city,
          addressCountry: "CZ",
        },
        sameAs: profiles.map((profile) => profile.url),
      },
    ],
  };
}

export function articleStructuredData(
  site: URL,
  path: string,
  { data }: Article,
  sections: { name: string; path: string }[],
): object {
  const url = new URL(path, site).href;
  const publisher = {
    "@type": "NGO",
    "@id": organizationId(site),
    name: organization.name,
    url: new URL("/", site).href,
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: data.title,
        description: data.description,
        url,
        mainEntityOfPage: url,
        inLanguage: htmlLang[data.lang],
        datePublished: data.pubDate.toISOString(),
        author:
          data.author === organization.name
            ? publisher
            : { "@type": "Person", name: data.author },
        publisher,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [...sections, { name: data.title, path }].map(
          (item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: new URL(item.path, site).href,
          }),
        ),
      },
    ],
  };
}
