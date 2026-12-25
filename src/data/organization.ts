/**
 * Facts about the association. Pages, structured data for search engines and
 * llms.txt all read them from here, so a new address or account number is
 * changed in one place.
 */
export const organization = {
  name: "Telperion",
  legalName: "Telperion, z.s.",
  companyId: "21104271",
  email: "info@telperion.cz",
  address: {
    street: "Úvozová 261/6",
    postalCode: "252 62",
    city: "Únětice",
  },
  account: {
    number: "2102801318/2010",
    iban: "CZ9620100000002102801318",
    statementUrl: "https://ib.fio.cz/ib/transparent?a=2102801318",
  },
} as const;

/** Public profiles, in the order of the social media page. */
export const profiles = [
  {
    name: "Instagram CZ",
    description: "social.instagram_cz_description",
    url: "https://www.instagram.com/telperion.cz/",
    icon: "mdi:instagram",
    primary: true,
  },
  {
    name: "Instagram EN",
    description: "social.instagram_en_description",
    url: "https://www.instagram.com/telperion.en/",
    icon: "mdi:instagram",
    primary: false,
  },
  {
    name: "LinkedIn",
    description: "social.linkedin_description",
    url: "https://www.linkedin.com/company/telperion-nonprofit/",
    icon: "mdi:linkedin",
    primary: false,
  },
  {
    name: "Facebook",
    description: "social.facebook_description",
    url: "https://www.facebook.com/telperion.cz",
    icon: "mdi:facebook",
    primary: false,
  },
  {
    name: "YouTube",
    description: "social.youtube_description",
    url: "https://www.youtube.com/@telperion-cz/",
    icon: "mdi:youtube",
    primary: false,
  },
  {
    name: "GitHub",
    description: "social.github_description",
    url: "https://github.com/telperion-nonprofit/web",
    icon: "mdi:github",
    primary: false,
  },
] as const;
